$ErrorActionPreference = 'Stop'

if (-not $env:E2E_API_BASE_URL) { $env:E2E_API_BASE_URL = 'http://localhost:3001/api/v1' }
if (-not $env:E2E_RUN_ID) { $env:E2E_RUN_ID = (Get-Date).ToUniversalTime().ToString('yyyyMMddHHmmss') }
if (-not $env:E2E_TEST_PASSWORD) {
  $env:E2E_TEST_PASSWORD = 'E2e!' + [guid]::NewGuid().ToString('N') + 'aA1!'
}

$seedOutput = & node scripts/e2e/seed-test-users.cjs 2>&1
if ($LASTEXITCODE -ne 0) { throw "E2E user seeding failed: $($seedOutput -join ' ')" }
$seedJson = $seedOutput | Where-Object { $_ -match '^\{.*\}$' } | Select-Object -Last 1
$users = $seedJson | ConvertFrom-Json
$base = $env:E2E_API_BASE_URL.TrimEnd('/')

function Invoke-Api($Method, $Path, $Token, $Body = $null) {
  $request = @{ Method = $Method; Uri = "$base$Path"; ErrorAction = 'Stop' }
  if ($Token) { $request.Headers = @{ Authorization = "Bearer $Token" } }
  if ($null -ne $Body) {
    $request.ContentType = 'application/json'
    $request.Body = ConvertTo-Json -InputObject $Body -Depth 20
  }
  try { Invoke-RestMethod @request }
  catch { throw "HTTP $Method $Path failed with $([int]$_.Exception.Response.StatusCode): $($_.ErrorDetails.Message)" }
}

function Get-HttpStatus($Action) {
  try { & $Action | Out-Null; return 200 }
  catch {
    if ($_.Exception.Message -match 'failed with (\d{3})') { return [int]$Matches[1] }
    if ($_.Exception.Response) { return [int]$_.Exception.Response.StatusCode }
    throw
  }
}

function Assert-Status($Actual, $Expected, $Name) {
  if ($Actual -ne $Expected) { throw "$Name expected HTTP $Expected, got HTTP $Actual" }
}

$tokens = @{}
foreach ($letter in @('a', 'b', 'c', 'd')) {
  $login = Invoke-Api POST '/auth/login' $null @{ email = $users.$letter.email; password = $env:E2E_TEST_PASSWORD }
  $tokens[$letter] = $login.accessToken
}

$workspaceA = Invoke-Api POST '/workspaces' $tokens.a @{ name = "E2E_WS_A_$($env:E2E_RUN_ID)" }
$workspaceB = Invoke-Api POST '/workspaces' $tokens.c @{ name = "E2E_WS_B_$($env:E2E_RUN_ID)" }
$ownerMembers = Invoke-Api GET "/workspaces/$($workspaceA.id)/members" $tokens.a
if (-not ($ownerMembers.items | Where-Object { $_.userId -eq $users.a.id -and $_.role -eq 'OWNER' })) {
  throw 'Workspace creation did not persist its OWNER membership.'
}

$projectARequest = @{ workspaceId = $workspaceA.id; key = 'DEMO'; name = "E2E Project Atlas $($env:E2E_RUN_ID)"; projectTypeKey = 'SOFTWARE'; style = 'TEAM_MANAGED'; templateKey = 'SCRUM'; accessLevel = 'LIMITED'; defaultAssignee = 'UNASSIGNED' }
$projectBRequest = @{ workspaceId = $workspaceB.id; key = 'DEMO'; name = "E2E Project Nexus $($env:E2E_RUN_ID)"; projectTypeKey = 'SOFTWARE'; style = 'TEAM_MANAGED'; templateKey = 'SCRUM'; accessLevel = 'LIMITED'; defaultAssignee = 'UNASSIGNED' }
$projectA = Invoke-Api POST '/projects' $tokens.a $projectARequest
$projectB = Invoke-Api POST '/projects' $tokens.c $projectBRequest
if ($projectA.workspaceId -ne $workspaceA.id -or $projectB.workspaceId -ne $workspaceB.id) { throw 'Project response has incorrect Workspace ownership.' }
$duplicateStatus = Get-HttpStatus { Invoke-Api POST '/projects' $tokens.a $projectARequest }
Assert-Status $duplicateStatus 409 'Duplicate Project key in one Workspace'
$crossWorkspaceStatus = Get-HttpStatus { Invoke-Api GET "/projects/$($projectA.id)" $tokens.c }
Assert-Status $crossWorkspaceStatus 403 'Cross-Workspace Project read'

$null = Invoke-Api POST "/workspaces/$($workspaceA.id)/members" $tokens.a @{ userId = $users.b.id; role = 'MEMBER' }
$null = Invoke-Api POST "/projects/$($projectA.id)/members" $tokens.a @{ userId = $users.b.id; role = 'DEVELOPER' }
$typesResponse = Invoke-Api GET "/projects/$($projectA.id)/issue-types" $tokens.a
$statusesResponse = Invoke-Api GET "/projects/$($projectA.id)/issue-statuses" $tokens.a
$prioritiesResponse = Invoke-Api GET "/projects/$($projectA.id)/issue-priorities" $tokens.a
$types = if ($typesResponse.PSObject.Properties.Name -contains 'value') { @($typesResponse.value) } else { @($typesResponse) }
$statuses = if ($statusesResponse.PSObject.Properties.Name -contains 'value') { @($statusesResponse.value) } else { @($statusesResponse) }
$priorities = if ($prioritiesResponse.PSObject.Properties.Name -contains 'value') { @($prioritiesResponse.value) } else { @($prioritiesResponse) }
$todo = $statuses | Where-Object { $_.category -eq 'TO_DO' } | Select-Object -First 1
$inProgress = $statuses | Where-Object { $_.category -eq 'IN_PROGRESS' } | Select-Object -First 1
$board = Invoke-Api POST "/projects/$($projectA.id)/boards" $tokens.a @{ name = "E2E Board $($env:E2E_RUN_ID)"; type = 'SCRUM'; isDefault = $true }
$columns = @()
foreach ($status in $statuses) {
  $columns += Invoke-Api POST "/boards/$($board.id)/columns" $tokens.a @{ name = $status.name; statusId = $status.id; position = $status.position }
}
$null = Invoke-Api PATCH "/boards/$($board.id)/columns/reorder" $tokens.a @{ ids = @($columns | ForEach-Object id) }
$null = Invoke-Api POST "/boards/$($board.id)/filters" $tokens.a @{ name = "E2E Filter $($env:E2E_RUN_ID)"; query = @{ match = 'ALL'; conditions = @() }; isDefault = $true }

$summary1 = "E2E_$($env:E2E_RUN_ID)_ISSUE_001"
$summary2 = "E2E_$($env:E2E_RUN_ID)_ISSUE_002"
$issue1 = Invoke-Api POST "/projects/$($projectA.id)/issues" $tokens.a @{ summary = $summary1; issueTypeId = $types[0].id; statusId = $todo.id; priorityId = $priorities[0].id }
$issue2 = Invoke-Api POST "/projects/$($projectA.id)/issues" $tokens.a @{ summary = $summary2; issueTypeId = $types[0].id; statusId = $todo.id; priorityId = $priorities[0].id }
$projectBTypesResponse = Invoke-Api GET "/projects/$($projectB.id)/issue-types" $tokens.c
$projectBStatusesResponse = Invoke-Api GET "/projects/$($projectB.id)/issue-statuses" $tokens.c
$projectBPrioritiesResponse = Invoke-Api GET "/projects/$($projectB.id)/issue-priorities" $tokens.c
$projectBTypes = if ($projectBTypesResponse.PSObject.Properties.Name -contains 'value') { @($projectBTypesResponse.value) } else { @($projectBTypesResponse) }
$projectBStatuses = if ($projectBStatusesResponse.PSObject.Properties.Name -contains 'value') { @($projectBStatusesResponse.value) } else { @($projectBStatusesResponse) }
$projectBPriorities = if ($projectBPrioritiesResponse.PSObject.Properties.Name -contains 'value') { @($projectBPrioritiesResponse.value) } else { @($projectBPrioritiesResponse) }
$issueInProjectB = Invoke-Api POST "/projects/$($projectB.id)/issues" $tokens.c @{ summary = "E2E_$($env:E2E_RUN_ID)_PROJECT_B_ISSUE"; issueTypeId = $projectBTypes[0].id; statusId = ($projectBStatuses | Where-Object { $_.category -eq 'TO_DO' } | Select-Object -First 1).id; priorityId = $projectBPriorities[0].id }
if ($issueInProjectB.issueKey -ne $issue1.issueKey) { throw 'Issue keys should be unique within a Project and may repeat across Workspaces.' }
$null = Invoke-Api GET "/issues/$($issue1.id)" $tokens.a
$updatedIssue = Invoke-Api PATCH "/issues/$($issue1.id)" $tokens.a @{ summary = "$summary1 updated"; assigneeId = $users.b.id }
if ($updatedIssue.assigneeId -ne $users.b.id) { throw 'Issue assignment to the authorized project member was not persisted.' }
$null = Invoke-Api POST "/issues/$($issue1.id)/transition" $tokens.a @{ statusId = $inProgress.id }

$label = Invoke-Api POST "/projects/$($projectA.id)/labels" $tokens.a @{ name = "E2E_$($env:E2E_RUN_ID)_LABEL" }
$null = Invoke-Api POST "/issues/$($issue1.id)/labels/$($label.id)" $tokens.a
$null = Invoke-Api GET "/projects/$($projectA.id)/labels" $tokens.a
$comment = Invoke-Api POST "/issues/$($issue1.id)/comments" $tokens.a @{ content = 'E2E integration comment' }
$null = Invoke-Api GET "/issues/$($issue1.id)/comments" $tokens.a
$null = Invoke-Api PATCH "/issues/$($issue1.id)/comments/$($comment.id)" $tokens.a @{ content = 'E2E integration comment updated' }
$null = Invoke-Api POST "/issues/$($issue1.id)/worklogs" $tokens.a @{ timeSpentSeconds = 120; startedAt = (Get-Date).ToUniversalTime().ToString('o'); description = 'E2E integration worklog' }
$null = Invoke-Api GET "/issues/$($issue1.id)/worklogs" $tokens.a
$null = Invoke-Api POST "/issues/$($issue1.id)/links" $tokens.a @{ targetIssueId = $issue2.id; linkType = 'RELATES_TO' }
$null = Invoke-Api GET "/issues/$($issue1.id)/links" $tokens.a

$foreignLabel = Invoke-Api POST "/projects/$($projectB.id)/labels" $tokens.c @{ name = "E2E_$($env:E2E_RUN_ID)_FOREIGN" }
$foreignLabelStatus = Get-HttpStatus { Invoke-Api POST "/issues/$($issue1.id)/labels/$($foreignLabel.id)" $tokens.a }
Assert-Status $foreignLabelStatus 400 'Cross-Project Label assignment'
$sprint = Invoke-Api POST "/boards/$($board.id)/sprints" $tokens.a @{ name = "E2E Sprint $($env:E2E_RUN_ID)"; startDate = (Get-Date).ToString('yyyy-MM-dd'); endDate = (Get-Date).AddDays(7).ToString('yyyy-MM-dd') }
$null = Invoke-Api POST "/sprints/$($sprint.id)/issues" $tokens.a @{ issueId = $issue1.id }
$null = Invoke-Api POST "/sprints/$($sprint.id)/issues" $tokens.a @{ issueId = $issue2.id }
$null = Invoke-Api PATCH "/sprints/$($sprint.id)/issues/reorder" $tokens.a @{ issueIds = @($issue2.id, $issue1.id) }
$started = Invoke-Api POST "/sprints/$($sprint.id)/start" $tokens.a
$completed = Invoke-Api POST "/sprints/$($sprint.id)/complete" $tokens.a
if ($started.state -ne 'ACTIVE' -or $completed.state -ne 'CLOSED' -or -not $completed.startedAt -or -not $completed.completedAt) { throw 'Sprint lifecycle or persisted timestamps are invalid.' }

Assert-Status (Get-HttpStatus { Invoke-Api GET "/workspaces/$($workspaceA.id)" $tokens.d }) 403 'Unauthorized Workspace read'
Assert-Status (Get-HttpStatus { Invoke-Api PATCH "/issues/$($issue1.id)" $tokens.c @{ summary = 'denied' } }) 403 'Cross-Workspace Issue update'
Assert-Status (Get-HttpStatus { Invoke-Api GET "/boards/$($board.id)" $tokens.c }) 403 'Cross-Workspace Board read'
Assert-Status (Get-HttpStatus { Invoke-Api GET "/sprints/$($sprint.id)" $tokens.c }) 403 'Cross-Workspace Sprint read'

$env:E2E_RUN_ID = $env:E2E_RUN_ID
$verificationOutput = & node scripts/e2e/verify-database.cjs 2>&1
if ($LASTEXITCODE -ne 0) { throw "Database verification failed: $($verificationOutput -join ' ')" }

Write-Output "E2E_RUN_ID=$($env:E2E_RUN_ID)"
Write-Output "USERS A=$($users.a.id) B=$($users.b.id) C=$($users.c.id) D=$($users.d.id)"
Write-Output "WORKSPACES A=$($workspaceA.id) B=$($workspaceB.id)"
Write-Output "PROJECTS A=$($projectA.id) B=$($projectB.id) sharedKey=$($projectA.key)"
Write-Output "BOARD=$($board.id) ISSUES $($issue1.issueKey),$($issue2.issueKey) SPRINT=$($sprint.id) state=$($completed.state)"
Write-Output "NEGATIVE duplicateKey=409 crossWorkspaceProject=403 foreignLabel=$foreignLabelStatus workspaceD=403 issueC=403 boardC=403 sprintC=403"
Write-Output 'DATABASE_RELATIONSHIPS=verified'

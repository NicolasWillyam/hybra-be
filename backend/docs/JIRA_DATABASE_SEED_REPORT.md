# HYBRA Database Seed Report

## Seed summary

**Primary fixture database:** `jira_e2e_jira_2026_ready_20261219`  
**API:** `http://localhost:3106/api/v1`  
**Generated namespace:** `E2E_JIRA_2026`  
All business records were created through authenticated HTTP APIs. PostgreSQL was used only for read-only integrity/count checks. The fixture is retained for Frontend development.

| Entity | Expected | Created | Verified | Status |
|---|---:|---:|---:|---|
| Users | 5+ | 6 | 6 | PASS |
| Workspaces | 2+ | 2 | 2 | PASS |
| Workspace Members | 6 | 6 | 6 | PASS |
| Projects | 3+ | 3 | 3 | PASS |
| Project Members | 8 | 8 | 8 | PASS |
| Atlas Issue Types / Statuses / Priorities | 5 / 5 / 5 | 5 / 5 / 5 | 5 / 5 / 5 | PASS |
| Boards | 3+ | 3 | 3 | PASS |
| Board Columns | 13 | 13 | 13 | PASS |
| Board Filters | 3 | 3 | 3 | PASS |
| Issues | 20+ Atlas | 22 total | 22 | PASS |
| Sub-task parent links | 1+ | 1 | 1 | PASS |
| Comments | 4+ | 4 | 4 | PASS |
| Labels | 9 | 9 | 9 | PASS |
| Label assignments | 20+ | 20 | 20 | PASS |
| Issue Links | 3+ | 3 | 3 | PASS |
| Worklogs | 4+ | 4 | 4 | PASS |
| Sprints | 2+ | 2 | 2 | PASS |
| Sprint Issues | 12 | 12 | 12 | PASS |

## Users and actual IDs

| User | Email / username | User ID | Fixture role |
|---|---|---|---|
| Alice | `alice.e2e.jira@example.com` / `e2e_jira_alice` | `fd78c232-b059-444f-8708-891cd8424c92` | Acme OWNER |
| Bob | `bob.e2e.jira@example.com` / `e2e_jira_bob` | `c42b26fa-629f-4123-ac87-f373032f96ae` | Acme ADMIN |
| Charlie | `charlie.e2e.jira@example.com` / `e2e_jira_charlie` | `89487deb-4a38-415f-9ab3-e03348585b8c` | Developer, MEMBER |
| David | `david.e2e.jira@example.com` / `e2e_jira_david` | `610e9280-c406-45b2-9722-7e4a485c4cf6` | QA, MEMBER |
| Emma | `emma.e2e.jira@example.com` / `e2e_jira_emma` | `b7d5ae8f-07b4-4f1c-9f4f-8536a1773e58` | Product manager, MEMBER |
| Beta Owner | `beta.owner.e2e.jira@example.com` / `e2e_jira_beta_owner` | `cf47e83f-3440-4d6d-a725-fe48f8339512` | Beta OWNER |

Accounts were registered through the OTP and registration-completion HTTP APIs. In this local development setup OTPs went to the ignored mail outbox. Passwords and tokens are deliberately omitted here.

## Workspace, Project, Board, Sprint IDs

| Entity | Name / key | ID |
|---|---|---|
| Workspace A | `E2E_JIRA_2026_ACME_Software_Engineering` | `97aa17b0-38f2-4cba-a550-ef7bafb9e6f7` |
| Workspace B | `E2E_JIRA_2026_BETA_Product_Studio` | `f91857c2-9d8b-43c4-a7f3-fc932ea053de` |
| Project 1 | Atlas Platform (`ATLAS`) | `7adb158c-1a32-41ce-9cea-67831f6ce9a6` |
| Project 2 | Mobile Application (`MOBILE`) | `140c52db-c717-4b1f-96ef-f57b54ed93cc` |
| Project 3 | Beta Product (`ATLAS`, separate Workspace) | `46d4430d-86ba-4c70-b43e-48c95510e0d4` |
| Board | Atlas Scrum | `2a88eccd-f825-404b-8eb1-534609304921` |
| Board | Atlas Kanban | `2fa45381-bd26-48d6-b92e-0d6b8098d717` |
| Board | Mobile Development | `010373bd-3e5d-4da9-b734-b43d5a45297f` |
| Sprint 1 | Authentication and Workspace Foundation (CLOSED) | `d0519ec2-bb0c-4643-981f-81a2127dd06e` |
| Sprint 2 | Issue and Board Management (CLOSED) | `1acdc4e7-eb39-4a10-a28c-f15480433aa6` |

## Important Issue IDs

| Project key | Issue key | Summary | Issue ID |
|---|---|---|---|
| ATLAS | ATLAS-1 | Authentication and Identity (Epic) | `69f99909-7809-44dd-a302-1b7db3a88daa` |
| ATLAS | ATLAS-2 | Implement user registration | `0a4761c3-4b7a-47cc-a5ae-c7b07181025d` |
| ATLAS | ATLAS-6 | Fix expired session handling (Bug) | `8fd9eaae-d1bd-4124-bd81-9b3728d2ee9c` |
| ATLAS | ATLAS-13 | Issue Management (Epic) | `30da9b50-1327-412b-88bf-fc854bb762c4` |
| ATLAS | ATLAS-14 | Implement Issue creation | `a024bd29-ef70-440d-b626-7301c5834553` |
| ATLAS | ATLAS-17 | Implement Issue comments (Sub-task) | `9f153f73-a359-4c18-8ff6-13052ccca61a` |
| ATLAS | ATLAS-20 | Implement Sprint completion | `47097c9b-c5ce-4e2c-a082-62d58cb09c75` |
| MOBILE | MOBILE-1 | Build mobile project foundation | `865d369f-6c69-454c-874a-a4b6231057ed` |
| ATLAS in Beta Workspace | ATLAS-1 | Prepare independent beta release | `6da7ff6a-0d72-41ed-8f89-9c8545ae4fa5` |

The full response-ID manifest is at `.local-e2e/jira_e2e_jira_2026_ready_20261219-jira-seed-manifest.json` (ignored by Git). It includes all generated Issue IDs/keys, Issue config IDs, labels, comments, worklogs, links, filters, and Sprint membership IDs.

## Persistence and integrity

Executed read-only checks:

- `npm run e2e:verify-jira`
- `npm run e2e:verify-jira-security`
- `psql -X -v ON_ERROR_STOP=1 -f test/e2e/sql/verify-jira-seed.sql`

All returned success. Counts: six users, two Workspaces, six Workspace memberships, three Projects, eight Project memberships, three Boards, 13 Columns, three Filters, 22 Issues, four Comments, nine Labels, 20 label assignments, three Links, four Worklogs with four distinct authors, two Sprints, and 12 Sprint-Issue joins. Atlas has five Issue Types, five Statuses, and five Priorities; Mobile and Beta have default configuration records. Ownership, Project lead, assignee/reporter, same-Project label/link, owner membership, Sprint lifecycle, and within-Workspace Project key assertions passed with zero violations. Reusing `ATLAS` across two Workspaces was verified.

## Frontend entry points and credentials

- **API base:** `http://localhost:3106/api/v1` while the dedicated local server remains running.
- **Primary Workspace:** Acme Workspace `97aa17b0-38f2-4cba-a550-ef7bafb9e6f7`.
- **Primary Project:** Atlas `ATLAS`, ID `7adb158c-1a32-41ce-9cea-67831f6ce9a6`.
- **Primary Scrum Board:** `2a88eccd-f825-404b-8eb1-534609304921`.
- **Kanban Board:** `2fa45381-bd26-48d6-b92e-0d6b8098d717`.
- **Mobile Board:** `010373bd-3e5d-4da9-b734-b43d5a45297f`.
- **Sprint entry point:** Foundation Sprint `d0519ec2-bb0c-4643-981f-81a2127dd06e` (closed fixture history); Issue/Board Sprint `1acdc4e7-eb39-4a10-a28c-f15480433aa6`.
- **Login:** Use Alice (`alice.e2e.jira@example.com`) or another listed user. The generated local password is in ignored `.local-e2e/jira_e2e_jira_2026_ready_20261219-jira-test-credentials.json`; the file is not checked into source control.

## Other isolated test databases

Earlier runs created several additional `jira_e2e_*` databases while correcting the test harness. They were retained, not dropped. Use `jira_e2e_jira_2026_ready_20261219` as the complete fixture. The guarded `npm run e2e:cleanup-db` is separate and was not run.

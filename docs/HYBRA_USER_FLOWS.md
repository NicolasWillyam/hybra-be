# HYBRA User Flows

**Updated:** 2026-12-20  
Flows reflect backend routes and the frontend behavior inspected to date. An API flow does not imply its complete UI is available.

## Account registration and sign-in

```mermaid
flowchart TD
    A[Request registration code] --> B[Verify code]
    B --> C[Complete registration]
    C --> D[Sign in]
    D --> E[Use protected API]
    B -->|Invalid or expired code| F[Show error and request another code]
    D -->|Invalid credentials| G[Show authentication error]
```

Registration OTP and sign-in were exercised through backend APIs in retained test reports. Password recovery now persists and sends reset tokens through the configured email provider; local E2E mode writes reset messages to the private development outbox. An isolated API run confirmed the full token/reset/revocation/new-login sequence. External email delivery still needs a controlled provider smoke test.

## Workspace and Project onboarding

```mermaid
flowchart TD
    A[Authenticated user] --> B[Create Workspace]
    B --> C[Persist OWNER membership]
    C --> D[Add registered Workspace members]
    D --> E[Create Project in selected Workspace]
    E --> F[Persist Workspace ownership]
    F --> G[Grant Project membership]
    G --> H[Open Project Board]
    D -->|Actor lacks Workspace admin role| X[Reject]
    H -->|No Workspace or Project access| Y[Deny request]
```

Workspace membership does not imply Project membership. The backend checks both boundaries. Phase 5 verified persisted Workspace/Project ownership and cross-Workspace denials; browser route gating remains unverified.

## Board and Issue lifecycle

1. Load Project-owned Issue types, statuses, and priorities.
2. Load a Project Board and its status columns.
3. Create an Issue under the Project.
4. Assign a valid Project member and transition to a status from the same Project.
5. Read the Issue again and confirm its persisted state.

The backend create/update/transition lifecycle is API-tested. The current Board UI integrates Board/status/Issue reads, Issue creation, and status transition; editing, assignment, priority changes, drag ordering, and full refresh behavior are not fully integrated or browser-verified.

## Collaboration and Sprint delivery

```mermaid
flowchart LR
    A[Project Issue] --> B[Add Label]
    A --> C[Comment]
    A --> D[Record Worklog]
    A --> E[Link same-Project Issue]
    A --> F[Add to Sprint]
    F --> G[Reorder Sprint Issues]
    G --> H[Start Sprint]
    H --> I[Transition work]
    I --> J[Complete Sprint]
```

Phase 5 exercised API persistence for these operations. A complete Collaboration or Sprint UI is not implemented. Dedicated backlog listing/reordering is not present in the inspected API inventory.

## Workspace security

```mermaid
sequenceDiagram
    participant A as User in Workspace A
    participant B as User in Workspace B
    participant API as HYBRA API
    A->>API: Create Workspace A and Project A
    B->>API: Request Project A or child resource
    API-->>B: Deny based on membership and ownership
```

Phase 5 observed HTTP 403 for unauthorized Workspace, Project, Issue, Board, and Sprint access. UI checks remain a user experience layer; backend authorization is authoritative.

See [backend user flows](../backend/docs/JIRA_USER_FLOWS.md) for more detailed API sequences.

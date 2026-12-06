# Olar — Security Specification (Phase 0)

## 1. Data Invariants
1. A Workspace document (`/workspaces/{workspaceId}`) can only be read, created, updated, or deleted by its verified `ownerId` (`request.auth.uid == ownerId`), and `workspaceId` must match `^[a-zA-Z0-9_\-]+$`.
2. Subcollections (`missions`, `transactions`, `awards`) inherit ownership from the parent `/workspaces/{workspaceId}` via `get()` ("Master Gate") AND enforce `ownerId == request.auth.uid` on every document.
3. Timestamps (`createdAt`, `updatedAt`) must match `request.time`; `createdAt` and `ownerId` are immutable after creation.
4. No unverified email accounts (`request.auth.token.email_verified == true` required on writes and reads) and no blanket `allow list: if isSignedIn()`.
5. Every string field enforces `.size()` limits matching `firebase-blueprint.json`.

## 2. The "Dirty Dozen" Attack Payloads
1. Unauthenticated read/write to `/workspaces/abc`.
2. Unverified email (`email_verified: false`) creating a workspace.
3. Identity spoofing: user A creating `/workspaces/userA` with `ownerId: "userB"`.
4. Shadow field injection: creating a mission with extra key `isAdmin: true`.
5. Path poisoning: creating `/workspaces/../../evil` or 1.5KB ID.
6. Client timestamp forgery: setting `createdAt` to a past timestamp instead of `request.time`.
7. Mutating immutable `ownerId` or `createdAt` on update.
8. Negative transaction amount (`amount: -500`) or invalid `type: "roubo"`.
9. Oversized mission title (`> 120` chars) to exhaust storage.
10. Cross-workspace orphan write: creating a mission under `/workspaces/otherUser/missions/m1`.
11. Blanket list scrape on `/workspaces` without `ownerId == request.auth.uid`.
12. Invalid mission category (`category: "hack"`) or points out of bounds (`points: 999999`).

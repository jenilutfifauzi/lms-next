# Research: Certificate & Completion Experience

## Decision 1: Reuse existing Certificate schema

- **Decision**: Use the existing `Certificate` model with `@@unique([userId, courseId])`.
- **Rationale**: The project already stores certificate number, user, course, and completion date. The unique constraint directly prevents duplicates.
- **Rejected Alternative**: Add certificate status/revocation fields now. Rejected because revoke/regenerate is out of scope for this phase.

## Decision 2: Keep certificate creation in progress API

- **Decision**: Continue creating certificates from `/api/progress` when course progress reaches 100%.
- **Rationale**: The completion event already happens there, so it is the single source of truth for final lesson completion.
- **Rejected Alternative**: Generate certificates lazily on certificate center page load. Rejected because a read-only page should not create credentials as a side effect.

## Decision 3: Server-render certificate lists

- **Decision**: Build member and admin certificate pages as server components with Prisma queries.
- **Rationale**: Pages are simple read views, benefit from existing auth layouts, and do not need client-side data fetching.
- **Rejected Alternative**: Add JSON endpoints for listing certificates. Rejected as unnecessary for this phase.

## Decision 4: Admin search through query param

- **Decision**: Use `?q=` server-side search on `/admin/certificates`.
- **Rationale**: It is shareable, refresh-safe, and matches admin table browsing patterns.
- **Rejected Alternative**: Client-only filtering. Rejected because server-side filtering scales better and avoids shipping all future data.

## Decision 5: Mobile certificate rendering

- **Decision**: Keep print layout landscape, but make screen layout scroll-safe and responsive with smaller mobile text/padding.
- **Rationale**: Certificate should remain presentable on phones while preserving print output.

# Tasks: Certificate & Completion Experience

## Phase 1 - Spec-Kit setup

- [x] T001 Create Spec-Kit artifacts under `specs/003-certificate-completion-experience`.
- [x] T002 Point `.specify/feature.json` at active feature directory.

## Phase 2 - Completion flow (P1)

- [x] T003 Update `apps/web/app/api/progress/route.ts` response with completed counts, `isCourseCompleted`, and `certificateUrl`.
- [x] T004 Update `apps/web/components/course-player/MarkCompleteButton.tsx` to refresh on completed courses and preserve next-lesson navigation for incomplete courses.
- [x] T005 Update `apps/web/app/(member)/learn/[courseSlug]/[lessonSlug]/page.tsx` with completed-course callout and certificate CTA.

## Phase 3 - Member certificate center (P1)

- [x] T006 Create `apps/web/app/(member)/dashboard/certificates/page.tsx`.
- [x] T007 Add member dashboard link/card to certificates in `apps/web/app/(member)/dashboard/page.tsx`.

## Phase 4 - Admin certificate management (P2)

- [x] T008 Create `apps/web/app/(admin)/admin/certificates/page.tsx` with search support.
- [x] T009 Add Certificates nav item in `apps/web/app/(admin)/_components/AdminSidebarNav.tsx`.

## Phase 5 - Certificate polish (P2)

- [x] T010 Polish `apps/web/app/(certificate)/certificate/[id]/_components/CertificatePrint.tsx` for mobile screen layout while keeping print output.
- [x] T011 Review `apps/web/app/(certificate)/certificate/[id]/page.tsx` metadata/data needs.

## Phase 6 - Verification

- [ ] T012 Run `pnpm exec tsc --noEmit` in `apps/web`.
- [ ] T013 Run ESLint for touched files.
- [ ] T014 Browser verify student certificate center, admin certificate page, certificate page, and completion CTA.
- [ ] T015 Run code review loop and fix valid feedback.

## Dependencies

- T001-T002 block all implementation.
- T003 blocks T004-T005.
- T006 can run after T001-T002.
- T008-T009 can run after T001-T002.
- T010-T011 can run after T001-T002.
- Verification tasks run after implementation.

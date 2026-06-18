# Quickstart: Certificate & Completion Experience

## Prerequisites

1. Start database and app server for LMS.
2. Sign in as student: `budi@example.com` / `student123`.
3. Sign in as admin separately: `admin@lms.com` / `admin123`.

## Validation Scenarios

### Story 1: Student completion callout
1. Open `/dashboard` and continue a course.
2. Complete all lessons using `Tandai Selesai`.
3. Verify final lesson page shows a completed-course callout and a certificate CTA.

### Story 2: Student certificate center
1. Open `/dashboard/certificates` as student.
2. Verify certificate number, course title, completion date, and view/print link.
3. Open the certificate link.

### Story 3: Admin certificate management
1. Open `/admin/certificates` as admin.
2. Verify issued certificates are visible.
3. Search by student email, course title, and certificate number.
4. Verify empty state for a search with no matches.

### Story 4: Mobile responsiveness
1. At 390x844 viewport, open `/dashboard/certificates`.
2. At 390x844 viewport, open `/admin/certificates`.
3. At 390x844 viewport, open `/certificate/[id]`.
4. Verify no horizontal overflow on all pages.

## Automated Checks

```bash
cd apps/web
pnpm exec tsc --noEmit
pnpm exec eslint <touched-files>
```

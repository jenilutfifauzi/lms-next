# Implementation Plan: Certificate & Completion Experience

## Tech Context

- App: Next.js 16 app router in `apps/web`
- Data: Prisma v7 via `apps/web/lib/db.ts`
- Auth: NextAuth helper `auth()` with member/admin layout guards
- UI: shadcn components from `@workspace/ui/components/*`, Tailwind, lucide-react
- Existing model: `Certificate` already available

## Project Structure

```text
apps/web/app/(member)/dashboard/certificates/page.tsx
apps/web/app/(member)/learn/[courseSlug]/[lessonSlug]/page.tsx
apps/web/app/(admin)/admin/certificates/page.tsx
apps/web/app/(admin)/_components/AdminSidebarNav.tsx
apps/web/app/(certificate)/certificate/[id]/page.tsx
apps/web/app/(certificate)/certificate/[id]/_components/CertificatePrint.tsx
apps/web/app/api/progress/route.ts
apps/web/components/course-player/MarkCompleteButton.tsx
```

## Phase Breakdown

### Phase 1 - Completion contract and learn page CTA
- Extend `/api/progress` response with completed counts, completion flag, and certificate URL.
- Add completed-course callout on learn page.
- Update mark-complete button behavior so final completion refreshes instead of silently leaving the user without a CTA.

### Phase 2 - Member certificate center
- Add `/dashboard/certificates` page.
- Query current user certificates.
- Render responsive cards/table-like list with empty state.
- Link from dashboard to certificate center if useful.

### Phase 3 - Admin certificate management
- Add `/admin/certificates` page.
- Add server-side search via `q`.
- Add Certificates item to admin nav.

### Phase 4 - Certificate print/mobile polish
- Make certificate actions and content mobile-safe.
- Preserve A4 landscape print CSS.

### Phase 5 - Verification and review
- TypeScript check.
- ESLint touched files.
- Browser/mobile overflow verification for member center, admin management, certificate page, and completion CTA.
- Code review and fix valid findings.

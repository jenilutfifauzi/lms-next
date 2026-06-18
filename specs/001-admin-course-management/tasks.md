# Tasks: Admin Course Management (Full CRUD)

**Input**: Design documents dari `specs/001-admin-course-management/`

**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/api.md ✅

---

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story label (US1–US4)

---

## Phase 1: Setup (Dependencies & Shared Components)

**Purpose**: Install missing UI components + shared utilities

- [ ] T001 Install `alert-dialog` ke `@workspace/ui`: `pnpm --filter @workspace/ui dlx shadcn@latest add alert-dialog` di root monorepo
- [ ] T002 Install `sonner` ke `@workspace/ui`: `pnpm --filter @workspace/ui dlx shadcn@latest add sonner`
- [ ] T003 Tambah `<Toaster />` dari sonner ke `apps/web/app/layout.tsx` agar toast bisa muncul global
- [ ] T004 Verifikasi `apps/web/app/(admin)/layout.tsx` — pastikan admin layout render dengan benar dan ada role check

---

## Phase 2: Foundational API Routes

**Purpose**: Semua route API yang menjadi backbone fitur — harus selesai sebelum UI bisa diwiring

- [ ] T005 [P] Buat `apps/web/app/api/admin/courses/[id]/route.ts` — handler `PUT` (update metadata) dan `DELETE` (hapus kursus cascade)
- [ ] T006 [P] Buat `apps/web/app/api/admin/courses/[id]/publish/route.ts` — handler `PATCH` toggle `published` field
- [ ] T007 [P] Buat `apps/web/app/api/admin/courses/[id]/chapters/route.ts` — handler `POST` buat chapter baru (auto-increment order)
- [ ] T008 [P] Buat `apps/web/app/api/admin/courses/[id]/chapters/[chapterId]/route.ts` — handler `PUT` (edit title) dan `DELETE` (cascade)
- [ ] T009 [P] Buat `apps/web/app/api/admin/courses/[id]/chapters/reorder/route.ts` — handler `PATCH` array `{ id, order }[]`
- [ ] T010 [P] Buat `apps/web/app/api/admin/courses/[id]/chapters/[chapterId]/lessons/route.ts` — handler `POST` buat lesson (auto-slug, auto-order)
- [ ] T011 [P] Buat `apps/web/app/api/admin/courses/[id]/chapters/[chapterId]/lessons/[lessonId]/route.ts` — handler `PUT` dan `DELETE`
- [ ] T012 [P] Buat `apps/web/app/api/admin/courses/[id]/chapters/[chapterId]/lessons/reorder/route.ts` — handler `PATCH` reorder lessons

---

## Phase 3: US1 — Edit & Delete Course

- [ ] T013 [US1] Buat `apps/web/app/(admin)/admin/courses/[id]/edit/page.tsx` — server component, fetch course + chapters + lessons, render tab navigasi (Metadata | Chapters | Lessons) via searchParams `?tab=`
- [ ] T014 [P] [US1] Buat `apps/web/app/(admin)/admin/courses/[id]/_components/CourseEditForm.tsx` — client component, form Metadata (title, slug, description, thumbnail, price, level), submit ke `PUT /api/admin/courses/[id]`, toast on success/error
- [ ] T015 [US1] Update `apps/web/app/(admin)/admin/courses/page.tsx` — tambah tombol Edit (link ke `/admin/courses/[id]/edit`) dan tombol Delete (trigger AlertDialog) di setiap row tabel
- [ ] T016 [US1] Tambah delete handler di `apps/web/app/(admin)/admin/courses/page.tsx` atau buat komponen `DeleteCourseButton.tsx` — `'use client'`, pakai `AlertDialog`, call `DELETE /api/admin/courses/[id]`, `router.refresh()` setelah sukses

---

## Phase 4: US2 — Publish/Unpublish Toggle

- [ ] T017 [US2] Buat komponen `apps/web/app/(admin)/admin/courses/_components/PublishToggle.tsx` — `'use client'`, Badge clickable, call `PATCH /api/admin/courses/[id]/publish`, optimistic update local state, toast on result
- [ ] T018 [US2] Integrasikan `PublishToggle` ke `apps/web/app/(admin)/admin/courses/page.tsx` — replace static badge dengan `PublishToggle` component per row

---

## Phase 5: US3 — Chapter Management

- [ ] T019 [US3] Buat `apps/web/app/(admin)/admin/courses/[id]/_components/ChapterList.tsx` — `'use client'`, list chapters dengan tombol ↑↓ (reorder), Edit, Delete, + form inline "Tambah Chapter"
- [ ] T020 [P] [US3] Tambah handler di `ChapterList.tsx` untuk POST chapter baru via `POST /api/admin/courses/[id]/chapters`
- [ ] T021 [P] [US3] Tambah handler reorder di `ChapterList.tsx` via `PATCH /api/admin/courses/[id]/chapters/reorder`
- [ ] T022 [P] [US3] Tambah handler delete chapter di `ChapterList.tsx` via `DELETE .../chapters/[chapterId]`, pakai `AlertDialog`
- [ ] T023 [US3] Integrasikan `ChapterList.tsx` ke tab "Chapters" di edit page (`apps/web/app/(admin)/admin/courses/[id]/edit/page.tsx`)

---

## Phase 6: US4 — Lesson Management

- [ ] T024 [US4] Buat `apps/web/app/(admin)/admin/courses/[id]/_components/LessonList.tsx` — `'use client'`, props: `chapters` + `courseId`, tampilkan lessons per chapter, tombol Add/Edit/Delete/Reorder per lesson
- [ ] T025 [P] [US4] Buat `apps/web/app/(admin)/admin/courses/[id]/_components/LessonForm.tsx` — form fields: title (required), videoUrl, duration, content (textarea), isFree (checkbox); mode create + edit
- [ ] T026 [P] [US4] Tambah handler POST lesson di `LessonList.tsx` via `POST .../chapters/[chapterId]/lessons`, auto-slug dari title
- [ ] T027 [P] [US4] Tambah handler PUT lesson via `PUT .../lessons/[lessonId]`
- [ ] T028 [P] [US4] Tambah handler DELETE lesson via `DELETE .../lessons/[lessonId]`, `AlertDialog` konfirmasi
- [ ] T029 [P] [US4] Tambah handler reorder lesson via `PATCH .../lessons/reorder`
- [ ] T030 [US4] Integrasikan `LessonList.tsx` ke tab "Lessons" di edit page

---

## Phase 7: Polish & Cross-Cutting

- [ ] T031 Tambah `export const metadata` ke semua admin pages baru (edit page)
- [ ] T032 Verifikasi semua API route return 401 jika tidak ada session dan 403 jika role bukan ADMIN
- [ ] T033 Test manual semua 4 user stories sesuai quickstart.md
- [ ] T034 Verifikasi cascade delete: hapus course → cek DB tidak ada orphan chapters/lessons/progress

---

## Dependencies

```
T001–T004 (setup) → T005–T012 (API) → T013–T030 (UI)
T005 needed by T015, T016
T006 needed by T017, T018
T007 needed by T020
T008 needed by T022
T009 needed by T021
T010 needed by T026
T011 needed by T027, T028
T012 needed by T029
T013 needed by T023, T030
```

## Parallel Execution (Per Phase)

- Phase 2: T005–T012 semua paralel (file berbeda, tidak ada dependency antar task)
- Phase 3: T014 paralel dengan T015–T016
- Phase 5: T020, T021, T022 paralel setelah T019 selesai
- Phase 6: T025–T029 paralel setelah T024 selesai

## Total Task Count: 34 tasks
- Phase 1 (Setup): 4
- Phase 2 (API): 8
- Phase 3 (US1): 4
- Phase 4 (US2): 2
- Phase 5 (US3): 5
- Phase 6 (US4): 7
- Phase 7 (Polish): 4

## Suggested MVP Scope
Phase 1 + Phase 2 + Phase 3 (T001–T016) → Admin dapat edit & delete course, semua API siap.

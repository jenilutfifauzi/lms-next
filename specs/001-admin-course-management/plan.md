# Implementation Plan: Admin Course Management

**Branch**: `001-admin-course-management` | **Date**: 2025-06-15 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification dari `specs/001-admin-course-management/spec.md`

---

## Summary

Implementasi full CRUD admin untuk Course, Chapter, dan Lesson di Next.js App Router. Mencakup 10 API route baru, 1 halaman edit kursus dengan tab navigasi (Metadata | Chapters | Lessons), dan komponen-komponen pendukung (form, list, confirm dialog). Database sudah siap — schema Prisma memiliki cascade delete, tidak perlu migration baru.

## Technical Context

**Language/Version**: TypeScript 5.x + Next.js 16.2.6

**Primary Dependencies**:
- `@workspace/ui/components/*` — shadcn/ui (Badge, Button, Input, Label, Card, AlertDialog, Tabs)
- `@prisma/client` + `@prisma/adapter-pg` — database
- `next-auth/v5` — session + role check
- `sonner` — toast notifications (bundled dengan shadcn b0)
- `lucide-react` — icons

**Storage**: PostgreSQL (Docker, port 5433), Prisma v7

**Testing**: Manual via browser + curl (sesuai constitution — no TDD mandate)

**Target Platform**: Next.js App Router, server + client components

**Performance Goals**: Edit/save < 1s latency di localhost

**Constraints**:
- Role: `ADMIN` only
- No file upload — thumbnail via URL string
- Reorder: button ↑↓, bukan drag-drop library

**Scale/Scope**: Single-tenant admin panel, ~100 courses max

## Constitution Check

*GATE: Must pass before implementation.*

| Principle | Status | Notes |
|---|---|---|
| I. Component Reuse First | ✅ | Pakai `@workspace/ui/components/*` |
| II. Server-First | ✅ | Page server components, form state client |
| III. Auth & Role Guard | ✅ | Semua API + page cek ADMIN role |
| IV. Prisma v7 + PrismaPg | ✅ | `db` dari `@/lib/db` |
| V. Type Safety | ✅ | Full TypeScript, no `any` |
| VI. CardFooter Ban | ✅ | Admin list pakai `table`, bukan Card |

## Project Structure

### Documentation (this feature)
```text
specs/001-admin-course-management/
├── spec.md
├── plan.md         ← this file
├── research.md
├── data-model.md
├── tasks.md
└── contracts/
    └── api.md
```

### Source Code (new files)

```text
apps/web/
├── app/
│   ├── (admin)/admin/courses/
│   │   ├── [id]/
│   │   │   ├── edit/
│   │   │   │   └── page.tsx              ← halaman edit kursus (tabbed)
│   │   │   └── _components/
│   │   │       ├── CourseEditForm.tsx    ← tab Metadata
│   │   │       ├── ChapterList.tsx       ← tab Chapters
│   │   │       ├── ChapterForm.tsx       ← form buat/edit chapter
│   │   │       ├── LessonList.tsx        ← tab Lessons (per chapter)
│   │   │       └── LessonForm.tsx        ← form buat/edit lesson
│   └── api/admin/courses/
│       ├── [id]/
│       │   ├── route.ts                  ← PUT, DELETE
│       │   ├── publish/
│       │   │   └── route.ts              ← PATCH toggle publish
│       │   └── chapters/
│       │       ├── route.ts              ← POST chapter
│       │       ├── reorder/
│       │       │   └── route.ts          ← PATCH reorder
│       │       └── [chapterId]/
│       │           ├── route.ts          ← PUT, DELETE chapter
│       │           └── lessons/
│       │               ├── route.ts      ← POST lesson
│       │               ├── reorder/
│       │               │   └── route.ts  ← PATCH reorder
│       │               └── [lessonId]/
│       │                   └── route.ts  ← PUT, DELETE lesson
```

### Modified Files
```text
apps/web/app/(admin)/admin/courses/page.tsx  ← tambah Edit + Delete button + publish badge
```

## Phases

### Phase 0: Research ✅
- Cascade delete: sudah ada di schema (onDelete: Cascade)
- `alert-dialog` tersedia di workspace? → perlu verifikasi
- `sonner` tersedia? → perlu verifikasi

### Phase 1: API Routes
Semua 10 API route baru — pure server, tidak ada UI dependency.
Dapat dikerjakan paralel per resource (Course routes, Chapter routes, Lesson routes).

### Phase 2: UI Components
Tergantung Phase 1 selesai.
- Edit page dengan tab navigation
- Form components (Metadata, Chapter, Lesson)
- AlertDialog untuk delete confirmation
- Toast untuk feedback

### Phase 3: Integration & Admin List Update
- Update `admin/courses/page.tsx` — tambah Edit/Delete button
- Wiring semua client actions ke API
- Publish toggle di list

## Key rules
- Semua API handler: cek `session.user?.role === 'ADMIN'` atau return 401/403
- Slug generation: `title.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-')`
- Toast: import dari `sonner` — `toast.success()` / `toast.error()`
- AlertDialog: import dari `@workspace/ui/components/alert-dialog`

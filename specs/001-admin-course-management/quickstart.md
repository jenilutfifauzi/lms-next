# Quickstart Validation: Admin Course Management

## Prerequisites

1. Docker + PostgreSQL running: `docker compose up -d` di monorepo root
2. Dev server running: `pnpm dev` di `apps/web` (port 3002)
3. Admin user terseed: `admin@lms.com` / `admin123`

## Setup Steps (before implementation)

### 1. Install alert-dialog ke workspace UI
```bash
cd /home/jenlut/PROJECT/course-lms-app/course-lms
pnpm --filter @workspace/ui dlx shadcn@latest add alert-dialog
```

### 2. Install sonner ke workspace UI
```bash
pnpm --filter @workspace/ui dlx shadcn@latest add sonner
```

### 3. Tambah Toaster ke root layout
```tsx
// apps/web/app/layout.tsx — tambah <Toaster /> dari sonner
import { Toaster } from '@workspace/ui/components/sonner'
// atau dari sonner langsung jika tidak di-proxy
```

## Validation Scenarios

### S1: Edit Course Metadata
1. Login sebagai admin → `/admin/courses`
2. Klik Edit pada kursus pertama → redirect ke `/admin/courses/[id]/edit`
3. Ubah title → klik Save → toast "Kursus diperbarui" muncul
4. Reload page → title berubah ✅

### S2: Delete Course
1. `/admin/courses` → klik Delete pada kursus
2. AlertDialog konfirmasi muncul → klik "Hapus"
3. Kursus hilang dari list ✅
4. Cek DB: `SELECT * FROM "Course" WHERE id = '[id]'` → 0 rows ✅

### S3: Publish Toggle
1. `/admin/courses` → klik badge "Draft" pada kursus
2. Status berubah menjadi "Published" real-time
3. Buka `/courses` di tab incognito → kursus muncul ✅

### S4: Add Chapter
1. `/admin/courses/[id]/edit?tab=chapters`
2. Isi "Nama Chapter" → klik "Tambah Chapter"
3. Chapter muncul di list dengan order=1 ✅

### S5: Add Lesson
1. `/admin/courses/[id]/edit?tab=chapters` → klik nama chapter
2. Isi form lesson (title + YouTube URL) → Save
3. Lesson muncul di sidebar `/learn/[slug]/[lessonSlug]` ✅

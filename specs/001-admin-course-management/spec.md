# Feature Specification: Admin Course Management (Full CRUD)

**Feature Branch**: `001-admin-course-management`

**Created**: 2025-06-15

**Status**: Draft

**Input**: Admin dapat mengelola kursus secara penuh — edit metadata kursus, hapus kursus, manage chapter (buat/edit/hapus/reorder), manage lesson per chapter (buat/edit/hapus/reorder), toggle publish/unpublish, dan upload thumbnail. Semua dari panel admin Next.js.

---

## User Scenarios & Testing

### User Story 1 — Edit & Delete Course (Priority: P1)

Admin dapat mengedit metadata kursus yang sudah ada (judul, deskripsi, thumbnail, level, harga) dan menghapus kursus beserta semua datanya.

**Why this priority**: Fitur paling mendasar untuk content management — tanpa ini admin tidak bisa memperbaiki data yang salah.

**Independent Test**: Admin buka `/admin/courses`, klik Edit di baris kursus, ubah judul, klik Save → kursus diupdate. Klik Delete → kursus hilang dari daftar.

**Acceptance Scenarios**:
1. **Given** admin di `/admin/courses`, **When** klik tombol Edit pada kursus, **Then** redirect ke `/admin/courses/[id]/edit` dengan form berisi data kursus.
2. **Given** form edit terbuka, **When** ubah field dan klik Save, **Then** data tersimpan dan redirect ke `/admin/courses` dengan notifikasi sukses.
3. **Given** admin di `/admin/courses`, **When** klik Delete dan konfirmasi dialog, **Then** kursus dihapus beserta chapters/lessons/enrollments.
4. **Given** slug tidak unik, **When** save, **Then** error message "Slug sudah digunakan".

---

### User Story 2 — Publish/Unpublish Toggle (Priority: P2)

Admin dapat mengubah status publish kursus langsung dari list maupun dari halaman edit.

**Why this priority**: Kontrol visibilitas kursus — kursus draft tidak boleh muncul di catalog publik.

**Independent Test**: Admin klik toggle Published di list → status berubah real-time tanpa full page reload.

**Acceptance Scenarios**:
1. **Given** kursus berstatus draft, **When** admin toggle ke Published, **Then** `published = true` tersimpan dan badge berubah jadi "Published".
2. **Given** kursus published, **When** toggle ke Unpublish, **Then** kursus hilang dari `/courses` (public catalog).

---

### User Story 3 — Chapter Management (Priority: P3)

Admin dapat menambah, mengedit, menghapus, dan mereorder chapter dalam sebuah kursus dari halaman edit kursus.

**Why this priority**: Struktur materi kursus — tanpa chapters, lesson tidak bisa diorganisir.

**Independent Test**: Di `/admin/courses/[id]/edit`, buka tab Chapters → tambah chapter baru → chapter muncul di list dengan order benar.

**Acceptance Scenarios**:
1. **Given** tab Chapters aktif, **When** klik "Tambah Chapter" dan isi form, **Then** chapter baru tersimpan dengan `order` incremental.
2. **Given** list chapters ada ≥2 item, **When** drag atau klik reorder, **Then** urutan tersimpan ke DB.
3. **Given** chapter ada, **When** klik Delete chapter, **Then** chapter dan semua lesson-nya terhapus.

---

### User Story 4 — Lesson Management (Priority: P4)

Admin dapat menambah, mengedit, menghapus lesson dalam sebuah chapter, termasuk set video URL, durasi, dan flag isFree.

**Why this priority**: Konten utama kursus — tanpa lesson management, kursus tidak bisa diberi materi.

**Independent Test**: Di `/admin/courses/[id]/chapters/[chapterId]`, tambah lesson dengan YouTube URL → lesson tersimpan dan muncul di list.

**Acceptance Scenarios**:
1. **Given** admin di lesson form, **When** isi title + videoUrl + duration + isFree lalu Save, **Then** lesson tersimpan dan muncul di sidebar kursus.
2. **Given** lesson ada, **When** edit videoUrl menjadi Vimeo URL, **Then** URL tersimpan dan VideoPlayer render dengan URL baru.
3. **Given** lesson ada, **When** delete, **Then** lesson hilang dari chapter dan progress user yang terkait terhapus.
4. **Given** isFree = true, **When** user belum enroll akses lesson, **Then** video tetap bisa diputar (tidak di-block).

---

## Functional Requirements

- FR-001: API `PUT /api/admin/courses/[id]` untuk update metadata kursus
- FR-002: API `DELETE /api/admin/courses/[id]` untuk hapus kursus + cascade
- FR-003: API `PATCH /api/admin/courses/[id]/publish` untuk toggle published
- FR-004: API `POST /api/admin/courses/[id]/chapters` untuk buat chapter
- FR-005: API `PUT /api/admin/courses/[id]/chapters/[chapterId]` untuk edit chapter
- FR-006: API `DELETE /api/admin/courses/[id]/chapters/[chapterId]` untuk hapus chapter
- FR-007: API `PATCH /api/admin/courses/[id]/chapters/reorder` untuk reorder chapters
- FR-008: API `POST /api/admin/courses/[id]/chapters/[chapterId]/lessons` untuk buat lesson
- FR-009: API `PUT /api/admin/courses/[id]/chapters/[chapterId]/lessons/[lessonId]` untuk edit lesson
- FR-010: API `DELETE /api/admin/courses/[id]/chapters/[chapterId]/lessons/[lessonId]` untuk hapus lesson
- FR-011: Halaman `/admin/courses/[id]/edit` — tabbed form: Metadata | Chapters | Lessons
- FR-012: Semua admin route memverifikasi role ADMIN
- FR-013: Konfirmasi dialog (Alert) sebelum delete kursus/chapter/lesson
- FR-014: Toast notification untuk sukses/error

## Success Criteria

- SC-001: Edit kursus berhasil dalam ≤ 2 klik dari list
- SC-002: Delete kursus cascade — tidak ada orphan data di DB
- SC-003: Publish toggle real-time (tanpa page reload)
- SC-004: Chapter reorder tersimpan dengan urutan benar
- SC-005: Lesson dengan `isFree = true` accessible tanpa enrollment
- SC-006: Semua form ada client-side validation (required fields, URL format)

## Key Entities

- `Course` — id, title, slug, description, thumbnail, price, level, published
- `Chapter` — id, courseId, title, order
- `Lesson` — id, chapterId, title, slug, videoUrl, duration, isFree, content, order
- `Progress` — cascade delete saat lesson dihapus
- `Enrollment` — cascade delete saat course dihapus

## Assumptions

1. Role check: `session.user.role === 'ADMIN'` — tidak ada multi-level admin
2. Thumbnail: URL string (bukan file upload), user paste URL Unsplash/CDN
3. Reorder: simple integer `order` field update, bukan drag-drop library
4. Toast: menggunakan `sonner` (sudah ada di shadcn b0) atau custom div

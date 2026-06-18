# Spec 002 — Admin Dashboard Stats, Users Management & Student Certificate

## User Scenarios

### P1 — Admin melihat statistik platform
- **US-01**: Sebagai Admin, saat membuka `/admin`, saya ingin melihat ringkasan: total users, total kursus, total enrollment, dan revenue (perkiraan)
- **US-02**: Sebagai Admin, saya ingin melihat kursus terpopuler (top 5 by enrollment)
- **US-03**: Sebagai Admin, saya ingin melihat user terbaru (last 5 registered)

**Acceptance Scenarios:**
- Dashboard load dalam < 1 detik
- Semua stats ter-update real-time dari DB
- Layout responsif di mobile dan desktop

### P2 — Admin mengelola Users
- **US-04**: Sebagai Admin, saya dapat melihat semua user terdaftar di `/admin/users` (tabel paginasi)
- **US-05**: Sebagai Admin, saya dapat toggle role user antara `USER` dan `ADMIN`
- **US-06**: Sebagai Admin, saya tidak dapat mengubah role diri sendiri (protect self)
- **US-07**: Sebagai Admin, saya dapat search user by name/email

**Acceptance Scenarios:**
- Tabel users menampilkan: avatar/initial, nama, email, role badge, tanggal daftar, jumlah enrollment
- Toggle role instan dengan optimistic UI
- Pencarian realtime (client-side filter)
- Admin tidak bisa self-demote

### P3 — Student mendapatkan Sertifikat
- **US-08**: Sebagai Student yang sudah menyelesaikan 100% kursus, saya bisa klik "Download Sertifikat" dari dashboard
- **US-09**: Sertifikat menampilkan: nama student, judul kursus, tanggal selesai, dan nomor sertifikat unik
- **US-10**: Sertifikat ter-generate sebagai halaman HTML yang bisa di-print/save-as-PDF lewat browser

**Acceptance Scenarios:**
- Tombol sertifikat hanya muncul jika progress = 100%
- URL sertifikat: `/certificate/[certificateId]` — bisa dibagikan
- Halaman sertifikat tidak butuh login (public shareable)
- Style rapi, printable (tanpa navbar/footer)

## Functional Requirements

- **FR-001**: Admin stats page aggregate: total users, courses (published), enrollments, top 5 courses
- **FR-002**: Admin users list dengan pagination (10/page) dan search
- **FR-003**: Admin dapat PATCH role user via API
- **FR-004**: Self-role-change forbidden (403)
- **FR-005**: Certificate model di DB: id, userId, courseId, completedAt, certificateNumber (unik)
- **FR-006**: Certificate auto-created saat progress mencapai 100% (trigger di MarkCompleteButton)
- **FR-007**: Public certificate page: `/certificate/[id]` tanpa auth
- **FR-008**: Dashboard menampilkan tombol "Download Sertifikat" jika ada certificate record

## Key Entities
- `Certificate`: id, userId, courseId, completedAt, certificateNumber
- `User` (extended): + role toggle endpoint

## Success Criteria
- Admin `/admin` → stats ter-render (bukan placeholder)
- Admin `/admin/users` → list + search + role toggle berfungsi
- Student 100% kursus → tombol sertifikat muncul → halaman certificate ter-render
- Zero console errors pada semua halaman baru

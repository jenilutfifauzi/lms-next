# Tasks — 002 Admin Dashboard, Users, Certificate

## Phase 1 — Schema & Migration (prerequisite semua fase)

- [ ] **T-001** Update `prisma/schema.prisma` — tambah model `Certificate` + relasi User, Course
- [ ] **T-002** Run `prisma db push` → sync ke PostgreSQL
- [ ] **T-003** Run `prisma generate` → update Prisma Client

## Phase 2 — Admin Dashboard Stats

- [ ] **T-004** Buat `app/(admin)/admin/_components/StatCard.tsx` — menerima props: icon, label, value, description, color
- [ ] **T-005** Replace `app/(admin)/admin/page.tsx` dengan stats dashboard (Server Component):
  - Query `db.user.count()`, `db.course.count({ published: true })`, `db.enrollment.count()`
  - Top 5 courses: `orderBy: { enrollments: { _count: 'desc' } }, take: 5`
  - Last 5 users: `orderBy: { createdAt: 'desc' }, take: 5`
- [ ] **T-006** Verifikasi `/admin` → 4 stat cards + 2 tabel muncul

## Phase 3 — Admin Users Management

- [ ] **T-007** Buat `app/api/admin/users/route.ts` — GET list users + enrollment count, paginasi
- [ ] **T-008** Buat `app/api/admin/users/[userId]/route.ts` — PATCH role (admin-only + self-protect)
- [ ] **T-009** Buat `app/(admin)/admin/users/_components/UsersTable.tsx` — client component:
  - Search input (filter by name/email)
  - Tabel: Avatar initial, nama, email, badge role, tgl daftar, enrollment count
  - Toggle role button + optimistic update
- [ ] **T-010** Buat `app/(admin)/admin/users/page.tsx` — server component: fetch semua users, render `<UsersTable />`
- [ ] **T-011** Update `AdminSidebarNav.tsx` — pastikan "Pengguna" link ke `/admin/users` (sudah ada? verifikasi)
- [ ] **T-012** Verifikasi role toggle berfungsi + self-change → error toast

## Phase 4 — Certificate System

- [ ] **T-013** Update `app/api/progress/route.ts` — setelah upsert progress, cek completion 100% → auto-create Certificate dengan `certificateNumber = "CERT-" + year + "-" + randomAlphanumeric(8)`
- [ ] **T-014** Buat `app/api/certificate/[id]/route.ts` — GET public validate
- [ ] **T-015** Buat `app/(certificate)/layout.tsx` — minimal layout (no Navbar/Footer, print-safe)
- [ ] **T-016** Buat `app/(certificate)/certificate/[id]/page.tsx` — tampilan sertifikat:
  - Logo/Judul "Sertifikat Kelulusan"
  - Nama student, judul kursus, tanggal selesai, cert number
  - Tombol "Print / Save as PDF" (`window.print()`)
  - Print CSS: sembunyikan tombol, full page
- [ ] **T-017** Update `app/(member)/dashboard/page.tsx` — query Certificate records user, tampilkan tombol "Download Sertifikat" di course card jika cert ada
- [ ] **T-018** Verifikasi full flow: mark all lessons → cert dibuat → tombol muncul di dashboard → halaman cert tampil public

## Phase 5 — Polish & Verify

- [ ] **T-019** Dev server restart bersih — zero console errors semua halaman baru
- [ ] **T-020** Smoke test: login admin → `/admin` stats ✓ → `/admin/users` ✓ → toggle role ✓
- [ ] **T-021** Smoke test: login student → learn semua lesson → dashboard cert muncul → `/certificate/[id]` public ✓

## Dependency Graph
```
T-001 → T-002 → T-003 → T-013 (cert auto-create)
T-003 → T-004, T-005, T-007, T-008, T-009, T-010, T-015, T-016 (semua pakai db.certificate)
T-004 → T-005 (StatCard dipakai di admin page)
T-007 → T-009, T-010 (API tersedia sebelum UI)
T-008 → T-009 (PATCH API tersedia sebelum toggle UI)
T-013 → T-017 (cert record dibuat sebelum dashboard query)
T-015 → T-016 (layout sebelum page)
```

## Total: 21 tasks, 5 phases

# Plan — 002 Admin Dashboard, Users, Certificate

## Tech Context
- **Stack**: Next.js 16.2.6, Prisma v7 + PrismaAdapter(PrismaPg), NextAuth v5
- **UI**: shadcn/ui preset b0, Tailwind v4, Lucide icons
- **DB**: PostgreSQL via `db` singleton (`apps/web/lib/db.ts`)
- **Auth**: `await auth()` dari `@/lib/auth`, role check `session.user.role !== 'ADMIN'`
- **Certificate number**: `nanoid` package (sudah di node_modules via forum code) → format `CERT-YYYY-XXXXXXXX`
- **Print CSS**: `@media print` via Tailwind `print:hidden` utilities

## Project Structure (new files)

```
apps/web/
├── prisma/
│   └── schema.prisma              (+ Certificate model)
├── app/
│   ├── (admin)/
│   │   ├── admin/
│   │   │   ├── page.tsx           ← REPLACE placeholder dengan stats dashboard
│   │   │   ├── _components/
│   │   │   │   └── StatCard.tsx   ← NEW: stat card component
│   │   │   └── users/
│   │   │       ├── page.tsx       ← NEW: admin users list (server)
│   │   │       └── _components/
│   │   │           └── UsersTable.tsx  ← NEW: client component (search + toggle)
│   ├── (certificate)/
│   │   └── certificate/
│   │       └── [id]/
│   │           └── page.tsx       ← NEW: public certificate page
│   ├── (member)/
│   │   └── dashboard/
│   │       └── page.tsx           ← UPDATE: tambah cert button jika 100%
│   └── api/
│       ├── admin/
│       │   └── users/
│       │       ├── route.ts       ← NEW: GET list users
│       │       └── [userId]/
│       │           └── route.ts   ← NEW: PATCH role
│       ├── certificate/
│       │   └── [id]/
│       │       └── route.ts       ← NEW: GET validate cert
│       └── progress/
│           └── route.ts           ← UPDATE: tambah auto-cert logic
```

## Phase Breakdown

### Phase 1 — Prisma Schema + Migration
1. Update schema.prisma: tambah `Certificate` model + relasi ke User dan Course
2. Run `prisma db push`
3. Run `prisma generate`

### Phase 2 — Admin Dashboard Stats
1. Buat `StatCard.tsx` — reusable stat card (icon, label, value, description)
2. Replace `app/(admin)/admin/page.tsx` dengan stats dashboard
   - Aggregate queries: userCount, publishedCourseCount, totalEnrollments
   - Top 5 courses by enrollment
   - Last 5 registered users
3. Update `AdminSidebarNav.tsx` — tambah "Pengguna" nav item yang sudah ada → pastikan link ke `/admin/users`

### Phase 3 — Admin Users Management
1. Buat `GET /api/admin/users/route.ts`
2. Buat `PATCH /api/admin/users/[userId]/route.ts` (role toggle + self-protection)
3. Buat `UsersTable.tsx` — client component: search input, tabel user, badge role, toggle button
4. Buat `app/(admin)/admin/users/page.tsx` — server component wrapper

### Phase 4 — Certificate System
1. Update `app/api/progress/route.ts` — tambah auto-cert logic setelah progress 100%
2. Buat `GET /api/certificate/[id]/route.ts`
3. Buat `app/(certificate)/certificate/[id]/page.tsx` — halaman public, print-friendly
4. Buat `app/(certificate)/layout.tsx` — minimal layout tanpa Navbar
5. Update `app/(member)/dashboard/page.tsx` — tampilkan tombol sertifikat jika cert ada

## Verification Checkpoints
- [ ] `prisma db push` sukses tanpa error
- [ ] `/admin` → stats muncul (bukan "coming soon")
- [ ] `/admin/users` → list user muncul
- [ ] Role toggle berhasil + badge update instan
- [ ] Self-role-change → toast error muncul
- [ ] Mark 100% lesson → Certificate record dibuat di DB
- [ ] `/certificate/[id]` → halaman muncul tanpa login
- [ ] Dashboard student 100% → tombol "Download Sertifikat" muncul

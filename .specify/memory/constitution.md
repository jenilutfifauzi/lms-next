<!-- Sync Impact Report v1.0.0 → v1.0.0
  - Files updated: constitution.md (initial)
  - No amendments; first creation
-->
# Course LMS Constitution

## Core Principles

### I. Component Reuse First
shadcn/ui components dari `@workspace/ui/components/*` MUST digunakan bila tersedia.
Jika tidak ada, gunakan HTML biasa — **dilarang** impor dari `@shadcn/ui` langsung.
Rasional: Monorepo workspace rule; konsistensi di seluruh app.

### II. Server-First, Client Where Needed
Data fetching MUST dilakukan di Server Component (`async` page/layout).
`'use client'` ONLY boleh untuk: interaktivitas (button handler, state, form), ReactPlayer, komponen animasi.
Rasional: Performa & SEO optimal; menghindari waterfall.

### III. Auth & Role Guard
Setiap protected route MUST menggunakan `auth()` dari `@/lib/auth` di server component, atau `getToken` dari `next-auth/jwt` di middleware.
Admin routes (`/admin/*`) MUST memverifikasi `session.user.role === 'ADMIN'`.
Rasional: Keamanan — akses data tanpa guard adalah critical bug.

### IV. Database via Prisma v7 + PrismaPg
Semua query database MUST melalui `db` dari `@/lib/db`.
`db` menggunakan `PrismaPg` adapter dengan `DATABASE_URL` dari `.env`.
**Dilarang**: query raw SQL di luar Prisma; instantiate PrismaClient baru di luar `lib/db.ts`.
Rasional: Single connection pool; adapter pattern wajib di Prisma v7.

### V. Type Safety & No `any`
TypeScript `any` MUST NOT digunakan. Selalu definisikan tipe eksplisit atau gunakan inference.
Props komponen MUST memiliki `type` atau `interface` definition.
Rasional: Bug prevention; maintainability.

### VI. CardFooter Ban untuk Course Cards
`CardFooter` dari shadcn/ui TIDAK BOLEH digunakan untuk course cards karena `bg-muted/50` + `border-t` membuat visual split yang tidak diinginkan.
Gunakan `div` biasa sebagai pengganti.

## Tech Stack

**Framework**: Next.js 16.2.6 (App Router)
**UI**: shadcn/ui preset b0 via `@workspace/ui`
**Database**: PostgreSQL (Docker port 5433, container `lms-postgres`)
**ORM**: Prisma v7 + `@prisma/adapter-pg`
**Auth**: NextAuth v5 (credentials provider)
**State**: Zustand (client-side global state)
**Video**: react-player (YouTube/Vimeo embed)
**Monorepo**: Turborepo + pnpm workspaces

## Development Workflow

1. Feature di spec terlebih dahulu → plan → tasks → implement
2. Setiap page baru harus dilengkapi `export const metadata`
3. API route MUST return typed `NextResponse.json()`
4. Setiap perubahan schema Prisma MUST diikuti dengan `prisma migrate dev`
5. Dev server: port 3002; DB: port 5433

## Governance

Prinsip di atas berlaku untuk semua kontribusi ke monorepo `course-lms-app`.
Pelanggaran terhadap prinsip I–VI dianggap blocking issue dan MUST diperbaiki sebelum merge.
Amendment membutuhkan update dokumen ini dengan increment versi.

**Version**: 1.0.0 | **Ratified**: 2025-06-15 | **Last Amended**: 2025-06-15

# Plan: Forum / Diskusi

**Feature**: 002-forum | **Date**: 2025-06-16

---

## Tech Context

| Item | Value |
|------|-------|
| Framework | Next.js 16.2.6 App Router |
| UI | shadcn/ui via `@workspace/ui` |
| DB | PostgreSQL + Prisma v7 + PrismaPg |
| Auth | NextAuth v5 — `auth()` di server, session di client |
| State | Zustand (like toggle optimistic state) |
| Monorepo | Turborepo, root: `/home/jenlut/PROJECT/course-lms-app/course-lms` |

---

## Architecture

```
apps/web/
├── app/
│   ├── (public)/
│   │   └── forum/
│   │       ├── page.tsx                        # Forum list (Server Component)
│   │       ├── new/
│   │       │   └── page.tsx                    # Create thread form
│   │       └── [slug]/
│   │           └── page.tsx                    # Thread detail (Server Component)
│   └── api/
│       └── forum/
│           ├── threads/
│           │   ├── route.ts                    # GET list, POST create
│           │   └── [slug]/
│           │       ├── route.ts                # GET detail, DELETE
│           │       ├── pin/
│           │       │   └── route.ts            # PATCH pin (admin)
│           │       ├── replies/
│           │       │   └── route.ts            # POST reply
│           │       └── like/
│           │           └── route.ts            # POST toggle like thread
│           └── replies/
│               └── [replyId]/
│                   ├── route.ts                # DELETE reply
│                   └── like/
│                       └── route.ts            # POST toggle like reply
└── components/
    └── forum/
        ├── ThreadCard.tsx                      # Card di list page
        ├── ThreadForm.tsx                      # Create thread form (client)
        ├── ReplyList.tsx                       # List replies + nested
        ├── ReplyForm.tsx                       # Form tambah reply (client)
        ├── LikeButton.tsx                      # Toggle like (client, optimistic)
        ├── CategoryBadge.tsx                   # Badge warna per kategori
        └── DeleteButton.tsx                    # Hapus thread/reply dengan confirm
```

---

## DB Schema Delta

Tambahkan ke `prisma/schema.prisma`:
- enum `ForumCategory`
- model `Thread`
- model `Reply`
- model `ThreadLike`
- model `ReplyLike`
- relasi balik di model `User`

Migration: `prisma migrate dev --name add-forum`

---

## Phase Breakdown

### Phase 1 — Schema & Migration (estimasi: 10 menit)
1. Update `prisma/schema.prisma` — tambah 4 model + 1 enum
2. Update `User` model — tambah relasi balik
3. Jalankan `prisma migrate dev --name add-forum`
4. Generate Prisma client

### Phase 2 — API Routes (estimasi: 20 menit)
1. `GET /api/forum/threads` — list + pagination + filter
2. `POST /api/forum/threads` — create + slug gen
3. `GET /api/forum/threads/[slug]` — detail + replies nested
4. `DELETE /api/forum/threads/[slug]` — hapus (auth guard)
5. `PATCH /api/forum/threads/[slug]/pin` — toggle pin (admin)
6. `POST /api/forum/threads/[slug]/replies` — tambah reply
7. `DELETE /api/forum/replies/[replyId]` — hapus reply
8. `POST /api/forum/threads/[slug]/like` — toggle like thread
9. `POST /api/forum/replies/[replyId]/like` — toggle like reply

### Phase 3 — UI Components (estimasi: 30 menit)
1. `CategoryBadge.tsx` — badge warna per kategori
2. `ThreadCard.tsx` — card di list
3. `LikeButton.tsx` — toggle like, optimistic update
4. `DeleteButton.tsx` — confirm dialog + delete action
5. `ThreadForm.tsx` — form create thread
6. `ReplyForm.tsx` — form reply
7. `ReplyList.tsx` — list replies nested

### Phase 4 — Pages (estimasi: 20 menit)
1. `app/(public)/forum/page.tsx` — list thread, filter kategori, pagination
2. `app/(public)/forum/new/page.tsx` — halaman create thread
3. `app/(public)/forum/[slug]/page.tsx` — detail thread + replies

---

## Key Constraints (dari Constitution)

- ✅ Semua data fetch di Server Component
- ✅ `'use client'` hanya untuk: ThreadForm, ReplyForm, LikeButton, DeleteButton
- ✅ DB hanya via `db` dari `@/lib/db`
- ✅ Auth via `auth()` dari `@/lib/auth`
- ✅ Komponen UI dari `@workspace/ui/components/*`
- ✅ No `any` TypeScript

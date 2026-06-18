# Tasks: Forum / Diskusi

**Feature**: 002-forum | **Total**: 27 tasks

---

## Phase 1 — Schema & Migration

| ID | Task | Parallel | Dependencies |
|----|------|----------|--------------|
| T001 | Tambah enum `ForumCategory` ke `schema.prisma` | — | — |
| T002 | Tambah model `Thread` ke `schema.prisma` | — | T001 |
| T003 | Tambah model `Reply` ke `schema.prisma` | — | T002 |
| T004 | Tambah model `ThreadLike` ke `schema.prisma` | — | T002 |
| T005 | Tambah model `ReplyLike` ke `schema.prisma` | — | T003 |
| T006 | Update model `User` — tambah relasi balik forum | — | T004, T005 |
| T007 | Jalankan `prisma migrate dev --name add-forum` | — | T006 |
| T008 | Verify tabel terbuat di DB | — | T007 |

**Checkpoint P1**: `SELECT table_name FROM information_schema.tables WHERE table_name IN ('Thread','Reply','ThreadLike','ReplyLike')` → 4 rows

---

## Phase 2 — API Routes

| ID | Task | Parallel | Dependencies |
|----|------|----------|--------------|
| T009 | Buat `lib/forum.ts` — helper `generateSlug()` | — | T007 |
| T010 | `GET /api/forum/threads/route.ts` — list + pagination + filter | [P] | T009 |
| T011 | `POST /api/forum/threads/route.ts` — create thread | [P] | T009 |
| T012 | `GET /api/forum/threads/[slug]/route.ts` — detail + replies nested | [P] | T009 |
| T013 | `DELETE /api/forum/threads/[slug]/route.ts` — hapus thread | [P] | T009 |
| T014 | `PATCH /api/forum/threads/[slug]/pin/route.ts` — toggle pin | [P] | T009 |
| T015 | `POST /api/forum/threads/[slug]/replies/route.ts` — tambah reply | [P] | T009 |
| T016 | `DELETE /api/forum/replies/[replyId]/route.ts` — hapus reply | [P] | T009 |
| T017 | `POST /api/forum/threads/[slug]/like/route.ts` — toggle like thread | [P] | T009 |
| T018 | `POST /api/forum/replies/[replyId]/like/route.ts` — toggle like reply | [P] | T009 |

**Checkpoint P2**: Test semua endpoint via `curl` — semua return expected status codes

---

## Phase 3 — UI Components

| ID | Task | Parallel | Dependencies |
|----|------|----------|--------------|
| T019 | `components/forum/CategoryBadge.tsx` | [P] | — |
| T020 | `components/forum/ThreadCard.tsx` | [P] | T019 |
| T021 | `components/forum/LikeButton.tsx` — optimistic update | [P] | — |
| T022 | `components/forum/DeleteButton.tsx` — AlertDialog confirm | [P] | — |
| T023 | `components/forum/ThreadForm.tsx` — create thread client form | [P] | T019 |
| T024 | `components/forum/ReplyForm.tsx` — reply client form | [P] | — |
| T025 | `components/forum/ReplyList.tsx` — nested replies render | — | T021, T022, T024 |

**Checkpoint P3**: Import setiap komponen di test page → no TypeScript errors

---

## Phase 4 — Pages

| ID | Task | Parallel | Dependencies |
|----|------|----------|--------------|
| T026 | `app/(public)/forum/page.tsx` — list thread + filter + pagination | — | T020, T025 |
| T027 | `app/(public)/forum/new/page.tsx` — halaman buat thread | — | T023 |
| T028 | `app/(public)/forum/[slug]/page.tsx` — detail thread + replies | — | T025 |

**Checkpoint P4**: 
- `/forum` load 200 ✅
- `/forum/new` — create thread → redirect ke `/forum/[slug]` ✅
- `/forum/[slug]` — reply + like berfungsi ✅

---

## Dependency Graph

```
T001 → T002 → T003 → T005
              T004 ──────→ T006 → T007 → T008
                                       → T009 → T010-T018 (parallel)
T019 → T020 → T026
T021 ──→ T025 → T026, T028
T022 ──→ T025
T024 ──→ T025
T023 → T027
```

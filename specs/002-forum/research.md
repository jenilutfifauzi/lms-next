# Research: Forum / Diskusi

**Feature**: 002-forum | **Date**: 2025-06-16

---

## Decision Log

### DEC-001 — Nested Reply: 1-Level vs Infinite
**Keputusan**: 1-level nested (reply ke thread, atau reply ke reply — tidak lebih dalam)  
**Alasan**:
- Infinite nesting kompleks di DB (closure table / adjacency list) dan UI
- Platform LMS seperti Udemy/Coursera pakai 1-level: thread → replies → sub-replies
- Cukup untuk use case diskusi kursus  
**Alternatif ditolak**: Infinite nesting (over-engineering untuk scope ini)

### DEC-002 — Real-time vs Polling vs Static
**Keputusan**: Server Components + router.refresh() setelah mutasi  
**Alasan**:
- WebSocket (Pusher/Ably) menambah dependency dan cost
- Next.js App Router `router.refresh()` re-fetch server component tanpa full reload
- Cukup untuk volume diskusi LMS  
**Alternatif ditolak**: WebSocket (overkill), polling interval (boros request)

### DEC-003 — Like Architecture: Counter Column vs Join Table
**Keputusan**: Join table (`ThreadLike`, `ReplyLike`) dengan composite unique key  
**Alasan**:
- Join table mencegah double-like di DB level (unique constraint)
- Bisa query "apakah user ini sudah like?" dengan efisien
- Atomic toggle via `upsert` + `delete`  
**Alternatif ditolak**: Counter column (tidak bisa cek per-user, race condition)

### DEC-004 — Slug Generation
**Keputusan**: `title → kebab-case + timestamp suffix jika collision`  
**Alasan**:
- Slug readable untuk SEO dan sharing
- Timestamp suffix (`-1234567890`) garantikan uniqueness tanpa retry loop  
**Library**: custom function (tidak butuh library eksternal)

### DEC-005 — Rich Text Editor
**Keputusan**: `<textarea>` biasa, render dengan `whitespace-pre-wrap`  
**Alasan**:
- WYSIWYG editor (Tiptap, Quill) menambah bundle size signifikan
- Scope LMS tidak butuh formatting kompleks
- Bisa upgrade ke Tiptap di fase berikutnya  
**Alternatif ditolak**: Tiptap (overkill untuk MVP), markdown (perlu parser)

### DEC-006 — Category: Enum vs String
**Keputusan**: Prisma enum `ForumCategory { GENERAL QUESTION DISCUSSION ANNOUNCEMENT }`  
**Alasan**:
- Type-safe di TypeScript
- DB-level constraint
- Mudah filter di query  
**Alternatif ditolak**: string bebas (tidak ada constraint, typo risk)

### DEC-007 — Pagination: Cursor vs Offset
**Keputusan**: Offset pagination (`skip`/`take`) dengan page param  
**Alasan**:
- Simpler implementation
- Thread forum tidak sepopuler social feed (data tidak berubah terlalu cepat)
- UI pagination klasik (halaman 1, 2, 3) lebih familiar untuk user LMS  
**Alternatif ditolak**: Cursor pagination (lebih kompleks, untuk infinite scroll)

### DEC-008 — Pin Thread Storage
**Keputusan**: `isPinned: Boolean` field di Thread model  
**Alasan**:
- Simple boolean toggle
- Query `orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }]` handle sorting otomatis  
**Alternatif ditolak**: Separate pin table (over-engineering)

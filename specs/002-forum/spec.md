# Spec: Forum / Diskusi

**Version**: 1.0.0 | **Feature**: 002-forum | **Status**: Draft

---

## User Scenarios

### US-001 — Melihat Daftar Thread Forum (P1)
**Sebagai** student yang login,  
**Saya ingin** melihat daftar thread diskusi di `/forum`,  
**Agar** saya bisa mengikuti diskusi yang relevan dengan kursus.

**Acceptance Scenarios:**
- [ ] Halaman `/forum` menampilkan daftar thread dengan judul, author, kategori, jumlah reply, jumlah like, dan waktu post
- [ ] Thread diurutkan berdasarkan waktu terbaru (default)
- [ ] Thread bisa difilter berdasarkan kategori (GENERAL, QUESTION, DISCUSSION, ANNOUNCEMENT)
- [ ] User yang belum login bisa melihat daftar thread (public read)
- [ ] Pagination tersedia (10 thread per halaman)

### US-002 — Membaca Detail Thread (P1)
**Sebagai** visitor (login maupun tidak),  
**Saya ingin** membuka thread dan membaca semua reply-nya,  
**Agar** saya mendapatkan informasi dari diskusi tersebut.

**Acceptance Scenarios:**
- [ ] Halaman `/forum/[slug]` menampilkan isi thread lengkap
- [ ] Semua reply tampil terurut dari terlama ke terbaru
- [ ] Reply nested (reply ke reply) 1 level deep
- [ ] Jumlah like ditampilkan di thread maupun setiap reply
- [ ] User yang belum login melihat tombol "Login untuk membalas"

### US-003 — Membuat Thread Baru (P1)
**Sebagai** student yang login,  
**Saya ingin** membuat thread diskusi baru,  
**Agar** saya bisa bertanya atau berdiskusi dengan komunitas.

**Acceptance Scenarios:**
- [ ] Tombol "Buat Thread" hanya muncul jika sudah login
- [ ] Form memiliki field: judul, konten (rich text sederhana), kategori
- [ ] Setelah submit, redirect ke halaman detail thread yang baru dibuat
- [ ] Validasi: judul minimal 5 karakter, konten minimal 20 karakter
- [ ] Slug di-generate otomatis dari judul (unique)

### US-004 — Membalas Thread (P2)
**Sebagai** student yang login,  
**Saya ingin** membalas thread atau reply lain,  
**Agar** saya bisa berpartisipasi dalam diskusi.

**Acceptance Scenarios:**
- [ ] Form reply tersedia di bawah konten thread
- [ ] Reply bisa ditujukan ke reply lain (parentId) — 1 level nested
- [ ] Setelah submit reply, halaman di-refresh menampilkan reply baru
- [ ] Validasi: konten reply minimal 5 karakter

### US-005 — Like Thread & Reply (P2)
**Sebagai** student yang login,  
**Saya ingin** menyukai thread atau reply,  
**Agar** saya bisa menunjukkan apresiasi terhadap konten yang berguna.

**Acceptance Scenarios:**
- [ ] Tombol like tersedia di thread dan setiap reply
- [ ] Like bersifat toggle (klik lagi = unlike)
- [ ] Jumlah like update secara real-time (optimistic update)
- [ ] User yang belum login tidak bisa like (tombol disabled + tooltip)

### US-006 — Menghapus Thread/Reply Sendiri (P3)
**Sebagai** author thread/reply,  
**Saya ingin** menghapus konten yang saya buat,  
**Agar** saya bisa mengelola partisipasi saya di forum.

**Acceptance Scenarios:**
- [ ] Tombol hapus hanya muncul untuk author atau ADMIN
- [ ] Konfirmasi dialog sebelum hapus
- [ ] Thread dihapus beserta semua reply-nya (cascade)
- [ ] Reply dihapus, thread tetap ada

### US-007 — Admin Moderasi (P3)
**Sebagai** admin,  
**Saya ingin** menghapus thread/reply apapun,  
**Agar** saya bisa menjaga kualitas konten forum.

**Acceptance Scenarios:**
- [ ] Admin bisa hapus thread/reply milik siapapun
- [ ] Admin bisa pin thread (tampil di atas list)

---

## Functional Requirements

| ID | Requirement |
|----|-------------|
| FR-001 | Thread memiliki field: title, slug, content, category, isPinned, authorId |
| FR-002 | Reply memiliki field: content, authorId, threadId, parentId (nullable) |
| FR-003 | Like tersedia untuk Thread (ThreadLike) dan Reply (ReplyLike) |
| FR-004 | Slug thread di-generate dari title (kebab-case, unique suffix jika collision) |
| FR-005 | Pagination thread: 10 per halaman via query param `?page=N` |
| FR-006 | Filter thread by kategori via query param `?category=QUESTION` |
| FR-007 | Auth guard: create/reply/like memerlukan session aktif |
| FR-008 | Delete guard: hanya author atau ADMIN yang bisa hapus |
| FR-009 | Thread list menampilkan `_count.replies` dan `_count.likes` |
| FR-010 | Reply list include author name + avatar initial |
| FR-011 | Pin thread: hanya ADMIN; tampil di atas list tanpa terpengaruh sort |
| FR-012 | Kategori: GENERAL, QUESTION, DISCUSSION, ANNOUNCEMENT |

---

## Key Entities

- **Thread** — topik diskusi utama
- **Reply** — balasan ke thread atau reply lain (1-level nest)
- **ThreadLike** — user menyukai thread
- **ReplyLike** — user menyukai reply

---

## Success Criteria

1. `/forum` load < 2s dengan 100 thread
2. Create thread → redirect ke detail dalam < 1s
3. Like toggle optimistic (UI update sebelum server response)
4. Mobile responsive (list + detail)
5. Zero hydration errors di console

---

## Assumptions

- Tidak ada real-time WebSocket (refresh manual atau server re-fetch)
- Rich text = textarea biasa (bukan WYSIWYG editor)
- Avatar = initial huruf pertama nama user (bukan upload foto)
- Search thread tidak termasuk scope (fase berikutnya)
- Notifikasi email tidak termasuk scope

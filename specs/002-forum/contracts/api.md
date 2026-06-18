# API Contracts: Forum / Diskusi

**Feature**: 002-forum

---

## Thread Endpoints

### GET /api/forum/threads
Ambil daftar thread dengan pagination & filter.

**Auth**: Public (tidak perlu login)

**Query Params:**
```
page?: number      (default: 1)
category?: ForumCategory
```

**Response 200:**
```json
{
  "threads": [
    {
      "id": "clx...",
      "title": "Bagaimana cara kerja useState?",
      "slug": "bagaimana-cara-kerja-usestate",
      "category": "QUESTION",
      "isPinned": false,
      "createdAt": "2025-06-16T10:00:00Z",
      "author": { "id": "clx...", "name": "Budi" },
      "_count": { "replies": 5, "likes": 12 }
    }
  ],
  "total": 42,
  "page": 1,
  "totalPages": 5
}
```

---

### POST /api/forum/threads
Buat thread baru.

**Auth**: 🔒 Required (session aktif)

**Request Body:**
```json
{
  "title": "Bagaimana cara kerja useState?",
  "content": "Saya bingung dengan...",
  "category": "QUESTION"
}
```

**Response 201:**
```json
{
  "id": "clx...",
  "slug": "bagaimana-cara-kerja-usestate"
}
```

**Errors:**
- `400` — validasi gagal (title < 5, content < 20)
- `401` — tidak login

---

### GET /api/forum/threads/[slug]
Ambil detail thread + replies.

**Auth**: Public

**Response 200:**
```json
{
  "id": "clx...",
  "title": "...",
  "slug": "...",
  "content": "...",
  "category": "QUESTION",
  "isPinned": false,
  "createdAt": "...",
  "author": { "id": "...", "name": "Budi" },
  "_count": { "likes": 12 },
  "userLiked": true,
  "replies": [
    {
      "id": "clx...",
      "content": "...",
      "createdAt": "...",
      "author": { "id": "...", "name": "Siti" },
      "parentId": null,
      "_count": { "likes": 3 },
      "userLiked": false,
      "children": [...]
    }
  ]
}
```

---

### DELETE /api/forum/threads/[slug]
Hapus thread.

**Auth**: 🔒 Required (author atau ADMIN)

**Response 200:**
```json
{ "success": true }
```

**Errors:**
- `401` — tidak login
- `403` — bukan author dan bukan ADMIN
- `404` — thread tidak ditemukan

---

### PATCH /api/forum/threads/[slug]/pin
Toggle pin thread (ADMIN only).

**Auth**: 🔒 Required (ADMIN)

**Response 200:**
```json
{ "isPinned": true }
```

---

## Reply Endpoints

### POST /api/forum/threads/[slug]/replies
Tambah reply ke thread.

**Auth**: 🔒 Required

**Request Body:**
```json
{
  "content": "Menurut saya...",
  "parentId": null
}
```

**Response 201:**
```json
{
  "id": "clx...",
  "content": "...",
  "createdAt": "...",
  "author": { "id": "...", "name": "Budi" }
}
```

**Errors:**
- `400` — content < 5 chars
- `401` — tidak login

---

### DELETE /api/forum/replies/[replyId]
Hapus reply.

**Auth**: 🔒 Required (author atau ADMIN)

**Response 200:**
```json
{ "success": true }
```

---

## Like Endpoints

### POST /api/forum/threads/[slug]/like
Toggle like pada thread.

**Auth**: 🔒 Required

**Response 200:**
```json
{ "liked": true, "count": 13 }
```

---

### POST /api/forum/replies/[replyId]/like
Toggle like pada reply.

**Auth**: 🔒 Required

**Response 200:**
```json
{ "liked": true, "count": 4 }
```

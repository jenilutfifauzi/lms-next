# API Contracts — 002 Admin Dashboard, Users, Certificate

## Admin Users API

### GET /api/admin/users
Daftar semua user (paginasi)

**Auth**: ADMIN required

**Query Params:**
```
page?: number (default: 1)
limit?: number (default: 10)
```

**Response 200:**
```json
{
  "users": [
    {
      "id": "clxxx",
      "name": "Budi Santoso",
      "email": "budi@example.com",
      "role": "USER",
      "createdAt": "2026-06-01T00:00:00Z",
      "_count": { "enrollments": 3 }
    }
  ],
  "total": 42,
  "page": 1,
  "totalPages": 5
}
```

---

### PATCH /api/admin/users/[userId]
Toggle role user

**Auth**: ADMIN required

**Request Body:**
```json
{ "role": "ADMIN" | "USER" }
```

**Response 200:**
```json
{ "id": "clxxx", "role": "ADMIN" }
```

**Response 403** (self-change attempt):
```json
{ "error": "Cannot change your own role" }
```

---

## Certificate API

### POST /api/progress (update — tambah cert logic)
Saat progress mencapai 100%, auto-create Certificate.

**Existing**: Mark lesson complete  
**Addition**: After upsert progress, check `completedCount === totalLessons`. Jika ya:
- `db.certificate.upsert({ where: { userId_courseId }, create: { certificateNumber: "CERT-2026-XXXXXXXX", ... } })`
- Tidak throw error jika sudah ada (upsert = idempotent)

---

### GET /api/certificate/[id]
Cek validitas sertifikat (public, no auth)

**Response 200:**
```json
{
  "certificateNumber": "CERT-2026-A3BX9KPQ",
  "studentName": "Budi Santoso",
  "courseTitle": "React untuk Pemula",
  "completedAt": "2026-06-16T10:00:00Z"
}
```

**Response 404**: Certificate tidak ditemukan

---

## Pages (tidak via API)

### GET /admin — Admin Dashboard
- Server Component, query DB langsung
- Stats: userCount, courseCount, enrollmentCount, top5Courses, last5Users

### GET /admin/users — Admin Users List  
- Server Component: fetch semua user + enrollment count
- Client Component: search filter + role toggle

### GET /certificate/[id] — Public Certificate Page
- Server Component, no auth required
- Layout: standalone (tanpa Navbar/Footer)
- Print CSS: `@media print { header, footer { display: none } }`

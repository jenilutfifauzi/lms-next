# API Contracts: Admin Course Management

All endpoints require `session.user.role === 'ADMIN'` (verified server-side).

---

## Course Endpoints

### PUT /api/admin/courses/[id]
Update course metadata.

**Request Body:**
```json
{
  "title": "string (required)",
  "slug": "string (required, unique)",
  "description": "string (required)",
  "thumbnail": "string | null",
  "price": "number",
  "level": "Beginner | Intermediate | Advanced",
  "published": "boolean"
}
```
**Response 200:** `{ id, title, slug, ... }`
**Response 400:** `{ error: "title, slug, description required" }`
**Response 409:** `{ error: "Slug sudah digunakan" }`

---

### DELETE /api/admin/courses/[id]
Delete course + cascade (chapters, lessons, progress, enrollments).

**Response 200:** `{ success: true }`
**Response 404:** `{ error: "Course not found" }`

---

### PATCH /api/admin/courses/[id]/publish
Toggle published status.

**Request Body:** `{ published: boolean }`
**Response 200:** `{ id, published: boolean }`

---

## Chapter Endpoints

### POST /api/admin/courses/[id]/chapters
Create new chapter.

**Request Body:** `{ title: string }`
**Response 201:** `{ id, title, order, courseId }`

---

### PUT /api/admin/courses/[id]/chapters/[chapterId]
Update chapter title.

**Request Body:** `{ title: string }`
**Response 200:** `{ id, title, order }`

---

### DELETE /api/admin/courses/[id]/chapters/[chapterId]
Delete chapter + lessons + progress cascade.

**Response 200:** `{ success: true }`

---

### PATCH /api/admin/courses/[id]/chapters/reorder
Reorder chapters.

**Request Body:** `{ chapters: [{ id: string, order: number }] }`
**Response 200:** `{ success: true }`

---

## Lesson Endpoints

### POST /api/admin/courses/[id]/chapters/[chapterId]/lessons
Create lesson.

**Request Body:**
```json
{
  "title": "string (required)",
  "videoUrl": "string | null",
  "duration": "number | null",
  "content": "string | null",
  "isFree": "boolean"
}
```
**Response 201:** `{ id, title, slug, order, ... }`

---

### PUT /api/admin/courses/[id]/chapters/[chapterId]/lessons/[lessonId]
Update lesson.

**Request Body:** Same as POST (all optional except where noted)
**Response 200:** `{ id, title, slug, ... }`

---

### DELETE /api/admin/courses/[id]/chapters/[chapterId]/lessons/[lessonId]
Delete lesson + progress cascade.

**Response 200:** `{ success: true }`

---

### PATCH /api/admin/courses/[id]/chapters/[chapterId]/lessons/reorder
Reorder lessons within a chapter.

**Request Body:** `{ lessons: [{ id: string, order: number }] }`
**Response 200:** `{ success: true }`

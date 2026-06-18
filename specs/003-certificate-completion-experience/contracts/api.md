# API Contracts: Certificate & Completion Experience

## POST /api/progress

Marks a lesson complete and returns course progress.

### Auth
- Signed-in non-admin student expected through member learning flow.
- Unauthenticated requests return `401`.

### Request
```json
{ "lessonId": "lesson_id" }
```

### Success Response
```json
{
  "nextLessonSlug": "next-lesson-slug-or-null",
  "courseSlug": "course-slug",
  "progressPercent": 100,
  "completedLessons": 12,
  "totalLessons": 12,
  "isCourseCompleted": true,
  "certificateId": "certificate_id_or_null",
  "certificateUrl": "/certificate/certificate_id_or_null"
}
```

### Error Responses
- `400`: missing lesson id
- `401`: unauthenticated
- `404`: lesson not found
- `500`: unexpected server error

## GET /dashboard/certificates

Server-rendered member page listing certificates for the signed-in student.

### Auth
- Member layout requires sign-in and redirects admins to `/admin`.

## GET /admin/certificates?q=<search>

Server-rendered admin page listing certificates.

### Auth
- Admin layout requires admin role.

### Query Params
- `q`: optional search text for certificate number, student name/email, or course title.

# Data Model: Certificate & Completion Experience

No schema migration is required.

## Certificate

| Field | Type | Notes |
|---|---|---|
| id | String | Public route id for `/certificate/[id]` |
| certificateNumber | String | Unique display number, e.g. `CERT-2026-XXXXXXXX` |
| userId | String | Owner student |
| courseId | String | Completed course |
| completedAt | DateTime | Completion date displayed to users/admins |
| createdAt | DateTime | Audit timestamp |

Relations:
- belongs to User with cascade delete
- belongs to Course with cascade delete
- unique `(userId, courseId)` prevents duplicate credentials

## Progress

Used to count completed lessons for a user/course. No data changes.

## Query Shapes

### Student certificate center
- Filter: `certificate.userId = currentUser.id`
- Include: `course.title`, `course.slug`, `course.level`
- Order: `completedAt desc`

### Admin certificate management
- Include: `user.name`, `user.email`, `course.title`, `course.slug`
- Search OR over certificate number, user name, user email, and course title
- Order: `completedAt desc`

# Data Model: Admin Course Management

## Entities (Existing — No Migration Needed)

Semua cascade delete sudah dikonfigurasi di schema.prisma.

### Course
| Field | Type | Notes |
|---|---|---|
| id | String (cuid) | PK |
| title | String | required |
| slug | String (unique) | auto-gen dari title |
| description | String | required |
| thumbnail | String? | URL string |
| price | Float | default 0 |
| level | String | Beginner/Intermediate/Advanced |
| published | Boolean | default false |
| createdAt/updatedAt | DateTime | auto |

Relations: chapters (onDelete: Cascade), enrollments (Cascade), threads (SetNull)

### Chapter
| Field | Type | Notes |
|---|---|---|
| id | String (cuid) | PK |
| title | String | required |
| order | Int | for sorting |
| courseId | String | FK → Course (Cascade) |

Relations: lessons (onDelete: Cascade via Lesson.chapter)

### Lesson
| Field | Type | Notes |
|---|---|---|
| id | String (cuid) | PK |
| title | String | required |
| slug | String | unique per chapter (`[chapterId, slug]`) |
| order | Int | for sorting |
| videoUrl | String? | YouTube/Vimeo URL |
| duration | Int? | seconds |
| content | String? | markdown |
| isFree | Boolean | default false |
| chapterId | String | FK → Chapter (Cascade) |

Relations: progress (onDelete: Cascade)

## State Transitions

```
Course: draft → published (toggle) → draft
Chapter: created → reordered → deleted
Lesson: created → edited → reordered → deleted
```

## Cascade Chain

```
DELETE Course → DELETE Chapter → DELETE Lesson → DELETE Progress
                               → DELETE Enrollment (direct)
```

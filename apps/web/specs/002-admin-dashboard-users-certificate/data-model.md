# Data Model — 002 Admin Dashboard, Users, Certificate

## New Model: Certificate

```prisma
model Certificate {
  id                String   @id @default(cuid())
  certificateNumber String   @unique
  userId            String
  courseId          String
  completedAt       DateTime @default(now())
  createdAt         DateTime @default(now())

  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)
  course Course @relation(fields: [courseId], references: [id], onDelete: Cascade)

  @@unique([userId, courseId])
}
```

## Changes to Existing Models

### User
```prisma
// tambah relasi
certificates Certificate[]
```

### Course
```prisma
// tambah relasi
certificates Certificate[]
```

## No New Migration Required For
- Admin stats → query existing tables
- Admin users → existing User model, hanya tambah endpoint PATCH role

## Key Fields

| Field | Type | Notes |
|---|---|---|
| `id` | cuid | Primary key, dipakai di URL `/certificate/[id]` |
| `certificateNumber` | String unique | Format `CERT-{YYYY}-{nanoid(8)}` |
| `userId` | FK | Cascade delete |
| `courseId` | FK | Cascade delete |
| `completedAt` | DateTime | Timestamp saat 100% dicapai |
| `@@unique([userId, courseId])` | — | Satu sertifikat per user per kursus |

## Cascade Rules
- User dihapus → Certificate dihapus
- Course dihapus → Certificate dihapus
- Enrollment tidak dihapus saat Certificate dibuat (keduanya independen)

## Migration
Jalankan `prisma db push` setelah update schema — tidak ada data loss.

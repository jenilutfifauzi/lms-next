# Data Model: Forum / Diskusi

**Feature**: 002-forum

---

## Entity Table

| Entity | Table | Description |
|--------|-------|-------------|
| Thread | `Thread` | Topik diskusi utama |
| Reply | `Reply` | Balasan ke thread atau reply lain |
| ThreadLike | `ThreadLike` | User menyukai thread |
| ReplyLike | `ReplyLike` | User menyukai reply |

---

## Thread

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| id | String (cuid) | ✅ | PK |
| title | String | ✅ | min 5 chars |
| slug | String | ✅ | unique, kebab-case dari title |
| content | String | ✅ | min 20 chars |
| category | ForumCategory | ✅ | enum: GENERAL/QUESTION/DISCUSSION/ANNOUNCEMENT |
| isPinned | Boolean | ✅ | default false, ADMIN only |
| authorId | String | ✅ | FK → User.id |
| createdAt | DateTime | ✅ | auto |
| updatedAt | DateTime | ✅ | auto |

**Relations:**
- `author` → User (many-to-one)
- `replies` → Reply[] (one-to-many, cascade delete)
- `likes` → ThreadLike[] (one-to-many, cascade delete)

**Indexes:** `slug` (unique), `authorId`, `category`, `createdAt DESC`

---

## Reply

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| id | String (cuid) | ✅ | PK |
| content | String | ✅ | min 5 chars |
| threadId | String | ✅ | FK → Thread.id |
| authorId | String | ✅ | FK → User.id |
| parentId | String | ❌ | FK → Reply.id (nullable, 1-level nest) |
| createdAt | DateTime | ✅ | auto |
| updatedAt | DateTime | ✅ | auto |

**Relations:**
- `thread` → Thread (many-to-one)
- `author` → User (many-to-one)
- `parent` → Reply? (self-referential)
- `children` → Reply[] (self-referential)
- `likes` → ReplyLike[] (one-to-many, cascade delete)

**Indexes:** `threadId`, `authorId`, `parentId`

---

## ThreadLike

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| id | String (cuid) | ✅ | PK |
| threadId | String | ✅ | FK → Thread.id |
| userId | String | ✅ | FK → User.id |
| createdAt | DateTime | ✅ | auto |

**Constraints:** `@@unique([threadId, userId])` — mencegah double like  
**Cascade:** delete when Thread deleted OR User deleted

---

## ReplyLike

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| id | String (cuid) | ✅ | PK |
| replyId | String | ✅ | FK → Reply.id |
| userId | String | ✅ | FK → User.id |
| createdAt | DateTime | ✅ | auto |

**Constraints:** `@@unique([replyId, userId])` — mencegah double like  
**Cascade:** delete when Reply deleted OR User deleted

---

## Enum

```prisma
enum ForumCategory {
  GENERAL
  QUESTION
  DISCUSSION
  ANNOUNCEMENT
}
```

---

## Cascade Rules

| Parent Deleted | Child Action |
|---------------|--------------|
| Thread | Replies → DELETE, ThreadLikes → DELETE |
| Reply | Children replies → DELETE, ReplyLikes → DELETE |
| User | Threads → RESTRICT (atau SET NULL jika diizinkan) |

---

## Prisma Schema Additions

```prisma
model Thread {
  id        String        @id @default(cuid())
  title     String
  slug      String        @unique
  content   String
  category  ForumCategory @default(GENERAL)
  isPinned  Boolean       @default(false)
  authorId  String
  createdAt DateTime      @default(now())
  updatedAt DateTime      @updatedAt

  author  User        @relation("ThreadAuthor", fields: [authorId], references: [id])
  replies Reply[]
  likes   ThreadLike[]
}

model Reply {
  id        String   @id @default(cuid())
  content   String
  threadId  String
  authorId  String
  parentId  String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  thread   Thread      @relation(fields: [threadId], references: [id], onDelete: Cascade)
  author   User        @relation("ReplyAuthor", fields: [authorId], references: [id])
  parent   Reply?      @relation("ReplyChildren", fields: [parentId], references: [id], onDelete: NoAction, onUpdate: NoAction)
  children Reply[]     @relation("ReplyChildren")
  likes    ReplyLike[]
}

model ThreadLike {
  id        String   @id @default(cuid())
  threadId  String
  userId    String
  createdAt DateTime @default(now())

  thread Thread @relation(fields: [threadId], references: [id], onDelete: Cascade)
  user   User   @relation("ThreadLikes", fields: [userId], references: [id], onDelete: Cascade)

  @@unique([threadId, userId])
}

model ReplyLike {
  id        String   @id @default(cuid())
  replyId   String
  userId    String
  createdAt DateTime @default(now())

  reply Reply @relation(fields: [replyId], references: [id], onDelete: Cascade)
  user  User  @relation("ReplyLikes", fields: [userId], references: [id], onDelete: Cascade)

  @@unique([replyId, userId])
}
```

---

## Migration Notes

- `prisma migrate dev --name add-forum` setelah schema diupdate
- Tambahkan relasi balik di model `User`: `threads`, `replies`, `threadLikes`, `replyLikes`
- Tidak ada breaking changes ke tabel existing

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { generateSlug } from '@/lib/forum'
import { ForumCategory } from '@prisma/client'

const PAGE_SIZE = 10

// GET /api/forum/threads?page=1&category=QUESTION
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'))
  const category = searchParams.get('category') as ForumCategory | null

  const where = category ? { category } : {}

  const [threads, total] = await Promise.all([
    db.thread.findMany({
      where,
      orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        author: { select: { id: true, name: true } },
        _count: { select: { replies: true, likes: true } },
      },
    }),
    db.thread.count({ where }),
  ])

  return NextResponse.json({
    threads,
    total,
    page,
    totalPages: Math.ceil(total / PAGE_SIZE),
  })
}

// POST /api/forum/threads
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const { title, content, category } = body as {
    title: string
    content: string
    category: ForumCategory
  }

  if (!title || title.trim().length < 5) {
    return NextResponse.json({ error: 'Judul minimal 5 karakter' }, { status: 400 })
  }
  if (!content || content.trim().length < 20) {
    return NextResponse.json({ error: 'Konten minimal 20 karakter' }, { status: 400 })
  }
  if (!category || !Object.values(ForumCategory).includes(category)) {
    return NextResponse.json({ error: 'Kategori tidak valid' }, { status: 400 })
  }

  const slug = generateSlug(title.trim())

  const thread = await db.thread.create({
    data: {
      title: title.trim(),
      slug,
      content: content.trim(),
      category,
      authorId: session.user.id,
    },
  })

  return NextResponse.json({ id: thread.id, slug: thread.slug }, { status: 201 })
}

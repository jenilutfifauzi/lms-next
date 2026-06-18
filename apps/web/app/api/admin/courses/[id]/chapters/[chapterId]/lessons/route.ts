import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

type Params = { params: Promise<{ id: string; chapterId: string }> }

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}

export async function POST(req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { chapterId } = await params
  const { title, videoUrl, duration, content, isFree } = await req.json()

  if (!title) {
    return NextResponse.json({ error: 'title required' }, { status: 400 })
  }

  try {
    const lastLesson = await db.lesson.findFirst({
      where: { chapterId },
      orderBy: { order: 'desc' },
      select: { order: true },
    })
    const order = (lastLesson?.order ?? 0) + 1

    // Ensure unique slug within chapter
    let slug = generateSlug(title)
    const existing = await db.lesson.findFirst({
      where: { chapterId, slug },
    })
    if (existing) slug = `${slug}-${order}`

    const lesson = await db.lesson.create({
      data: {
        title,
        slug,
        chapterId,
        order,
        videoUrl: videoUrl ?? null,
        duration: duration ? Number(duration) : null,
        content: content ?? null,
        isFree: isFree ?? false,
      },
    })
    return NextResponse.json(lesson, { status: 201 })
  } catch (err) {
    console.error('[POST /lessons]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

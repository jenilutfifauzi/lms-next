import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

type Params = { params: Promise<{ id: string; chapterId: string; lessonId: string }> }

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}

export async function PUT(req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { lessonId } = await params
  const { title, videoUrl, duration, content, isFree } = await req.json()

  if (!title) {
    return NextResponse.json({ error: 'title required' }, { status: 400 })
  }

  try {
    const lesson = await db.lesson.update({
      where: { id: lessonId },
      data: {
        title,
        slug: generateSlug(title),
        videoUrl: videoUrl ?? null,
        duration: duration ? Number(duration) : null,
        content: content ?? null,
        isFree: isFree ?? false,
      },
    })
    return NextResponse.json(lesson)
  } catch (err) {
    console.error('[PUT /lessons/[lessonId]]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { lessonId } = await params

  try {
    await db.lesson.delete({ where: { id: lessonId } })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[DELETE /lessons/[lessonId]]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

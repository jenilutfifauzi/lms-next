import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id: courseId } = await params
  const { title } = await req.json()

  if (!title) {
    return NextResponse.json({ error: 'title required' }, { status: 400 })
  }

  try {
    const lastChapter = await db.chapter.findFirst({
      where: { courseId },
      orderBy: { order: 'desc' },
      select: { order: true },
    })
    const order = (lastChapter?.order ?? 0) + 1

    const chapter = await db.chapter.create({
      data: { title, courseId, order },
    })
    return NextResponse.json(chapter, { status: 201 })
  } catch (err) {
    console.error('[POST /chapters]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

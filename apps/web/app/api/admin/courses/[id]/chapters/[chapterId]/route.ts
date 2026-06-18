import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

type Params = { params: Promise<{ id: string; chapterId: string }> }

export async function PUT(req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { chapterId } = await params
  const { title } = await req.json()

  if (!title) {
    return NextResponse.json({ error: 'title required' }, { status: 400 })
  }

  try {
    const chapter = await db.chapter.update({
      where: { id: chapterId },
      data: { title },
    })
    return NextResponse.json(chapter)
  } catch (err) {
    console.error('[PUT /chapters/[chapterId]]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { chapterId } = await params

  try {
    await db.chapter.delete({ where: { id: chapterId } })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[DELETE /chapters/[chapterId]]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

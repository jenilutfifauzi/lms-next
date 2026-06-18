import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

type Params = { params: Promise<{ slug: string }> }

// POST /api/forum/threads/[slug]/like — toggle like
export async function POST(req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { slug } = await params
  const thread = await db.thread.findUnique({
    where: { slug },
    select: { id: true },
  })
  if (!thread) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const existing = await db.threadLike.findUnique({
    where: { threadId_userId: { threadId: thread.id, userId: session.user.id } },
  })

  if (existing) {
    await db.threadLike.delete({ where: { id: existing.id } })
  } else {
    await db.threadLike.create({
      data: { threadId: thread.id, userId: session.user.id },
    })
  }

  const count = await db.threadLike.count({ where: { threadId: thread.id } })
  return NextResponse.json({ liked: !existing, count })
}

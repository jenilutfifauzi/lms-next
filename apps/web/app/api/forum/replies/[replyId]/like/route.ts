import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

type Params = { params: Promise<{ replyId: string }> }

// POST /api/forum/replies/[replyId]/like — toggle like
export async function POST(req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { replyId } = await params
  const reply = await db.reply.findUnique({ where: { id: replyId }, select: { id: true } })
  if (!reply) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const existing = await db.replyLike.findUnique({
    where: { replyId_userId: { replyId, userId: session.user.id } },
  })

  if (existing) {
    await db.replyLike.delete({ where: { id: existing.id } })
  } else {
    await db.replyLike.create({
      data: { replyId, userId: session.user.id },
    })
  }

  const count = await db.replyLike.count({ where: { replyId } })
  return NextResponse.json({ liked: !existing, count })
}

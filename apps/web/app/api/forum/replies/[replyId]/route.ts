import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

type Params = { params: Promise<{ replyId: string }> }

// DELETE /api/forum/replies/[replyId]
export async function DELETE(req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { replyId } = await params
  const reply = await db.reply.findUnique({ where: { id: replyId } })

  if (!reply) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const isAdmin = session.user.role === 'ADMIN'
  const isAuthor = reply.authorId === session.user.id

  if (!isAdmin && !isAuthor) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  await db.reply.delete({ where: { id: replyId } })
  return NextResponse.json({ success: true })
}

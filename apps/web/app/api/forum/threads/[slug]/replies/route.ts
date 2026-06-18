import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

type Params = { params: Promise<{ slug: string }> }

// POST /api/forum/threads/[slug]/replies
export async function POST(req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { slug } = await params
  const thread = await db.thread.findUnique({ where: { slug } })
  if (!thread) return NextResponse.json({ error: 'Thread tidak ditemukan' }, { status: 404 })

  const body = await req.json()
  const { content, parentId } = body as { content: string; parentId?: string | null }

  if (!content || content.trim().length < 5) {
    return NextResponse.json({ error: 'Konten minimal 5 karakter' }, { status: 400 })
  }

  const reply = await db.reply.create({
    data: {
      content: content.trim(),
      threadId: thread.id,
      authorId: session.user.id,
      parentId: parentId ?? null,
    },
    include: {
      author: { select: { id: true, name: true } },
    },
  })

  return NextResponse.json(reply, { status: 201 })
}

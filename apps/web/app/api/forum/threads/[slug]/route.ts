import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

type Params = { params: Promise<{ slug: string }> }

// GET /api/forum/threads/[slug]
export async function GET(req: NextRequest, { params }: Params) {
  const session = await auth()
  const { slug } = await params

  const thread = await db.thread.findUnique({
    where: { slug },
    include: {
      author: { select: { id: true, name: true } },
      _count: { select: { likes: true } },
      likes: session?.user?.id
        ? { where: { userId: session.user.id }, select: { id: true } }
        : false,
      replies: {
        where: { parentId: null },
        orderBy: { createdAt: 'asc' },
        include: {
          author: { select: { id: true, name: true } },
          _count: { select: { likes: true } },
          likes: session?.user?.id
            ? { where: { userId: session.user.id }, select: { id: true } }
            : false,
          children: {
            orderBy: { createdAt: 'asc' },
            include: {
              author: { select: { id: true, name: true } },
              _count: { select: { likes: true } },
              likes: session?.user?.id
                ? { where: { userId: session.user.id }, select: { id: true } }
                : false,
            },
          },
        },
      },
    },
  })

  if (!thread) {
    return NextResponse.json({ error: 'Thread tidak ditemukan' }, { status: 404 })
  }

  // Flatten userLiked flag
  const userId = session?.user?.id
  const result = {
    ...thread,
    userLiked: userId ? thread.likes.length > 0 : false,
    likes: undefined,
    replies: thread.replies.map((reply) => ({
      ...reply,
      userLiked: userId ? reply.likes.length > 0 : false,
      likes: undefined,
      children: reply.children.map((child) => ({
        ...child,
        userLiked: userId ? child.likes.length > 0 : false,
        likes: undefined,
      })),
    })),
  }

  return NextResponse.json(result)
}

// DELETE /api/forum/threads/[slug]
export async function DELETE(req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { slug } = await params
  const thread = await db.thread.findUnique({ where: { slug } })

  if (!thread) {
    return NextResponse.json({ error: 'Thread tidak ditemukan' }, { status: 404 })
  }

  const isAdmin = session.user.role === 'ADMIN'
  const isAuthor = thread.authorId === session.user.id

  if (!isAdmin && !isAuthor) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  await db.thread.delete({ where: { slug } })
  return NextResponse.json({ success: true })
}

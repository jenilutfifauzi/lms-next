import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

type Params = { params: Promise<{ slug: string }> }

// PATCH /api/forum/threads/[slug]/pin
export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { slug } = await params
  const thread = await db.thread.findUnique({ where: { slug } })
  if (!thread) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const updated = await db.thread.update({
    where: { slug },
    data: { isPinned: !thread.isPinned },
  })

  return NextResponse.json({ isPinned: updated.isPinned })
}

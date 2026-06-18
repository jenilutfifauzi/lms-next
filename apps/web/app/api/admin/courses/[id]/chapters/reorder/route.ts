import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

export async function PATCH(req: NextRequest) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { chapters } = await req.json() as { chapters: { id: string; order: number }[] }

  if (!Array.isArray(chapters)) {
    return NextResponse.json({ error: 'chapters array required' }, { status: 400 })
  }

  try {
    await Promise.all(
      chapters.map((ch) =>
        db.chapter.update({ where: { id: ch.id }, data: { order: ch.order } })
      )
    )
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[PATCH /chapters/reorder]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

export async function PATCH(req: NextRequest) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { lessons } = await req.json() as { lessons: { id: string; order: number }[] }

  if (!Array.isArray(lessons)) {
    return NextResponse.json({ error: 'lessons array required' }, { status: 400 })
  }

  try {
    await Promise.all(
      lessons.map((l) =>
        db.lesson.update({ where: { id: l.id }, data: { order: l.order } })
      )
    )
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[PATCH /lessons/reorder]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

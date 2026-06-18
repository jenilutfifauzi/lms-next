import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const { published } = await req.json()

  try {
    const course = await db.course.update({
      where: { id },
      data: { published: Boolean(published) },
      select: { id: true, published: true },
    })
    return NextResponse.json(course)
  } catch (err) {
    console.error('[PATCH /publish]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

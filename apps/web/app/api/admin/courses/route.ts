import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { title, slug, description, thumbnail, price, level, published } =
    await req.json()

  if (!title || !slug || !description) {
    return NextResponse.json(
      { error: 'title, slug, description required' },
      { status: 400 }
    )
  }

  try {
    const course = await db.course.create({
      data: {
        title,
        slug,
        description,
        thumbnail: thumbnail || null,
        price: price ?? 0,
        level: level ?? 'Beginner',
        published: published ?? false,
      },
    })
    return NextResponse.json(course, { status: 201 })
  } catch (err: unknown) {
    if (
      err &&
      typeof err === 'object' &&
      'code' in err &&
      (err as { code: string }).code === 'P2002'
    ) {
      return NextResponse.json({ error: 'Slug already exists' }, { status: 409 })
    }
    console.error('[admin/courses POST]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

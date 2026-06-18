import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

async function requireAdmin() {
  const session = await auth()
  if (!session?.user) return null
  if (session.user.role !== 'ADMIN') return null
  return session
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireAdmin()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const { title, slug, description, thumbnail, price, level, published } = await req.json()

  if (!title || !slug || !description) {
    return NextResponse.json({ error: 'title, slug, description required' }, { status: 400 })
  }

  try {
    const course = await db.course.update({
      where: { id },
      data: {
        title,
        slug,
        description,
        thumbnail: thumbnail ?? null,
        price: price ?? 0,
        level: level ?? 'Beginner',
        published: published ?? false,
      },
    })
    return NextResponse.json(course)
  } catch (err: unknown) {
    if (err && typeof err === 'object' && 'code' in err && (err as { code: string }).code === 'P2002') {
      return NextResponse.json({ error: 'Slug sudah digunakan' }, { status: 409 })
    }
    if (err && typeof err === 'object' && 'code' in err && (err as { code: string }).code === 'P2025') {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 })
    }
    console.error('[PUT /api/admin/courses/[id]]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireAdmin()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params

  try {
    await db.course.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (err: unknown) {
    if (err && typeof err === 'object' && 'code' in err && (err as { code: string }).code === 'P2025') {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 })
    }
    console.error('[DELETE /api/admin/courses/[id]]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

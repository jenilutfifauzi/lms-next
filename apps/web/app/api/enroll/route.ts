import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Admin tidak bisa enroll kursus
  if ((session.user as { role?: string }).role === 'ADMIN') {
    return NextResponse.json(
      { error: 'Admin tidak dapat mendaftar kursus' },
      { status: 403 }
    )
  }

  const { courseId } = await req.json()
  if (!courseId) {
    return NextResponse.json({ error: 'courseId required' }, { status: 400 })
  }

  try {
    // Paid courses must go through checkout so enrollment is only created after verified payment.
    const paidCourse = await db.course.findUnique({
      where: { id: courseId },
      select: { price: true },
    })
    if (!paidCourse) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 })
    }
    if (Math.round(paidCourse.price) > 0) {
      return NextResponse.json(
        { error: 'Paid course requires checkout', checkoutRequired: true },
        { status: 402 }
      )
    }

    await db.enrollment.upsert({
      where: { userId_courseId: { userId: session.user.id, courseId } },
      update: {},
      create: { userId: session.user.id, courseId },
    })

    // Get course with first lesson
    const course = await db.course.findUnique({
      where: { id: courseId },
      include: {
        chapters: {
          orderBy: { order: 'asc' },
          include: {
            lessons: {
              orderBy: { order: 'asc' },
              take: 1,
            },
          },
          take: 1,
        },
      },
    })

    const firstLesson = course?.chapters[0]?.lessons[0]

    return NextResponse.json({
      success: true,
      firstLessonSlug: firstLesson?.slug ?? null,
      courseSlug: course?.slug ?? null,
    })
  } catch (err) {
    console.error('[enroll]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { nanoid } from 'nanoid'

type LessonFlat = { id: string; slug: string; order: number; chapterId: string }

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (session.user.role === 'ADMIN') {
    return NextResponse.json({ error: 'Admin tidak dapat menandai progres belajar' }, { status: 403 })
  }

  const body = (await req.json().catch(() => null)) as { lessonId?: unknown } | null
  const lessonId = body?.lessonId

  if (typeof lessonId !== 'string' || lessonId.length === 0) {
    return NextResponse.json({ error: 'lessonId required' }, { status: 400 })
  }

  try {
    const currentLesson = await db.lesson.findUnique({
      where: { id: lessonId },
      include: {
        chapter: {
          include: {
            course: {
              include: {
                chapters: {
                  orderBy: { order: 'asc' },
                  include: {
                    lessons: { orderBy: { order: 'asc' }, select: { id: true, slug: true, order: true } },
                  },
                },
              },
            },
          },
        },
      },
    })

    if (!currentLesson) {
      return NextResponse.json({ error: 'Lesson not found' }, { status: 404 })
    }

    const course = currentLesson.chapter.course

    const enrollment = await db.enrollment.findUnique({
      where: { userId_courseId: { userId: session.user.id, courseId: course.id } },
      select: { id: true },
    })

    if (!enrollment) {
      return NextResponse.json({ error: 'Anda belum terdaftar pada kursus ini' }, { status: 403 })
    }

    await db.progress.upsert({
      where: { userId_lessonId: { userId: session.user.id, lessonId } },
      update: { completed: true, completedAt: new Date() },
      create: {
        userId: session.user.id,
        lessonId,
        completed: true,
        completedAt: new Date(),
      },
    })

    const allLessons: LessonFlat[] = course.chapters.flatMap((chapter) =>
      chapter.lessons.map((lesson) => ({
        id: lesson.id,
        slug: lesson.slug,
        order: lesson.order,
        chapterId: chapter.id,
      }))
    )
    const totalLessons = allLessons.length

    const completedCount = await db.progress.count({
      where: {
        userId: session.user.id,
        lessonId: { in: allLessons.map((lesson) => lesson.id) },
        completed: true,
      },
    })
    const progressPercent =
      totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0

    let certificateId: string | null = null
    const isCourseCompleted = totalLessons > 0 && completedCount === totalLessons

    if (isCourseCompleted) {
      const year = new Date().getFullYear()
      const certNumber = `CERT-${year}-${nanoid(8).toUpperCase()}`

      const cert = await db.certificate.upsert({
        where: { userId_courseId: { userId: session.user.id, courseId: course.id } },
        update: {},
        create: {
          certificateNumber: certNumber,
          userId: session.user.id,
          courseId: course.id,
          completedAt: new Date(),
        },
      })
      certificateId = cert.id
    }

    const currentIndex = allLessons.findIndex((lesson) => lesson.id === lessonId)
    const nextLesson = allLessons[currentIndex + 1] ?? null

    return NextResponse.json({
      nextLessonSlug: nextLesson?.slug ?? null,
      courseSlug: course.slug,
      progressPercent,
      completedLessons: completedCount,
      totalLessons,
      isCourseCompleted,
      certificateId,
      certificateUrl: certificateId ? `/certificate/${certificateId}` : null,
    })
  } catch (err) {
    console.error('[progress]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

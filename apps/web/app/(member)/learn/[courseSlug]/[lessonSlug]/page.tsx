import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { VideoPlayer } from '@/components/course-player/VideoPlayer'
import { ProgressBar } from '@/components/course-player/ProgressBar'
import { MarkCompleteButton } from '@/components/course-player/MarkCompleteButton'
import { LessonSidebar } from '@/components/course-player/LessonSidebar'
import { Button } from '@workspace/ui/components/button'
import { Award, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react'
import ReactMarkdown from 'react-markdown'

type PageProps = {
  params: Promise<{ courseSlug: string; lessonSlug: string }>
}

export default async function LearnPage({ params }: PageProps) {
  const { courseSlug, lessonSlug } = await params
  const session = await auth()

  if (!session?.user?.id) {
    redirect(`/login?callbackUrl=/learn/${courseSlug}/${lessonSlug}`)
  }

  const course = await db.course.findUnique({
    where: { slug: courseSlug },
    include: {
      chapters: {
        orderBy: { order: 'asc' },
        include: {
          lessons: { orderBy: { order: 'asc' } },
        },
      },
    },
  })

  if (!course) notFound()

  // Check enrollment
  const enrollment = await db.enrollment.findUnique({
    where: {
      userId_courseId: { userId: session.user.id, courseId: course.id },
    },
  })

  if (!enrollment) {
    redirect(`/courses/${courseSlug}`)
  }

  // Find current lesson
  const allLessons = course.chapters.flatMap((ch) => ch.lessons)
  const currentLesson = allLessons.find((l) => l.slug === lessonSlug)

  if (!currentLesson) notFound()

  // Get user progress for all lessons
  const progressRecords = await db.progress.findMany({
    where: {
      userId: session.user.id,
      lessonId: { in: allLessons.map((l) => l.id) },
    },
  })
  const completedLessonIds = new Set(
    progressRecords.filter((p) => p.completed).map((p) => p.lessonId)
  )

  const completedCount = completedLessonIds.size
  const totalLessons = allLessons.length
  const progressPercent =
    totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0
  const isCurrentLessonCompleted = completedLessonIds.has(currentLesson.id)
  const isCourseCompleted = totalLessons > 0 && completedCount === totalLessons
  const certificate = isCourseCompleted
    ? await db.certificate.findUnique({
        where: { userId_courseId: { userId: session.user.id, courseId: course.id } },
        select: { id: true, certificateNumber: true },
      })
    : null

  // Previous/next lesson
  const currentIndex = allLessons.findIndex((l) => l.id === currentLesson.id)
  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null
  const nextLesson =
    currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null

  return (
    <div className="flex min-h-[calc(100dvh-56px)] w-full max-w-full flex-col overflow-x-hidden bg-background lg:h-[calc(100vh-56px)] lg:flex-row lg:overflow-hidden">
      {/* Main player column */}
      <div className="flex min-w-0 max-w-full flex-1 flex-col overflow-x-hidden lg:overflow-y-auto">
        {/* Video */}
        <div className="bg-black">
          {currentLesson.videoUrl ? (
            <VideoPlayer url={currentLesson.videoUrl} />
          ) : (
            <div className="flex aspect-video items-center justify-center text-sm text-white/50">
              Tidak ada video
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="space-y-4 border-b px-4 py-4 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 space-y-1">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Sedang diputar
              </p>
              <h1 className="line-clamp-2 text-base font-bold leading-tight sm:text-lg">
                {course.title}
              </h1>
            </div>
            <div className="w-full sm:w-auto [&>button]:w-full sm:[&>button]:w-auto">
              <MarkCompleteButton
                lessonId={currentLesson.id}
                isCompleted={isCurrentLessonCompleted}
                courseSlug={courseSlug}
                allowRetryWhenCompleted={isCourseCompleted && !certificate}
              />
            </div>
          </div>
          <ProgressBar
            percent={progressPercent}
            completedLessons={completedCount}
            totalLessons={totalLessons}
          />

          {isCourseCompleted && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-50">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex gap-3">
                  <div className="mt-0.5 rounded-full bg-emerald-100 p-2 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-200">
                    <CheckCircle2 className="size-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-semibold leading-tight">Kursus selesai — sertifikat siap</h3>
                    <p className="text-sm text-emerald-800 dark:text-emerald-100/80">
                      Anda telah menyelesaikan {completedCount} dari {totalLessons} materi.
                      {certificate ? ` Nomor sertifikat: ${certificate.certificateNumber}.` : ' Tandai ulang materi terakhir jika sertifikat belum muncul.'}
                    </p>
                  </div>
                </div>
                {certificate && (
                  <Button asChild className="w-full gap-2 bg-emerald-700 hover:bg-emerald-800 sm:w-auto">
                    <Link href={`/certificate/${certificate.id}`} target="_blank" rel="noopener noreferrer">
                      <Award className="size-4" />
                      Lihat Sertifikat
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Mobile lesson list */}
        <section className="border-b px-4 py-4 lg:hidden">
          <div className="min-w-0 overflow-hidden rounded-xl border bg-card">
            <div className="border-b px-4 py-3">
              <h2 className="text-sm font-semibold">Daftar Pelajaran</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Pilih materi berikutnya tanpa keluar dari halaman belajar.
              </p>
            </div>
            <div className="max-h-[42dvh] overflow-y-auto overflow-x-hidden">
              <LessonSidebar
                chapters={course.chapters}
                courseSlug={courseSlug}
                activeLessonSlug={lessonSlug}
                completedLessonIds={completedLessonIds}
              />
            </div>
          </div>
        </section>

        {/* Lesson content */}
        <div className="min-w-0 flex-1 overflow-x-hidden px-4 py-5 sm:px-6">
          <h2 className="mb-4 text-xl font-semibold leading-tight">
            {currentLesson.title}
          </h2>

          {/* Prev/Next Nav */}
          <div className="mb-6 grid grid-cols-2 gap-3 sm:flex sm:items-center">
            {prevLesson ? (
              <Button variant="outline" size="sm" asChild className="w-full sm:w-auto">
                <Link href={`/learn/${courseSlug}/${prevLesson.slug}`} className="gap-1.5">
                  <ChevronLeft className="size-4" />
                  Sebelumnya
                </Link>
              </Button>
            ) : (
              <Button variant="outline" size="sm" disabled className="w-full sm:w-auto">
                <ChevronLeft className="size-4" />
                Sebelumnya
              </Button>
            )}
            {nextLesson ? (
              <Button size="sm" asChild className="w-full sm:w-auto">
                <Link href={`/learn/${courseSlug}/${nextLesson.slug}`} className="gap-1.5">
                  Selanjutnya
                  <ChevronRight className="size-4" />
                </Link>
              </Button>
            ) : (
              <Button size="sm" disabled className="w-full sm:w-auto">
                Selanjutnya
                <ChevronRight className="size-4" />
              </Button>
            )}
          </div>

          {/* Lesson markdown content */}
          {currentLesson.content && (
            <div className="prose prose-sm max-w-none overflow-x-hidden break-words dark:prose-invert sm:prose-base [&_*]:max-w-full [&_a]:break-words [&_code]:break-words [&_pre]:max-w-full [&_pre]:overflow-x-auto [&_pre]:whitespace-pre-wrap [&_table]:block [&_table]:overflow-x-auto">
              <ReactMarkdown
                components={{
                  pre: ({ children }) => (
                    <pre className="max-w-full overflow-x-auto whitespace-pre-wrap rounded-xl bg-muted p-4 text-sm">
                      {children}
                    </pre>
                  ),
                  code: ({ children, className }) => (
                    <code className={`${className ?? ''} break-words whitespace-pre-wrap`}>
                      {children}
                    </code>
                  ),
                }}
              >
                {currentLesson.content}
              </ReactMarkdown>
            </div>
          )}
        </div>
      </div>

      {/* Desktop sidebar */}
      <aside className="hidden w-80 shrink-0 flex-col overflow-hidden border-l xl:w-96 lg:flex">
        <div className="border-b px-4 py-3 text-sm font-semibold">
          Daftar Pelajaran
        </div>
        <LessonSidebar
          chapters={course.chapters}
          courseSlug={courseSlug}
          activeLessonSlug={lessonSlug}
          completedLessonIds={completedLessonIds}
        />
      </aside>
    </div>
  )
}

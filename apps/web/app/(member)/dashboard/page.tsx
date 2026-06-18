/* eslint-disable @typescript-eslint/no-explicit-any */
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import Link from 'next/link'
import { Button } from '@workspace/ui/components/button'
import { Badge } from '@workspace/ui/components/badge'
import { ProgressBar } from '@/components/course-player/ProgressBar'
import { BookOpen, PlayCircle, Award, CheckCircle2 } from 'lucide-react'

export const metadata = { title: 'Dashboard | LMS' }

type CertRecord = { id: string; courseId: string; certificateNumber: string }

export default async function DashboardPage() {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')
  const userId = session.user.id

  const [enrollments, certificates]: [any[], CertRecord[]] = await Promise.all([
    db.enrollment.findMany({
      where: { userId },
      include: {
        course: {
          include: {
            chapters: {
              orderBy: { order: 'asc' as const },
              include: {
                lessons: {
                  orderBy: { order: 'asc' as const },
                  select: { id: true, slug: true },
                },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    db.certificate.findMany({
      where: { userId },
      select: { id: true, courseId: true, certificateNumber: true },
    }),
  ])

  const certByCourseId = new Map<string, CertRecord>(
    certificates.map((c) => [c.courseId, c])
  )

  const enrollmentsWithProgress = await Promise.all(
    enrollments.map(async (enrollment: any) => {
      const allLessons: { id: string; slug: string }[] = enrollment.course.chapters.flatMap(
        (ch: any) => ch.lessons.map((l: any) => ({ id: l.id as string, slug: l.slug as string }))
      )
      const lessonIds = allLessons.map((l) => l.id)

      const completedCount = await db.progress.count({
        where: { userId, lessonId: { in: lessonIds }, completed: true },
      })
      const progressPercent =
        allLessons.length > 0 ? Math.round((completedCount / allLessons.length) * 100) : 0

      const completedProgress = await db.progress.findMany({
        where: { userId, lessonId: { in: lessonIds }, completed: true },
        select: { lessonId: true },
      })
      const completedSet = new Set(completedProgress.map((p) => p.lessonId))
      const firstIncomplete = allLessons.find((l) => !completedSet.has(l.id)) ?? allLessons[0]

      return {
        id: enrollment.id as string,
        courseId: enrollment.courseId as string,
        course: enrollment.course,
        progressPercent,
        completedCount,
        totalLessons: allLessons.length,
        firstIncompleteLessonSlug: firstIncomplete?.slug ?? null,
        certificate: certByCourseId.get(enrollment.courseId as string) ?? null,
      }
    })
  )

  const totalCompleted = enrollmentsWithProgress.filter((e) => e.progressPercent === 100).length

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
      {/* Header */}
      <div className="mb-6 space-y-5 sm:mb-8">
        <div className="space-y-1">
          <h1 className="text-balance text-2xl font-bold leading-tight sm:text-3xl">
            Halo, {session.user.name ?? 'Siswa'}!
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Lanjutkan perjalanan belajar Anda
          </p>
        </div>
        {enrollmentsWithProgress.length > 0 && (
          <div className="grid grid-cols-3 gap-2 text-sm sm:max-w-md sm:gap-3">
            <div className="rounded-lg border bg-card px-2 py-3 text-center sm:px-4">
              <p className="text-xl font-bold leading-none">{enrollmentsWithProgress.length}</p>
              <p className="mt-1 text-[11px] text-muted-foreground sm:text-xs">Kursus</p>
            </div>
            <div className="rounded-lg border bg-card px-2 py-3 text-center sm:px-4">
              <p className="text-xl font-bold leading-none text-green-600">{totalCompleted}</p>
              <p className="mt-1 text-[11px] text-muted-foreground sm:text-xs">Selesai</p>
            </div>
            <div className="rounded-lg border bg-card px-2 py-3 text-center sm:px-4">
              <p className="text-xl font-bold leading-none text-yellow-600">{certificates.length}</p>
              <p className="mt-1 text-[11px] text-muted-foreground sm:text-xs">Sertifikat</p>
            </div>
          </div>
        )}
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button asChild variant="outline" className="w-full gap-2 border-yellow-300 text-yellow-700 hover:bg-yellow-50 sm:w-auto">
            <Link href="/dashboard/certificates">
              <Award className="size-4" />
              Lihat Semua Sertifikat
            </Link>
          </Button>
          <Button asChild variant="ghost" className="w-full sm:w-auto">
            <Link href="/courses">Jelajahi Kursus Baru</Link>
          </Button>
        </div>
      </div>

      {enrollmentsWithProgress.length === 0 ? (
        <div className="space-y-4 rounded-xl border bg-card px-4 py-12 text-center sm:py-16">
          <BookOpen className="mx-auto size-12 text-muted-foreground" />
          <h2 className="text-xl font-semibold">Belum ada kursus</h2>
          <p className="text-sm text-muted-foreground sm:text-base">Anda belum mendaftar ke kursus manapun.</p>
          <Button asChild className="w-full sm:w-auto"><Link href="/courses">Jelajahi Kursus</Link></Button>
        </div>
      ) : (
        <div className="space-y-4">
          {enrollmentsWithProgress.map((item) => {
            const course = item.course
            const isCompleted = item.progressPercent === 100

            return (
              <div key={item.id} className="flex flex-col gap-4 rounded-xl border bg-card p-4 sm:flex-row sm:p-5">
                <div className="min-w-0 flex-1 space-y-3">
                  <div>
                    <div className="flex flex-wrap items-start gap-2">
                      <h3 className="text-base font-semibold leading-tight sm:text-lg">{course.title}</h3>
                      {isCompleted && (
                        <Badge className="gap-1 border-green-200 bg-green-100 text-xs text-green-700 hover:bg-green-100">
                          <CheckCircle2 className="size-3" /> Selesai
                        </Badge>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {course.description}
                    </p>
                  </div>
                  <ProgressBar
                    percent={item.progressPercent}
                    completedLessons={item.completedCount}
                    totalLessons={item.totalLessons}
                  />
                </div>

                <div className="flex w-full flex-col gap-2 sm:w-auto sm:min-w-[160px] sm:justify-center">
                  {isCompleted && item.certificate ? (
                    <>
                      <Button
                        asChild
                        variant="outline"
                        className="w-full gap-2 whitespace-nowrap border-yellow-300 text-yellow-700 hover:bg-yellow-50"
                      >
                        <Link
                          href={`/certificate/${item.certificate.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Award className="size-4" /> Sertifikat
                        </Link>
                      </Button>
                      <Button asChild variant="ghost" size="sm" className="w-full gap-1 text-xs">
                        <Link href={`/learn/${course.slug}/${item.firstIncompleteLessonSlug ?? ''}`}>
                          <PlayCircle className="size-3" /> Ulang Kursus
                        </Link>
                      </Button>
                    </>
                  ) : (
                    <Button asChild className="w-full gap-2 whitespace-nowrap">
                      <Link
                        href={
                          item.firstIncompleteLessonSlug
                            ? `/learn/${course.slug}/${item.firstIncompleteLessonSlug}`
                            : `/courses/${course.slug}`
                        }
                      >
                        <PlayCircle className="size-4" /> Lanjutkan Belajar
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

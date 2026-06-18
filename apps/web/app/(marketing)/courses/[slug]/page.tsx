import { notFound } from 'next/navigation'
import Image from 'next/image'
import { db } from '@/lib/db'
import { auth } from '@/lib/auth'
import { SyllabusAccordion } from '@/components/course/SyllabusAccordion'
import { Badge } from '@workspace/ui/components/badge'
import { EnrollButton } from './_components/EnrollButton'
import { Users, BookOpen, Clock, BarChart } from 'lucide-react'

type PageProps = {
  params: Promise<{ slug: string }>
}

export default async function CourseDetailPage({ params }: PageProps) {
  const { slug } = await params

  const course = await db.course.findUnique({
    where: { slug, published: true },
    include: {
      chapters: {
        orderBy: { order: 'asc' },
        include: {
          lessons: { orderBy: { order: 'asc' } },
        },
      },
      _count: { select: { enrollments: true } },
    },
  })

  if (!course) notFound()

  const session = await auth()
  let isEnrolled = false
  let firstLessonSlug: string | null = null
  const isAdmin = (session?.user as { role?: string } | undefined)?.role === 'ADMIN'

  if (session?.user?.id) {
    const enrollment = await db.enrollment.findUnique({
      where: {
        userId_courseId: { userId: session.user.id, courseId: course.id },
      },
    })
    isEnrolled = !!enrollment
  }

  firstLessonSlug = course.chapters[0]?.lessons[0]?.slug ?? null

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const totalLessons = (course.chapters as any[]).reduce(
    (sum: number, ch: any) => sum + (ch.lessons as unknown[]).length,
    0
  )
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const totalDuration = (course.chapters as any[]).reduce(
    (sum: number, ch: any) =>
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      sum + (ch.lessons as any[]).reduce((s: number, l: any) => s + (l.duration ?? 0), 0),
    0
  )
  const totalMinutes = Math.ceil(totalDuration / 60)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid lg:grid-cols-3 gap-10">
        {/* Left: Course Details */}
        <div className="lg:col-span-2 space-y-8">
          {/* Hero */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Badge variant="secondary">{course.level}</Badge>
            </div>
            <h1 className="text-3xl font-bold mb-3">{course.title}</h1>
            <p className="text-muted-foreground leading-relaxed">
              {course.description}
            </p>

            <div className="flex flex-wrap gap-4 mt-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Users className="size-4" />
                {course._count.enrollments} siswa
              </span>
              <span className="flex items-center gap-1.5">
                <BookOpen className="size-4" />
                {totalLessons} pelajaran
              </span>
              {totalMinutes > 0 && (
                <span className="flex items-center gap-1.5">
                  <Clock className="size-4" />
                  {totalMinutes} menit
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <BarChart className="size-4" />
                {course.level}
              </span>
            </div>
          </div>

          {/* Thumbnail (mobile) */}
          <div className="lg:hidden">
            {course.thumbnail && (
              <div className="relative aspect-video rounded-xl overflow-hidden">
                <Image
                  src={course.thumbnail}
                  alt={course.title}
                  fill
                  sizes="100vw"
                  priority
                  className="object-cover"
                />
              </div>
            )}
            <div className="mt-4">
              <EnrollButton
                courseId={course.id}
                isEnrolled={isEnrolled}
                isLoggedIn={!!session?.user}
                isAdmin={isAdmin}
                courseSlug={course.slug}
                firstLessonSlug={firstLessonSlug}
                price={course.price}
              />
            </div>
          </div>

          {/* Syllabus */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Silabus Kursus</h2>
            <SyllabusAccordion
              chapters={course.chapters}
              enrolled={isEnrolled}
              courseSlug={course.slug}
            />
          </div>
        </div>

        {/* Right: Sticky card */}
        <div className="hidden lg:block">
          <div className="sticky top-20 rounded-xl border bg-card overflow-hidden shadow-sm">
            {course.thumbnail ? (
              <div className="relative aspect-video">
                <Image
                  src={course.thumbnail}
                  alt={course.title}
                  fill
                  sizes="(max-width: 1024px) 0px, 33vw"
                  priority
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="aspect-video bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                <span className="text-4xl font-bold text-primary/30">LMS</span>
              </div>
            )}
            <div className="p-5 space-y-4">
              <div className="text-2xl font-bold">
                {course.price === 0 ? (
                  <span className="text-green-600 dark:text-green-400">Gratis</span>
                ) : (
                  `Rp ${course.price.toLocaleString('id-ID')}`
                )}
              </div>
              <EnrollButton
                courseId={course.id}
                isEnrolled={isEnrolled}
                isLoggedIn={!!session?.user}
                isAdmin={isAdmin}
                courseSlug={course.slug}
                firstLessonSlug={firstLessonSlug}
                price={course.price}
              />
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>✓ {totalLessons} pelajaran video</li>
                <li>✓ Akses seumur hidup</li>
                <li>✓ Belajar dari mana saja</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

import { notFound } from 'next/navigation'
import Link from 'next/link'
import { db } from '@/lib/db'
import { Button } from '@workspace/ui/components/button'
import { ArrowLeft, BookOpen } from 'lucide-react'
import { CourseMetadataForm } from '../_components/CourseMetadataForm'
import { PublishToggle } from '../_components/PublishToggle'
import { DeleteCourseButton } from '../_components/DeleteCourseButton'
import { ChapterList } from '../_components/ChapterList'

type Params = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Params) {
  const { id } = await params
  const course = await db.course.findUnique({ where: { id }, select: { title: true } })
  return { title: course ? `Edit: ${course.title} | Admin LMS` : 'Edit Kursus | Admin LMS' }
}

export default async function EditCoursePage({ params }: Params) {
  const { id } = await params

  const course = await db.course.findUnique({
    where: { id },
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

  return (
    <div className="w-full max-w-4xl min-w-0 space-y-6 overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <Button variant="ghost" size="icon-sm" asChild>
            <Link href="/admin/courses">
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <div className="min-w-0">
            <h1 className="text-2xl font-bold">Edit Kursus</h1>
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <BookOpen className="size-3" />
              {course.chapters.length} chapter ·{' '}
              {course.chapters.reduce((sum, ch) => sum + ch.lessons.length, 0)} lesson
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <PublishToggle courseId={course.id} published={course.published} />
          <DeleteCourseButton courseId={course.id} courseTitle={course.title} />
        </div>
      </div>

      {/* Metadata card */}
      <div className="min-w-0 overflow-hidden rounded-xl border bg-card p-4 sm:p-6">
        <h2 className="font-semibold mb-4 text-lg">Informasi Kursus</h2>
        <CourseMetadataForm
          courseId={course.id}
          initialData={{
            title: course.title,
            slug: course.slug,
            description: course.description,
            thumbnail: course.thumbnail,
            price: course.price,
            level: course.level,
            published: course.published,
          }}
        />
      </div>

      {/* Chapter list card */}
      <div className="min-w-0 overflow-hidden rounded-xl border bg-card p-4 sm:p-6">
        <h2 className="font-semibold mb-4 text-lg">Chapter & Lesson</h2>
        <ChapterList
          courseId={course.id}
          initialChapters={course.chapters.map((ch) => ({
            id: ch.id,
            title: ch.title,
            order: ch.order,
            lessons: ch.lessons.map((l) => ({
              id: l.id,
              title: l.title,
              slug: l.slug,
              order: l.order,
              videoUrl: l.videoUrl,
              duration: l.duration,
              content: l.content,
              isFree: l.isFree,
            })),
          }))}
        />
      </div>
    </div>
  )
}

import { db } from '@/lib/db'
import { CourseCatalogClient } from './_components/CourseCatalogClient'

export const metadata = {
  title: 'Semua Kursus | LMS',
}

export default async function CoursesPage() {
  const courses = await db.course.findMany({
    where: { published: true },
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { enrollments: true } },
    },
  })

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Semua Kursus</h1>
        <p className="text-muted-foreground mt-2">
          {courses.length} kursus tersedia untuk Anda
        </p>
      </div>
      <CourseCatalogClient initialCourses={courses} />
    </div>
  )
}

import { db } from '@/lib/db'
import Link from 'next/link'
import { Button } from '@workspace/ui/components/button'
import { Badge } from '@workspace/ui/components/badge'
import { Plus, Edit, Eye } from 'lucide-react'
import { CourseRowActions } from './_components/CourseRowActions'

export const metadata = {
  title: 'Kelola Kursus | Admin LMS',
}

export default async function AdminCoursesPage() {
  const courses = await db.course.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { enrollments: true, chapters: true } },
    },
  })

  return (
    <div className="min-w-0 max-w-full space-y-6 overflow-x-hidden">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold">Kelola Kursus</h1>
          <p className="text-muted-foreground">{courses.length} kursus total</p>
        </div>
        <Button asChild className="w-full gap-2 sm:w-auto">
          <Link href="/admin/courses/new">
            <Plus className="size-4" />
            Buat Kursus
          </Link>
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="overflow-x-auto">
        <table className="min-w-[760px] text-sm">
          <thead>
            <tr className="border-b bg-muted/30">
              <th className="text-left px-4 py-3 font-medium">Judul</th>
              <th className="text-left px-4 py-3 font-medium">Level</th>
              <th className="text-left px-4 py-3 font-medium">Status</th>
              <th className="text-left px-4 py-3 font-medium">Siswa</th>
              <th className="text-left px-4 py-3 font-medium">Harga</th>
              <th className="text-left px-4 py-3 font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {courses.map((course) => (
              <tr key={course.id} className="hover:bg-muted/20 transition-colors">
                <td className="px-4 py-3">
                  <div>
                    <p className="font-medium truncate max-w-xs">{course.title}</p>
                    <p className="text-xs text-muted-foreground">{course.slug}</p>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Badge variant="secondary" className="text-xs">
                    {course.level}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <Badge
                    variant={course.published ? 'default' : 'outline'}
                    className="text-xs"
                  >
                    {course.published ? 'Dipublish' : 'Draft'}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {course._count.enrollments}
                </td>
                <td className="px-4 py-3">
                  {course.price === 0 ? (
                    <span className="text-green-600 dark:text-green-400 font-medium">
                      Gratis
                    </span>
                  ) : (
                    `Rp ${course.price.toLocaleString('id-ID')}`
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon-sm" asChild title="Lihat">
                      <Link href={`/courses/${course.slug}`}>
                        <Eye className="size-3.5" />
                      </Link>
                    </Button>
                    <Button variant="ghost" size="icon-sm" asChild title="Edit">
                      <Link href={`/admin/courses/${course.id}/edit`}>
                        <Edit className="size-3.5" />
                      </Link>
                    </Button>
                    <CourseRowActions
                      courseId={course.id}
                      courseTitle={course.title}
                      published={course.published}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
        {courses.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            Belum ada kursus. Buat kursus pertama Anda!
          </div>
        )}
      </div>
    </div>
  )
}

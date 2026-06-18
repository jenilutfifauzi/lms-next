import Link from 'next/link'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { Badge } from '@workspace/ui/components/badge'
import { Button } from '@workspace/ui/components/button'
import { Award, BookOpen, CalendarDays, ExternalLink, Printer } from 'lucide-react'

export const metadata = { title: 'Sertifikat Saya | LMS' }

function formatDate(date: Date) {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export default async function MemberCertificatesPage() {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  const certificates = await db.certificate.findMany({
    where: { userId: session.user.id },
    include: {
      course: {
        select: {
          title: true,
          slug: true,
          level: true,
          description: true,
        },
      },
    },
    orderBy: { completedAt: 'desc' },
  })

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
      <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-yellow-100 px-3 py-1 text-xs font-medium text-yellow-800 dark:bg-yellow-950 dark:text-yellow-200">
            <Award className="size-3.5" />
            Certificate Center
          </div>
          <div>
            <h1 className="text-balance text-2xl font-bold leading-tight sm:text-3xl">
              Sertifikat Saya
            </h1>
            <p className="mt-1 text-sm text-muted-foreground sm:text-base">
              Semua bukti penyelesaian kursus Anda tersimpan di sini.
            </p>
          </div>
        </div>
        <Button asChild variant="outline" className="w-full sm:w-auto">
          <Link href="/dashboard">Kembali ke Dashboard</Link>
        </Button>
      </div>

      {certificates.length === 0 ? (
        <div className="rounded-2xl border bg-card px-4 py-12 text-center sm:px-8 sm:py-16">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-muted">
            <Award className="size-7 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-semibold">Belum ada sertifikat</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground sm:text-base">
            Selesaikan semua materi pada kursus yang Anda ikuti untuk mendapatkan sertifikat otomatis.
          </p>
          <Button asChild className="mt-6 w-full sm:w-auto">
            <Link href="/dashboard">Lanjutkan Belajar</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-4">
          {certificates.map((certificate) => (
            <article
              key={certificate.id}
              className="overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:shadow-md"
            >
              <div className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className="border-yellow-200 bg-yellow-100 text-yellow-800 hover:bg-yellow-100 dark:border-yellow-900 dark:bg-yellow-950 dark:text-yellow-200">
                      {certificate.certificateNumber}
                    </Badge>
                    <Badge variant="outline">{certificate.course.level}</Badge>
                  </div>
                  <div className="min-w-0">
                    <h2 className="line-clamp-2 text-lg font-semibold leading-tight">
                      {certificate.course.title}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {certificate.course.description}
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:flex-wrap sm:items-center">
                    <span className="inline-flex items-center gap-2">
                      <CalendarDays className="size-4" />
                      Selesai {formatDate(certificate.completedAt)}
                    </span>
                    <Link
                      href={`/courses/${certificate.course.slug}`}
                      className="inline-flex items-center gap-2 text-primary hover:underline"
                    >
                      <BookOpen className="size-4" />
                      Lihat kursus
                    </Link>
                  </div>
                </div>

                <div className="grid gap-2 sm:grid-cols-2 lg:w-56 lg:grid-cols-1">
                  <Button asChild className="w-full gap-2">
                    <Link href={`/certificate/${certificate.id}`} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="size-4" />
                      Buka Sertifikat
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="w-full gap-2">
                    <Link href={`/certificate/${certificate.id}`} target="_blank" rel="noopener noreferrer">
                      <Printer className="size-4" />
                      Cetak / PDF
                    </Link>
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

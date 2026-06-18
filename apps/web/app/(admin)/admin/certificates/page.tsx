import Link from 'next/link'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { Badge } from '@workspace/ui/components/badge'
import { Button } from '@workspace/ui/components/button'
import { Award, CalendarDays, ExternalLink, Search, UserRound } from 'lucide-react'

export const metadata = { title: 'Manajemen Sertifikat | Admin' }

type AdminCertificatesPageProps = {
  searchParams: Promise<{ q?: string }>
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export default async function AdminCertificatesPage({ searchParams }: AdminCertificatesPageProps) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') redirect('/')

  const { q } = await searchParams
  const query = q?.trim() ?? ''

  const certificates = await db.certificate.findMany({
    where: query
      ? {
          OR: [
            { certificateNumber: { contains: query, mode: 'insensitive' } },
            { user: { name: { contains: query, mode: 'insensitive' } } },
            { user: { email: { contains: query, mode: 'insensitive' } } },
            { course: { title: { contains: query, mode: 'insensitive' } } },
          ],
        }
      : undefined,
    include: {
      user: { select: { name: true, email: true } },
      course: { select: { title: true, slug: true, level: true } },
    },
    orderBy: { completedAt: 'desc' },
  })

  const totalCertificates = await db.certificate.count()

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-yellow-50 p-2 dark:bg-yellow-950">
            <Award className="size-5 text-yellow-600 dark:text-yellow-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold leading-tight">Manajemen Sertifikat</h1>
            <p className="text-sm text-muted-foreground">
              {query
                ? `${certificates.length} hasil dari ${totalCertificates} sertifikat`
                : `${totalCertificates} sertifikat diterbitkan`}
            </p>
          </div>
        </div>
      </div>

      <form className="flex flex-col gap-2 rounded-xl border bg-card p-3 sm:flex-row" action="/admin/certificates">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            name="q"
            defaultValue={query}
            placeholder="Cari nomor, siswa, email, atau kursus..."
            className="h-10 w-full rounded-lg border bg-background pl-9 pr-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </label>
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <Button type="submit" className="w-full sm:w-auto">Cari</Button>
          {query && (
            <Button asChild variant="outline" className="w-full sm:w-auto">
              <Link href="/admin/certificates">Reset</Link>
            </Button>
          )}
        </div>
      </form>

      {certificates.length === 0 ? (
        <div className="rounded-xl border bg-card px-4 py-12 text-center">
          <Award className="mx-auto mb-4 size-12 text-muted-foreground" />
          <h2 className="text-lg font-semibold">
            {query ? 'Tidak ada sertifikat yang cocok' : 'Belum ada sertifikat'}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {query
              ? 'Coba gunakan nomor sertifikat, email siswa, atau judul kursus yang berbeda.'
              : 'Sertifikat akan muncul otomatis saat siswa menyelesaikan semua materi kursus.'}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card">
          <div className="hidden grid-cols-[1.25fr_1fr_1fr_auto] gap-4 border-b bg-muted/40 px-4 py-3 text-xs font-medium uppercase tracking-wide text-muted-foreground lg:grid">
            <span>Sertifikat</span>
            <span>Siswa</span>
            <span>Tanggal</span>
            <span className="text-right">Aksi</span>
          </div>
          <div className="divide-y">
            {certificates.map((certificate) => (
              <div
                key={certificate.id}
                className="grid gap-4 px-4 py-4 lg:grid-cols-[1.25fr_1fr_1fr_auto] lg:items-center"
              >
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className="border-yellow-200 bg-yellow-100 text-yellow-800 hover:bg-yellow-100 dark:border-yellow-900 dark:bg-yellow-950 dark:text-yellow-200">
                      {certificate.certificateNumber}
                    </Badge>
                    <Badge variant="outline">{certificate.course.level}</Badge>
                  </div>
                  <div>
                    <p className="line-clamp-2 font-medium leading-tight">{certificate.course.title}</p>
                    <Link
                      href={`/courses/${certificate.course.slug}`}
                      className="text-xs text-primary hover:underline"
                    >
                      /courses/{certificate.course.slug}
                    </Link>
                  </div>
                </div>

                <div className="min-w-0 text-sm">
                  <div className="flex items-center gap-2 font-medium">
                    <UserRound className="size-4 text-muted-foreground" />
                    <span className="truncate">{certificate.user.name ?? 'Tanpa nama'}</span>
                  </div>
                  <p className="mt-1 truncate text-muted-foreground">{certificate.user.email}</p>
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CalendarDays className="size-4" />
                  {formatDate(certificate.completedAt)}
                </div>

                <Button asChild size="sm" variant="outline" className="w-full gap-2 lg:w-auto">
                  <Link href={`/certificate/${certificate.id}`} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="size-4" />
                    Lihat
                  </Link>
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

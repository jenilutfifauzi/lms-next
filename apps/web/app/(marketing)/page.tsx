import Link from 'next/link'
import Image from 'next/image'
import { db } from '@/lib/db'
import { Button } from '@workspace/ui/components/button'
import { Badge } from '@workspace/ui/components/badge'
import { CourseCard } from '@/components/course/CourseCard'
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock3,
  GraduationCap,
  Layers3,
  MessageCircle,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'

const learningPaths = [
  {
    title: 'Belajar terarah',
    description: 'Kurikulum disusun berurutan supaya siswa tahu materi berikutnya tanpa bingung memilih.',
    icon: Layers3,
  },
  {
    title: 'Progress otomatis',
    description: 'Sistem menyimpan progres lesson dan membantu siswa melanjutkan dari titik terakhir.',
    icon: BarChart3,
  },
  {
    title: 'Forum diskusi',
    description: 'Siswa bisa bertanya, berdiskusi, dan mengikuti thread penting dari komunitas belajar.',
    icon: MessageCircle,
  },
  {
    title: 'Sertifikat selesai',
    description: 'Sertifikat diterbitkan setelah seluruh materi kursus diselesaikan oleh siswa.',
    icon: Award,
  },
]

const outcomes = [
  'Materi dapat dipelajari mandiri dari katalog publik',
  'Dashboard siswa menampilkan kursus dan sertifikat',
  'Admin bisa mengelola kursus, pengguna, dan pengaturan',
  'Forum membantu siswa tetap terhubung dengan komunitas',
]

function formatNumber(value: number) {
  return new Intl.NumberFormat('id-ID').format(value)
}

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'LMS Course | Belajar Skill Digital Lebih Terarah',
  description: 'Platform LMS untuk katalog kursus, progres belajar, forum diskusi, dan sertifikat otomatis.',
}

export default async function HomePage() {
  const [featuredCourses, courseCount, userCount, certificateCount] = await Promise.all([
    db.course.findMany({
      where: { published: true },
      orderBy: { createdAt: 'desc' },
      take: 3,
      include: {
        _count: { select: { enrollments: true } },
      },
    }),
    db.course.count({ where: { published: true } }),
    db.user.count(),
    db.certificate.count(),
  ])

  const heroCourse = featuredCourses[0]
  const secondaryCourses = featuredCourses.slice(1, 3)

  return (
    <div className="overflow-hidden bg-background text-foreground">
      <section className="relative min-h-[calc(100dvh-3.5rem)] border-b bg-[radial-gradient(circle_at_top_left,hsl(var(--primary)/0.16),transparent_32rem)] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="max-w-3xl space-y-7">
            <Badge className="rounded-full border-primary/20 bg-primary/10 px-4 py-1.5 text-primary hover:bg-primary/10">
              <Sparkles className="mr-2 size-3.5" />
              Learning platform untuk course creator modern
            </Badge>

            <div className="space-y-5">
              <h1 className="max-w-4xl text-4xl font-black tracking-tight text-balance sm:text-5xl lg:text-6xl">
                Belajar skill digital dengan jalur yang jelas.
              </h1>
              <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
                LMS yang menyatukan katalog kursus, lesson player, forum, progres belajar, dan sertifikat otomatis.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button size="lg" asChild className="h-12 rounded-full px-6 text-sm font-semibold">
                <Link href="/courses">
                  Jelajahi Kursus
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="h-12 rounded-full px-6 text-sm font-semibold">
                <Link href="/register">Mulai Gratis</Link>
              </Button>
            </div>

            <div className="grid max-w-xl grid-cols-3 gap-3 pt-3">
              <div className="rounded-2xl border bg-card/70 p-4 shadow-sm backdrop-blur">
                <p className="text-2xl font-black">{formatNumber(courseCount)}</p>
                <p className="mt-1 text-xs text-muted-foreground">Kursus aktif</p>
              </div>
              <div className="rounded-2xl border bg-card/70 p-4 shadow-sm backdrop-blur">
                <p className="text-2xl font-black">{formatNumber(userCount)}</p>
                <p className="mt-1 text-xs text-muted-foreground">Pengguna</p>
              </div>
              <div className="rounded-2xl border bg-card/70 p-4 shadow-sm backdrop-blur">
                <p className="text-2xl font-black">{formatNumber(certificateCount)}</p>
                <p className="mt-1 text-xs text-muted-foreground">Sertifikat</p>
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
            <div className="absolute -right-16 top-8 size-52 rounded-full bg-primary/20 blur-3xl" />
            <div className="absolute -bottom-16 -left-16 size-56 rounded-full bg-sky-400/20 blur-3xl dark:bg-sky-500/10" />

            <div className="relative rounded-[2rem] border bg-card/80 p-3 shadow-2xl shadow-primary/10 backdrop-blur dark:bg-card/70">
              <div className="overflow-hidden rounded-[1.5rem] border bg-background">
                <div className="flex items-center justify-between border-b px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <GraduationCap className="size-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">LMS Course</p>
                      <p className="text-xs text-muted-foreground">Belajar sesuai progres</p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="rounded-full">Live</Badge>
                </div>

                {heroCourse?.thumbnail ? (
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image
                      src={heroCourse.thumbnail}
                      alt={heroCourse.title}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 48vw"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <Badge className="mb-3 rounded-full bg-white/18 text-white hover:bg-white/18">Kursus unggulan</Badge>
                      <h2 className="line-clamp-2 text-xl font-bold leading-tight">{heroCourse.title}</h2>
                      <p className="mt-2 line-clamp-2 text-sm text-white/80">{heroCourse.description}</p>
                    </div>
                  </div>
                ) : (
                  <div className="aspect-[16/10] bg-gradient-to-br from-primary/20 via-background to-sky-500/20 p-6">
                    <div className="flex h-full flex-col justify-between rounded-3xl border bg-background/65 p-5 backdrop-blur">
                      <PlayCircle className="size-12 text-primary" />
                      <div>
                        <p className="text-2xl font-black">Course player yang fokus</p>
                        <p className="mt-2 text-sm text-muted-foreground">Materi, progress, dan diskusi dalam satu pengalaman belajar.</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid gap-3 p-4 sm:grid-cols-2">
                  {(secondaryCourses.length > 0 ? secondaryCourses : featuredCourses).map((course) => (
                    <Link
                      key={course.id}
                      href={`/courses/${course.slug}`}
                      className="rounded-2xl border bg-muted/40 p-3 transition hover:border-primary/40 hover:bg-primary/5"
                    >
                      <p className="line-clamp-1 text-sm font-semibold">{course.title}</p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Users className="size-3" />
                        {course._count.enrollments} siswa terdaftar
                      </p>
                    </Link>
                  ))}
                  {featuredCourses.length === 0 && (
                    <div className="rounded-2xl border bg-muted/40 p-3">
                      <p className="text-sm font-semibold">Kursus pertama siap ditampilkan</p>
                      <p className="mt-1 text-xs text-muted-foreground">Publish kursus dari admin untuk mengisi landing.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b bg-muted/30 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-3 text-sm text-muted-foreground sm:grid-cols-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-primary" />
            Admin panel untuk operasional kursus
          </div>
          <div className="flex items-center gap-2">
            <Clock3 className="size-4 text-primary" />
            Progress siswa tersimpan otomatis
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="size-4 text-primary" />
            Sertifikat terbit saat kursus selesai
          </div>
        </div>
      </section>

      <section className="px-4 py-18 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl space-y-10">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-3xl font-black tracking-tight sm:text-4xl">Semua bagian belajar dibuat nyambung.</h2>
            <p className="text-muted-foreground">
              Dari katalog sampai sertifikat, setiap modul membantu siswa belajar tanpa kehilangan konteks.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {learningPaths.map((item) => {
              const Icon = item.icon
              return (
                <div key={item.title} className="rounded-3xl border bg-card p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                  <div className="mb-5 flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="text-base font-bold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {featuredCourses.length > 0 && (
        <section className="border-y bg-muted/25 px-4 py-18 sm:px-6 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-7xl space-y-10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl space-y-3">
                <h2 className="text-3xl font-black tracking-tight sm:text-4xl">Mulai dari kursus yang sudah tersedia.</h2>
                <p className="text-muted-foreground">Ambil kelas aktif, lanjutkan lesson, dan pantau progres dari dashboard siswa.</p>
              </div>
              <Button variant="outline" asChild className="rounded-full sm:w-auto">
                <Link href="/courses">
                  Lihat Semua Kursus
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {featuredCourses.map((course, index) => (
                <CourseCard
                  key={course.id}
                  id={course.id}
                  title={course.title}
                  slug={course.slug}
                  thumbnail={course.thumbnail}
                  level={course.level}
                  price={course.price}
                  enrollmentCount={course._count.enrollments}
                  description={course.description}
                  priority={index === 0}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="px-4 py-18 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div className="rounded-[2rem] border bg-card p-6 shadow-sm sm:p-8">
            <BookOpen className="mb-8 size-10 text-primary" />
            <h2 className="text-3xl font-black tracking-tight sm:text-4xl">Dibangun untuk siswa dan admin.</h2>
            <p className="mt-4 text-muted-foreground">
              Public landing menjual nilai belajar, sementara dashboard dan admin panel menjaga operasional tetap rapi.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {outcomes.map((item) => (
              <div key={item} className="flex gap-3 rounded-3xl border bg-background p-4 shadow-sm dark:bg-card">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" />
                <p className="text-sm leading-6 text-muted-foreground">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] border bg-primary text-primary-foreground shadow-2xl shadow-primary/20">
          <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center lg:p-12">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-black tracking-tight sm:text-4xl">Siap belajar dengan alur yang lebih jelas?</h2>
              <p className="mt-3 text-primary-foreground/80">
                Masuk ke katalog, pilih kursus, lalu lanjutkan progres belajar dari dashboard Anda.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <Button size="lg" variant="secondary" asChild className="rounded-full px-6 font-semibold">
                <Link href="/register">Daftar Gratis</Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="rounded-full border-white/35 bg-transparent px-6 font-semibold text-white hover:bg-white/10 hover:text-white">
                <Link href="/courses">Lihat Katalog</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

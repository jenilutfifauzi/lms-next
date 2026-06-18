import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { StatCard } from './_components/StatCard'
import { BookOpen, Users, GraduationCap, BarChart2, CreditCard, Wallet } from 'lucide-react'
import { Badge } from '@workspace/ui/components/badge'

export const metadata = {
  title: 'Admin Dashboard | LMS',
}

export default async function AdminDashboardPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const [
    courseCount,
    userCount,
    enrollmentCount,
    publishedCount,
    paidRevenue,
    pendingOrderCount,
    topCourses,
    lastUsers,
  ] = await Promise.all([
      db.course.count(),
      db.user.count(),
      db.enrollment.count(),
      db.course.count({ where: { published: true } }),
      db.order.aggregate({ where: { status: 'PAID' }, _sum: { amount: true } }),
      db.order.count({ where: { status: 'PENDING' } }),
      db.course.findMany({
        where: { published: true },
        orderBy: { enrollments: { _count: 'desc' } },
        take: 5,
        select: {
          id: true,
          title: true,
          slug: true,
          level: true,
          _count: { select: { enrollments: true } },
        },
      }),
      db.user.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
          _count: { select: { enrollments: true } },
        },
      }),
    ])

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold leading-tight sm:text-3xl">Dashboard Admin</h1>
        <p className="text-sm text-muted-foreground sm:text-base">Ringkasan platform LMS Anda</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-6">
        <StatCard
          icon={BookOpen}
          label="Total Kursus"
          value={courseCount}
          description={`${publishedCount} dipublish`}
          color="blue"
        />
        <StatCard
          icon={Users}
          label="Total Pengguna"
          value={userCount}
          description="akun terdaftar"
          color="purple"
        />
        <StatCard
          icon={GraduationCap}
          label="Total Enrollment"
          value={enrollmentCount}
          description="pendaftaran kursus"
          color="green"
        />
        <StatCard
          icon={BarChart2}
          label="Kursus Aktif"
          value={publishedCount}
          description={`dari ${courseCount} total kursus`}
          color="orange"
        />
        <StatCard
          icon={Wallet}
          label="Revenue Paid"
          value={`Rp ${(paidRevenue._sum.amount ?? 0).toLocaleString('id-ID')}`}
          description="order lunas"
          color="green"
        />
        <StatCard
          icon={CreditCard}
          label="Order Pending"
          value={pendingOrderCount}
          description="menunggu bayar"
          color="purple"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
        {/* Top 5 Courses */}
        <div className="overflow-hidden rounded-xl border bg-card">
          <div className="border-b px-4 py-4 sm:px-5">
            <h2 className="text-sm font-semibold">Kursus Terpopuler</h2>
            <p className="text-xs text-muted-foreground">Berdasarkan jumlah enrollment</p>
          </div>
          <div className="divide-y">
            {topCourses.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-muted-foreground sm:px-5">
                Belum ada kursus
              </p>
            ) : (
              topCourses.map((course, idx) => (
                <div key={course.id} className="flex items-start gap-3 px-4 py-3 sm:items-center sm:px-5">
                  <span className="w-5 shrink-0 text-sm font-bold text-muted-foreground">
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/admin/courses/${course.id}/edit`}
                      className="line-clamp-2 text-sm font-medium hover:text-primary sm:truncate sm:block"
                    >
                      {course.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">{course.level}</p>
                  </div>
                  <span className="shrink-0 whitespace-nowrap text-xs font-semibold sm:text-sm">
                    {course._count.enrollments} siswa
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Last 5 Users */}
        <div className="overflow-hidden rounded-xl border bg-card">
          <div className="flex flex-col gap-3 border-b px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div>
              <h2 className="text-sm font-semibold">Pengguna Terbaru</h2>
              <p className="text-xs text-muted-foreground">5 akun terakhir didaftar</p>
            </div>
            <Link
              href="/admin/users"
              className="text-xs font-medium text-primary hover:underline"
            >
              Lihat semua
            </Link>
          </div>
          <div className="divide-y">
            {lastUsers.map((user) => (
              <div key={user.id} className="flex items-start gap-3 px-4 py-3 sm:items-center sm:px-5">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  {(user.name ?? user.email ?? '?').charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {user.name ?? '(no name)'}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                </div>
                <div className="shrink-0">
                  <Badge
                    variant={user.role === 'ADMIN' ? 'default' : 'secondary'}
                    className="text-xs"
                  >
                    {user.role === 'ADMIN' ? 'Admin' : 'Siswa'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { redirect } from 'next/navigation'
import { UsersTable } from './_components/UsersTable'
import { Users } from 'lucide-react'

export const metadata = {
  title: 'Manajemen Pengguna | Admin',
}

export default async function AdminUsersPage() {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') redirect('/')

  const users = await db.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      _count: { select: { enrollments: true } },
    },
  })

  // Serialize dates for client component
  const serialized = users.map((u) => ({
    ...u,
    role: u.role as string,
    createdAt: u.createdAt.toISOString(),
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-purple-50 p-2 dark:bg-purple-950">
          <Users className="size-5 text-purple-600 dark:text-purple-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Manajemen Pengguna</h1>
          <p className="text-muted-foreground text-sm">{users.length} pengguna terdaftar</p>
        </div>
      </div>

      <UsersTable users={serialized} currentUserId={session.user.id!} />
    </div>
  )
}

'use client'

import { useState, useTransition } from 'react'
import { Input } from '@workspace/ui/components/input'
import { Badge } from '@workspace/ui/components/badge'
import { Button } from '@workspace/ui/components/button'
import { toast } from '@workspace/ui/components/sonner'
import { Search, ShieldCheck, User } from 'lucide-react'

type UserRow = {
  id: string
  name: string | null
  email: string
  role: string
  createdAt: string
  _count: { enrollments: number }
}

type UsersTableProps = {
  users: UserRow[]
  currentUserId: string
}

export function UsersTable({ users: initialUsers, currentUserId }: UsersTableProps) {
  const [search, setSearch] = useState('')
  const [users, setUsers] = useState(initialUsers)
  const [isPending, startTransition] = useTransition()
  const [loadingId, setLoadingId] = useState<string | null>(null)

  const filtered = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  )

  async function toggleRole(userId: string, currentRole: string) {
    if (userId === currentUserId) {
      toast.error('Tidak bisa mengubah role diri sendiri')
      return
    }

    const newRole = currentRole === 'ADMIN' ? 'STUDENT' : 'ADMIN'
    setLoadingId(userId)

    // Optimistic update
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
    )

    startTransition(async () => {
      try {
        const res = await fetch(`/api/admin/users/${userId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role: newRole }),
        })
        if (!res.ok) {
          const data = await res.json()
          throw new Error(data.error ?? 'Gagal mengubah role')
        }
        toast.success(`Role diubah menjadi ${newRole === 'ADMIN' ? 'Admin' : 'Siswa'}`)
      } catch (err) {
        // Rollback
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, role: currentRole } : u))
        )
        toast.error(err instanceof Error ? err.message : 'Gagal mengubah role')
      } finally {
        setLoadingId(null)
      }
    })
  }

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          placeholder="Cari nama atau email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Table */}
      <div className="rounded-xl border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Pengguna</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Role</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden sm:table-cell">
                  Enrollment
                </th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">
                  Bergabung
                </th>
                <th className="text-right px-4 py-3 font-medium text-muted-foreground">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-muted-foreground">
                    Tidak ada pengguna ditemukan
                  </td>
                </tr>
              ) : (
                filtered.map((user) => (
                  <tr key={user.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold shrink-0">
                          {(user.name ?? user.email ?? '?').charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium truncate">
                            {user.name ?? '(no name)'}
                            {user.id === currentUserId && (
                              <span className="ml-1.5 text-xs text-muted-foreground">(Anda)</span>
                            )}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={user.role === 'ADMIN' ? 'default' : 'secondary'}
                        className="text-xs gap-1"
                      >
                        {user.role === 'ADMIN' ? (
                          <ShieldCheck className="size-3" />
                        ) : (
                          <User className="size-3" />
                        )}
                        {user.role === 'ADMIN' ? 'Admin' : 'Siswa'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell text-muted-foreground">
                      {user._count.enrollments} kursus
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">
                      {new Date(user.createdAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {user.id !== currentUserId ? (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={loadingId === user.id || isPending}
                          onClick={() => toggleRole(user.id, user.role)}
                          className="text-xs"
                        >
                          {user.role === 'ADMIN' ? 'Jadikan Siswa' : 'Jadikan Admin'}
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        {filtered.length} dari {users.length} pengguna
      </p>
    </div>
  )
}

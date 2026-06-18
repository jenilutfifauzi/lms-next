import Link from 'next/link'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { GraduationCap } from 'lucide-react'
import { AdminSidebarNav } from './_components/AdminSidebarNav'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()
  if (!session?.user) redirect('/login')
  if (session.user.role !== 'ADMIN') redirect('/dashboard')

  return (
    <div className="flex min-h-screen w-full max-w-full flex-col overflow-x-hidden bg-background lg:flex-row">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:flex">
        <div className="flex items-center gap-2 border-b border-sidebar-border px-6 py-4">
          <GraduationCap className="size-6 text-primary" />
          <span className="text-lg font-bold">LMS Admin</span>
        </div>
        <AdminSidebarNav />
        <div className="border-t border-sidebar-border p-4">
          <p className="truncate text-xs text-muted-foreground">{session.user.email}</p>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex min-w-0 max-w-full flex-1 flex-col overflow-x-hidden">
        <header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur lg:static">
          <div className="flex items-center justify-between px-4 py-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-2">
              <GraduationCap className="size-5 shrink-0 text-primary lg:hidden" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold lg:hidden">LMS Admin</p>
                <p className="hidden text-sm text-muted-foreground lg:block">Admin Panel</p>
                <p className="truncate text-xs text-muted-foreground lg:hidden">
                  {session.user.email}
                </p>
              </div>
            </div>
            <Link href="/" className="shrink-0 text-sm text-muted-foreground hover:text-foreground">
              Ke Situs
            </Link>
          </div>
          <div className="border-t lg:hidden">
            <AdminSidebarNav variant="mobile" />
          </div>
        </header>
        <main className="min-w-0 flex-1 overflow-x-hidden bg-muted/20 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  )
}

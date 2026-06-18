'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@workspace/ui/lib/utils'
import {
  Award,
  CreditCard,
  LayoutDashboard,
  BookOpen,
  Settings,
  Users,
} from 'lucide-react'

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/courses', label: 'Kursus', icon: BookOpen, exact: false },
  { href: '/admin/users', label: 'Pengguna', icon: Users, exact: false },
  { href: '/admin/orders', label: 'Order', icon: CreditCard, exact: false },
  { href: '/admin/certificates', label: 'Sertifikat', icon: Award, exact: false },
  { href: '/admin/settings', label: 'Pengaturan', icon: Settings, exact: false },
]

type AdminSidebarNavProps = {
  variant?: 'sidebar' | 'mobile'
}

export function AdminSidebarNav({ variant = 'sidebar' }: AdminSidebarNavProps) {
  const pathname = usePathname()

  return (
    <nav
      className={cn(
        variant === 'mobile'
          ? 'flex gap-2 overflow-x-auto px-4 py-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
          : 'flex-1 p-4 space-y-1'
      )}
    >
      {navItems.map((item) => {
        const Icon = item.icon
        const isActive = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(item.href + '/')

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex items-center gap-2 rounded-lg text-sm font-medium transition-colors',
              variant === 'mobile'
                ? 'min-h-10 shrink-0 border px-3 py-2'
                : 'gap-3 px-3 py-2',
              isActive
                ? variant === 'mobile'
                  ? 'border-primary/30 bg-primary/10 text-primary'
                  : 'bg-sidebar-accent text-sidebar-accent-foreground'
                : variant === 'mobile'
                  ? 'border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground'
                  : 'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-sidebar-foreground/70'
            )}
          >
            <Icon className="size-4 shrink-0" />
            <span className="whitespace-nowrap">{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}

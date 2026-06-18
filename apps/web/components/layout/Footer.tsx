import Link from 'next/link'
import { GraduationCap } from 'lucide-react'
import { Separator } from '@workspace/ui/components/separator'

export function Footer() {
  return (
    <footer className="border-t bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <GraduationCap className="size-5 text-primary" />
            <span className="font-bold">LMS</span>
            <span className="text-muted-foreground text-sm">
              Platform belajar online terpercaya
            </span>
          </div>
          <nav className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link href="/courses" className="hover:text-foreground transition-colors">
              Kursus
            </Link>
            <Link href="/forum" className="hover:text-foreground transition-colors">
              Forum
            </Link>
            <Link href="/dashboard" className="hover:text-foreground transition-colors">
              Dashboard
            </Link>
          </nav>
        </div>
        <Separator />
        <p className="text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} LMS. Semua hak dilindungi.
        </p>
      </div>
    </footer>
  )
}

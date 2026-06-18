'use client'

import { useSyncExternalStore } from 'react'
import { Moon, Sun } from 'lucide-react'
import { Button } from '@workspace/ui/components/button'
import { useTheme } from '@/components/theme-provider'

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false
  )

  if (!mounted) {
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-label="Memuat toggle tema"
        className="h-9 w-[86px] rounded-full border-border/70 bg-background/70 shadow-sm backdrop-blur sm:w-[104px]"
        disabled
      />
    )
  }

  const isDark = resolvedTheme === 'dark'
  const nextTheme = isDark ? 'light' : 'dark'
  const Icon = isDark ? Moon : Sun
  const label = isDark ? 'Dark' : 'Light'

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={() => setTheme(nextTheme)}
      aria-label={`Mode ${label}. Ganti ke ${nextTheme === 'dark' ? 'Dark' : 'Light'}`}
      title={`Theme: ${label}`}
      className="h-9 gap-2 rounded-full border-border/70 bg-background/70 px-3 shadow-sm backdrop-blur transition hover:border-primary/40 hover:bg-primary/5"
    >
      <Icon className="size-4" />
      <span className="hidden text-xs font-medium sm:inline">{label}</span>
    </Button>
  )
}

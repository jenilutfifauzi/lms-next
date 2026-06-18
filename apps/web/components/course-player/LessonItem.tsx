import { CheckCircle, Circle, PlayCircle, Clock } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@workspace/ui/lib/utils'

type LessonItemProps = {
  id: string
  title: string
  slug: string
  duration: number | null
  courseSlug: string
  isActive?: boolean
  isCompleted?: boolean
}

function formatDuration(seconds: number | null): string {
  if (!seconds) return ''
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export function LessonItem({
  title,
  slug,
  duration,
  courseSlug,
  isActive = false,
  isCompleted = false,
}: LessonItemProps) {
  return (
    <Link
      href={`/learn/${courseSlug}/${slug}`}
      className={cn(
        'group flex min-w-0 items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors hover:bg-muted',
        isActive && 'bg-primary/10 text-primary font-medium'
      )}
    >
      <span className="shrink-0">
        {isCompleted ? (
          <CheckCircle className="size-4 text-green-500" />
        ) : isActive ? (
          <PlayCircle className="size-4 text-primary" />
        ) : (
          <Circle className="size-4 text-muted-foreground" />
        )}
      </span>
      <span className="min-w-0 flex-1 truncate">{title}</span>
      {duration && (
        <span className="flex shrink-0 items-center gap-0.5 text-xs text-muted-foreground">
          <Clock className="size-3" />
          {formatDuration(duration)}
        </span>
      )}
    </Link>
  )
}

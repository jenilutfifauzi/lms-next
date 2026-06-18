import { CATEGORY_CONFIG, type ForumCategoryKey } from '@/lib/forum'
import { cn } from '@workspace/ui/lib/utils'

type CategoryBadgeProps = {
  category: ForumCategoryKey
  className?: string
}

export function CategoryBadge({ category, className }: CategoryBadgeProps) {
  const config = CATEGORY_CONFIG[category]
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        config.color,
        className
      )}
    >
      {config.label}
    </span>
  )
}

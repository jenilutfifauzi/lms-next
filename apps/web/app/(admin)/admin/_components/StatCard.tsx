import { LucideIcon } from 'lucide-react'
import { cn } from '@workspace/ui/lib/utils'

type StatCardProps = {
  icon: LucideIcon
  label: string
  value: string | number
  description?: string
  color?: 'blue' | 'green' | 'purple' | 'orange'
}

const colorMap = {
  blue: 'bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400',
  green: 'bg-green-50 text-green-600 dark:bg-green-950 dark:text-green-400',
  purple: 'bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-400',
  orange: 'bg-orange-50 text-orange-600 dark:bg-orange-950 dark:text-orange-400',
}

export function StatCard({ icon: Icon, label, value, description, color = 'blue' }: StatCardProps) {
  return (
    <div className="rounded-xl border bg-card p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex items-center gap-3">
        <div className={cn('rounded-lg p-2.5', colorMap[color])}>
          <Icon className="size-5" />
        </div>
        <span className="min-w-0 text-sm font-medium text-muted-foreground">{label}</span>
      </div>
      <p className="text-2xl font-bold leading-none">{value}</p>
      {description && (
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      )}
    </div>
  )
}

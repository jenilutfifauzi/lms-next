import { Progress } from '@workspace/ui/components/progress'

type ProgressBarProps = {
  percent: number
  completedLessons?: number
  totalLessons?: number
}

export function ProgressBar({
  percent,
  completedLessons,
  totalLessons,
}: ProgressBarProps) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Progress Kursus</span>
        <span className="font-medium text-foreground">{percent}% selesai</span>
      </div>
      <Progress value={percent} className="h-2" />
      {completedLessons !== undefined && totalLessons !== undefined && (
        <p className="text-xs text-muted-foreground">
          {completedLessons} dari {totalLessons} pelajaran selesai
        </p>
      )}
    </div>
  )
}

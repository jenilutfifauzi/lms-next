'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@workspace/ui/components/button'
import { CheckCircle, Loader2 } from 'lucide-react'

type MarkCompleteButtonProps = {
  lessonId: string
  isCompleted?: boolean
  courseSlug: string
  allowRetryWhenCompleted?: boolean
}

export function MarkCompleteButton({
  lessonId,
  isCompleted: initialCompleted = false,
  courseSlug,
  allowRetryWhenCompleted = false,
}: MarkCompleteButtonProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [completed, setCompleted] = useState(initialCompleted)

  const handleMarkComplete = async () => {
    if ((completed && !allowRetryWhenCompleted) || loading) return
    setLoading(true)

    try {
      const res = await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lessonId }),
      })

      if (!res.ok) throw new Error('Failed')

      const data = await res.json()
      setCompleted(true)

      if (data.isCourseCompleted) {
        router.refresh()
        return
      }

      if (data.nextLessonSlug) {
        router.push(`/learn/${courseSlug}/${data.nextLessonSlug}`)
      } else {
        router.refresh()
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const disabled = loading || (completed && !allowRetryWhenCompleted)

  return (
    <Button
      onClick={handleMarkComplete}
      disabled={disabled}
      variant={completed && !allowRetryWhenCompleted ? 'secondary' : 'default'}
      className="gap-2"
    >
      {loading ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <CheckCircle className="size-4" />
      )}
      {allowRetryWhenCompleted ? 'Buat Sertifikat' : completed ? 'Selesai ✓' : 'Tandai Selesai'}
    </Button>
  )
}

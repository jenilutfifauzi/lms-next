'use client'

import { useState, useTransition } from 'react'
import { Heart } from 'lucide-react'
import { cn } from '@workspace/ui/lib/utils'
import { useRouter } from 'next/navigation'

type LikeButtonProps = {
  targetType: 'thread' | 'reply'
  targetSlug?: string   // for thread
  targetId?: string     // for reply
  initialLiked: boolean
  initialCount: number
  disabled?: boolean    // not logged in
}

export function LikeButton({
  targetType,
  targetSlug,
  targetId,
  initialLiked,
  initialCount,
  disabled,
}: LikeButtonProps) {
  const router = useRouter()
  const [liked, setLiked] = useState(initialLiked)
  const [count, setCount] = useState(initialCount)
  const [isPending, startTransition] = useTransition()

  const handleLike = async () => {
    if (disabled) return

    // Optimistic update
    setLiked((prev) => !prev)
    setCount((prev) => (liked ? prev - 1 : prev + 1))

    const url =
      targetType === 'thread'
        ? `/api/forum/threads/${targetSlug}/like`
        : `/api/forum/replies/${targetId}/like`

    try {
      const res = await fetch(url, { method: 'POST' })
      if (!res.ok) throw new Error()
      const data = await res.json() as { liked: boolean; count: number }
      setLiked(data.liked)
      setCount(data.count)
      startTransition(() => router.refresh())
    } catch {
      // Revert on error
      setLiked((prev) => !prev)
      setCount((prev) => (liked ? prev + 1 : prev - 1))
    }
  }

  return (
    <button
      onClick={handleLike}
      disabled={disabled || isPending}
      title={disabled ? 'Login untuk menyukai' : liked ? 'Unlike' : 'Suka'}
      className={cn(
        'flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs transition-colors',
        liked
          ? 'bg-rose-50 text-rose-600 hover:bg-rose-100'
          : 'text-muted-foreground hover:bg-muted',
        disabled && 'cursor-not-allowed opacity-50'
      )}
    >
      <Heart className={cn('h-3.5 w-3.5', liked && 'fill-rose-500')} />
      <span>{count}</span>
    </button>
  )
}

'use client'

import { useState, useTransition } from 'react'
import { Pin, PinOff } from 'lucide-react'
import { Button } from '@workspace/ui/components/button'
import { useRouter } from 'next/navigation'

type PinButtonProps = {
  slug: string
  isPinned: boolean
}

export function PinButton({ slug, isPinned: initialPinned }: PinButtonProps) {
  const router = useRouter()
  const [isPinned, setIsPinned] = useState(initialPinned)
  const [isPending, startTransition] = useTransition()

  const handlePin = async () => {
    try {
      const res = await fetch(`/api/forum/threads/${slug}/pin`, { method: 'PATCH' })
      if (!res.ok) return
      const data = await res.json() as { isPinned: boolean }
      setIsPinned(data.isPinned)
      startTransition(() => router.refresh())
    } catch {
      // silent
    }
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handlePin}
      disabled={isPending}
      className="h-7 gap-1 px-2 text-xs text-orange-600 hover:bg-orange-50"
    >
      {isPinned ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
      {isPinned ? 'Unpin' : 'Pin'}
    </Button>
  )
}

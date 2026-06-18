'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@workspace/ui/components/button'
import { Loader2, PlayCircle, ShoppingCart } from 'lucide-react'

type EnrollButtonProps = {
  courseId: string
  isEnrolled: boolean
  isLoggedIn: boolean
  isAdmin?: boolean
  courseSlug: string
  firstLessonSlug?: string | null
  price?: number
}

export function EnrollButton({
  courseId,
  isEnrolled,
  isLoggedIn,
  isAdmin = false,
  courseSlug,
  firstLessonSlug,
  price = 0,
}: EnrollButtonProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const isPaid = Math.round(price) > 0

  const handleEnroll = async () => {
    setError(null)
    if (!isLoggedIn) {
      router.push(`/login?callbackUrl=/courses/${courseSlug}`)
      return
    }
    if (isEnrolled && firstLessonSlug) {
      router.push(`/learn/${courseSlug}/${firstLessonSlug}`)
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error ?? 'Checkout failed')

      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl
        return
      }
      if (data.firstLessonSlug) {
        router.push(`/learn/${data.courseSlug}/${data.firstLessonSlug}`)
      } else {
        router.push(`/dashboard`)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memproses checkout')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-2">
      <Button
        size="lg"
        onClick={handleEnroll}
        disabled={loading || isAdmin}
        className="w-full gap-2"
        title={isAdmin ? 'Admin tidak dapat mendaftar kursus' : undefined}
      >
        {loading ? (
          <Loader2 className="size-4 animate-spin" />
        ) : isPaid && !isEnrolled ? (
          <ShoppingCart className="size-4" />
        ) : (
          <PlayCircle className="size-4" />
        )}
        {isAdmin
          ? 'Admin — Tidak Bisa Daftar'
          : isEnrolled
            ? 'Lanjutkan Belajar'
            : isPaid
              ? 'Beli Kursus'
              : 'Daftar Gratis'}
      </Button>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@workspace/ui/components/button'
import { Loader2, PlayCircle } from 'lucide-react'

type EnrollButtonProps = {
  courseId: string
  isEnrolled: boolean
  isLoggedIn: boolean
  isAdmin?: boolean
  courseSlug: string
  firstLessonSlug?: string | null
}

export function EnrollButton({
  courseId,
  isEnrolled,
  isLoggedIn,
  isAdmin = false,
  courseSlug,
  firstLessonSlug,
}: EnrollButtonProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleEnroll = async () => {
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
      const res = await fetch('/api/enroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId }),
      })
      if (!res.ok) throw new Error('Enrollment failed')
      const data = await res.json()
      if (data.firstLessonSlug) {
        router.push(`/learn/${data.courseSlug}/${data.firstLessonSlug}`)
      } else {
        router.push(`/dashboard`)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      size="lg"
      onClick={handleEnroll}
      disabled={loading || isAdmin}
      className="w-full gap-2"
      title={isAdmin ? 'Admin tidak dapat mendaftar kursus' : undefined}
    >
      {loading ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <PlayCircle className="size-4" />
      )}
      {isAdmin ? 'Admin — Tidak Bisa Daftar' : isEnrolled ? 'Lanjutkan Belajar' : 'Daftar Kursus'}
    </Button>
  )
}

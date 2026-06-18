'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from '@workspace/ui/components/sonner'
import { Loader2, Globe, EyeOff } from 'lucide-react'
import { Button } from '@workspace/ui/components/button'

type PublishToggleProps = {
  courseId: string
  published: boolean
}

export function PublishToggle({ courseId, published: initialPublished }: PublishToggleProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [published, setPublished] = useState(initialPublished)

  async function toggle() {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/courses/${courseId}/publish`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ published: !published }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error ?? 'Gagal mengubah status')
        return
      }
      setPublished(data.published)
      toast.success(data.published ? 'Kursus dipublikasikan' : 'Kursus dijadikan draft')
      router.refresh()
    } catch {
      toast.error('Terjadi kesalahan')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      variant={published ? 'outline' : 'default'}
      onClick={toggle}
      disabled={loading}
      className="gap-2"
    >
      {loading ? (
        <Loader2 className="size-4 animate-spin" />
      ) : published ? (
        <EyeOff className="size-4" />
      ) : (
        <Globe className="size-4" />
      )}
      {published ? 'Jadikan Draft' : 'Publish Kursus'}
    </Button>
  )
}

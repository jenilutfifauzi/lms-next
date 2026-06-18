'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Textarea } from '@workspace/ui/components/textarea'
import { Button } from '@workspace/ui/components/button'

type ReplyFormProps = {
  threadSlug: string
  parentId?: string | null
  onSuccess?: () => void
  placeholder?: string
  compact?: boolean
}

export function ReplyForm({ threadSlug, parentId, onSuccess, placeholder, compact }: ReplyFormProps) {
  const router = useRouter()
  const [content, setContent] = useState('')
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (content.trim().length < 5) {
      setError('Konten minimal 5 karakter')
      return
    }

    try {
      const res = await fetch(`/api/forum/threads/${threadSlug}/replies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: content.trim(), parentId: parentId ?? null }),
      })

      if (!res.ok) {
        const data = await res.json() as { error?: string }
        setError(data.error ?? 'Gagal mengirim reply')
        return
      }

      setContent('')
      onSuccess?.()
      startTransition(() => router.refresh())
    } catch {
      setError('Terjadi kesalahan, coba lagi')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={placeholder ?? 'Tulis balasan...'}
        rows={compact ? 3 : 4}
        className="resize-none"
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
      <div className="flex justify-end gap-2">
        {onSuccess && (
          <Button type="button" variant="ghost" size="sm" onClick={onSuccess}>
            Batal
          </Button>
        )}
        <Button type="submit" size="sm" disabled={isPending}>
          {isPending ? 'Mengirim...' : 'Kirim Balasan'}
        </Button>
      </div>
    </form>
  )
}

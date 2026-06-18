'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@workspace/ui/components/button'
import { Input } from '@workspace/ui/components/input'
import { Textarea } from '@workspace/ui/components/textarea'
import { Label } from '@workspace/ui/components/label'
import { CATEGORY_CONFIG, type ForumCategoryKey } from '@/lib/forum'

const CATEGORIES = Object.entries(CATEGORY_CONFIG) as [ForumCategoryKey, (typeof CATEGORY_CONFIG)[ForumCategoryKey]][]

export function ThreadForm() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const [form, setForm] = useState({
    title: '',
    content: '',
    category: 'GENERAL' as ForumCategoryKey,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (form.title.trim().length < 5) {
      setError('Judul minimal 5 karakter')
      return
    }
    if (form.content.trim().length < 20) {
      setError('Konten minimal 20 karakter')
      return
    }

    try {
      const res = await fetch('/api/forum/threads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json() as { slug?: string; error?: string }

      if (!res.ok) {
        setError(data.error ?? 'Gagal membuat thread')
        return
      }

      startTransition(() => router.push(`/forum/${data.slug}`))
    } catch {
      setError('Terjadi kesalahan, coba lagi')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="title">Judul</Label>
        <Input
          id="title"
          placeholder="Tulis judul yang jelas dan spesifik..."
          value={form.title}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          required
          minLength={5}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="category">Kategori</Label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(([key, config]) => (
            <button
              key={key}
              type="button"
              onClick={() => setForm((f) => ({ ...f, category: key }))}
              className={`rounded-full px-3 py-1 text-sm font-medium transition-all border ${
                form.category === key
                  ? 'ring-2 ring-primary ring-offset-1 ' + config.color
                  : 'border-border bg-background text-muted-foreground hover:bg-muted'
              }`}
            >
              {config.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="content">Konten</Label>
        <Textarea
          id="content"
          placeholder="Jelaskan pertanyaan atau topik diskusi Anda secara detail..."
          value={form.content}
          onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
          rows={8}
          required
          minLength={20}
        />
        <p className="text-xs text-muted-foreground">{form.content.length} karakter (min. 20)</p>
      </div>

      {error && (
        <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
      )}

      <div className="flex gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Memposting...' : 'Posting Thread'}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Batal
        </Button>
      </div>
    </form>
  )
}

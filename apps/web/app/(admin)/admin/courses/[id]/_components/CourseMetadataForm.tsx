'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from '@workspace/ui/components/sonner'
import { Loader2, Save } from 'lucide-react'
import { Button } from '@workspace/ui/components/button'
import { Input } from '@workspace/ui/components/input'
import { Label } from '@workspace/ui/components/label'

type CourseMetadataFormProps = {
  courseId: string
  initialData: {
    title: string
    slug: string
    description: string
    thumbnail: string | null
    price: number
    level: string
    published: boolean
  }
}

const LEVELS = ['Beginner', 'Intermediate', 'Advanced']

export function CourseMetadataForm({ courseId, initialData }: CourseMetadataFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    title: initialData.title,
    slug: initialData.slug,
    description: initialData.description,
    thumbnail: initialData.thumbnail ?? '',
    price: String(initialData.price),
    level: initialData.level,
  })

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = e.target
    setForm((prev) => {
      const next = { ...prev, [name]: value }
      // Auto-generate slug from title
      if (name === 'title') {
        next.slug = value
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-')
          .replace(/-+/g, '-')
          .trim()
      }
      return next
    })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/courses/${courseId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title,
          slug: form.slug,
          description: form.description,
          thumbnail: form.thumbnail || null,
          price: parseFloat(form.price) || 0,
          level: form.level,
          published: initialData.published,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error ?? 'Gagal menyimpan')
        return
      }
      toast.success('Kursus berhasil disimpan')
      router.refresh()
    } catch {
      toast.error('Terjadi kesalahan')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="min-w-0 space-y-5 overflow-x-hidden">
      <div className="space-y-2">
        <Label htmlFor="title">Judul Kursus *</Label>
        <Input
          id="title"
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="e.g. Belajar React dari Nol"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="slug">Slug URL *</Label>
        <Input
          id="slug"
          name="slug"
          value={form.slug}
          onChange={handleChange}
          placeholder="belajar-react-dari-nol"
          required
        />
        <p className="text-xs text-muted-foreground">
          URL: /courses/<span className="break-all font-mono text-foreground">{form.slug || '...'}</span>
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Deskripsi *</Label>
        <textarea
          id="description"
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Deskripsi singkat tentang kursus ini..."
          required
          rows={4}
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="thumbnail">URL Thumbnail</Label>
        <Input
          id="thumbnail"
          name="thumbnail"
          value={form.thumbnail}
          onChange={handleChange}
          placeholder="https://example.com/thumbnail.jpg"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="level">Level</Label>
          <select
            id="level"
            name="level"
            value={form.level}
            onChange={handleChange}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {LEVELS.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="price">Harga (Rp)</Label>
          <Input
            id="price"
            name="price"
            type="number"
            min="0"
            step="1000"
            value={form.price}
            onChange={handleChange}
            placeholder="0"
          />
          <p className="text-xs text-muted-foreground">Masukkan 0 untuk kursus gratis</p>
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <Button type="submit" disabled={loading} className="w-full gap-2 sm:w-auto">
          {loading ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          Simpan Perubahan
        </Button>
      </div>
    </form>
  )
}

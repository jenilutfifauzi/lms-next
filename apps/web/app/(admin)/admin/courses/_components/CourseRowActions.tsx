'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from '@workspace/ui/components/sonner'
import { Globe, EyeOff, Trash2, Loader2 } from 'lucide-react'
import { Button } from '@workspace/ui/components/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@workspace/ui/components/alert-dialog'

type Props = {
  courseId: string
  courseTitle: string
  published: boolean
}

export function CourseRowActions({ courseId, courseTitle, published: init }: Props) {
  const router = useRouter()
  const [published, setPublished] = useState(init)
  const [publishLoading, setPublishLoading] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)

  async function togglePublish() {
    setPublishLoading(true)
    try {
      const res = await fetch(`/api/admin/courses/${courseId}/publish`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ published: !published }),
      })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error ?? 'Gagal mengubah status'); return }
      setPublished(data.published)
      toast.success(data.published ? 'Kursus dipublikasikan' : 'Dijadikan draft')
      router.refresh()
    } catch { toast.error('Terjadi kesalahan') }
    finally { setPublishLoading(false) }
  }

  async function handleDelete() {
    setDeleteLoading(true)
    try {
      const res = await fetch(`/api/admin/courses/${courseId}`, { method: 'DELETE' })
      if (!res.ok) { toast.error('Gagal menghapus kursus'); return }
      toast.success('Kursus berhasil dihapus')
      router.refresh()
    } catch { toast.error('Terjadi kesalahan') }
    finally { setDeleteLoading(false) }
  }

  return (
    <>
      <Button
        variant="ghost"
        size="icon-sm"
        title={published ? 'Jadikan Draft' : 'Publish'}
        onClick={togglePublish}
        disabled={publishLoading}
      >
        {publishLoading
          ? <Loader2 className="size-3.5 animate-spin" />
          : published
          ? <EyeOff className="size-3.5" />
          : <Globe className="size-3.5" />
        }
      </Button>

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            title="Hapus"
            className="text-destructive hover:text-destructive"
            disabled={deleteLoading}
          >
            {deleteLoading
              ? <Loader2 className="size-3.5 animate-spin" />
              : <Trash2 className="size-3.5" />
            }
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Kursus?</AlertDialogTitle>
            <AlertDialogDescription>
              Kursus <strong>{courseTitle}</strong> beserta semua chapter dan lesson akan dihapus
              permanen.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Hapus Permanen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

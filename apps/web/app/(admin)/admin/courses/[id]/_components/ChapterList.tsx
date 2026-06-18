'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from '@workspace/ui/components/sonner'
import {
  ChevronDown,
  ChevronRight,
  Plus,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  Loader2,
  Check,
  X,
} from 'lucide-react'
import { Button } from '@workspace/ui/components/button'
import { Input } from '@workspace/ui/components/input'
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
import { LessonList } from './LessonList'

type Lesson = {
  id: string
  title: string
  slug: string
  order: number
  videoUrl: string | null
  duration: number | null
  content: string | null
  isFree: boolean
}

type Chapter = {
  id: string
  title: string
  order: number
  lessons: Lesson[]
}

type ChapterListProps = {
  courseId: string
  initialChapters: Chapter[]
}

export function ChapterList({ courseId, initialChapters }: ChapterListProps) {
  const router = useRouter()
  const [chapters, setChapters] = useState<Chapter[]>(initialChapters)
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())
  const [newChapterTitle, setNewChapterTitle] = useState('')
  const [addingChapter, setAddingChapter] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [savingId, setSavingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [reordering, setReordering] = useState(false)

  function toggleExpand(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  async function handleAddChapter() {
    if (!newChapterTitle.trim()) return
    setAddingChapter(true)
    try {
      const res = await fetch(`/api/admin/courses/${courseId}/chapters`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newChapterTitle.trim() }),
      })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error ?? 'Gagal menambah chapter'); return }
      const newChapter: Chapter = { ...data, lessons: [] }
      setChapters((prev) => [...prev, newChapter])
      setNewChapterTitle('')
      setExpandedIds((prev) => new Set([...prev, data.id]))
      toast.success('Chapter berhasil ditambahkan')
    } catch { toast.error('Terjadi kesalahan') }
    finally { setAddingChapter(false) }
  }

  async function handleEditChapter(chapter: Chapter) {
    if (!editTitle.trim()) return
    setSavingId(chapter.id)
    try {
      const res = await fetch(`/api/admin/courses/${courseId}/chapters/${chapter.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: editTitle.trim() }),
      })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error ?? 'Gagal mengupdate'); return }
      setChapters((prev) => prev.map((ch) => ch.id === chapter.id ? { ...ch, title: data.title } : ch))
      setEditingId(null)
      toast.success('Chapter berhasil diupdate')
    } catch { toast.error('Terjadi kesalahan') }
    finally { setSavingId(null) }
  }

  async function handleDeleteChapter(chapterId: string) {
    setDeletingId(chapterId)
    try {
      const res = await fetch(`/api/admin/courses/${courseId}/chapters/${chapterId}`, {
        method: 'DELETE',
      })
      if (!res.ok) { toast.error('Gagal menghapus chapter'); return }
      setChapters((prev) => prev.filter((ch) => ch.id !== chapterId))
      toast.success('Chapter berhasil dihapus')
    } catch { toast.error('Terjadi kesalahan') }
    finally { setDeletingId(null) }
  }

  async function handleReorder(fromIndex: number, direction: 'up' | 'down') {
    const toIndex = direction === 'up' ? fromIndex - 1 : fromIndex + 1
    if (toIndex < 0 || toIndex >= chapters.length) return
    setReordering(true)
    const reordered = [...chapters]
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    const tmp = reordered[fromIndex]!
    reordered[fromIndex] = reordered[toIndex]!
    reordered[toIndex] = tmp
    const updated = reordered.map((ch, i) => ({ ...ch, order: i + 1 }))
    setChapters(updated)
    try {
      const res = await fetch(`/api/admin/courses/${courseId}/chapters/reorder`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chapters: updated.map(({ id, order }) => ({ id, order })) }),
      })
      if (!res.ok) { toast.error('Gagal menyimpan urutan'); router.refresh(); return }
    } catch { toast.error('Terjadi kesalahan'); router.refresh() }
    finally { setReordering(false) }
  }

  function handleLessonsChange(chapterId: string, lessons: Lesson[]) {
    setChapters((prev) =>
      prev.map((ch) => ch.id === chapterId ? { ...ch, lessons } : ch)
    )
  }

  return (
    <div className="min-w-0 space-y-3 overflow-x-hidden">
      {chapters.length === 0 && (
        <p className="text-sm text-muted-foreground text-center py-6">
          Belum ada chapter. Tambahkan chapter pertama di bawah.
        </p>
      )}

      {chapters.map((chapter, index) => {
        const isExpanded = expandedIds.has(chapter.id)
        const isEditing = editingId === chapter.id
        const isDeleting = deletingId === chapter.id

        return (
          <div key={chapter.id} className="min-w-0 overflow-hidden rounded-lg border">
            {/* Chapter header */}
            <div className="flex min-w-0 flex-wrap items-center gap-2 bg-muted/30 px-3 py-3 sm:flex-nowrap sm:px-4">
              <button
                onClick={() => toggleExpand(chapter.id)}
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label={isExpanded ? 'Collapse' : 'Expand'}
              >
                {isExpanded
                  ? <ChevronDown className="size-4" />
                  : <ChevronRight className="size-4" />
                }
              </button>

              <span className="text-xs font-mono text-muted-foreground w-5 text-center">
                {chapter.order}
              </span>

              {isEditing ? (
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <Input
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="h-8 text-sm"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleEditChapter(chapter)
                      if (e.key === 'Escape') setEditingId(null)
                    }}
                    autoFocus
                  />
                  <Button
                    size="icon-sm" variant="ghost"
                    onClick={() => handleEditChapter(chapter)}
                    disabled={savingId === chapter.id}
                  >
                    {savingId === chapter.id
                      ? <Loader2 className="size-3 animate-spin" />
                      : <Check className="size-3" />
                    }
                  </Button>
                  <Button size="icon-sm" variant="ghost" onClick={() => setEditingId(null)}>
                    <X className="size-3" />
                  </Button>
                </div>
              ) : (
                <span className="min-w-0 flex-1 break-words text-sm font-medium sm:truncate">{chapter.title}</span>
              )}

              <div className="flex w-full flex-wrap items-center justify-end gap-1 sm:ml-auto sm:w-auto sm:flex-nowrap">
                <span className="text-xs text-muted-foreground mr-2">
                  {chapter.lessons.length} lesson
                </span>

                <Button
                  size="icon-sm" variant="ghost"
                  onClick={() => handleReorder(index, 'up')}
                  disabled={index === 0 || reordering}
                  title="Naikkan"
                >
                  <ArrowUp className="size-3" />
                </Button>
                <Button
                  size="icon-sm" variant="ghost"
                  onClick={() => handleReorder(index, 'down')}
                  disabled={index === chapters.length - 1 || reordering}
                  title="Turunkan"
                >
                  <ArrowDown className="size-3" />
                </Button>
                <Button
                  size="icon-sm" variant="ghost"
                  onClick={() => { setEditingId(chapter.id); setEditTitle(chapter.title) }}
                  title="Edit chapter"
                >
                  <Pencil className="size-3" />
                </Button>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size="icon-sm" variant="ghost" className="text-destructive hover:text-destructive">
                      {isDeleting ? <Loader2 className="size-3 animate-spin" /> : <Trash2 className="size-3" />}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Hapus Chapter?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Chapter <strong>{chapter.title}</strong> beserta semua lesson di dalamnya
                        akan dihapus permanen.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Batal</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleDeleteChapter(chapter.id)}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Hapus
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>

            {/* Lessons (expandable) */}
            {isExpanded && (
              <div className="min-w-0 overflow-x-hidden border-t bg-background p-3 sm:p-4">
                <LessonList
                  courseId={courseId}
                  chapterId={chapter.id}
                  initialLessons={chapter.lessons}
                  onLessonsChange={(lessons) => handleLessonsChange(chapter.id, lessons)}
                />
              </div>
            )}
          </div>
        )
      })}

      {/* Add chapter form */}
      <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:items-center">
        <Input
          value={newChapterTitle}
          onChange={(e) => setNewChapterTitle(e.target.value)}
          placeholder="Judul chapter baru..."
          className="h-9 min-w-0 text-sm"
          onKeyDown={(e) => { if (e.key === 'Enter') handleAddChapter() }}
          disabled={addingChapter}
        />
        <Button
          onClick={handleAddChapter}
          disabled={!newChapterTitle.trim() || addingChapter}
          className="w-full gap-2 whitespace-nowrap sm:w-auto"
          size="sm"
        >
          {addingChapter ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
          Tambah Chapter
        </Button>
      </div>
    </div>
  )
}

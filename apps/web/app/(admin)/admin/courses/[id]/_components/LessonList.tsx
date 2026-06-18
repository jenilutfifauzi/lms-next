'use client'

import { useState } from 'react'
import { toast } from '@workspace/ui/components/sonner'
import {
  Plus,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  Loader2,
  Check,
  X,
  Video,
  Lock,
  Unlock,
} from 'lucide-react'
import { Button } from '@workspace/ui/components/button'
import { Input } from '@workspace/ui/components/input'
import { Label } from '@workspace/ui/components/label'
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

type LessonFormData = {
  title: string
  videoUrl: string
  duration: string
  content: string
  isFree: boolean
}

const EMPTY_FORM: LessonFormData = {
  title: '',
  videoUrl: '',
  duration: '',
  content: '',
  isFree: false,
}

type LessonListProps = {
  courseId: string
  chapterId: string
  initialLessons: Lesson[]
  onLessonsChange: (lessons: Lesson[]) => void
}

export function LessonList({ courseId, chapterId, initialLessons, onLessonsChange }: LessonListProps) {
  const [lessons, setLessons] = useState<Lesson[]>(initialLessons)
  const [showAddForm, setShowAddForm] = useState(false)
  const [addForm, setAddForm] = useState<LessonFormData>(EMPTY_FORM)
  const [addingLesson, setAddingLesson] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState<LessonFormData>(EMPTY_FORM)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [reordering, setReordering] = useState(false)

  function syncLessons(updated: Lesson[]) {
    setLessons(updated)
    onLessonsChange(updated)
  }

  function generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim()
  }

  async function handleAddLesson() {
    if (!addForm.title.trim()) return
    setAddingLesson(true)
    try {
      const res = await fetch(
        `/api/admin/courses/${courseId}/chapters/${chapterId}/lessons`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: addForm.title.trim(),
            videoUrl: addForm.videoUrl.trim() || null,
            duration: addForm.duration ? parseInt(addForm.duration) : null,
            content: addForm.content.trim() || null,
            isFree: addForm.isFree,
          }),
        }
      )
      const data = await res.json()
      if (!res.ok) { toast.error(data.error ?? 'Gagal menambah lesson'); return }
      const updated = [...lessons, data as Lesson]
      syncLessons(updated)
      setAddForm(EMPTY_FORM)
      setShowAddForm(false)
      toast.success('Lesson berhasil ditambahkan')
    } catch { toast.error('Terjadi kesalahan') }
    finally { setAddingLesson(false) }
  }

  function startEdit(lesson: Lesson) {
    setEditingId(lesson.id)
    setEditForm({
      title: lesson.title,
      videoUrl: lesson.videoUrl ?? '',
      duration: lesson.duration ? String(lesson.duration) : '',
      content: lesson.content ?? '',
      isFree: lesson.isFree,
    })
  }

  async function handleEditLesson(lesson: Lesson) {
    if (!editForm.title.trim()) return
    setSavingId(lesson.id)
    try {
      const res = await fetch(
        `/api/admin/courses/${courseId}/chapters/${chapterId}/lessons/${lesson.id}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: editForm.title.trim(),
            videoUrl: editForm.videoUrl.trim() || null,
            duration: editForm.duration ? parseInt(editForm.duration) : null,
            content: editForm.content.trim() || null,
            isFree: editForm.isFree,
          }),
        }
      )
      const data = await res.json()
      if (!res.ok) { toast.error(data.error ?? 'Gagal mengupdate lesson'); return }
      const updated = lessons.map((l) => l.id === lesson.id ? (data as Lesson) : l)
      syncLessons(updated)
      setEditingId(null)
      toast.success('Lesson berhasil diupdate')
    } catch { toast.error('Terjadi kesalahan') }
    finally { setSavingId(null) }
  }

  async function handleDeleteLesson(lessonId: string) {
    setDeletingId(lessonId)
    try {
      const res = await fetch(
        `/api/admin/courses/${courseId}/chapters/${chapterId}/lessons/${lessonId}`,
        { method: 'DELETE' }
      )
      if (!res.ok) { toast.error('Gagal menghapus lesson'); return }
      const updated = lessons.filter((l) => l.id !== lessonId)
      syncLessons(updated)
      toast.success('Lesson berhasil dihapus')
    } catch { toast.error('Terjadi kesalahan') }
    finally { setDeletingId(null) }
  }

  async function handleReorder(fromIndex: number, direction: 'up' | 'down') {
    const toIndex = direction === 'up' ? fromIndex - 1 : fromIndex + 1
    if (toIndex < 0 || toIndex >= lessons.length) return
    setReordering(true)
    const reordered = [...lessons]
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    const tmp = reordered[fromIndex]!
    reordered[fromIndex] = reordered[toIndex]!
    reordered[toIndex] = tmp
    const updated = reordered.map((l, i) => ({ ...l, order: i + 1 }))
    syncLessons(updated)
    try {
      const res = await fetch(
        `/api/admin/courses/${courseId}/chapters/${chapterId}/lessons/reorder`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lessons: updated.map(({ id, order }) => ({ id, order })) }),
        }
      )
      if (!res.ok) toast.error('Gagal menyimpan urutan')
    } catch { toast.error('Terjadi kesalahan') }
    finally { setReordering(false) }
  }

  return (
    <div className="space-y-2">
      {lessons.length === 0 && !showAddForm && (
        <p className="text-xs text-muted-foreground py-2 text-center">
          Belum ada lesson di chapter ini.
        </p>
      )}

      {lessons.map((lesson, index) => {
        const isEditing = editingId === lesson.id

        return (
          <div key={lesson.id} className="border rounded-md">
            {isEditing ? (
              /* Edit form inline */
              <div className="p-3 space-y-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Edit Lesson
                  </span>
                  <Button size="icon-sm" variant="ghost" onClick={() => setEditingId(null)}>
                    <X className="size-3" />
                  </Button>
                </div>

                <LessonFormFields
                  form={editForm}
                  onChange={setEditForm}
                  disabled={savingId === lesson.id}
                />

                <div className="flex justify-end gap-2">
                  <Button size="sm" variant="outline" onClick={() => setEditingId(null)}>
                    Batal
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handleEditLesson(lesson)}
                    disabled={!editForm.title.trim() || savingId === lesson.id}
                    className="gap-1"
                  >
                    {savingId === lesson.id
                      ? <Loader2 className="size-3 animate-spin" />
                      : <Check className="size-3" />
                    }
                    Simpan
                  </Button>
                </div>
              </div>
            ) : (
              /* Lesson row */
              <div className="flex items-center gap-2 px-3 py-2">
                <span className="text-xs font-mono text-muted-foreground w-4 text-center">
                  {lesson.order}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{lesson.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    {lesson.videoUrl && (
                      <span className="text-xs text-muted-foreground flex items-center gap-0.5">
                        <Video className="size-3" /> Video
                      </span>
                    )}
                    {lesson.duration && (
                      <span className="text-xs text-muted-foreground">
                        {lesson.duration} menit
                      </span>
                    )}
                    <span className={`text-xs flex items-center gap-0.5 ${lesson.isFree ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground'}`}>
                      {lesson.isFree ? <Unlock className="size-3" /> : <Lock className="size-3" />}
                      {lesson.isFree ? 'Gratis' : 'Premium'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 ml-auto">
                  <Button
                    size="icon-sm" variant="ghost"
                    onClick={() => handleReorder(index, 'up')}
                    disabled={index === 0 || reordering}
                  >
                    <ArrowUp className="size-3" />
                  </Button>
                  <Button
                    size="icon-sm" variant="ghost"
                    onClick={() => handleReorder(index, 'down')}
                    disabled={index === lessons.length - 1 || reordering}
                  >
                    <ArrowDown className="size-3" />
                  </Button>
                  <Button size="icon-sm" variant="ghost" onClick={() => startEdit(lesson)}>
                    <Pencil className="size-3" />
                  </Button>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button size="icon-sm" variant="ghost" className="text-destructive hover:text-destructive">
                        {deletingId === lesson.id
                          ? <Loader2 className="size-3 animate-spin" />
                          : <Trash2 className="size-3" />
                        }
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Lesson?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Lesson <strong>{lesson.title}</strong> akan dihapus permanen.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDeleteLesson(lesson.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Hapus
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            )}
          </div>
        )
      })}

      {/* Add lesson form */}
      {showAddForm ? (
        <div className="border rounded-md p-3 space-y-3 bg-muted/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Tambah Lesson
            </span>
            <Button size="icon-sm" variant="ghost" onClick={() => { setShowAddForm(false); setAddForm(EMPTY_FORM) }}>
              <X className="size-3" />
            </Button>
          </div>

          <LessonFormFields form={addForm} onChange={setAddForm} disabled={addingLesson} />

          <div className="flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => { setShowAddForm(false); setAddForm(EMPTY_FORM) }}>
              Batal
            </Button>
            <Button
              size="sm"
              onClick={handleAddLesson}
              disabled={!addForm.title.trim() || addingLesson}
              className="gap-1"
            >
              {addingLesson ? <Loader2 className="size-3 animate-spin" /> : <Plus className="size-3" />}
              Tambahkan
            </Button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowAddForm(true)}
          className="w-full text-sm text-muted-foreground hover:text-foreground border border-dashed rounded-md py-2 flex items-center justify-center gap-1.5 transition-colors hover:border-foreground/30"
        >
          <Plus className="size-3.5" />
          Tambah Lesson
        </button>
      )}
    </div>
  )
}

/* ──────────────────────────────────────── */
/*  Shared form fields (add + edit)         */
/* ──────────────────────────────────────── */
function LessonFormFields({
  form,
  onChange,
  disabled,
}: {
  form: LessonFormData
  onChange: (f: LessonFormData) => void
  disabled: boolean
}) {
  function set(key: keyof LessonFormData, value: string | boolean) {
    onChange({ ...form, [key]: value })
  }

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Label className="text-xs">Judul Lesson *</Label>
        <Input
          value={form.title}
          onChange={(e) => set('title', e.target.value)}
          placeholder="e.g. Pengenalan React Hooks"
          className="h-8 text-sm"
          disabled={disabled}
          autoFocus
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label className="text-xs">URL Video (YouTube/Vimeo)</Label>
          <Input
            value={form.videoUrl}
            onChange={(e) => set('videoUrl', e.target.value)}
            placeholder="https://youtu.be/..."
            className="h-8 text-sm"
            disabled={disabled}
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Durasi (menit)</Label>
          <Input
            type="number"
            min="1"
            value={form.duration}
            onChange={(e) => set('duration', e.target.value)}
            placeholder="10"
            className="h-8 text-sm"
            disabled={disabled}
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Konten / Catatan</Label>
        <textarea
          value={form.content}
          onChange={(e) => set('content', e.target.value)}
          placeholder="Deskripsi singkat lesson ini..."
          rows={2}
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-xs ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
          disabled={disabled}
        />
      </div>

      <label className="flex items-center gap-2 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={form.isFree}
          onChange={(e) => set('isFree', e.target.checked)}
          className="rounded border-input"
          disabled={disabled}
        />
        <span className="text-xs text-muted-foreground">
          Lesson gratis (dapat diakses tanpa enroll)
        </span>
      </label>
    </div>
  )
}

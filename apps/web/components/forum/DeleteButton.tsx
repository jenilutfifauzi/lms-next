'use client'

import { useState, useTransition } from 'react'
import { Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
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
import { Button } from '@workspace/ui/components/button'

type DeleteButtonProps = {
  targetType: 'thread' | 'reply'
  targetSlug?: string   // for thread
  targetId?: string     // for reply
  redirectAfter?: string // URL to redirect after delete (for thread)
}

export function DeleteButton({
  targetType,
  targetSlug,
  targetId,
  redirectAfter,
}: DeleteButtonProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [open, setOpen] = useState(false)

  const handleDelete = async () => {
    const url =
      targetType === 'thread'
        ? `/api/forum/threads/${targetSlug}`
        : `/api/forum/replies/${targetId}`

    try {
      const res = await fetch(url, { method: 'DELETE' })
      if (!res.ok) return
      setOpen(false)
      startTransition(() => {
        if (redirectAfter) {
          router.push(redirectAfter)
        } else {
          router.refresh()
        }
      })
    } catch {
      // silent
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 gap-1 px-2 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Hapus
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus {targetType === 'thread' ? 'Thread' : 'Reply'}?</AlertDialogTitle>
          <AlertDialogDescription>
            Tindakan ini tidak bisa dibatalkan.
            {targetType === 'thread' && ' Semua reply di thread ini juga akan dihapus.'}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={isPending}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isPending ? 'Menghapus...' : 'Hapus'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

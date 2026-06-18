'use client'

import { useState } from 'react'
import { formatDistanceToNow } from 'date-fns'
import { id } from 'date-fns/locale'
import { CornerDownRight } from 'lucide-react'
import { LikeButton } from './LikeButton'
import { DeleteButton } from './DeleteButton'
import { ReplyForm } from './ReplyForm'

type ReplyItem = {
  id: string
  content: string
  createdAt: Date | string
  authorId: string
  parentId: string | null
  userLiked: boolean
  author: { id: string; name: string | null }
  _count: { likes: number }
  children?: ReplyItem[]
}

type ReplyListProps = {
  replies: ReplyItem[]
  threadSlug: string
  currentUserId?: string
  isAdmin?: boolean
}

function ReplyNode({
  reply,
  threadSlug,
  currentUserId,
  isAdmin,
  isChild = false,
}: {
  reply: ReplyItem
  threadSlug: string
  currentUserId?: string
  isAdmin?: boolean
  isChild?: boolean
}) {
  const [showReplyForm, setShowReplyForm] = useState(false)
  const isOwner = currentUserId === reply.authorId
  const canDelete = isOwner || isAdmin

  return (
    <div className={`${isChild ? 'ml-8 border-l-2 border-muted pl-4' : ''}`}>
      <div className="rounded-xl border bg-card p-4">
        {/* Header */}
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
              {reply.author.name?.charAt(0).toUpperCase() ?? '?'}
            </div>
            <span className="text-sm font-medium">{reply.author.name ?? 'Anonymous'}</span>
            <span className="text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true, locale: id })}
            </span>
          </div>
          {canDelete && (
            <DeleteButton targetType="reply" targetId={reply.id} />
          )}
        </div>

        {/* Content */}
        <p className="whitespace-pre-wrap text-sm leading-relaxed">{reply.content}</p>

        {/* Actions */}
        <div className="mt-3 flex items-center gap-2">
          <LikeButton
            targetType="reply"
            targetId={reply.id}
            initialLiked={reply.userLiked}
            initialCount={reply._count.likes}
            disabled={!currentUserId}
          />
          {!isChild && currentUserId && (
            <button
              onClick={() => setShowReplyForm((v) => !v)}
              className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted"
            >
              <CornerDownRight className="h-3.5 w-3.5" />
              Balas
            </button>
          )}
        </div>

        {/* Inline reply form */}
        {showReplyForm && (
          <div className="mt-3">
            <ReplyForm
              threadSlug={threadSlug}
              parentId={reply.id}
              compact
              placeholder={`Balas ${reply.author.name ?? 'ini'}...`}
              onSuccess={() => setShowReplyForm(false)}
            />
          </div>
        )}
      </div>

      {/* Children (1-level nested) */}
      {reply.children && reply.children.length > 0 && (
        <div className="mt-2 space-y-2">
          {reply.children.map((child) => (
            <ReplyNode
              key={child.id}
              reply={child}
              threadSlug={threadSlug}
              currentUserId={currentUserId}
              isAdmin={isAdmin}
              isChild
            />
          ))}
        </div>
      )}
    </div>
  )
}

export function ReplyList({ replies, threadSlug, currentUserId, isAdmin }: ReplyListProps) {
  if (replies.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        Belum ada balasan. Jadilah yang pertama!
      </p>
    )
  }

  return (
    <div className="space-y-4">
      {replies.map((reply) => (
        <ReplyNode
          key={reply.id}
          reply={reply}
          threadSlug={threadSlug}
          currentUserId={currentUserId}
          isAdmin={isAdmin}
        />
      ))}
    </div>
  )
}

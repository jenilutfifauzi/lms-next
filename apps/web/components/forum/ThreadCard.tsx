import Link from 'next/link'
import { MessageSquare, Heart, Pin } from 'lucide-react'
import { CategoryBadge } from './CategoryBadge'
import { type ForumCategoryKey } from '@/lib/forum'
import { formatDistanceToNow } from 'date-fns'
import { id } from 'date-fns/locale'

type ThreadCardProps = {
  thread: {
    id: string
    title: string
    slug: string
    category: ForumCategoryKey
    isPinned: boolean
    createdAt: Date | string
    author: { id: string; name: string | null }
    _count: { replies: number; likes: number }
  }
}

export function ThreadCard({ thread }: ThreadCardProps) {
  return (
    <div className="group relative rounded-xl border bg-card p-4 transition-shadow hover:shadow-md">
      {thread.isPinned && (
        <span className="absolute right-3 top-3 flex items-center gap-1 text-xs text-orange-500">
          <Pin className="h-3 w-3" />
          Pinned
        </span>
      )}
      <div className="mb-2 flex items-center gap-2">
        <CategoryBadge category={thread.category} />
        <span className="text-xs text-muted-foreground">
          {formatDistanceToNow(new Date(thread.createdAt), { addSuffix: true, locale: id })}
        </span>
      </div>
      <Link href={`/forum/${thread.slug}`}>
        <h3 className="mb-1 font-semibold leading-snug group-hover:text-primary line-clamp-2">
          {thread.title}
        </h3>
      </Link>
      <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
        <span className="font-medium">{thread.author.name ?? 'Anonymous'}</span>
        <span className="flex items-center gap-1">
          <MessageSquare className="h-3.5 w-3.5" />
          {thread._count.replies}
        </span>
        <span className="flex items-center gap-1">
          <Heart className="h-3.5 w-3.5" />
          {thread._count.likes}
        </span>
      </div>
    </div>
  )
}

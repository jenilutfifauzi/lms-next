import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { CategoryBadge } from '@/components/forum/CategoryBadge'
import { LikeButton } from '@/components/forum/LikeButton'
import { DeleteButton } from '@/components/forum/DeleteButton'
import { ReplyList } from '@/components/forum/ReplyList'
import { ReplyForm } from '@/components/forum/ReplyForm'
import { Button } from '@workspace/ui/components/button'
import { type ForumCategoryKey } from '@/lib/forum'
import { ArrowLeft, Pin, PinOff } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { id } from 'date-fns/locale'
import { PinButton } from '@/components/forum/PinButton'

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const thread = await db.thread.findUnique({ where: { slug }, select: { title: true } })
  return { title: thread?.title ?? 'Thread Forum' }
}

export default async function ThreadDetailPage({ params }: Params) {
  const session = await auth()
  const { slug } = await params

  const thread = await db.thread.findUnique({
    where: { slug },
    include: {
      author: { select: { id: true, name: true } },
      _count: { select: { likes: true } },
      likes: session?.user?.id
        ? { where: { userId: session.user.id }, select: { id: true } }
        : false,
      replies: {
        where: { parentId: null },
        orderBy: { createdAt: 'asc' },
        include: {
          author: { select: { id: true, name: true } },
          _count: { select: { likes: true } },
          likes: session?.user?.id
            ? { where: { userId: session.user.id }, select: { id: true } }
            : false,
          children: {
            orderBy: { createdAt: 'asc' },
            include: {
              author: { select: { id: true, name: true } },
              _count: { select: { likes: true } },
              likes: session?.user?.id
                ? { where: { userId: session.user.id }, select: { id: true } }
                : false,
            },
          },
        },
      },
    },
  })

  if (!thread) notFound()

  const userId = session?.user?.id
  const isAdmin = session?.user?.role === 'ADMIN'
  const isAuthor = userId === thread.authorId
  const userLikedThread = userId ? thread.likes.length > 0 : false

  // Flatten replies
  const replies = thread.replies.map((r) => ({
    ...r,
    userLiked: userId ? r.likes.length > 0 : false,
    likes: undefined,
    children: r.children.map((c) => ({
      ...c,
      userLiked: userId ? c.likes.length > 0 : false,
      likes: undefined,
    })),
  }))

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      {/* Back */}
      <Link href="/forum" className="mb-6 flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Forum
      </Link>

      {/* Thread Card */}
      <div className="rounded-xl border bg-card p-6">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <CategoryBadge category={thread.category as ForumCategoryKey} />
          {thread.isPinned && (
            <span className="flex items-center gap-1 text-xs text-orange-500">
              <Pin className="h-3 w-3" /> Pinned
            </span>
          )}
        </div>

        <h1 className="mb-3 text-xl font-bold leading-snug">{thread.title}</h1>

        {/* Author row */}
        <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
            {thread.author.name?.charAt(0).toUpperCase() ?? '?'}
          </div>
          <span className="font-medium text-foreground">{thread.author.name ?? 'Anonymous'}</span>
          <span>·</span>
          <span>{formatDistanceToNow(new Date(thread.createdAt), { addSuffix: true, locale: id })}</span>
        </div>

        {/* Content */}
        <div className="mb-5 whitespace-pre-wrap rounded-lg bg-muted/40 p-4 text-sm leading-relaxed">
          {thread.content}
        </div>

        {/* Actions row */}
        <div className="flex flex-wrap items-center gap-2">
          <LikeButton
            targetType="thread"
            targetSlug={slug}
            initialLiked={userLikedThread}
            initialCount={thread._count.likes}
            disabled={!userId}
          />
          {isAdmin && (
            <PinButton slug={slug} isPinned={thread.isPinned} />
          )}
          {(isAuthor || isAdmin) && (
            <DeleteButton targetType="thread" targetSlug={slug} redirectAfter="/forum" />
          )}
        </div>
      </div>

      {/* Replies section */}
      <div className="mt-8">
        <h2 className="mb-4 text-base font-semibold">
          {thread.replies.length} Balasan
        </h2>
        <ReplyList
          replies={replies}
          threadSlug={slug}
          currentUserId={userId}
          isAdmin={isAdmin}
        />
      </div>

      {/* Reply form */}
      <div className="mt-8">
        {userId ? (
          <div className="rounded-xl border bg-card p-5">
            <h3 className="mb-3 text-sm font-semibold">Tulis Balasan</h3>
            <ReplyForm threadSlug={slug} />
          </div>
        ) : (
          <div className="rounded-xl border bg-muted/30 p-6 text-center">
            <p className="mb-3 text-sm text-muted-foreground">Login untuk membalas thread ini</p>
            <Link href="/login">
              <Button variant="outline" size="sm">Login</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

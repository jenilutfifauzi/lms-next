import { Suspense } from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { ThreadCard } from '@/components/forum/ThreadCard'
import { Button } from '@workspace/ui/components/button'
import { CATEGORY_CONFIG, type ForumCategoryKey } from '@/lib/forum'
import { MessageSquare, Plus } from 'lucide-react'
import { ForumCategory } from '@prisma/client'

export const metadata: Metadata = {
  title: 'Forum Diskusi',
  description: 'Tanya, diskusi, dan bantu sesama pelajar',
}

const PAGE_SIZE = 10
const CATEGORIES = Object.entries(CATEGORY_CONFIG) as [ForumCategoryKey, { label: string; color: string }][]

type SearchParams = { page?: string; category?: string }

export default async function ForumPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const session = await auth()
  const sp = await searchParams
  const page = Math.max(1, parseInt(sp.page ?? '1'))
  const category = sp.category as ForumCategory | undefined

  const where = category && Object.values(ForumCategory).includes(category) ? { category } : {}

  const [threads, total] = await Promise.all([
    db.thread.findMany({
      where,
      orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        author: { select: { id: true, name: true } },
        _count: { select: { replies: true, likes: true } },
      },
    }),
    db.thread.count({ where }),
  ])

  const totalPages = Math.ceil(total / PAGE_SIZE)

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      {/* Header */}
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <MessageSquare className="h-6 w-6 text-primary" />
            Forum Diskusi
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {total} thread · Tanya, diskusi, dan bantu sesama pelajar
          </p>
        </div>
        {session?.user && (
          <Link href="/forum/new">
            <Button size="sm" className="gap-1.5">
              <Plus className="h-4 w-4" />
              Buat Thread
            </Button>
          </Link>
        )}
      </div>

      {/* Category filter */}
      <div className="mb-6 flex flex-wrap gap-2">
        <Link href="/forum">
          <button
            className={`rounded-full border px-3 py-1 text-sm font-medium transition-all ${
              !category
                ? 'bg-primary text-primary-foreground border-primary'
                : 'border-border bg-background text-muted-foreground hover:bg-muted'
            }`}
          >
            Semua
          </button>
        </Link>
        {CATEGORIES.map(([key, config]) => (
          <Link key={key} href={`/forum?category=${key}`}>
            <button
              className={`rounded-full border px-3 py-1 text-sm font-medium transition-all ${
                category === key
                  ? config.color + ' border-transparent ring-2 ring-primary ring-offset-1'
                  : 'border-border bg-background text-muted-foreground hover:bg-muted'
              }`}
            >
              {config.label}
            </button>
          </Link>
        ))}
      </div>

      {/* Thread list */}
      <Suspense fallback={<div className="py-8 text-center text-sm text-muted-foreground">Memuat...</div>}>
        {threads.length === 0 ? (
          <div className="rounded-xl border border-dashed py-16 text-center">
            <MessageSquare className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">Belum ada thread.</p>
            {session?.user && (
              <Link href="/forum/new">
                <Button variant="outline" size="sm" className="mt-4">
                  Buat Thread Pertama
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {threads.map((thread) => (
              <ThreadCard
                key={thread.id}
                thread={{
                  ...thread,
                  category: thread.category as ForumCategoryKey,
                }}
              />
            ))}
          </div>
        )}
      </Suspense>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          {page > 1 && (
            <Link href={`/forum?page=${page - 1}${category ? `&category=${category}` : ''}`}>
              <Button variant="outline" size="sm">← Prev</Button>
            </Link>
          )}
          <span className="text-sm text-muted-foreground">
            Halaman {page} dari {totalPages}
          </span>
          {page < totalPages && (
            <Link href={`/forum?page=${page + 1}${category ? `&category=${category}` : ''}`}>
              <Button variant="outline" size="sm">Next →</Button>
            </Link>
          )}
        </div>
      )}
    </div>
  )
}

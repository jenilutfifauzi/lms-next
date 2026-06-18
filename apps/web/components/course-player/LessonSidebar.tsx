'use client'

import { useState } from 'react'
import { ChevronDown, ChevronRight, Search } from 'lucide-react'
import { Input } from '@workspace/ui/components/input'
import { Separator } from '@workspace/ui/components/separator'
import { LessonItem } from './LessonItem'

type Lesson = {
  id: string
  title: string
  slug: string
  duration: number | null
}

type Chapter = {
  id: string
  title: string
  order: number
  lessons: Lesson[]
}

type CompletedLessonIds = Set<string>

type LessonSidebarProps = {
  chapters: Chapter[]
  courseSlug: string
  activeLessonSlug: string
  completedLessonIds: CompletedLessonIds
}

export function LessonSidebar({
  chapters,
  courseSlug,
  activeLessonSlug,
  completedLessonIds,
}: LessonSidebarProps) {
  const [search, setSearch] = useState('')
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set())

  const toggleCollapse = (chapterId: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev)
      if (next.has(chapterId)) next.delete(chapterId)
      else next.add(chapterId)
      return next
    })
  }

  const filteredChapters = chapters
    .map((ch) => ({
      ...ch,
      lessons: ch.lessons.filter((l) =>
        l.title.toLowerCase().includes(search.toLowerCase())
      ),
    }))
    .filter((ch) => ch.lessons.length > 0 || search === '')

  return (
    <div className="flex h-full min-w-0 flex-col overflow-x-hidden">
      {/* Search */}
      <div className="border-b p-3">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
          <Input
            placeholder="Cari pelajaran..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-7 h-8 text-sm"
          />
        </div>
      </div>

      {/* Chapter list */}
      <div className="flex-1 space-y-1 overflow-y-auto overflow-x-hidden p-2">
        {filteredChapters.map((chapter, idx) => {
          const isOpen = !collapsed.has(chapter.id)
          return (
            <div key={chapter.id}>
              <button
                onClick={() => toggleCollapse(chapter.id)}
                className="flex w-full min-w-0 items-center gap-2 rounded-md px-2 py-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {isOpen ? (
                  <ChevronDown className="size-3.5 shrink-0" />
                ) : (
                  <ChevronRight className="size-3.5 shrink-0" />
                )}
                <span className="min-w-0 flex-1 truncate text-left">
                  {idx + 1}. {chapter.title}
                </span>
                <span className="shrink-0 text-xs font-normal normal-case tracking-normal opacity-60">
                  {chapter.lessons.length} pelajaran
                </span>
              </button>
              {isOpen && (
                <div className="mt-0.5 space-y-0.5">
                  {chapter.lessons.map((lesson) => (
                    <LessonItem
                      key={lesson.id}
                      id={lesson.id}
                      title={lesson.title}
                      slug={lesson.slug}
                      duration={lesson.duration}
                      courseSlug={courseSlug}
                      isActive={lesson.slug === activeLessonSlug}
                      isCompleted={completedLessonIds.has(lesson.id)}
                    />
                  ))}
                </div>
              )}
              {idx < filteredChapters.length - 1 && (
                <Separator className="my-1 opacity-50" />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

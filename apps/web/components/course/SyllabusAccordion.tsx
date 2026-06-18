'use client'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@workspace/ui/components/accordion'
import { Lock, Play, CheckCircle } from 'lucide-react'

type Lesson = {
  id: string
  title: string
  slug: string
  duration: number | null
  isFree: boolean
}

type Chapter = {
  id: string
  title: string
  order: number
  lessons: Lesson[]
}

type SyllabusAccordionProps = {
  chapters: Chapter[]
  enrolled?: boolean
  courseSlug?: string
}

function formatDuration(seconds: number | null): string {
  if (!seconds) return ''
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export function SyllabusAccordion({
  chapters,
  enrolled = false,
  courseSlug,
}: SyllabusAccordionProps) {
  return (
    <Accordion type="multiple" className="space-y-2">
      {chapters.map((chapter, idx) => (
        <AccordionItem
          key={chapter.id}
          value={chapter.id}
          className="border rounded-lg overflow-hidden"
        >
          <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-muted/50">
            <div className="flex items-center gap-3 text-left">
              <span className="text-xs font-mono text-muted-foreground w-5">
                {idx + 1}
              </span>
              <span className="font-medium text-sm">{chapter.title}</span>
              <span className="text-xs text-muted-foreground ml-auto mr-2">
                {chapter.lessons.length} pelajaran
              </span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-0 pb-0">
            <ul className="divide-y">
              {chapter.lessons.map((lesson) => {
                const accessible = enrolled || lesson.isFree
                return (
                  <li
                    key={lesson.id}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted/30 transition-colors"
                  >
                    {accessible ? (
                      <Play className="size-3.5 text-primary shrink-0" />
                    ) : (
                      <Lock className="size-3.5 text-muted-foreground shrink-0" />
                    )}
                    <span className="text-sm flex-1 truncate">{lesson.title}</span>
                    {lesson.isFree && (
                      <span className="text-xs text-green-600 dark:text-green-400 font-medium">
                        Gratis
                      </span>
                    )}
                    {lesson.duration && (
                      <span className="text-xs text-muted-foreground">
                        {formatDuration(lesson.duration)}
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

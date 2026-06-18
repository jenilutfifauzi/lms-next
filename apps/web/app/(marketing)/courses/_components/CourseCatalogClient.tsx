'use client'

import { useState } from 'react'
import { CourseCard } from '@/components/course/CourseCard'
import { Input } from '@workspace/ui/components/input'
import { Badge } from '@workspace/ui/components/badge'
import { Search } from 'lucide-react'

type Course = {
  id: string
  title: string
  slug: string
  thumbnail: string | null
  level: string
  price: number
  description: string
  _count: { enrollments: number }
}

type CourseCatalogClientProps = {
  initialCourses: Course[]
}

const LEVELS = ['Semua', 'Beginner', 'Intermediate', 'Advanced']

export function CourseCatalogClient({ initialCourses }: CourseCatalogClientProps) {
  const [search, setSearch] = useState('')
  const [activeLevel, setActiveLevel] = useState('Semua')

  const filtered = initialCourses.filter((c) => {
    const matchSearch =
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase())
    const matchLevel = activeLevel === 'Semua' || c.level === activeLevel
    return matchSearch && matchLevel
  })

  return (
    <div className="space-y-6">
      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          placeholder="Cari kursus..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Level filter badges */}
      <div className="flex flex-wrap gap-2">
        {LEVELS.map((lvl) => (
          <button key={lvl} onClick={() => setActiveLevel(lvl)}>
            <Badge
              variant={activeLevel === lvl ? 'default' : 'secondary'}
              className="cursor-pointer text-xs px-3 py-1"
            >
              {lvl}
            </Badge>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          Tidak ada kursus ditemukan untuk &ldquo;{search}&rdquo;
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((course, idx) => (
            <CourseCard
              key={course.id}
              id={course.id}
              title={course.title}
              slug={course.slug}
              thumbnail={course.thumbnail}
              level={course.level}
              price={course.price}
              enrollmentCount={course._count.enrollments}
              description={course.description}
              priority={idx === 0}
            />
          ))}
        </div>
      )}
    </div>
  )
}

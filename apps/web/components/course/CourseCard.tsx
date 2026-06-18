import Link from 'next/link'
import Image from 'next/image'
import { Badge } from '@workspace/ui/components/badge'
import { Users } from 'lucide-react'

type CourseCardProps = {
  id: string
  title: string
  slug: string
  thumbnail: string | null
  level: string
  price: number
  enrollmentCount?: number
  description?: string
  priority?: boolean
}

export function CourseCard({
  title,
  slug,
  thumbnail,
  level,
  price,
  enrollmentCount = 0,
  description,
  priority = false,
}: CourseCardProps) {
  return (
    <Link href={`/courses/${slug}`} className="group block">
      <div className="rounded-xl border bg-card text-card-foreground overflow-hidden shadow-sm hover:shadow-md transition-shadow">
        {/* Thumbnail */}
        <div className="relative aspect-video bg-muted overflow-hidden">
          {thumbnail ? (
            <Image
              src={thumbnail}
              alt={title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              priority={priority}
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
              <span className="text-3xl font-bold text-primary/30">LMS</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4 space-y-2">
          <div className="flex items-center justify-between">
            <Badge variant="secondary" className="text-xs">
              {level}
            </Badge>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Users className="size-3" />
              {enrollmentCount} siswa
            </span>
          </div>
          <h3 className="font-semibold leading-tight line-clamp-2 group-hover:text-primary transition-colors">
            {title}
          </h3>
          {description && (
            <p className="text-sm text-muted-foreground line-clamp-2">
              {description}
            </p>
          )}
          <div className="pt-1">
            {price === 0 ? (
              <span className="text-sm font-semibold text-green-600 dark:text-green-400">
                Gratis
              </span>
            ) : (
              <span className="text-sm font-semibold">
                Rp {price.toLocaleString('id-ID')}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}

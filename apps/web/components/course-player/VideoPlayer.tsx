'use client'

import { Suspense } from 'react'
import ReactPlayer from 'react-player'

type VideoPlayerProps = {
  url: string
  thumbnail?: string
}

function VideoSkeleton() {
  return (
    <div className="aspect-video bg-black flex items-center justify-center rounded-lg">
      <div className="animate-pulse text-white/50 text-sm">Memuat video...</div>
    </div>
  )
}

export function VideoPlayer({ url, thumbnail }: VideoPlayerProps) {
  return (
    <div className="relative aspect-video overflow-hidden bg-black lg:rounded-lg">
      <Suspense fallback={<VideoSkeleton />}>
        <ReactPlayer
          src={url}
          width="100%"
          height="100%"
          controls
          light={thumbnail || true}
          config={{
            youtube: {
              rel: 0,
            },
          }}
        />
      </Suspense>
    </div>
  )
}

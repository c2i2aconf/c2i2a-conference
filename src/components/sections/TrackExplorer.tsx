'use client'

import { Plus } from 'lucide-react'
import { useState } from 'react'

import { PointCloud } from '@/components/visual/PointCloud'
import { TRACK_SHAPES } from '@/components/visual/shapes'
import { cn } from '@/lib/utils'

export interface Track {
  id: number
  title: string
  description?: string | null
  topics: string[]
}

/** The edition's tracks as an accordion, next to a point cloud that takes the shape of each one. */
export function TrackExplorer({ tracks }: { tracks: Track[] }) {
  const [open, setOpen] = useState(0)
  const [preview, setPreview] = useState<number | null>(null)
  const shown = preview ?? Math.max(0, open)

  return (
    <div className="grid gap-x-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <div className="sticky top-[4.5rem] z-10 -mx-4 h-44 sm:h-56 bg-field lg:order-2 lg:top-28 lg:mx-0 lg:h-[34rem] lg:self-start">
        <PointCloud shape={TRACK_SHAPES[shown % TRACK_SHAPES.length]} />
      </div>
      <ul className="border-t border-white/25">
        {tracks.map((track, index) => {
          const isOpen = open === index
          return (
            <li key={track.id} className="border-b border-white/25">
              <h3>
                <button
                  type="button"
                  id={`track-${track.id}`}
                  aria-expanded={isOpen}
                  aria-controls={`track-panel-${track.id}`}
                  onClick={() => {
                    setPreview(null)
                    setOpen(isOpen ? -1 : index)
                  }}
                  onPointerMove={(event) => {
                    // Only a real move: rows also slide under a resting pointer when one opens.
                    const moved = event.movementX !== 0 || event.movementY !== 0
                    if (event.pointerType === 'mouse' && moved) setPreview(index)
                  }}
                  onPointerLeave={() => setPreview(null)}
                  className={cn(
                    'font-display flex w-full cursor-pointer items-center justify-between gap-6 py-5 text-left text-xl leading-snug font-medium text-balance transition-colors sm:text-2xl lg:py-6',
                    isOpen ? 'text-accent' : 'text-white hover:text-accent',
                  )}
                >
                  {track.title}
                  <Plus
                    aria-hidden
                    className={cn(
                      'h-6 w-6 shrink-0 transition-transform duration-300',
                      isOpen && 'rotate-45',
                    )}
                  />
                </button>
              </h3>
              <div
                id={`track-panel-${track.id}`}
                role="region"
                aria-labelledby={`track-${track.id}`}
                inert={!isOpen}
                className={cn(
                  'grid transition-[grid-template-rows,opacity] duration-500 ease-out',
                  isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
                )}
              >
                <div className="overflow-hidden">
                  {track.description && (
                    <p className="max-w-prose text-white/85">{track.description}</p>
                  )}
                  {track.topics.length > 0 && (
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {track.topics.map((topic) => (
                        <li
                          key={topic}
                          className="rounded-2xl bg-white/12 px-3 py-1.5 text-sm leading-snug text-white"
                        >
                          {topic.replace(/\.$/, '')}
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="h-7" />
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

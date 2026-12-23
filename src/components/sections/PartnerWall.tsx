import Image from 'next/image'

import { getMediaOriginal } from '@/lib/media'
import { cn } from '@/lib/utils'
import type { Sponsor } from '@/payload-types'

/**
 * Partner logos on equal white tiles. Uses the original file, never the cropped
 * thumbnail, because logos come tall, wide and round.
 */
export function PartnerWall({
  partners,
  detailed = false,
  className,
}: {
  partners: Sponsor[]
  /** Also show each partner's description */
  detailed?: boolean
  className?: string
}) {
  return (
    <ul
      className={cn(
        'grid gap-x-5 gap-y-9',
        detailed ? 'sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5',
        className,
      )}
    >
      {partners.map((partner) => {
        const logo = getMediaOriginal(partner.logo)
        const content = (
          <>
            <span
              className={cn(
                'relative flex items-center justify-center overflow-hidden rounded-2xl border bg-white p-4 sm:p-6 transition-colors group-hover:border-primary',
                detailed ? 'aspect-[16/9]' : 'aspect-[4/3]',
              )}
            >
              {logo ? (
                <span className="relative h-full w-full">
                  <Image
                    src={logo.url}
                    alt=""
                    fill
                    sizes={
                      detailed ? '(max-width: 640px) 90vw, 380px' : '(max-width: 768px) 45vw, 230px'
                    }
                    className="object-contain transition-transform duration-500 group-hover:scale-105"
                  />
                </span>
              ) : (
                <span
                  aria-hidden
                  className="font-display text-center text-base leading-tight sm:text-xl font-bold text-balance text-field"
                >
                  {partner.name}
                </span>
              )}
            </span>
            {(logo || detailed) && (
              <span className="mt-3 block leading-snug font-semibold text-pretty group-hover:text-primary">
                {partner.name}
              </span>
            )}
            {!logo && !detailed && <span className="sr-only">{partner.name}</span>}
            {detailed && partner.description && (
              <span className="mt-1 block leading-snug text-muted-foreground">
                {partner.description}
              </span>
            )}
          </>
        )
        return (
          <li key={partner.id} className="reveal">
            {partner.website ? (
              <a
                href={partner.website}
                target="_blank"
                rel="noopener noreferrer"
                className="group block rounded-2xl"
              >
                {content}
              </a>
            ) : (
              <div className="group">{content}</div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

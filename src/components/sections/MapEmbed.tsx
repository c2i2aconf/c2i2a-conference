import { PointCloud } from '@/components/visual/PointCloud'
import { cn } from '@/lib/utils'

type MapEmbedProps = {
  /** Google Maps URL from the edition; only `…embed…` URLs render as an iframe */
  url?: string | null
  /** Accessible iframe title */
  title: string
  /** Classes controlling the frame size, e.g. `h-full min-h-[320px]` */
  className?: string
}

export function MapEmbed({ url, title, className = 'h-full min-h-[320px]' }: MapEmbedProps) {
  const embedUrl = url && url.includes('google') && url.includes('embed') ? url : null

  return (
    <div
      className={cn(
        'overflow-hidden rounded-3xl border border-border bg-muted',
        className
      )}
    >
      {embedUrl ? (
        <iframe
          src={embedUrl}
          title={title}
          className={cn('w-full border-0', className)}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <div className={cn('bg-ochre', className)}>
          <PointCloud shape="koutoubia" color="#fff1e2" highlight="#ffd261" />
        </div>
      )}
    </div>
  )
}

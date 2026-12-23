import type { CSSProperties, ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface RevealProps {
  children: ReactNode
  /** Stagger delay in seconds */
  delay?: number
  className?: string
}

/**
 * Subtle scroll-reveal, driven by CSS scroll timelines (`.reveal` in globals.css).
 * Browsers without them, and reduced-motion visitors, simply see the content.
 */
export function Reveal({ children, delay = 0, className }: RevealProps) {
  return (
    <div className={cn('reveal', className)} style={{ '--reveal-delay': delay } as CSSProperties}>
      {children}
    </div>
  )
}

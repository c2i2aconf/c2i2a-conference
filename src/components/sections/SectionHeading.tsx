import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

interface SectionHeadingProps {
  title: string
  subtitle?: string
  /** On a full-bleed colour field: white text in both themes */
  inverse?: boolean
  /** Shown at the end of the row on wide screens, e.g. a "view all" link */
  children?: ReactNode
}

/** Uniform section header: display title, optional subtitle and action. */
export function SectionHeading({
  title,
  subtitle,
  inverse = false,
  children,
}: SectionHeadingProps) {
  return (
    <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
      <div className="max-w-3xl">
        <h2
          className={cn(
            'font-display text-3xl leading-[1.08] font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl',
            inverse && 'text-white',
          )}
        >
          {title}
        </h2>
        {subtitle && (
          <p
            className={cn(
              'mt-4 text-lg leading-7 text-pretty',
              inverse ? 'text-white/85' : 'text-muted-foreground',
            )}
          >
            {subtitle}
          </p>
        )}
      </div>
      {children}
    </div>
  )
}

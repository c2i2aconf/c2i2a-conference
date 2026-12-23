'use client'

import * as React from 'react'

/** Sticky header: transparent over a hero, solid once the page is scrolled (see globals.css). */
export function HeaderShell({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = React.useState(false)

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      data-top={!scrolled}
      className="sticky top-0 z-50 w-full border-b bg-background/95 text-foreground backdrop-blur-md transition-colors duration-300"
    >
      {children}
    </header>
  )
}

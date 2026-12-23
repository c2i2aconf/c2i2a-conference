import { AtlasTerrain } from '@/components/visual/AtlasTerrain'

interface PageHeroProps {
  eyebrow?: string
  title: string
  subtitle?: string
}

/** Page header shared by all content pages: the home page's dusk range, in a lower band. */
export function PageHero({ eyebrow, title, subtitle }: PageHeroProps) {
  // Each page looks at its own stretch of the Atlas.
  const seed = 5 + (Array.from(title).reduce((sum, char) => sum + char.charCodeAt(0), 0) % 40)

  return (
    <section
      data-hero
      className="bg-dusk-band relative isolate overflow-hidden pt-32 pb-56 md:pt-40 md:pb-60"
    >
      <AtlasTerrain seed={seed} horizon={-0.72} className="-z-10" />
      <div className="container">
        {eyebrow && <p className="font-display mb-3 text-lg font-medium text-accent">{eyebrow}</p>}
        <h1 className="font-display max-w-4xl text-4xl leading-[1.05] font-bold tracking-tight text-balance text-white sm:text-5xl lg:text-7xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-5 max-w-2xl text-lg leading-7 text-pretty text-white/90 md:text-xl md:leading-8">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  )
}

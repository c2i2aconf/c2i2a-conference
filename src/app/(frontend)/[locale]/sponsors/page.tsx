import { getTranslations, setRequestLocale } from 'next-intl/server'
import Image from 'next/image'
import type { Metadata } from 'next'

import { getLiveEdition, getSponsors } from '@/lib/queries'
import { getMediaVariant } from '@/lib/media'
import { PageHero } from '@/components/sections/PageHero'
import { Sponsor } from '@/payload-types'

// CMS edits revalidate on demand (collection hooks); hourly ISR is the fallback
export const revalidate = 3600

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: 'fr' | 'en' }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'sponsors' })
  return { title: t('title') }
}

export default async function SponsorsPage({
  params,
}: {
  params: Promise<{ locale: 'fr' | 'en' }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  const t = await getTranslations({ locale, namespace: 'sponsors' })
  const edition = await getLiveEdition(locale)
  const sponsors = edition ? await getSponsors(edition.id, locale) : []

  // Paid tiers first; plain partners are grouped by what kind of partner they are.
  const tiers = ['platinum', 'gold', 'silver', 'bronze'] as const
  const partnerTypes = ['organization', 'research-unit', 'laboratory', 'journal'] as const
  const sections: { key: string; title: string; prominence: 'platinum' | 'gold' | 'standard'; items: Sponsor[] }[] = [
    ...tiers.map((tier) => ({
      key: tier,
      title: t(`tiers.${tier}`),
      prominence: tier === 'platinum' || tier === 'gold' ? tier : ('standard' as const),
      items: sponsors.filter((sponsor) => sponsor.tier === tier),
    })),
    ...partnerTypes.map((type) => ({
      key: type,
      title: t(`types.${type}`),
      prominence: 'standard' as const,
      items: sponsors.filter(
        (sponsor) => sponsor.tier === 'partner' && (sponsor.partnerType ?? 'organization') === type,
      ),
    })),
  ].filter((section) => section.items.length > 0)

  return (
    <>
      <PageHero title={t('title')} subtitle={t('subtitle')} />
      <div className="container py-12 md:py-20">
        {!edition || sponsors.length === 0 ? (
          <p className="text-center text-muted-foreground">{t('empty')}</p>
        ) : (
          <div className="space-y-16">
            {sections.map((section) => {
              const isPlatinum = section.prominence === 'platinum'
              const isGold = section.prominence === 'gold'

              return (
                <section key={section.key} className="text-center">
                  <h2 className="text-2xl font-bold mb-8 text-muted-foreground uppercase tracking-wider">
                    {section.title}
                  </h2>
                  <div
                    className={`flex flex-wrap justify-center gap-6 ${isPlatinum ? 'max-w-4xl mx-auto' : ''}`}
                  >
                    {section.items.map((sponsor) => {
                      const logo = getMediaVariant(sponsor.logo, 'thumbnail')
                      const cardClasses = `block bg-white p-6 rounded-xl border hover:shadow-lg transition-all ${
                        isPlatinum
                          ? 'w-full md:w-80 h-48'
                          : isGold
                            ? 'w-full sm:w-64 h-40'
                            : 'w-full sm:w-64 min-h-32'
                      }`
                      const cardContent = logo ? (
                        <div className="w-full h-full flex items-center justify-center">
                          <Image
                            src={logo.url}
                            alt={sponsor.name}
                            width={logo.width ?? 300}
                            height={logo.height ?? 120}
                            className="max-w-full max-h-full w-auto h-auto object-contain filter grayscale hover:grayscale-0 transition-all duration-300"
                          />
                        </div>
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-center">
                          <span className="text-lg font-bold text-slate-800">{sponsor.name}</span>
                          {sponsor.description ? (
                            <span className="text-sm leading-snug text-slate-600">{sponsor.description}</span>
                          ) : null}
                        </div>
                      )
                      return sponsor.website ? (
                        <a
                          key={sponsor.id}
                          href={sponsor.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={cardClasses}
                        >
                          {cardContent}
                        </a>
                      ) : (
                        <div key={sponsor.id} className={cardClasses}>
                          {cardContent}
                        </div>
                      )
                    })}
                  </div>
                </section>
              )
            })}
          </div>
        )}
      </div>
    </>
  )
}

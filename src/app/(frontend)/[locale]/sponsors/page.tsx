import { getTranslations, setRequestLocale } from 'next-intl/server'
import type { Metadata } from 'next'

import { getLiveEdition, getSponsors } from '@/lib/queries'
import { PageHero } from '@/components/sections/PageHero'
import { PartnerWall } from '@/components/sections/PartnerWall'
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
  const sections: { key: string; title: string; items: Sponsor[] }[] = [
    ...tiers.map((tier) => ({
      key: tier,
      title: t(`tiers.${tier}`),
      items: sponsors.filter((sponsor) => sponsor.tier === tier),
    })),
    ...partnerTypes.map((type) => ({
      key: type,
      title: t(`types.${type}`),
      items: sponsors.filter(
        (sponsor) => sponsor.tier === 'partner' && (sponsor.partnerType ?? 'organization') === type,
      ),
    })),
  ].filter((section) => section.items.length > 0)

  return (
    <>
      <PageHero title={t('title')} subtitle={t('subtitle')} />
      <div className="container section-pad">
        {!edition || sponsors.length === 0 ? (
          <p className="text-lg text-muted-foreground">{t('empty')}</p>
        ) : (
          <div className="space-y-20">
            {sections.map((section) => (
              <section key={section.key}>
                <h2 className="font-display text-3xl font-bold tracking-tight">{section.title}</h2>
                <PartnerWall partners={section.items} detailed className="mt-8" />
              </section>
            ))}
          </div>
        )}
      </div>
    </>
  )
}

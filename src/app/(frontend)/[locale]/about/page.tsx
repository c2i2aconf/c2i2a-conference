import { getTranslations, setRequestLocale } from 'next-intl/server'
import { editionBrand } from '@/lib/brand'
import Image from 'next/image'
import type { Metadata } from 'next'

import { getLiveEdition, getSiteSettings } from '@/lib/queries'
import { PageHero } from '@/components/sections/PageHero'
import { ConferenceDateDisplay } from '@/components/sections/ConferenceDateDisplay'
import { ArticleBody } from '@/components/sections/ArticleBody'
import { Button } from '@/components/ui/button'
import { Link } from '@/i18n/navigation'
import { articleOutline } from '@/lib/rich-text'
import { formatDateRange } from '@/lib/dates'

// CMS edits revalidate on demand (collection hooks); hourly ISR is the fallback
export const revalidate = 3600

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: 'fr' | 'en' }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'about' })
  return { title: t('title') }
}

export default async function AboutPage({ params }: { params: Promise<{ locale: 'fr' | 'en' }> }) {
  const { locale } = await params
  setRequestLocale(locale)

  const t = await getTranslations({ locale, namespace: 'about' })
  const edition = await getLiveEdition(locale)
  const settings = await getSiteSettings(locale)

  const tNav = await getTranslations({ locale, namespace: 'nav' })
  const outline = articleOutline(edition?.description)

  const poster =
    edition?.posterImage && typeof edition.posterImage === 'object' && edition.posterImage.url
      ? edition.posterImage
      : null

  return (
    <>
      <PageHero eyebrow={editionBrand(settings?.siteName, edition?.year)} title={t('title')} />

      <section className="container section-pad">
        {!edition || !edition.description ? (
          <p className="text-lg text-muted-foreground">{t('empty')}</p>
        ) : (
          <div className="grid items-start gap-14 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-20">
            <div>
              <ArticleBody data={edition.description} />
              {edition.conferenceDateStatus !== 'confirmed' && (
                <div className="mt-12 flex">
                  <ConferenceDateDisplay edition={edition} locale={locale} showEditorialNote />
                </div>
              )}
            </div>
            <aside className="space-y-8 lg:sticky lg:top-28">
              <div className="rounded-3xl bg-field p-7 text-white">
                {edition.startDate && edition.endDate && (
                  <p className="font-display text-3xl leading-tight font-bold">
                    {formatDateRange(edition.startDate, edition.endDate, locale)}
                  </p>
                )}
                {edition.venue && <p className="mt-2 text-lg">{edition.venue}</p>}
                <Button
                  asChild
                  size="lg"
                  className="mt-6 w-full bg-accent text-accent-foreground hover:bg-white hover:text-night"
                >
                  <Link href="/call-for-papers">{tNav('callForPapers')}</Link>
                </Button>
              </div>
              {outline.length > 1 && (
                <nav aria-label={t('contents')} className="hidden lg:block">
                  <p className="font-display text-lg font-semibold">{t('contents')}</p>
                  <ul className="mt-3 space-y-2.5">
                    {outline.map(({ id, text }) => (
                      <li key={id}>
                        <a
                          href={`#${id}`}
                          className="leading-snug text-muted-foreground transition-colors hover:text-primary"
                        >
                          {text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
              {poster?.url && (
                <figure className="academic-card overflow-hidden">
                  <Image
                    src={poster.url}
                    alt={t('poster')}
                    width={poster.width ?? 640}
                    height={poster.height ?? 900}
                    className="h-auto w-full object-cover"
                  />
                </figure>
              )}
            </aside>
          </div>
        )}
      </section>
    </>
  )
}

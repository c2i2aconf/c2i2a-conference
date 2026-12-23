import { getTranslations, setRequestLocale } from 'next-intl/server'
import type { Metadata } from 'next'

import { getLiveEdition, getImportantDates } from '@/lib/queries'
import { formatDate, toDateUTC } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { PageHero } from '@/components/sections/PageHero'

// CMS edits revalidate on demand (collection hooks); hourly ISR is the fallback
export const revalidate = 3600

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: 'fr' | 'en' }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'dates' })
  return { title: t('title') }
}

export default async function DatesPage({ params }: { params: Promise<{ locale: 'fr' | 'en' }> }) {
  const { locale } = await params
  setRequestLocale(locale)

  const t = await getTranslations({ locale, namespace: 'dates' })
  const edition = await getLiveEdition(locale)
  const dates = edition ? await getImportantDates(edition.id, locale) : []
  const chronologicalDates = [...dates].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  )

  const nextIndex = chronologicalDates.findIndex((item) => toDateUTC(item.date) >= new Date())

  return (
    <>
      <PageHero title={t('title')} subtitle={t('subtitle')} />
      <div className="container section-pad">
        {!edition || dates.length === 0 ? (
          <p className="text-lg text-muted-foreground">{t('empty')}</p>
        ) : (
          <ol>
            {chronologicalDates.map((item, index) => {
              const isNext = index === nextIndex
              return (
                <li
                  key={item.id}
                  className={cn(
                    'reveal grid items-center gap-x-8 gap-y-3 py-7 sm:grid-cols-[15rem_minmax(0,1fr)_auto] lg:grid-cols-[22rem_minmax(0,1fr)_auto]',
                    isNext
                      ? '-mx-4 rounded-3xl bg-accent px-4 text-night sm:-mx-8 sm:px-8 sm:py-10'
                      : 'border-b',
                  )}
                >
                  <time
                    dateTime={item.date.slice(0, 10)}
                    className={cn(
                      'font-display flex items-baseline gap-3',
                      !isNext && 'text-primary',
                    )}
                  >
                    <span className="text-5xl leading-none font-bold tracking-tight whitespace-nowrap tabular-nums lg:text-7xl">
                      {toDateUTC(item.date).getUTCDate()}
                      {item.endDate && `–${toDateUTC(item.endDate).getUTCDate()}`}
                    </span>
                    <span className="text-lg leading-tight font-medium">
                      {formatDate(item.endDate || item.date, locale, {
                        month: 'long',
                        year: 'numeric',
                      })}
                    </span>
                  </time>
                  <div>
                    <h2 className="font-display text-xl leading-snug font-semibold text-pretty lg:text-2xl">
                      {item.label}
                    </h2>
                    {item.note && (
                      <p className={cn('mt-1', !isNext && 'text-muted-foreground')}>{item.note}</p>
                    )}
                  </div>
                  <Badge
                    variant="secondary"
                    className={cn(
                      'px-3 py-1 text-sm',
                      isNext && 'bg-night text-white',
                      item.status === 'extended' && 'bg-ochre text-white',
                    )}
                  >
                    {t(item.status)}
                  </Badge>
                </li>
              )
            })}
          </ol>
        )}
      </div>
    </>
  )
}

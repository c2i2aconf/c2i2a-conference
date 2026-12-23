import { getTranslations, setRequestLocale } from 'next-intl/server'
import { BRAND_NAME, editionBrand } from '@/lib/brand'
import Image from 'next/image'
import { ArrowRight, ExternalLink } from 'lucide-react'
import React from 'react'
import type { Metadata } from 'next'

import { Link } from '@/i18n/navigation'
import {
  getGalleryItems,
  getImportantDates,
  getLiveEdition,
  getSpeakers,
  getSponsors,
  getSiteSettings,
  getThematicAxes,
} from '@/lib/queries'
import { getServerURL } from '@/lib/server-url'
import { formatDate, formatDateRange, toDateUTC } from '@/lib/dates'
import { getMediaUrl, getMediaVariant } from '@/lib/media'
import { Reveal } from '@/components/motion/Reveal'
import { Countdown } from '@/components/sections/Countdown'
import { ConferenceDateDisplay } from '@/components/sections/ConferenceDateDisplay'
import { MapEmbed } from '@/components/sections/MapEmbed'
import { PartnerWall } from '@/components/sections/PartnerWall'
import { SectionHeading } from '@/components/sections/SectionHeading'
import { TrackExplorer } from '@/components/sections/TrackExplorer'
import { AtlasTerrain } from '@/components/visual/AtlasTerrain'
import { PointCloud } from '@/components/visual/PointCloud'
import { Button } from '@/components/ui/button'

type Props = {
  params: Promise<{ locale: 'fr' | 'en' }>
}

// CMS edits revalidate on demand (collection hooks); hourly ISR is the fallback
export const revalidate = 3600

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const [edition, settings] = await Promise.all([getLiveEdition(locale), getSiteSettings(locale)])
  const title = edition?.title || settings?.siteName || BRAND_NAME
  const description = edition?.theme || settings?.siteTagline || undefined
  const image = getMediaUrl(edition?.bannerImage)
  const imageURL = image ? new URL(image, getServerURL()).toString() : `/${locale}/opengraph-image`
  return {
    title,
    description,
    alternates: { canonical: `/${locale}` },
    openGraph: {
      type: 'website',
      locale,
      title,
      description,
      images: [{ url: imageURL, width: 1200, height: 630 }],
    },
  }
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)

  const t = await getTranslations({ locale })
  const [edition, settings] = await Promise.all([getLiveEdition(locale), getSiteSettings(locale)])

  const [speakers, dates, sponsors, gallery, axes] = edition
    ? await Promise.all([
        getSpeakers(edition.id, locale),
        getImportantDates(edition.id, locale),
        getSponsors(edition.id, locale),
        getGalleryItems(edition.id, locale),
        getThematicAxes(edition.id, locale),
      ])
    : [[], [], [], [], []]

  const keynotes = speakers.filter((s) => s.isKeynote).slice(0, 4)
  const chronologicalDates = [...dates].sort(
    (a, b) => toDateUTC(a.date).getTime() - toDateUTC(b.date).getTime(),
  )
  const futureDates = chronologicalDates.filter((item) => toDateUTC(item.date) >= new Date())
  const upcomingDates = (futureDates.length > 0 ? futureDates : chronologicalDates).slice(0, 4)
  const heroImage = getMediaVariant(edition?.bannerImage, 'hero')?.url ?? null
  const organizerLabel =
    edition?.organizers?.map(({ name }) => name).join(' + ') || settings?.organizationName || ''

  const brand = editionBrand(settings?.siteName, edition?.year)
  // The brand is the hero wordmark, so drop the "(ICAIA’27)" that ends the official title.
  const title = (edition?.title || settings?.siteTagline || '').replace(/\s*\([^)]*\)\s*$/, '')
  const [nextDate, ...laterDates] = upcomingDates
  const daysLeft = nextDate
    ? Math.ceil((toDateUTC(nextDate.date).getTime() - new Date().getTime()) / 86_400_000)
    : 0
  const outlineOnDark =
    'border-white/60 bg-transparent text-white hover:bg-white hover:text-night dark:border-white/60 dark:bg-transparent dark:hover:bg-white'

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section
        data-hero
        className="bg-dusk relative isolate flex min-h-[max(100svh,42rem)] flex-col overflow-hidden pt-28 pb-10 text-white md:pt-32 lg:pb-14"
      >
        {heroImage && (
          <>
            <Image
              src={heroImage}
              alt=""
              fill
              priority
              sizes="100vw"
              className="-z-30 object-cover"
            />
            <div aria-hidden className="absolute inset-0 -z-30 bg-field/75" />
          </>
        )}

        <h1 className="flex flex-1 flex-col">
          <span className="hero-in container flex flex-col justify-between gap-x-10 gap-y-3 md:flex-row md:items-start">
            <span className="font-display max-w-xl text-2xl leading-tight font-medium text-balance sm:text-3xl lg:text-4xl">
              {title}
            </span>
            {edition && (
              <span className="shrink-0 text-base leading-snug font-medium text-white/95 md:text-right md:text-lg">
                {edition.conferenceDateStatus !== 'unresolved' &&
                  edition.startDate &&
                  edition.endDate && (
                    <span className="font-display block text-xl font-semibold text-accent md:text-2xl">
                      {formatDateRange(edition.startDate, edition.endDate, locale)}
                    </span>
                  )}
                {edition.venue}
              </span>
            )}
          </span>
          {/* Sits behind the terrain, which rises in front of its base */}
          <span className="hero-set -z-20 mt-auto block text-center">
            <span className="hero-rise block">
              <span
                id="hero-wordmark"
                className="font-display inline-block text-[36.5vw] leading-[0.8] font-bold tracking-[-0.045em] whitespace-nowrap sm:text-[min(23.5vw,38svh)]"
              >
                {/* Two lines on phones, so the letters stay monumental */}
                {brand.replace(/’\d+$/, '')}
                <span className="block text-right sm:inline">{brand.match(/’\d+$/)?.[0]}</span>
              </span>
            </span>
          </span>
        </h1>
        <AtlasTerrain anchorId="hero-wordmark" className="-z-10" />
        {/* Calms the points behind the text */}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 -z-10 h-2/5 bg-gradient-to-t from-night via-night/70 to-transparent"
        />

        <div className="hero-in container mt-[clamp(4.5rem,13svh,11rem)] grid items-end gap-x-10 gap-y-10 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <p className="font-display max-w-2xl text-xl leading-snug font-medium text-pretty sm:text-2xl">
              {edition?.theme ?? t('metadata.description')}
            </p>
            {edition && (
              <div className="mt-7 flex flex-wrap gap-3">
                <Button
                  asChild
                  size="lg"
                  className="bg-accent text-accent-foreground hover:bg-white hover:text-night"
                >
                  <Link href="/call-for-papers">{t('home.callForPapersCta')}</Link>
                </Button>
                {edition.submissionsEnabled ? (
                  <Button asChild size="lg" variant="outline" className={outlineOnDark}>
                    <Link href="/submission">{t('common.submit')}</Link>
                  </Button>
                ) : edition.externalSubmissionUrl ? (
                  <Button asChild size="lg" variant="outline" className={outlineOnDark}>
                    <a
                      href={edition.externalSubmissionUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {t('common.submit')}
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </Button>
                ) : null}
                <Button asChild size="lg" variant="outline" className={outlineOnDark}>
                  <Link href="/registration">
                    {edition.registrationEnabled || edition.externalRegistrationUrl
                      ? t('common.register')
                      : t('home.registrationDetailsCta')}
                  </Link>
                </Button>
              </div>
            )}
          </div>
          {edition?.conferenceDateStatus === 'unresolved' ? (
            <ConferenceDateDisplay edition={edition} locale={locale} inverse />
          ) : (
            edition?.startDate && (
              <div className="lg:justify-self-end">
                <p className="mb-4 text-base text-white/85">{t('home.countdownTitle')}</p>
                <Countdown target={edition.startDate} calendarDay />
              </div>
            )
          )}
        </div>
      </section>

      {/* ── The question + who is behind it ──────────────────────── */}
      {edition && (
        <section className="container section-pad">
          <h2 className="font-display text-xl font-semibold text-primary">
            {edition.centralQuestion ? t('callForPapers.centralQuestion') : t('home.aboutTitle')}
          </h2>
          <p className="font-display mt-6 max-w-6xl text-[clamp(1.75rem,1rem+3.1vw,3.75rem)] leading-[1.14] font-medium tracking-tight text-pretty">
            <span className="read-along">{edition.centralQuestion || edition.theme}</span>
          </p>
          <div className="mt-12 flex flex-col justify-between gap-8 border-t pt-8 lg:flex-row lg:items-end">
            <dl className="flex flex-wrap gap-x-14 gap-y-6">
              {edition.editionNumber && (
                <div>
                  <dt className="text-muted-foreground">{t('home.editionLabel')}</dt>
                  <dd className="font-display mt-1 text-xl font-semibold">
                    {t('home.editionNumber', { number: edition.editionNumber })}
                  </dd>
                </div>
              )}
              {organizerLabel && (
                <div className="max-w-xl">
                  <dt className="text-muted-foreground">{t('home.organizersLabel')}</dt>
                  <dd className="font-display mt-1 text-xl font-semibold text-pretty">
                    {organizerLabel.replaceAll(' + ', ', ')}
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-muted-foreground">{t('home.registrationLabel')}</dt>
                <dd className="font-display mt-1 text-xl font-semibold">
                  {edition.registrationEnabled
                    ? t('home.registrationOpen')
                    : t('home.registrationPending')}
                </dd>
              </div>
            </dl>
            <Button asChild size="lg" className="self-start lg:self-auto">
              <Link href="/about">
                {t('home.aboutCta')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      )}

      {/* ── Thematic axes ────────────────────────────────────────── */}
      {axes.length > 0 && (
        <section className="bg-field section-pad text-white">
          <div className="container">
            <SectionHeading
              inverse
              title={t('home.axesTitle')}
              subtitle={t('home.axesSubtitle', { count: axes.length })}
            >
              <Button asChild variant="outline" size="lg" className={outlineOnDark}>
                <Link href="/call-for-papers">
                  {t('nav.callForPapers')}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </SectionHeading>
            <div className="mt-10 lg:mt-14">
              <TrackExplorer
                tracks={axes.map((axis) => ({
                  id: axis.id,
                  title: axis.title,
                  description: axis.description,
                  topics: axis.topics?.map((topic) => topic.label) ?? [],
                }))}
              />
            </div>
          </div>
        </section>
      )}

      {/* ── Keynote speakers ─────────────────────────────────────── */}
      {keynotes.length > 0 && (
        <section className="container section-pad">
          <SectionHeading title={t('home.speakersTitle')} subtitle={t('home.speakersSubtitle')}>
            <Button asChild variant="outline" size="lg">
              <Link href="/speakers">
                {t('common.viewAll')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </SectionHeading>
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {keynotes.map((speaker, i) => {
              const photo = getMediaVariant(speaker.photo, 'card')
              return (
                <Reveal key={speaker.id} delay={i * 0.08}>
                  <div className="group">
                    <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-field">
                      {photo ? (
                        <Image
                          src={photo.url}
                          alt={speaker.name}
                          fill
                          sizes="(max-width: 640px) 100vw, 25vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="font-display flex h-full items-center justify-center text-8xl font-bold text-accent">
                          {speaker.name.charAt(0)}
                        </div>
                      )}
                    </div>
                    <h3 className="font-display mt-4 text-xl font-semibold">{speaker.name}</h3>
                    {speaker.affiliation && (
                      <p className="mt-1 text-muted-foreground">{speaker.affiliation}</p>
                    )}
                  </div>
                </Reveal>
              )
            })}
          </div>
        </section>
      )}

      {/* ── Key dates ────────────────────────────────────────────── */}
      {nextDate && (
        <section className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
          <div className="flex flex-col justify-between gap-16 bg-accent px-4 py-16 text-night sm:px-10 lg:py-24 lg:pr-16 lg:pl-[max(1rem,calc((100vw-1280px)/2+1rem))]">
            <h2 className="font-display text-3xl leading-[1.08] font-bold tracking-tight sm:text-4xl lg:text-5xl">
              {t('home.keyDatesTitle')}
            </h2>
            <div>
              {daysLeft > 0 && (
                <p className="font-display leading-none font-bold tracking-tighter">
                  <span className="text-[clamp(7rem,15vw,13rem)]">{daysLeft}</span>
                  <span className="ml-3 text-2xl font-semibold tracking-normal">
                    {t('home.daysLeft', { count: daysLeft })}
                  </span>
                </p>
              )}
              <p className="font-display mt-4 max-w-md text-2xl leading-snug font-semibold text-balance">
                {nextDate.label}
              </p>
              <p className="mt-2 text-lg">
                {formatDate(nextDate.date, locale, {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
            </div>
          </div>
          <div className="flex flex-col justify-between gap-10 bg-secondary px-4 py-16 sm:px-10 lg:py-24 lg:pr-[max(1rem,calc((100vw-1280px)/2+1rem))] lg:pl-16">
            <ol>
              {laterDates.map((item) => (
                <li
                  key={item.id}
                  className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-baseline gap-x-5 border-b border-foreground/20 py-6 first:pt-0 sm:grid-cols-[10rem_minmax(0,1fr)]"
                >
                  <time dateTime={item.date.slice(0, 10)} className="font-display text-primary">
                    <span className="text-5xl leading-none font-bold tracking-tight tabular-nums sm:text-6xl">
                      {toDateUTC(item.date).getUTCDate()}
                    </span>
                    <span className="mt-1 block text-lg font-medium">
                      {formatDate(item.date, locale, { month: 'long' })}
                    </span>
                  </time>
                  <div>
                    <p className="font-display text-xl leading-snug font-semibold text-pretty sm:text-2xl">
                      {item.label}
                    </p>
                    {item.note && <p className="mt-1 text-muted-foreground">{item.note}</p>}
                  </div>
                </li>
              ))}
            </ol>
            <Button asChild size="lg" className="self-start">
              <Link href="/dates">
                {t('nav.dates')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      )}

      {/* ── Sponsors wall ────────────────────────────────────────── */}
      {sponsors.length > 0 && (
        <section className="container section-pad">
          <SectionHeading title={t('home.sponsorsTitle')} subtitle={t('home.sponsorsSubtitle')}>
            <Button asChild variant="outline" size="lg">
              <Link href="/sponsors">
                {t('common.viewAll')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </SectionHeading>
          <PartnerWall partners={sponsors} className="mt-12" />
        </section>
      )}

      {/* ── Gallery strip ────────────────────────────────────────── */}
      {gallery.length > 0 && (
        <section className="container pb-20 md:pb-28">
          <SectionHeading title={t('home.galleryTitle')} subtitle={t('home.gallerySubtitle')}>
            <Button asChild variant="outline" size="lg">
              <Link href="/gallery">
                {t('common.viewAll')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </SectionHeading>
          <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
            {gallery.slice(0, 4).map((item, i) => {
              const src = getMediaVariant(item.image, 'card')?.url
              if (!src) return null
              return (
                <Reveal key={item.id} delay={i * 0.06}>
                  <div className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
                    <Image
                      src={src}
                      alt={item.caption || ''}
                      fill
                      sizes="(max-width: 768px) 50vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </Reveal>
              )
            })}
          </div>
        </section>
      )}

      {/* ── Venue teaser ─────────────────────────────────────────── */}
      {edition?.venue && (
        <section className="overflow-hidden bg-ochre text-white">
          <div className="container grid items-center gap-x-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
            <div className="relative z-10 pt-20 lg:py-28">
              <h2 className="font-display text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                {t('home.venueSubtitle')}
              </h2>
              <p className="font-display mt-6 text-2xl font-medium">{edition.venue}</p>
              {edition.venueAddress && (
                <p className="mt-2 max-w-md text-lg whitespace-pre-line">{edition.venueAddress}</p>
              )}
              <Button
                asChild
                size="lg"
                className="mt-8 bg-white text-night hover:bg-accent hover:text-accent-foreground"
              >
                <Link href="/access">
                  {t('home.venueCta')}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
            <div className="h-80 sm:h-[28rem] lg:h-[38rem]">
              <PointCloud shape="koutoubia" color="#fff1e2" highlight="#ffd261" />
            </div>
          </div>
          {edition.venueMapUrl && (
            <div className="container pb-20">
              <MapEmbed
                url={edition.venueMapUrl}
                title={edition.venue}
                className="h-[340px] md:h-[420px]"
              />
            </div>
          )}
        </section>
      )}
    </>
  )
}

import * as React from 'react'
import { BRAND_NAME, editionBrand } from '@/lib/brand'
import { getTranslations, getLocale } from 'next-intl/server'
import { Mail, MapPin, Phone } from 'lucide-react'

import { Link } from '@/i18n/navigation'
import { getLiveEdition, getNavigationPages, getSiteSettings } from '@/lib/queries'

/** Brand icons were removed from lucide — render a letter avatar per platform instead. */
function getSocialIcon(platform: string) {
  const label = platform === 'x' ? 'X' : platform.charAt(0).toUpperCase()
  return <span className="text-xs font-bold">{label}</span>
}

export async function Footer() {
  const t = await getTranslations('footer')
  const tNav = await getTranslations('nav')
  const locale = (await getLocale()) as 'fr' | 'en'
  const [siteSettings, edition] = await Promise.all([
    getSiteSettings(locale),
    getLiveEdition(locale),
  ])
  const customPages = edition ? await getNavigationPages(edition.id, locale) : []

  const exploreLinks = [
    { href: '/about', label: tNav('about') },
    { href: '/call-for-papers', label: tNav('callForPapers') },
    { href: '/program', label: tNav('program') },
    { href: '/dates', label: tNav('dates') },
    { href: '/speakers', label: tNav('speakers') },
    { href: '/committees', label: tNav('committees') },
    { href: '/sponsors', label: tNav('sponsors') },
    { href: '/archive', label: tNav('archive') },
    ...customPages.map((page) => ({ href: `/p/${page.slug}`, label: page.title })),
  ]

  const attendLinks = [
    ...(edition?.registrationEnabled
      ? [{ href: '/registration', label: tNav('registration') }]
      : []),
    ...(edition?.submissionsEnabled ? [{ href: '/submission', label: tNav('submission') }] : []),
    { href: '/access', label: tNav('access') },
    { href: '/gallery', label: tNav('gallery') },
    { href: '/contact', label: tNav('contact') },
  ]
  const contactEmail = edition?.contactEmail || siteSettings?.contactEmail
  const organizerNames = edition?.organizers
    ?.map(({ name }) => name)
    .filter(Boolean)
    .join(' + ')

  return (
    <footer className="w-full overflow-hidden bg-night text-white/80">
      <div className="container grid grid-cols-1 gap-10 py-16 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1.15fr] lg:pt-24 lg:pb-16">
        <div>
          {siteSettings?.siteTagline && (
            <p className="font-display text-xl leading-snug font-medium text-balance text-white">
              {siteSettings.siteTagline}
            </p>
          )}
          {siteSettings?.organizationName ? (
            <p className="mt-3 text-[0.9375rem]">
              {t('organizedBy')}{' '}
              <strong className="text-white">
                {organizerNames || siteSettings.organizationName}
              </strong>
            </p>
          ) : null}
          {siteSettings?.socials && siteSettings.socials.length > 0 && (
            <div className="mt-5 flex gap-2">
              {siteSettings.socials.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.platform}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 transition-colors hover:border-accent hover:bg-accent hover:text-accent-foreground"
                >
                  {getSocialIcon(social.platform)}
                </a>
              ))}
            </div>
          )}
        </div>

        <nav aria-label={t('quickLinks')}>
          <h3 className="font-display mb-4 text-lg font-semibold text-white">
            {t('quickLinks')}
          </h3>
          <ul className="space-y-3 text-[0.9375rem]">
            {exploreLinks.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className="transition-colors hover:text-accent">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={t('information')}>
          <h3 className="font-display mb-4 text-lg font-semibold text-white">
            {t('information')}
          </h3>
          <ul className="space-y-3 text-[0.9375rem]">
            {attendLinks.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className="transition-colors hover:text-accent">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h3 className="font-display mb-4 text-lg font-semibold text-white">
            {t('contact')}
          </h3>
          <ul className="space-y-3 text-[0.9375rem]">
            {contactEmail ? (
              <li>
                <a
                  href={`mailto:${contactEmail}`}
                  className="flex items-center gap-2 transition-colors hover:text-accent"
                >
                  <Mail className="h-4 w-4 shrink-0" />
                  {contactEmail}
                </a>
              </li>
            ) : null}
            {edition?.contactPhone ? (
              <li>
                <a
                  href={`tel:${edition.contactPhone.replace(/[^+\d]/g, '')}`}
                  className="flex items-center gap-2 transition-colors hover:text-accent"
                >
                  <Phone className="h-4 w-4 shrink-0" />
                  {edition.contactPhone}
                </a>
              </li>
            ) : null}
            {siteSettings?.organizationAddress ? (
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                <span className="whitespace-pre-line">{siteSettings.organizationAddress}</span>
              </li>
            ) : null}
            {edition?.venue && (
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{edition.venue}</span>
              </li>
            )}
          </ul>
        </div>
      </div>

      <p
        aria-hidden
        className="font-display -mb-[0.24em] text-center text-[23vw] leading-none font-bold tracking-tighter text-field select-none"
      >
        {editionBrand(siteSettings?.siteName, edition?.year)}
      </p>
      <div className="relative bg-night py-6 text-sm">
        <p className="container">
          &copy; {new Date().getFullYear()}{' '}
          {siteSettings?.copyrightText || siteSettings?.siteName || BRAND_NAME}. {t('rights')}.
        </p>
      </div>
    </footer>
  )
}

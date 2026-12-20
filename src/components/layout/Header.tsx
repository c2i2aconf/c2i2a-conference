import * as React from 'react'
import { getTranslations, getLocale } from 'next-intl/server'
import Image from 'next/image'

import { Link } from '@/i18n/navigation'
import { getLiveEdition, getNavigationPages, getSiteSettings } from '@/lib/queries'
import { NavLink } from './NavLink'
import { MobileMenu } from './MobileMenu'
import { HeaderShell } from './HeaderShell'
import { LanguageSwitcher } from './LanguageSwitcher'
import { ThemeToggle } from './ThemeToggle'
import { UserMenu } from './UserMenu'
import { Button } from '@/components/ui/button'
import { BRAND_NAME, editionBrand } from '@/lib/brand'

export async function Header() {
  const t = await getTranslations('nav')
  const locale = (await getLocale()) as 'fr' | 'en'
  const [settings, edition] = await Promise.all([getSiteSettings(locale), getLiveEdition(locale)])
  const customPages = edition ? await getNavigationPages(edition.id, locale) : []
  const logo =
    settings?.logo && typeof settings.logo === 'object' && settings.logo.url ? settings.logo : null

  return (
    <HeaderShell>
      <div className="container flex h-[4.5rem] items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-6 2xl:gap-8">
          <Link href="/" className="flex shrink-0 items-center gap-2.5 rounded-sm focus-visible:outline-none">
            {logo?.url ? (
              <Image
                src={logo.url}
                alt={settings?.siteName || BRAND_NAME}
                width={36}
                height={36}
                className="h-9 w-9 object-contain"
              />
            ) : (
              <span className="font-display whitespace-nowrap text-xl font-bold tracking-tight text-primary">
                {settings?.siteName || BRAND_NAME}
                {edition?.year ? (
                  <span className="text-accent">’{String(edition.year).slice(-2)}</span>
                ) : null}
              </span>
            )}
          </Link>
          <nav className="hidden items-center gap-4 xl:flex 2xl:gap-6" aria-label={t('menu')}>
            <NavLink href="/" exact>
              {t('home')}
            </NavLink>
            <NavLink href="/about">{t('about')}</NavLink>
            {customPages.map((page) => (
              <NavLink key={page.id} href={`/p/${page.slug}`}>
                {page.title}
              </NavLink>
            ))}
            <NavLink href="/dates">{t('dates')}</NavLink>
            <NavLink href="/program">{t('program')}</NavLink>
            <NavLink href="/archive">{t('archive')}</NavLink>
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Button
            asChild
            size="sm"
            className="hidden whitespace-nowrap bg-accent text-accent-foreground shadow-sm hover:bg-accent/90 sm:inline-flex"
          >
            <Link href="/call-for-papers">{t('callForPapers')}</Link>
          </Button>
          <span className="hidden xl:inline-flex">
            <UserMenu />
          </span>
          <ThemeToggle />
          <LanguageSwitcher />
          <MobileMenu
            siteName={editionBrand(settings?.siteName, edition?.year)}
            customPages={customPages.map((page) => ({ slug: page.slug, title: page.title }))}
            registrationEnabled={Boolean(edition?.registrationEnabled || edition?.externalRegistrationUrl)}
            submissionsEnabled={Boolean(edition?.submissionsEnabled || edition?.externalSubmissionUrl)}
          />
        </div>
      </div>
    </HeaderShell>
  )
}

import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Building2, Mail, Phone, Share2 } from 'lucide-react'
import type { Metadata } from 'next'

import { getLiveEdition, getSiteSettings } from '@/lib/queries'
import { PageHero } from '@/components/sections/PageHero'
import { Reveal } from '@/components/motion/Reveal'
import { Card, CardContent } from '@/components/ui/card'

// CMS edits revalidate on demand (collection hooks); hourly ISR is the fallback
export const revalidate = 3600

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: 'fr' | 'en' }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'contact' })
  return { title: t('title') }
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: 'fr' | 'en' }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  const t = await getTranslations({ locale, namespace: 'contact' })
  const [settings, edition] = await Promise.all([getSiteSettings(locale), getLiveEdition(locale)])
  const email = edition?.contactEmail || settings?.contactEmail
  const phone = edition?.contactPhone

  return (
    <>
      <PageHero title={t('title')} subtitle={t('subtitle')} />

      <section className="container section-pad">
        <div className={`mx-auto grid max-w-4xl gap-6 sm:grid-cols-2 ${phone ? '' : 'lg:grid-cols-3'}`}>
          <Reveal>
            {email ? (
              <a href={`mailto:${email}`} className="block h-full">
                <Card className="academic-card h-full transition-transform hover:-translate-y-1">
                  <CardContent className="flex h-full flex-col items-center p-8 text-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Mail className="h-5 w-5" />
                    </span>
                    <h2 className="mt-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                      {t('email')}
                    </h2>
                    <p className="mt-2 break-all font-medium text-foreground">{email}</p>
                  </CardContent>
                </Card>
              </a>
            ) : null}
          </Reveal>

          {phone && (
            <Reveal>
              <a href={`tel:${phone.replace(/[^+\d]/g, '')}`} className="block h-full">
                <Card className="academic-card h-full transition-transform hover:-translate-y-1">
                  <CardContent className="flex h-full flex-col items-center p-8 text-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Phone aria-hidden className="h-5 w-5" />
                    </span>
                    <h2 className="mt-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                      {t('phone')}
                    </h2>
                    <p className="mt-2 font-medium text-foreground">{phone}</p>
                  </CardContent>
                </Card>
              </a>
            </Reveal>
          )}

          <Reveal delay={0.1}>
            <Card className="academic-card h-full">
              <CardContent className="flex h-full flex-col items-center p-8 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Building2 className="h-5 w-5" />
                </span>
                <h2 className="mt-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  {t('organization')}
                </h2>
                <p className="mt-2 font-medium text-foreground">{settings?.organizationName}</p>
                {settings?.organizationAddress ? (
                  <p className="whitespace-pre-line text-sm text-muted-foreground">
                    {settings.organizationAddress}
                  </p>
                ) : null}
              </CardContent>
            </Card>
          </Reveal>

          <Reveal delay={0.2}>
            <Card className="academic-card h-full">
              <CardContent className="flex h-full flex-col items-center p-8 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Share2 className="h-5 w-5" />
                </span>
                <h2 className="mt-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  {t('socials')}
                </h2>
                {settings?.socials && settings.socials.length > 0 ? (
                  <ul className="mt-2 space-y-1.5">
                    {settings.socials.map((social) => (
                      <li key={social.id}>
                        <a
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium capitalize text-foreground transition-colors hover:text-primary"
                        >
                          {social.platform}
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-muted-foreground">{t('socialsEmpty')}</p>
                )}
              </CardContent>
            </Card>
          </Reveal>
        </div>
      </section>
    </>
  )
}

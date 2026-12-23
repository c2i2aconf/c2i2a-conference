import { getTranslations, setRequestLocale } from 'next-intl/server'
import type { Metadata } from 'next'
import { ArrowRight, CheckCircle2, ExternalLink, LockKeyhole, Ticket } from 'lucide-react'

import { RegistrationForm } from '@/components/sections/RegistrationForm'
import { PageHero } from '@/components/sections/PageHero'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { getConferenceDetails, getLiveEdition } from '@/lib/queries'
import { SectionHeading } from '@/components/sections/SectionHeading'
import { Link } from '@/i18n/navigation'

// CMS edits revalidate on demand (collection hooks); hourly ISR is the fallback
export const revalidate = 3600

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: 'fr' | 'en' }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'registration' })
  return { title: t('title') }
}

export default async function RegistrationPage({
  params,
}: {
  params: Promise<{ locale: 'fr' | 'en' }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  const t = await getTranslations({ locale, namespace: 'registration' })
  const edition = await getLiveEdition(locale)
  const details = edition ? await getConferenceDetails(edition.id, locale) : null
  const externalRegistrationUrl = edition?.registrationEnabled
    ? null
    : edition?.externalRegistrationUrl
  const showFees = edition?.showRegistrationFees !== false

  return (
    <>
      <PageHero title={t('title')} subtitle={t('subtitle')} />
      <section className="container section-pad">
        {externalRegistrationUrl ? (
          <div className="academic-card mb-16 flex flex-col items-start gap-5 p-6 sm:flex-row sm:items-center">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Ticket className="h-5 w-5" />
            </span>
            <div className="flex-1">
              <h2 className="font-display text-2xl font-semibold">{t('externalTitle')}</h2>
              {edition?.registrationInstructions && (
                <p className="mt-1 whitespace-pre-line text-muted-foreground">
                  {edition.registrationInstructions}
                </p>
              )}
              {edition?.registrationContactEmail && (
                <p className="mt-2 text-sm">
                  {t('enquiries')}{' '}
                  <a
                    className="break-all underline"
                    href={`mailto:${edition.registrationContactEmail}`}
                  >
                    {edition.registrationContactEmail}
                  </a>
                </p>
              )}
              <Button asChild className="mt-4">
                <a href={externalRegistrationUrl} target="_blank" rel="noopener noreferrer">
                  {t('externalCta')}
                  <ExternalLink className="h-4 w-4" />
                </a>
              </Button>
            </div>
          </div>
        ) : !edition?.registrationEnabled ? (
          <div className="academic-card mb-16 flex flex-col items-start gap-5 p-6 sm:flex-row sm:items-center">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent-foreground dark:text-accent">
              <LockKeyhole className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-semibold">{t('notOpenTitle')}</h2>
              <p className="mt-1 text-muted-foreground">{t('notOpen')}</p>
              {edition?.registrationContactEmail && (
                <p className="mt-2 text-sm">
                  {t('enquiries')}{' '}
                  <a
                    className="break-all underline"
                    href={`mailto:${edition.registrationContactEmail}`}
                  >
                    {edition.registrationContactEmail}
                  </a>
                </p>
              )}
            </div>
          </div>
        ) : null}
        {showFees && details?.registrationFees?.length ? (
          <div className="mb-12">
            <SectionHeading title={t('fees')} subtitle={t('feesSubtitle')} />
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {details.registrationFees.map((fee) => (
                <Card key={fee.id ?? fee.code} className="academic-card py-0">
                  <CardContent className="flex h-full flex-col justify-between gap-8 p-6 sm:p-7">
                    <span className="text-lg leading-snug">{fee.label}</span>
                    <strong className="font-display text-3xl leading-tight font-bold text-primary">
                      {fee.exempt
                        ? t('exempt')
                        : `${fee.amount} ${fee.currency}${
                            fee.alternateAmount && fee.alternateCurrency
                              ? ` / ${fee.alternateAmount} ${fee.alternateCurrency}`
                              : ''
                          }`}
                    </strong>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="mt-8 grid gap-3 rounded-2xl bg-muted p-6 sm:grid-cols-2">
              {details.paymentProofRequired && (
                <p className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {t('paymentProofRequired')}
                </p>
              )}
              {details.invitationLettersAvailable && (
                <p className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {t('invitationLettersAvailable')}
                </p>
              )}
            </div>
          </div>
        ) : null}
        {edition?.registrationEnabled ? (
          details?.registrationFees?.length ? (
            <Button asChild size="lg" className="h-auto min-h-12 py-3 whitespace-normal">
              <Link href="/account">
                {t('accountRegistration')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          ) : (
            <RegistrationForm />
          )
        ) : null}
      </section>
    </>
  )
}

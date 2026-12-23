import { getTranslations, setRequestLocale } from 'next-intl/server'
import { BookOpenCheck, ExternalLink, FileCheck2, Languages, ScrollText } from 'lucide-react'
import type { Metadata } from 'next'

import { PageHero } from '@/components/sections/PageHero'
import { SectionHeading } from '@/components/sections/SectionHeading'
import { PointCloud } from '@/components/visual/PointCloud'
import { TRACK_SHAPES } from '@/components/visual/shapes'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Link } from '@/i18n/navigation'
import { isSubmissionWindowOpen } from '@/lib/workflow-policy'
import { getConferenceDetails, getLiveEdition, getThematicAxes } from '@/lib/queries'

export const revalidate = 3600

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: 'fr' | 'en' }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'callForPapers' })
  return { title: t('title') }
}

export default async function CallForPapersPage({
  params,
}: {
  params: Promise<{ locale: 'fr' | 'en' }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: 'callForPapers' })
  const edition = await getLiveEdition(locale)
  const [axes, details] = edition
    ? await Promise.all([
        getThematicAxes(edition.id, locale),
        getConferenceDetails(edition.id, locale),
      ])
    : [[], null]

  const languages = details?.submissionLanguages?.map((language) => t(`languages.${language}`))
  const outcomes = details?.decisionOutcomes?.map((outcome) => t(`outcomes.${outcome}`))
  const localSubmissionOpen = isSubmissionWindowOpen(edition)
  const externalSubmissionUrl = localSubmissionOpen ? null : edition?.externalSubmissionUrl
  const objectives = edition?.objectives ?? []

  return (
    <>
      <PageHero title={t('title')} subtitle={edition?.theme || t('subtitle')} />
      {(edition?.centralQuestion || localSubmissionOpen || externalSubmissionUrl) && (
        <section className="container pt-18 md:pt-28">
          {edition?.centralQuestion && (
            <figure>
              <figcaption className="font-display text-xl font-semibold text-primary">
                {t('centralQuestion')}
              </figcaption>
              <blockquote className="font-display mt-5 max-w-5xl text-[clamp(1.5rem,1rem+2.2vw,2.75rem)] leading-[1.18] font-medium tracking-tight text-pretty">
                {edition.centralQuestion}
              </blockquote>
            </figure>
          )}
          {(localSubmissionOpen || externalSubmissionUrl) && (
            <div className="mt-9 flex flex-wrap gap-3">
              {externalSubmissionUrl ? (
                <Button asChild size="lg">
                  <a href={externalSubmissionUrl} target="_blank" rel="noopener noreferrer">
                    {t('submitCta')}
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </Button>
              ) : (
                <Button asChild size="lg">
                  <Link href="/submission">{t('submitCta')}</Link>
                </Button>
              )}
              <Button asChild size="lg" variant="outline">
                <Link href="/dates">{t('datesCta')}</Link>
              </Button>
            </div>
          )}
        </section>
      )}

      {objectives.length > 0 && (
        <section className="container section-pad">
          <SectionHeading title={t('objectives')} />
          <ul className="mt-10 grid gap-x-12 md:grid-cols-2">
            {objectives.map((objective) => (
              <li
                key={objective.id ?? objective.text}
                className="border-t py-6 text-lg leading-7 text-pretty"
              >
                {objective.text}
              </li>
            ))}
          </ul>
        </section>
      )}

      {axes.length > 0 && (
        <section className="bg-field section-pad text-white">
          <div className="container">
            <SectionHeading
              inverse
              title={t('axes')}
              subtitle={t('axesCount', { count: axes.length })}
            />
            <ol className="mt-12">
              {axes.map((axis, index) => (
                <li
                  key={axis.id}
                  className="grid gap-x-12 gap-y-5 border-t border-white/25 py-10 lg:grid-cols-[11rem_minmax(0,1fr)_minmax(0,1.1fr)] lg:py-12"
                >
                  <div className="-ml-3 h-32 w-40 lg:-mt-3 lg:h-40 lg:w-44">
                    <PointCloud shape={TRACK_SHAPES[index % TRACK_SHAPES.length]} />
                  </div>
                  <div>
                    <h3 className="font-display text-2xl leading-snug font-semibold text-balance">
                      {axis.title}
                    </h3>
                    {axis.description && (
                      <p className="mt-3 leading-7 text-white/85">{axis.description}</p>
                    )}
                  </div>
                  {axis.topics && axis.topics.length > 0 && (
                    <ul
                      aria-label={t('topics')}
                      className="list-disc space-y-2 pl-5 leading-6 marker:text-accent"
                    >
                      {axis.topics.map((topic) => (
                        <li key={topic.id ?? topic.label}>{topic.label}</li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

        {details && (
          <section className="container section-pad">
            <SectionHeading
              title={t('requirementsTitle')}
              subtitle={t('requirementsSubtitle')}
            />
            <div className="mt-10 grid gap-5 lg:grid-cols-2">
              <Card className="academic-card py-0">
                <CardContent className="p-7 lg:p-9">
                  <h3 className="font-display flex items-center gap-3 text-2xl font-semibold">
                    <Languages className="h-6 w-6 shrink-0 text-primary" />
                    {t('contributions')}
                  </h3>
                  <ul className="mt-5 list-disc space-y-2.5 pl-5 text-muted-foreground marker:text-primary">
                    {details.contributionTypes?.map((item) => (
                      <li key={item.id ?? item.code}>{item.label}</li>
                    ))}
                  </ul>
                  {languages?.length ? (
                    <p className="mt-5">
                      <strong>{t('submissionLanguages')}:</strong> {languages.join(', ')}
                    </p>
                  ) : null}
                  {details.englishAbstractRequired && (
                    <p className="mt-2">{t('englishAbstract')}</p>
                  )}
                </CardContent>
              </Card>

              <Card className="academic-card py-0">
                <CardContent className="p-7 lg:p-9">
                  <h3 className="font-display flex items-center gap-3 text-2xl font-semibold">
                    <FileCheck2 className="h-6 w-6 shrink-0 text-primary" />
                    {t('format')}
                  </h3>
                  <ul className="mt-5 list-disc space-y-2.5 pl-5 text-muted-foreground marker:text-primary">
                    {details.extendedAbstractMinWords != null &&
                      details.extendedAbstractMaxWords != null && (
                        <li>
                          {t('extendedAbstract', {
                            min: details.extendedAbstractMinWords,
                            max: details.extendedAbstractMaxWords,
                          })}
                        </li>
                      )}
                    {details.fullPaperMaxPages != null && (
                      <li>
                        {details.fullPaperMinPages != null
                          ? t('fullPaper', {
                              min: details.fullPaperMinPages,
                              max: details.fullPaperMaxPages,
                            })
                          : t('fullPaperMax', { max: details.fullPaperMaxPages })}
                      </li>
                    )}
                    {details.acceptedFormats?.length ? (
                      <li>
                        {t('acceptedFormats', {
                          formats: details.acceptedFormats.join(', ').toUpperCase(),
                        })}
                      </li>
                    ) : null}
                    {details.anonymizedManuscriptRequired && <li>{t('anonymizedManuscript')}</li>}
                    {details.separateAuthorCoverSheetRequired && <li>{t('coverSheet')}</li>}
                  </ul>
                </CardContent>
              </Card>

              <Card className="academic-card py-0">
                <CardContent className="p-7 lg:p-9">
                  <h3 className="font-display flex items-center gap-3 text-2xl font-semibold">
                    <BookOpenCheck className="h-6 w-6 shrink-0 text-primary" />
                    {t('review')}
                  </h3>
                  <ul className="mt-5 list-disc space-y-2.5 pl-5 text-muted-foreground marker:text-primary">
                    {details.reviewersPerSubmission != null && (
                      <li>{t('reviewers', { count: details.reviewersPerSubmission })}</li>
                    )}
                    {details.thirdReviewerOnDisagreement && <li>{t('thirdReviewer')}</li>}
                    {outcomes?.length ? (
                      <li>{t('decisions', { outcomes: outcomes.join(', ') })}</li>
                    ) : null}
                    {details.anonymizedReportsReturned && <li>{t('reportsReturned')}</li>}
                  </ul>
                </CardContent>
              </Card>

              <Card className="academic-card py-0">
                <CardContent className="p-7 lg:p-9">
                  <h3 className="font-display flex items-center gap-3 text-2xl font-semibold">
                    <ScrollText className="h-6 w-6 shrink-0 text-primary" />
                    {t('publication')}
                  </h3>
                  <ul className="mt-5 list-disc space-y-2.5 pl-5 text-muted-foreground marker:text-primary">
                    {details.isbnProceedings && <li>{t('isbnProceedings')}</li>}
                    {details.partnerJournalSelection && <li>{t('partnerJournalSelection')}</li>}
                    {details.registrationRequired && <li>{t('registrationRequired')}</li>}
                    {details.paymentProofRequired && <li>{t('paymentProof')}</li>}
                    {details.invitationLettersAvailable && <li>{t('invitationLetters')}</li>}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </section>
        )}
    </>
  )
}

import { getTranslations, setRequestLocale } from 'next-intl/server'
import type { Metadata } from 'next'
import { UsersRound } from 'lucide-react'

import { getLiveEdition, getCommittees } from '@/lib/queries'
import { PageHero } from '@/components/sections/PageHero'

// CMS edits revalidate on demand (collection hooks); hourly ISR is the fallback
export const revalidate = 3600

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: 'fr' | 'en' }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'committees' })
  return { title: t('title') }
}

export default async function CommitteesPage({
  params,
}: {
  params: Promise<{ locale: 'fr' | 'en' }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  const t = await getTranslations({ locale, namespace: 'nav' })
  const tPage = await getTranslations({ locale, namespace: 'committees' })
  const edition = await getLiveEdition(locale)
  const committees = edition ? await getCommittees(edition.id, locale) : []

  const committeeLabels = {
    honorary: t('honoraryCommittee'),
    steering: t('steeringCommittee'),
    scientific: t('scientificCommittee'),
    organization: t('organizationCommittee'),
  }

  return (
    <>
      <PageHero title={tPage('title')} subtitle={tPage('subtitle')} />
      <div className="container section-pad">
        {!edition || committees.length === 0 ? (
          <div className="academic-card mx-auto max-w-2xl p-10 text-center">
            <UsersRound className="mx-auto h-10 w-10 text-primary/50" />
            <p className="mt-4 text-muted-foreground">{tPage('empty')}</p>
          </div>
        ) : (
          <div className="space-y-20">
            {committees.map((committee) => (
              <section
                key={committee.id}
                className="grid gap-x-14 gap-y-8 lg:grid-cols-[18rem_minmax(0,1fr)]"
              >
                <h2 className="font-display text-3xl leading-tight font-bold tracking-tight text-balance text-primary lg:sticky lg:top-28 lg:self-start">
                  {committeeLabels[committee.type]}
                </h2>
                <ul className="grid gap-x-10 border-t sm:grid-cols-2">
                  {committee.members?.map((member, i) => (
                    <li key={member.id || i} className="border-b py-5">
                      <p className="font-display text-lg leading-snug font-semibold">
                        {member.name}
                      </p>
                      {member.role && (
                        <p className="mt-0.5 font-medium text-primary">{member.role}</p>
                      )}
                      {member.affiliation && (
                        <p className="mt-0.5 text-muted-foreground">{member.affiliation}</p>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </>
  )
}

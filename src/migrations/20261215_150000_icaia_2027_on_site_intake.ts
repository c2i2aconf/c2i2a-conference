import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

import { onSiteIntake } from '../seed/icaia2027-content'

/**
 * ICAIA'27 takes submissions and registrations on this site (organizer decision,
 * 15 Dec 2026). Only the intake fields of the 2027 edition change; all other
 * content stays as edited in /admin.
 */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const options = { req, overrideAccess: true, depth: 0 } as const
  const found = await payload.find({
    ...options,
    collection: 'editions',
    where: { year: { equals: 2027 } },
    limit: 1,
    pagination: false,
  })
  const edition = found.docs[0]
  if (!edition) {
    payload.logger.info('[migrate] No 2027 edition yet; the seed will create it with on-site intake.')
    return
  }

  for (const locale of ['fr', 'en'] as const) {
    await payload.update({
      ...options,
      collection: 'editions',
      id: edition.id,
      locale,
      draft: false,
      data: {
        externalSubmissionUrl: null,
        externalRegistrationUrl: null,
        submissionInstructions: onSiteIntake.submissionInstructions[locale],
        registrationInstructions: onSiteIntake.registrationInstructions[locale],
        ...(locale === 'fr'
          ? {
              submissionsEnabled: true,
              submissionMode: 'two-stage' as const,
              submissionDeadline: onSiteIntake.abstractDeadline,
              fullPaperDeadline: onSiteIntake.fullPaperDeadline,
              registrationEnabled: true,
            }
          : {}),
      },
    })
  }
  payload.logger.info('[migrate] ICAIA 2027 now takes submissions and registrations on this site.')
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  const options = { req, overrideAccess: true, depth: 0 } as const
  const found = await payload.find({
    ...options,
    collection: 'editions',
    where: { year: { equals: 2027 } },
    limit: 1,
    pagination: false,
  })
  const edition = found.docs[0]
  if (!edition) return
  await payload.update({
    ...options,
    collection: 'editions',
    id: edition.id,
    draft: false,
    data: { submissionsEnabled: false, registrationEnabled: false, submissionMode: 'single' },
  })
}

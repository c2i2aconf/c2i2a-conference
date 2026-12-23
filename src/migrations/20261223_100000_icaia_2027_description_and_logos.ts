import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import type { Where } from 'payload'

import { partners } from '../seed/icaia2027-content'
import { conferenceDescription, previousDescription } from '../seed/icaia2027-description'
import { attachPartnerLogos } from '../seed/icaia2027-partner-logos'
import { plainText } from '../seed/rich-text'

/** Partner descriptions from the 15 December import that this migration may replace. */
const importedPartnerDescriptions = new Set([
  'Unité Mixte de Digitalisation et Innovations Organisationnelles',
  'Laboratoire des Processus, Signaux et Systèmes Industriels et Informatique',
  'Processes, Signals, Industrial Systems and Computing Laboratory',
  'Université Ibn Tofaïl',
  'Ibn Tofail University',
  'Laboratoire Stratégie et Innovation Managériales – HEEC Marrakech',
  'Strategy and Managerial Innovation Laboratory – HEEC Marrakech',
  'Laboratoire de Recherche en Technologies Intelligentes et Durables',
  'Research Laboratory in Intelligent and Sustainable Technologies',
  'École Nationale des Sciences Appliquées de Marrakech',
  'National School of Applied Sciences, Marrakech',
])

/**
 * Publishes the full ICAIA'27 description and the partners' official logos, names and
 * websites. Only text that still matches the original import is replaced, so anything
 * edited in /admin is kept.
 */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const options = { req, overrideAccess: true, depth: 0 } as const
  const { docs: editions } = await payload.find({
    ...options, collection: 'editions', where: { year: { equals: 2027 } }, limit: 1,
  })
  const edition = editions[0]
  if (!edition) {
    payload.logger.info('[migrate] No 2027 edition yet; the seed will create the full content.')
    return
  }

  for (const locale of ['fr', 'en'] as const) {
    const current = await payload.findByID({
      ...options, collection: 'editions', id: edition.id, locale, fallbackLocale: false,
    })
    const text = plainText(current.description).trim()
    if (text && text !== previousDescription[locale]) continue
    await payload.update({
      ...options, collection: 'editions', id: edition.id, locale, draft: false,
      data: { description: conferenceDescription[locale] },
    })
  }

  for (const partner of partners) {
    const names = [partner.name, ...(partner.previousName ? [partner.previousName] : [])]
    const where: Where = { and: [{ edition: { equals: edition.id } }, { name: { in: names } }] }
    for (const locale of ['fr', 'en'] as const) {
      const { docs } = await payload.find({
        ...options, collection: 'sponsors', where, locale, fallbackLocale: false, limit: 1,
      })
      const sponsor = docs[0]
      if (!sponsor) continue
      const replaceDescription =
        !sponsor.description || importedPartnerDescriptions.has(sponsor.description)
      await payload.update({
        ...options, collection: 'sponsors', id: sponsor.id, locale,
        data: {
          name: partner.name,
          ...(sponsor.website || !partner.website ? {} : { website: partner.website }),
          ...(replaceDescription ? { description: partner.description[locale] } : {}),
        },
      })
    }
  }

  const attached = await attachPartnerLogos(payload, req, edition.id)
  payload.logger.info(`[migrate] ICAIA 2027 description published, ${attached} partner logos added.`)
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content only; edit the description and partners in /admin.
}

import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

const FORMATS: ('pdf' | 'jpeg' | 'png')[] = ['pdf', 'jpeg', 'png']

/**
 * Opens payment-proof uploads for ICAIA'27 (Argumentaire §7: pay by transfer or on site,
 * then send the proof to the organizing committee). Only fills an empty format list, so a
 * policy already set in /admin is kept.
 */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const editions = await payload.find({
    collection: 'editions', where: { year: { equals: 2027 } }, limit: 1, depth: 0, req, overrideAccess: true,
  })
  const edition = editions.docs[0]
  if (!edition) return
  const details = await payload.find({
    collection: 'conference-details', where: { edition: { equals: edition.id } },
    limit: 1, depth: 0, req, overrideAccess: true,
  })
  const record = details.docs[0]
  if (!record || record.paymentProofFormats?.length) return
  await payload.update({
    collection: 'conference-details', id: record.id, req, overrideAccess: true,
    data: { paymentRequired: true, paymentProofRequired: true, paymentProofFormats: FORMATS },
  })
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Policy only; clear the formats in /admin → Conference details to close uploads.
}

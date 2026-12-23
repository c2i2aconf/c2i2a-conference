import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

const FIELDS = [
  ['submissionDeadline', '2027-02-01'],
  ['fullPaperDeadline', '2027-03-15'],
] as const
const OLD_TIME = 'T22:59:00.000Z'
const NEW_TIME = 'T23:59:00.000Z'

/**
 * Closes the ICAIA'27 deadlines at 23:59 in Marrakech on the announced days. They were stored
 * as 22:59 UTC for UTC+1, but Morocco has been on UTC+0 since 20 September 2026 (Bulletin
 * Officiel no. 7521, tz database 2026c). A deadline already changed in /admin is kept.
 */
async function moveDeadlines({ payload, req }: MigrateUpArgs, from: string, to: string): Promise<void> {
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
  const data: { submissionDeadline?: string; fullPaperDeadline?: string } = {}
  for (const [field, day] of FIELDS) {
    const current = edition[field]
    if (current && new Date(current).toISOString() === day + from) data[field] = day + to
  }
  if (Object.keys(data).length === 0) return
  await payload.update({ ...options, collection: 'editions', id: edition.id, draft: false, data })
}

export async function up(args: MigrateUpArgs): Promise<void> {
  await moveDeadlines(args, OLD_TIME, NEW_TIME)
}

export async function down(args: MigrateDownArgs): Promise<void> {
  await moveDeadlines(args as MigrateUpArgs, NEW_TIME, OLD_TIME)
}

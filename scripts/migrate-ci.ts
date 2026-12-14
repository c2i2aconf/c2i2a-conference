/**
 * CI migration runner used by `npm run ci` before `next build`.
 *
 * Payload's `migrate` command asks for confirmation when the database contains a
 * dev-mode schema push (a `payload_migrations` row with `batch = -1`), because
 * running migrations on top of it can lose data. A non-interactive build must
 * never answer that question on an operator's behalf, so this runner stops the
 * deployment instead and leaves the database untouched for review.
 */
import 'dotenv/config'

import { getPayload } from 'payload'

import config from '../src/payload.config'

const payload = await getPayload({ config })

let devPushDetected = false
try {
  const devPush = await payload.find({
    collection: 'payload-migrations',
    where: { batch: { equals: -1 } },
    limit: 1,
    depth: 0,
  })
  devPushDetected = devPush.totalDocs > 0
} catch {
  // A fresh database has no migrations table yet; there is nothing to check.
}

if (devPushDetected) {
  payload.logger.error(
    '[migrate-ci] This database has a dev-mode schema push (payload_migrations.batch = -1). ' +
      'Migrations were NOT run and the build is stopped. Point DATABASE_URL at the intended ' +
      'database, or have an operator reconcile the migration history before deploying.',
  )
  process.exit(1)
}

try {
  await payload.db.migrate()
  payload.logger.info('[migrate-ci] Migrations are up to date.')
  process.exit(0)
} catch (error) {
  payload.logger.error({ err: error, msg: '[migrate-ci] Migration failed.' })
  process.exit(1)
}

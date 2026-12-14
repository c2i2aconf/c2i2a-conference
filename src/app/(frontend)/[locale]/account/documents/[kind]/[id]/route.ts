import { headers } from 'next/headers'
import { getPayload } from 'payload'

import configPromise from '@payload-config'
import {
  invitationLetterDocument,
  participationCertificateDocument,
} from '@/lib/participant-documents'
import { buildProceedingsRows, proceedingsCSV } from '@/lib/proceedings'

/**
 * Private downloads: invitation letters and certificates for their owner, and the proceedings
 * list (CSV) for editors.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string; kind: string; id: string }> },
) {
  const { locale: rawLocale, kind, id: rawID } = await params
  const locale = rawLocale === 'en' ? 'en' : 'fr'
  const id = Number(rawID)
  if (!Number.isInteger(id) || id <= 0) return new Response('Not found', { status: 404 })

  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) return new Response('Unauthorized', { status: 401 })

  if (kind === 'proceedings') {
    if (user.role !== 'admin' && user.role !== 'editor') return new Response('Not found', { status: 404 })
    const edition = await payload
      .findByID({ collection: 'editions', id, depth: 0, overrideAccess: true })
      .catch(() => null)
    if (!edition) return new Response('Not found', { status: 404 })
    return new Response(proceedingsCSV(await buildProceedingsRows(payload, id)), {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="proceedings-${edition.year}.csv"`,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  }

  const document =
    kind === 'invitation'
      ? await invitationLetterDocument(payload, user, id, locale)
      : kind === 'certificate'
        ? await participationCertificateDocument(payload, user, id, locale)
        : null
  if (!document) return new Response('Not found', { status: 404 })

  return new Response(Buffer.from(document.bytes), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${document.filename}"`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}

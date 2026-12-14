import { headers } from 'next/headers'
import { getPayload } from 'payload'

import configPromise from '@payload-config'
import {
  invitationLetterDocument,
  participationCertificateDocument,
} from '@/lib/participant-documents'

/** Private PDF downloads for the signed-in participant: invitation letters and certificates. */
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

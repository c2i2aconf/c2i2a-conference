import { readFile } from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import type { Payload, PayloadRequest } from 'payload'

import { partners } from './icaia2027-content'

const assets = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'assets/partners')

/**
 * Uploads each partner's official logo and links it. A partner that already has a
 * logo (for example one chosen in /admin) is left alone.
 */
export async function attachPartnerLogos(
  payload: Payload,
  req: PayloadRequest,
  editionId: number,
): Promise<number> {
  const options = { req, overrideAccess: true, depth: 0 } as const
  let attached = 0
  for (const partner of partners) {
    const { docs } = await payload.find({
      ...options,
      collection: 'sponsors',
      where: { and: [{ edition: { equals: editionId } }, { name: { equals: partner.name } }] },
      limit: 1,
    })
    const sponsor = docs[0]
    if (!sponsor || sponsor.logo) continue
    // Without Blob storage a Vercel build would write to a disk that is thrown away.
    if (process.env.VERCEL && !process.env.BLOB_READ_WRITE_TOKEN) {
      throw new Error('BLOB_READ_WRITE_TOKEN is required to upload the partner logos.')
    }
    const data = await readFile(path.join(assets, partner.logo))
    const media = await payload.create({
      ...options,
      collection: 'media',
      locale: 'fr',
      data: { alt: `Logo ${partner.name}` },
      file: { data, mimetype: 'image/png', name: `icaia27-${partner.logo}`, size: data.length },
    })
    await payload.update({
      ...options,
      collection: 'media',
      id: media.id,
      locale: 'en',
      data: { alt: `${partner.name} logo` },
    })
    await payload.update({
      ...options,
      collection: 'sponsors',
      id: sponsor.id,
      data: { logo: media.id },
    })
    attached++
  }
  return attached
}

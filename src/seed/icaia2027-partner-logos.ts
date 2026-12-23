import { readFile } from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import type { File, Payload, PayloadRequest } from 'payload'

import { partners, type Partner } from './icaia2027-content'

const assets = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'assets/partners')

/** Media names from the first import (23 Dec 2026), whose files all held the first logo. */
const firstImportFilename = (partner: Partner) => `icaia27-${partner.logo}`

async function logoFile(partner: Partner): Promise<File> {
  // Without Blob storage a Vercel build would write to a disk that is thrown away.
  if (process.env.VERCEL && !process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error('BLOB_READ_WRITE_TOKEN is required to upload the partner logos.')
  }
  const data = await readFile(path.join(assets, partner.logo))
  return {
    data,
    mimetype: 'image/png',
    name: `icaia27-logo-${partner.logo}`,
    size: data.length,
  }
}

/**
 * The cloud-storage plugin keeps the first uploaded file on the request and falls back to
 * it whenever a later operation carries no file. When one request handles several
 * uploads, that stale file would overwrite the others, so forget it after each upload.
 */
function forgetUploadedFile(req: PayloadRequest): void {
  delete req.context?._payloadCloudStorage
  req.file = undefined
  req.payloadUploadSizes = undefined
}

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
    const file = await logoFile(partner)
    forgetUploadedFile(req)
    const media = await payload.create({
      ...options,
      collection: 'media',
      locale: 'fr',
      data: { alt: `Logo ${partner.name}` },
      file,
    })
    forgetUploadedFile(req)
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

/**
 * Uploads the right file for logos stored by the first import. The new file name also
 * gives each logo a new URL, so cached copies of the wrong image are not served.
 */
export async function repairPartnerLogos(payload: Payload, req: PayloadRequest): Promise<number> {
  const options = { req, overrideAccess: true, depth: 0 } as const
  let repaired = 0
  for (const partner of partners) {
    const { docs } = await payload.find({
      ...options,
      collection: 'media',
      where: { filename: { equals: firstImportFilename(partner) } },
      limit: 1,
    })
    const media = docs[0]
    if (!media) continue
    const file = await logoFile(partner)
    forgetUploadedFile(req)
    await payload.update({
      ...options,
      collection: 'media',
      id: media.id,
      locale: 'fr',
      data: {},
      file,
    })
    forgetUploadedFile(req)
    repaired++
  }
  return repaired
}

import { readFile } from 'fs/promises'
import path from 'path'
import { getPayload, type Payload, type PayloadRequest } from 'payload'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import { withPayloadTransaction } from '@/lib/payload-transaction'
import { partners } from '@/seed/icaia2027-content'
import { attachPartnerLogos, repairPartnerLogos } from '@/seed/icaia2027-partner-logos'

// In-memory stand-in for Vercel Blob: production stores uploads through it, and the
// local-disk path used by other tests does not exercise the cloud-storage plugin.
const blobs = vi.hoisted(() => {
  process.env.BLOB_READ_WRITE_TOKEN = 'test-token'
  return new Map<string, Buffer>()
})
vi.mock('@vercel/blob', () => ({
  BlobNotFoundError: class extends Error {},
  put: async (key: string, body: Buffer) => void blobs.set(key, Buffer.from(body)),
  del: async (key: string) => void blobs.delete(key),
  get: async () => null,
}))

const asset = (logo: string) => readFile(path.resolve('src/seed/assets/partners', logo))

describe('Partner logos on Blob storage', () => {
  let payload: Payload
  let editionId: number
  const mediaIds: number[] = []

  const run = <T>(work: (req: PayloadRequest) => Promise<T>) =>
    withPayloadTransaction(payload, {}, work)

  async function storedLogos() {
    const { docs } = await payload.find({
      collection: 'sponsors', where: { edition: { equals: editionId } }, depth: 1, pagination: false,
    })
    return docs.map(({ name, logo }) => {
      if (!logo || typeof logo !== 'object') throw new Error(`${name} has no logo`)
      if (!mediaIds.includes(logo.id)) mediaIds.push(logo.id)
      return { name, filename: logo.filename!, bytes: blobs.get(`media/${logo.filename}`) }
    })
  }

  async function expectOwnLogos() {
    const stored = await storedLogos()
    expect(stored).toHaveLength(partners.length)
    for (const { name, filename, bytes } of stored) {
      const partner = partners.find((item) => item.name === name)!
      expect(filename).toMatch(/^icaia27-logo-/)
      expect(bytes?.equals(await asset(partner.logo)), `${name} shows its own logo`).toBe(true)
    }
  }

  beforeAll(async () => {
    payload = await getPayload({ config: (await import('@/payload.config')).default })
    const { docs } = await payload.find({ collection: 'editions', sort: '-year', limit: 1 })
    const edition = await payload.create({
      collection: 'editions', locale: 'fr', draft: true,
      data: {
        year: (docs[0]?.year ?? 2027) + 1, title: 'Partner logo test', editionStatus: 'archived',
        startDate: '2028-05-20', endDate: '2028-05-21',
      },
    })
    editionId = edition.id
    for (const partner of partners) {
      await payload.create({
        collection: 'sponsors', locale: 'fr',
        data: { edition: editionId, name: partner.name, tier: 'partner' },
      })
    }
  })

  afterAll(async () => {
    if (!editionId) return
    await payload.delete({ collection: 'sponsors', where: { edition: { equals: editionId } } })
    if (mediaIds.length) await payload.delete({ collection: 'media', where: { id: { in: mediaIds } } })
    await payload.delete({ collection: 'editions', id: editionId })
  })

  it('stores each partner’s own logo when one request uploads them all', async () => {
    expect(await run((req) => attachPartnerLogos(payload, req, editionId))).toBe(partners.length)
    await expectOwnLogos()
  })

  it('repairs logos that the first import stored with the wrong file', async () => {
    const wrong = await asset(partners[0].logo)
    for (const { name, filename } of await storedLogos()) {
      const oldName = `icaia27-${partners.find((item) => item.name === name)!.logo}`
      await payload.db.updateOne({
        collection: 'media', where: { filename: { equals: filename } }, data: { filename: oldName },
      })
      blobs.delete(`media/${filename}`)
      blobs.set(`media/${oldName}`, wrong)
    }

    expect(await run((req) => repairPartnerLogos(payload, req))).toBe(partners.length)
    await expectOwnLogos()
    expect(await run((req) => repairPartnerLogos(payload, req))).toBe(0)
  })
})

import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import config from '@/payload.config'
import type { User } from '@/payload-types'
import { submitPaper } from '@/lib/actions/submit'
import { createMinimalPDFBuffer, createPublishedLiveEdition } from '../helpers/securityFixtures'

const mocked = vi.hoisted(() => ({ requestHeaders: new Headers() }))
vi.mock('next/headers', () => ({ headers: async () => mocked.requestHeaders }))

let payload: Payload
let author: User
let editionID: number
let otherEditionID: number
let trackID: number
let foreignTrackID: number
let detailsID: number
const suffix = `${Date.now()}-${Math.random().toString(36).slice(2)}`

function form(label: string, fields: { track?: number | string; contributionType?: string }) {
  const data = new FormData()
  data.set('originalWork', 'on')
  data.set('aiUse', 'none')
  data.set('title', `Classified submission ${label} ${suffix}`)
  data.set('abstract', 'An integration-test abstract with a track and a contribution type.')
  data.set('file', new File([createMinimalPDFBuffer()], `${label}.pdf`, { type: 'application/pdf' }))
  if (fields.track !== undefined) data.set('track', String(fields.track))
  if (fields.contributionType !== undefined) data.set('contributionType', fields.contributionType)
  return data
}

async function cleanupSubmissions() {
  const created = await payload.find({
    collection: 'submissions',
    depth: 0,
    overrideAccess: true,
    pagination: false,
    where: { author: { equals: author.id } },
  })
  for (const doc of created.docs) {
    await payload.delete({ collection: 'email-outbox', where: { eventKey: { equals: `submission-receipt:${doc.id}` } }, overrideAccess: true })
    await payload.delete({ collection: 'submissions', id: doc.id, overrideAccess: true })
    await payload.delete({ collection: 'submission-files', id: doc.file as number, overrideAccess: true })
  }
}

describe('submission track and contribution type', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    author = await payload.create({
      collection: 'users',
      overrideAccess: true,
      data: { email: `classification-${suffix}@example.com`, password: 'classification-test-password', role: 'author' },
    })
    const login = await payload.login({
      collection: 'users',
      data: { email: author.email, password: 'classification-test-password' },
    })
    mocked.requestHeaders = new Headers({ Authorization: `JWT ${login.token}` })
    // submitPaper uses the newest live edition, so this edition must outrank any other.
    const newest = await payload.find({ collection: 'editions', depth: 0, limit: 1, overrideAccess: true, sort: '-year' })
    const year = Math.max(newest.docs[0]?.year ?? 0, 1400000) + 1
    editionID = (await createPublishedLiveEdition(payload, { title: `Classification ${suffix}`, year })).id
    otherEditionID = (
      await payload.create({
        collection: 'editions',
        overrideAccess: true,
        data: {
          title: `Other ${suffix}`,
          year: year + 1,
          startDate: '2098-06-01T00:00:00.000Z',
          endDate: '2098-06-03T00:00:00.000Z',
          editionStatus: 'archived',
          _status: 'published',
        },
        draft: false,
      })
    ).id
    trackID = (
      await payload.create({
        collection: 'thematic-axes',
        overrideAccess: true,
        data: { edition: editionID, code: 'T1', title: 'Track one', order: 1 },
      })
    ).id
    foreignTrackID = (
      await payload.create({
        collection: 'thematic-axes',
        overrideAccess: true,
        data: { edition: otherEditionID, code: 'X1', title: 'Foreign track', order: 1 },
      })
    ).id
    detailsID = (
      await payload.create({
        collection: 'conference-details',
        overrideAccess: true,
        data: {
          edition: editionID,
          contributionTypes: [
            { code: 'research', label: 'Research papers' },
            { code: 'poster', label: 'Scientific posters' },
          ],
        },
      })
    ).id
  })

  it('stores the chosen track and contribution type', async () => {
    expect(await submitPaper(form('valid', { track: trackID, contributionType: 'poster' }), 'en')).toEqual({ success: true })
    const created = await payload.find({
      collection: 'submissions',
      depth: 0,
      limit: 1,
      overrideAccess: true,
      where: { author: { equals: author.id } },
    })
    expect(created.docs[0]).toMatchObject({ track: trackID, contributionType: 'poster' })
  })

  it('rejects a missing choice, a track from another edition and an unknown type', async () => {
    const before = await payload.count({ collection: 'submissions', overrideAccess: true, where: { author: { equals: author.id } } })
    for (const fields of [
      { contributionType: 'research' },
      { track: trackID },
      { track: foreignTrackID, contributionType: 'research' },
      { track: trackID, contributionType: 'keynote' },
      { track: 'not-a-number', contributionType: 'research' },
    ]) {
      expect(await submitPaper(form('invalid', fields), 'en')).toEqual({ success: false, error: 'invalid_classification' })
    }
    const after = await payload.count({ collection: 'submissions', overrideAccess: true, where: { author: { equals: author.id } } })
    expect(after.totalDocs).toBe(before.totalDocs)
  })

  it('enforces the same rules when the author calls the API directly', async () => {
    const file = await payload.create({
      collection: 'submission-files',
      data: { author: author.id, kind: 'original-review' },
      file: { data: createMinimalPDFBuffer(), mimetype: 'application/pdf', name: 'direct.pdf', size: createMinimalPDFBuffer().length },
      user: author,
      overrideAccess: false,
    })
    try {
      await expect(
        payload.create({
          collection: 'submissions',
          data: { edition: editionID, author: author.id, title: 'Direct', abstract: 'Direct call.', file: file.id, locale: 'en', reviewState: 'unassigned', status: 'pending', track: foreignTrackID, contributionType: 'research' },
          user: author,
          overrideAccess: false,
        }),
      ).rejects.toThrow(/tracks/)
    } finally {
      await payload.delete({ collection: 'submission-files', id: file.id, overrideAccess: true })
    }
  })

  it('keeps the plain intake for editions without tracks or types', async () => {
    await payload.delete({ collection: 'conference-details', id: detailsID, overrideAccess: true })
    await payload.delete({ collection: 'thematic-axes', id: trackID, overrideAccess: true })
    expect(await submitPaper(form('plain', {}), 'en')).toEqual({ success: true })
    expect(await submitPaper(form('stale', { track: trackID }), 'en')).toEqual({ success: false, error: 'invalid_classification' })
  })

  afterAll(async () => {
    await cleanupSubmissions()
    await payload.delete({ collection: 'conference-details', where: { edition: { equals: editionID } }, overrideAccess: true })
    await payload.delete({ collection: 'thematic-axes', where: { edition: { in: [editionID, otherEditionID] } }, overrideAccess: true })
    await payload.delete({ collection: 'editions', id: editionID, overrideAccess: true })
    await payload.delete({ collection: 'editions', id: otherEditionID, overrideAccess: true })
    await payload.delete({ collection: 'users', id: author.id, overrideAccess: true })
  })
})

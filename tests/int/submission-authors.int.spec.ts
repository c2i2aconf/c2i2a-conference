import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import config from '@/payload.config'
import type { User } from '@/payload-types'
import { submitPaper } from '@/lib/actions/submit'
import { normalizeSubmissionAuthors } from '@/lib/submission-authors'
import { createMinimalPDFBuffer, createPublishedLiveEdition } from '../helpers/securityFixtures'

const mocked = vi.hoisted(() => ({ requestHeaders: new Headers() }))
vi.mock('next/headers', () => ({ headers: async () => mocked.requestHeaders }))

let payload: Payload
let author: User
let editor: User
let reviewer: User
let editionID: number
const userIDs: number[] = []
const assignmentIDs: number[] = []
const suffix = `${Date.now()}-${Math.random().toString(36).slice(2)}`

const lead = { name: 'Amina Lead', email: 'lead@example.org', affiliation: 'HEEC', corresponding: true, presenter: true }
const second = { name: 'Youssef Second', email: '', affiliation: 'UCA', country: 'Morocco' }

async function createUser(role: User['role'], extra: Partial<User> = {}) {
  const user = await payload.create({
    collection: 'users',
    overrideAccess: true,
    data: { email: `authors-${role}-${userIDs.length}-${suffix}@example.com`, password: 'authors-test-password', role, ...extra },
  })
  userIDs.push(user.id)
  return user
}

function form(label: string, authors?: unknown) {
  const data = new FormData()
  data.set('originalWork', 'on')
  data.set('aiUse', 'none')
  data.set('title', `Authors ${label} ${suffix}`)
  data.set('abstract', 'An integration-test abstract with a cover sheet.')
  data.set('file', new File([createMinimalPDFBuffer()], `${label}.pdf`, { type: 'application/pdf' }))
  if (authors !== undefined) data.set('authors', typeof authors === 'string' ? authors : JSON.stringify(authors))
  return data
}

async function findSubmission(label: string) {
  const found = await payload.find({
    collection: 'submissions',
    depth: 0,
    limit: 1,
    overrideAccess: true,
    where: { title: { equals: `Authors ${label} ${suffix}` } },
  })
  return found.docs[0]
}

describe('cover-sheet authors', () => {
  it('validates the author list', () => {
    expect(normalizeSubmissionAuthors([lead, second], null)).toEqual([
      { ...lead, country: null },
      { ...second, email: null, corresponding: false, presenter: false },
    ])
    expect(() => normalizeSubmissionAuthors([{ ...lead }, { ...second, email: 'b@example.org', corresponding: true }], null)).toThrow(/exactly one corresponding/)
    expect(() => normalizeSubmissionAuthors([{ ...lead, corresponding: false }, second], null)).toThrow(/exactly one corresponding/)
    expect(() => normalizeSubmissionAuthors([lead, { ...second, presenter: true }], null)).toThrow(/presenting authors need an email/)
    expect(() => normalizeSubmissionAuthors([lead, { ...second, email: lead.email.toUpperCase() }], null)).toThrow(/unique/)
    expect(() => normalizeSubmissionAuthors([{ ...lead, affiliation: ' ' }], null)).toThrow(/affiliation/)
    expect(() => normalizeSubmissionAuthors([{ ...lead, email: 'not-an-email' }], null)).toThrow(/not valid/)
    expect(() => normalizeSubmissionAuthors({ name: 'x' }, null)).toThrow(/malformed/)
    expect(() => normalizeSubmissionAuthors(Array.from({ length: 21 }, () => lead), null)).toThrow(/at most 20/)
    expect(normalizeSubmissionAuthors(undefined, { email: 'solo@example.org', firstName: 'Solo', lastName: 'Author', affiliation: 'HEEC' })).toEqual([
      { name: 'Solo Author', email: 'solo@example.org', affiliation: 'HEEC', country: null, corresponding: true, presenter: true },
    ])
  })

  describe('on submissions', () => {
    beforeAll(async () => {
      payload = await getPayload({ config: await config })
      author = await createUser('author', { firstName: 'Account', lastName: 'Holder', affiliation: 'HEEC Marrakech' })
      editor = await createUser('editor')
      reviewer = await createUser('reviewer')
      const login = await payload.login({
        collection: 'users',
        data: { email: author.email, password: 'authors-test-password' },
      })
      mocked.requestHeaders = new Headers({ Authorization: `JWT ${login.token}` })
      // submitPaper uses the newest live edition, so this edition must outrank any other.
      const newest = await payload.find({ collection: 'editions', depth: 0, limit: 1, overrideAccess: true, sort: '-year' })
      const year = Math.max(newest.docs[0]?.year ?? 0, 1400000) + 1
      editionID = (await createPublishedLiveEdition(payload, { title: `Authors ${suffix}`, year })).id
    })

    it('stores the cover sheet in order and hides it from reviewers', async () => {
      expect(await submitPaper(form('listed', [lead, second]), 'en')).toEqual({ success: true })
      const submission = await findSubmission('listed')
      expect(submission.authors?.map(({ name, email, corresponding, presenter }) => ({ name, email, corresponding, presenter }))).toEqual([
        { name: lead.name, email: lead.email, corresponding: true, presenter: true },
        { name: second.name, email: null, corresponding: false, presenter: false },
      ])

      const assignment = await payload.create({
        collection: 'reviewer-assignments',
        depth: 0,
        data: {
          assignedAt: new Date().toISOString(),
          assignmentKey: 'server-managed',
          edition: editionID,
          reviewer: reviewer.id,
          reviewerNumber: '1',
          slotKey: 'server-managed',
          status: 'assigned',
          submission: submission.id,
        },
        overrideAccess: false,
        user: editor,
      })
      assignmentIDs.push(assignment.id)
      const reviewerView = await payload.findByID({
        collection: 'submissions',
        id: submission.id,
        depth: 0,
        overrideAccess: false,
        user: reviewer,
      })
      expect(reviewerView.authors ?? []).toEqual([])
      const editorView = await payload.findByID({
        collection: 'submissions',
        id: submission.id,
        depth: 0,
        overrideAccess: false,
        user: editor,
      })
      expect(editorView.authors).toHaveLength(2)
    })

    it('rejects an invalid list without creating anything', async () => {
      for (const authors of ['{not json', [], [{ ...lead, corresponding: false }], [lead, { ...lead }]]) {
        expect(await submitPaper(form('invalid', authors), 'en')).toEqual({ success: false, error: 'invalid_authors' })
      }
      expect(await findSubmission('invalid')).toBeUndefined()
    })

    it('uses the account holder when no list is sent', async () => {
      expect(await submitPaper(form('solo'), 'en')).toEqual({ success: true })
      const submission = await findSubmission('solo')
      expect(submission.authors).toMatchObject([
        { name: 'Account Holder', email: author.email, affiliation: 'HEEC Marrakech', corresponding: true, presenter: true },
      ])
    })

    afterAll(async () => {
      for (const id of assignmentIDs) {
        await payload.delete({ collection: 'reviewer-assignments', id, overrideAccess: true })
      }
      const submissions = await payload.find({
        collection: 'submissions',
        depth: 0,
        overrideAccess: true,
        pagination: false,
        where: { author: { equals: author.id } },
      })
      await payload.delete({
        collection: 'email-outbox',
        overrideAccess: true,
        where: { eventKey: { in: submissions.docs.map((doc) => `submission-receipt:${doc.id}`) } },
      })
      for (const doc of submissions.docs) {
        await payload.delete({ collection: 'submissions', id: doc.id, overrideAccess: true })
      }
      await payload.delete({ collection: 'submission-files', where: { author: { equals: author.id } }, overrideAccess: true })
      await payload.delete({ collection: 'editions', id: editionID, overrideAccess: true })
      for (const id of userIDs.reverse()) {
        await payload.delete({ collection: 'users', id, overrideAccess: true })
      }
    })
  })
})

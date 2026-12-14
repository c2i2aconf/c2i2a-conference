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
let editor: User
let editionID: number
const registrationIDs: number[] = []
const suffix = `${Date.now()}-${Math.random().toString(36).slice(2)}`
const presenter = `presenter-${suffix}@example.org`
const colleague = `colleague-${suffix}@example.org`

function form(label: string, authors: unknown[]) {
  const data = new FormData()
  data.set('title', `Rules ${label} ${suffix}`)
  data.set('abstract', 'An integration-test abstract for the author rules.')
  data.set('file', new File([createMinimalPDFBuffer()], `${label}.pdf`, { type: 'application/pdf' }))
  data.set('authors', JSON.stringify(authors))
  data.set('originalWork', 'on')
  data.set('aiUse', 'none')
  return data
}

const presenting = { name: 'Pat Presenter', email: presenter, affiliation: 'HEEC', corresponding: true, presenter: true }
const coauthor = { name: 'Cole Colleague', email: colleague, affiliation: 'UCA', corresponding: false, presenter: false }

async function findSubmission(label: string) {
  const found = await payload.find({
    collection: 'submissions',
    depth: 0,
    limit: 1,
    overrideAccess: true,
    where: { title: { equals: `Rules ${label} ${suffix}` } },
  })
  return found.docs[0]
}

describe('author rules: presenters and registered authors', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    author = await payload.create({
      collection: 'users',
      overrideAccess: true,
      data: { email: `rules-${suffix}@example.com`, password: 'rules-test-password', role: 'author' },
    })
    editor = await payload.create({
      collection: 'users',
      overrideAccess: true,
      data: { email: `rules-editor-${suffix}@example.com`, password: 'rules-test-password', role: 'editor' },
    })
    const login = await payload.login({
      collection: 'users',
      data: { email: author.email, password: 'rules-test-password' },
    })
    mocked.requestHeaders = new Headers({ Authorization: `JWT ${login.token}` })
    // submitPaper uses the newest live edition, so this edition must outrank any other.
    const newest = await payload.find({ collection: 'editions', depth: 0, limit: 1, overrideAccess: true, sort: '-year' })
    const year = Math.max(newest.docs[0]?.year ?? 0, 1400000) + 1
    editionID = (await createPublishedLiveEdition(payload, { title: `Rules ${suffix}`, year })).id
  })

  it('lets one person present at most two papers per edition', async () => {
    expect(await submitPaper(form('one', [presenting, coauthor]), 'en')).toEqual({ success: true })
    expect(await submitPaper(form('two', [presenting]), 'en')).toEqual({ success: true })
    expect(await submitPaper(form('three', [presenting]), 'en')).toEqual({ success: false, error: 'presenter_limit' })
    expect(await findSubmission('three')).toBeUndefined()

    // Listed but not presenting does not count; the colleague can still present elsewhere.
    const asCoauthor = { ...presenting, presenter: false, corresponding: false }
    const colleaguePresents = { ...coauthor, presenter: true, corresponding: true }
    expect(await submitPaper(form('four', [asCoauthor, colleaguePresents]), 'en')).toEqual({ success: true })

    // Editors moving the presenter role hit the same limit.
    const four = await findSubmission('four')
    await expect(
      payload.update({
        collection: 'submissions',
        id: four.id,
        data: { authors: [{ ...presenting }, { ...coauthor }] },
        overrideAccess: false,
        user: editor,
      }),
    ).rejects.toThrow(/Presenters:/)
    // An unchanged author list saves without re-validation.
    await payload.update({
      collection: 'submissions',
      id: four.id,
      data: { authors: four.authors, reviewNotes: 'ok' },
      overrideAccess: false,
      user: editor,
    })
  })

  it('shows editors which authors hold a confirmed registration', async () => {
    const one = await findSubmission('one')
    const read = (user: User) =>
      payload.findByID({ collection: 'submissions', id: one.id, depth: 0, overrideAccess: false, user })
    expect((await read(editor)).registeredAuthors).toBe('')
    expect((await read(author)).registeredAuthors).toBeUndefined()

    const registration = await payload.create({
      collection: 'registrations',
      overrideAccess: true,
      data: {
        edition: editionID,
        email: colleague,
        firstName: 'Cole',
        lastName: 'Colleague',
        locale: 'en',
        status: 'confirmed',
      },
    })
    registrationIDs.push(registration.id)
    expect((await read(editor)).registeredAuthors).toBe(colleague)

    await payload.update({
      collection: 'registrations',
      id: registration.id,
      data: { status: 'cancelled' },
      overrideAccess: true,
    })
    expect((await read(editor)).registeredAuthors).toBe('')
  })

  afterAll(async () => {
    for (const id of registrationIDs) {
      await payload.delete({ collection: 'email-outbox', where: { eventKey: { contains: `registration-confirmation:${id}` } }, overrideAccess: true })
      await payload.delete({ collection: 'registrations', id, overrideAccess: true })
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
    await payload.delete({ collection: 'users', id: author.id, overrideAccess: true })
    await payload.delete({ collection: 'users', id: editor.id, overrideAccess: true })
  })
})

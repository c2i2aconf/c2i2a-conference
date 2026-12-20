import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import config from '@/payload.config'
import type { User } from '@/payload-types'
import { GET } from '@/app/(frontend)/[locale]/account/documents/[kind]/[id]/route'
import { buildProceedingsRows, proceedingsCSV } from '@/lib/proceedings'
import { createMinimalPDFBuffer, createPublishedLiveEdition } from '../helpers/securityFixtures'

const mocked = vi.hoisted(() => ({ requestHeaders: new Headers() }))
vi.mock('next/headers', () => ({ headers: async () => mocked.requestHeaders }))

let payload: Payload
let editor: User
let author: User
let editionID: number
const registrationIDs: number[] = []
const submissionIDs: number[] = []
const fileIDs: number[] = []
const suffix = `${Date.now()}-${Math.random().toString(36).slice(2)}`
const email = (name: string) => `${name}-${suffix}@example.org`

async function acceptedPaper(title: string, authors: Array<{ name: string; email: string; presenter: boolean }>) {
  const file = await payload.create({
    collection: 'submission-files',
    data: { author: author.id, kind: 'original-review' },
    file: { data: createMinimalPDFBuffer(), mimetype: 'application/pdf', name: 'paper.pdf', size: createMinimalPDFBuffer().length },
    overrideAccess: true,
  })
  fileIDs.push(file.id)
  const paper = await payload.create({
    collection: 'submissions',
    overrideAccess: true,
    data: {
      edition: editionID,
      author: author.id,
      title,
      abstract: 'Proceedings test.',
      file: file.id,
      locale: 'en',
      status: 'accepted',
      reviewState: 'ready-for-decision',
      authors: authors.map((entry, index) => ({ ...entry, affiliation: 'HEEC', corresponding: index === 0 })),
    },
  })
  submissionIDs.push(paper.id)
  return paper
}

async function register(address: string, checkedIn: boolean) {
  const registration = await payload.create({
    collection: 'registrations',
    overrideAccess: true,
    data: { edition: editionID, email: address, firstName: 'Reg', lastName: 'Istered', locale: 'en', status: 'confirmed' },
  })
  registrationIDs.push(registration.id)
  // Check-in is recorded by an organizer at the venue.
  if (checkedIn) {
    await payload.update({ collection: 'registrations', id: registration.id, data: { checkedIn }, overrideAccess: false, user: editor })
  }
}

async function token(user: User) {
  const login = await payload.login({ collection: 'users', data: { email: user.email, password: 'proceedings-test-password' } })
  return login.token!
}

describe('proceedings list', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    const user = (role: User['role']) =>
      payload.create({
        collection: 'users',
        overrideAccess: true,
        data: { email: email(role), password: 'proceedings-test-password', role },
      })
    editor = await user('editor')
    author = await user('author')
    const newest = await payload.find({ collection: 'editions', depth: 0, limit: 1, overrideAccess: true, sort: '-year' })
    const year = Math.max(newest.docs[0]?.year ?? 0, 1400000) + 1
    editionID = (await createPublishedLiveEdition(payload, { title: `Proceedings ${suffix}`, year })).id

    await acceptedPaper('=Presented paper, with "quotes"', [
      { name: 'Ana Presenter', email: email('ana'), presenter: true },
      { name: 'Bo Coauthor', email: email('bo'), presenter: false },
    ])
    await acceptedPaper('Registered but absent', [{ name: 'Cy Absent', email: email('cy'), presenter: true }])
    await acceptedPaper('Nobody registered', [{ name: 'Di Unregistered', email: email('di'), presenter: true }])
    await acceptedPaper('Only the co-author came', [
      { name: 'Ed Presenter', email: email('ed'), presenter: true },
      { name: 'Fa Coauthor', email: email('fa'), presenter: false },
    ])
    await register(email('ana'), true)
    await register(email('cy'), false)
    await register(email('fa'), true)
  })

  it('keeps only accepted papers whose presenter was checked in', async () => {
    const rows = await buildProceedingsRows(payload, editionID)
    expect(rows.map(({ title, inProceedings, reason }) => ({ title, inProceedings, reason }))).toEqual([
      { title: '=Presented paper, with "quotes"', inProceedings: 'yes', reason: '' },
      { title: 'Registered but absent', inProceedings: 'no', reason: 'no presenting author checked in' },
      { title: 'Nobody registered', inProceedings: 'no', reason: 'no registered author' },
      { title: 'Only the co-author came', inProceedings: 'no', reason: 'no presenting author checked in' },
    ])
    expect(rows[0]).toMatchObject({ authors: 'Ana Presenter; Bo Coauthor', presentedBy: 'Ana Presenter', registeredAuthors: 'Ana Presenter' })

    const csv = proceedingsCSV(rows)
    expect(csv.startsWith('﻿submission,title,')).toBe(true)
    // Formula-looking cells are neutralised and quotes are escaped.
    expect(csv).toContain(`"'=Presented paper, with ""quotes"""`)
  })

  it('serves the CSV to editors only', async () => {
    const call = () =>
      GET(new Request('http://localhost/en/account/documents/proceedings/x'), {
        params: Promise.resolve({ locale: 'en', kind: 'proceedings', id: String(editionID) }),
      })
    mocked.requestHeaders = new Headers({ Authorization: `JWT ${await token(author)}` })
    expect((await call()).status).toBe(404)
    mocked.requestHeaders = new Headers({ Authorization: `JWT ${await token(editor)}` })
    const response = await call()
    expect(response.status).toBe(200)
    expect(response.headers.get('Content-Type')).toContain('text/csv')
    expect(await response.text()).toContain('Nobody registered')
  })

  afterAll(async () => {
    for (const id of registrationIDs) {
      await payload.delete({ collection: 'email-outbox', where: { eventKey: { equals: `registration-confirmation:${id}` } }, overrideAccess: true })
      await payload.delete({ collection: 'registrations', id, overrideAccess: true })
    }
    for (const id of submissionIDs) await payload.delete({ collection: 'submissions', id, overrideAccess: true })
    for (const id of fileIDs) await payload.delete({ collection: 'submission-files', id, overrideAccess: true })
    await payload.delete({ collection: 'editions', id: editionID, overrideAccess: true })
    await payload.delete({ collection: 'users', id: editor.id, overrideAccess: true })
    await payload.delete({ collection: 'users', id: author.id, overrideAccess: true })
  })
})

import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import config from '@/payload.config'
import type { Submission, User } from '@/payload-types'
import { submitPaper } from '@/lib/actions/submit'
import { uploadFullPaperManuscript } from '@/lib/actions/workflow-upload'
import { createMinimalPDFBuffer, createPublishedLiveEdition } from '../helpers/securityFixtures'

const mocked = vi.hoisted(() => ({ requestHeaders: new Headers() }))
vi.mock('next/headers', () => ({ headers: async () => mocked.requestHeaders }))
vi.mock('next/cache', () => ({ revalidatePath: () => undefined }))

let payload: Payload
let author: User
let editor: User
let reviewer: User
let editionID: number
const assignmentIDs: number[] = []
const userIDs: number[] = []
const suffix = `${Date.now()}-${Math.random().toString(36).slice(2)}`

async function createUser(role: User['role']) {
  const user = await payload.create({
    collection: 'users',
    overrideAccess: true,
    data: { email: `two-stage-${role}-${userIDs.length}-${suffix}@example.com`, password: 'two-stage-test-password', role },
  })
  userIDs.push(user.id)
  return user
}

function paperForm(label: string) {
  const data = new FormData()
  data.set('originalWork', 'on')
  data.set('aiUse', 'none')
  data.set('title', `Two-stage ${label} ${suffix}`)
  data.set('abstract', 'An integration-test extended abstract.')
  data.set('file', new File([createMinimalPDFBuffer()], `${label}.pdf`, { type: 'application/pdf' }))
  return data
}

function fullPaperForm(submission: number) {
  const data = new FormData()
  data.set('submission', String(submission))
  data.set('file', new File([createMinimalPDFBuffer()], 'full-paper.pdf', { type: 'application/pdf' }))
  return data
}

async function submitAbstract(label: string, authors?: unknown[]): Promise<Submission> {
  const form = paperForm(label)
  if (authors) form.set('authors', JSON.stringify(authors))
  expect(await submitPaper(form, 'en')).toEqual({ success: true })
  const found = await payload.find({
    collection: 'submissions',
    depth: 0,
    limit: 1,
    overrideAccess: true,
    where: { title: { equals: `Two-stage ${label} ${suffix}` } },
  })
  return found.docs[0]
}

function assignReviewer(submission: Submission) {
  return payload.create({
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
}

describe('two-stage submission: extended abstract, then full paper', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    author = await createUser('author')
    editor = await createUser('editor')
    reviewer = await createUser('reviewer')
    const login = await payload.login({
      collection: 'users',
      data: { email: author.email, password: 'two-stage-test-password' },
    })
    mocked.requestHeaders = new Headers({ Authorization: `JWT ${login.token}` })
    // submitPaper uses the newest live edition, so this edition must outrank any other.
    const newest = await payload.find({ collection: 'editions', depth: 0, limit: 1, overrideAccess: true, sort: '-year' })
    const year = Math.max(newest.docs[0]?.year ?? 0, 1400000) + 1
    editionID = (await createPublishedLiveEdition(payload, { title: `Two-stage ${suffix}`, year })).id
    await payload.update({
      collection: 'editions',
      id: editionID,
      data: { submissionMode: 'two-stage' },
      draft: false,
      overrideAccess: true,
    })
  })

  it('takes an extended abstract, then the full paper under the same submission', async () => {
    const submission = await submitAbstract('accepted')
    expect(submission).toMatchObject({ stage: 'abstract', abstractDecision: 'pending', status: 'pending' })
    const abstractFileID = submission.file as number

    await expect(assignReviewer(submission)).rejects.toThrow(/full paper/)
    expect(await uploadFullPaperManuscript(fullPaperForm(submission.id), 'en')).toEqual({
      success: false,
      error: 'not_accepted',
    })
    await expect(
      payload.update({
        collection: 'submissions',
        id: submission.id,
        data: { status: 'accepted' },
        overrideAccess: false,
        user: editor,
      }),
    ).rejects.toThrow()

    await payload.update({
      collection: 'submissions',
      id: submission.id,
      data: { abstractDecision: 'accepted', authorDecisionComments: 'Please follow the template.' },
      overrideAccess: false,
      user: editor,
    })
    const outbox = await payload.count({
      collection: 'email-outbox',
      overrideAccess: true,
      where: { eventKey: { equals: `abstract-accepted:${submission.id}` } },
    })
    expect(outbox.totalDocs).toBe(1)
    const authorView = await payload.findByID({
      collection: 'submissions',
      id: submission.id,
      depth: 0,
      overrideAccess: false,
      user: author,
    })
    expect(authorView.authorDecisionComments).toBe('Please follow the template.')

    expect(await uploadFullPaperManuscript(fullPaperForm(submission.id), 'en')).toEqual({ success: true })
    const updated = await payload.findByID({ collection: 'submissions', id: submission.id, depth: 0, overrideAccess: true })
    expect(updated).toMatchObject({ stage: 'full-paper', abstractFile: abstractFileID, status: 'pending' })
    expect(updated.file).not.toBe(abstractFileID)
    expect(updated.fullPaperSubmittedAt).toBeTruthy()
    const fullPaper = await payload.findByID({ collection: 'submission-files', id: updated.file as number, depth: 0, overrideAccess: true })
    expect(fullPaper).toMatchObject({ kind: 'full-paper', submission: submission.id, author: author.id })

    const hidden = await payload.findByID({
      collection: 'submissions',
      id: submission.id,
      depth: 0,
      overrideAccess: false,
      user: author,
    })
    expect(hidden.authorDecisionComments).toBeUndefined()

    expect(await uploadFullPaperManuscript(fullPaperForm(submission.id), 'en')).toEqual({
      success: false,
      error: 'already_submitted',
    })
    const assignment = await assignReviewer(updated)
    assignmentIDs.push(assignment.id)
    expect(assignment.submission).toBe(submission.id)
  })

  it('closes the submission when the abstract is rejected', async () => {
    const submission = await submitAbstract('rejected')
    await payload.update({
      collection: 'submissions',
      id: submission.id,
      data: { abstractDecision: 'rejected' },
      overrideAccess: false,
      user: editor,
    })
    const rejected = await payload.findByID({ collection: 'submissions', id: submission.id, depth: 0, overrideAccess: true })
    expect(rejected).toMatchObject({ stage: 'abstract', abstractDecision: 'rejected', status: 'rejected' })
    await expect(
      payload.update({
        collection: 'submissions',
        id: submission.id,
        data: { abstractDecision: 'accepted' },
        overrideAccess: false,
        user: editor,
      }),
    ).rejects.toThrow(/abstract decision/)
    expect(await uploadFullPaperManuscript(fullPaperForm(submission.id), 'en')).toEqual({
      success: false,
      error: 'not_accepted',
    })
  })

  it('refuses a full paper after the full-paper deadline', async () => {
    const submission = await submitAbstract('late')
    await payload.update({
      collection: 'submissions',
      id: submission.id,
      data: { abstractDecision: 'accepted' },
      overrideAccess: false,
      user: editor,
    })
    await payload.update({
      collection: 'editions',
      id: editionID,
      data: { fullPaperDeadline: '2000-01-01T00:00:00.000Z' },
      draft: false,
      overrideAccess: true,
    })
    expect(await uploadFullPaperManuscript(fullPaperForm(submission.id), 'en')).toEqual({
      success: false,
      error: 'not_open',
    })
  })

  it('keeps single-stage editions on the full-paper path', async () => {
    await payload.update({
      collection: 'editions',
      id: editionID,
      data: { submissionMode: 'single', fullPaperDeadline: null },
      draft: false,
      overrideAccess: true,
    })
    // The account holder already presents two papers here, so another co-author presents this one.
    const submission = await submitAbstract('single', [
      { name: 'Other Presenter', email: `other-${suffix}@example.org`, affiliation: 'HEEC', corresponding: true, presenter: true },
    ])
    expect(submission.stage).toBe('full-paper')
    expect(submission.abstractDecision ?? null).toBeNull()
    await expect(
      payload.update({
        collection: 'submissions',
        id: submission.id,
        data: { abstractDecision: 'accepted' },
        overrideAccess: false,
        user: editor,
      }),
    ).rejects.toThrow(/abstract decision/)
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
      where: {
        eventKey: {
          in: submissions.docs.flatMap((doc) => [
            `submission-receipt:${doc.id}`,
            `abstract-accepted:${doc.id}`,
            `submission-decision:${doc.id}:rejected`,
          ]),
        },
      },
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

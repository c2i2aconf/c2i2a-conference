import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import config from '@/payload.config'
import type { User } from '@/payload-types'
import { submitPaper } from '@/lib/actions/submit'
import { normalizeSubmissionDeclarations } from '@/lib/submission-declarations'
import { createMinimalPDFBuffer, createPublishedLiveEdition } from '../helpers/securityFixtures'

const mocked = vi.hoisted(() => ({ requestHeaders: new Headers() }))
vi.mock('next/headers', () => ({ headers: async () => mocked.requestHeaders }))

let payload: Payload
let author: User
let editor: User
let editionID: number
const suffix = `${Date.now()}-${Math.random().toString(36).slice(2)}`

function form(label: string, declarations: Partial<Record<string, string>>) {
  const data = new FormData()
  data.set('title', `Declared ${label} ${suffix}`)
  data.set('abstract', 'An integration-test abstract with declarations.')
  data.set('file', new File([createMinimalPDFBuffer()], `${label}.pdf`, { type: 'application/pdf' }))
  for (const [key, value] of Object.entries(declarations)) if (value !== undefined) data.set(key, value)
  return data
}

async function findSubmission(label: string) {
  const found = await payload.find({
    collection: 'submissions',
    depth: 0,
    limit: 1,
    overrideAccess: true,
    where: { title: { equals: `Declared ${label} ${suffix}` } },
  })
  return found.docs[0]
}

describe('originality and generative-AI declarations', () => {
  it('requires originality and an AI-use answer, with details beyond language editing', () => {
    expect(() => normalizeSubmissionDeclarations(undefined)).toThrow(/original/)
    expect(() => normalizeSubmissionDeclarations({ originalWork: true })).toThrow(/generative AI/)
    expect(() => normalizeSubmissionDeclarations({ originalWork: true, aiUse: 'sometimes' })).toThrow(/generative AI/)
    expect(() => normalizeSubmissionDeclarations({ originalWork: true, aiUse: 'substantive', aiUseDetails: ' ' })).toThrow(/describe/)
    expect(normalizeSubmissionDeclarations({ originalWork: true, aiUse: 'language-editing', aiUseDetails: 'ignored', declaredAt: '2000-01-01' })).toMatchObject({
      originalWork: true,
      aiUse: 'language-editing',
      aiUseDetails: null,
      declaredAt: expect.not.stringMatching(/^2000/),
    })
  })

  describe('on submissions', () => {
    beforeAll(async () => {
      payload = await getPayload({ config: await config })
      author = await payload.create({
        collection: 'users',
        overrideAccess: true,
        data: { email: `declarations-${suffix}@example.com`, password: 'declarations-test-password', role: 'author' },
      })
      editor = await payload.create({
        collection: 'users',
        overrideAccess: true,
        data: { email: `declarations-editor-${suffix}@example.com`, password: 'declarations-test-password', role: 'editor' },
      })
      const login = await payload.login({
        collection: 'users',
        data: { email: author.email, password: 'declarations-test-password' },
      })
      mocked.requestHeaders = new Headers({ Authorization: `JWT ${login.token}` })
      // submitPaper uses the newest live edition, so this edition must outrank any other.
      const newest = await payload.find({ collection: 'editions', depth: 0, limit: 1, overrideAccess: true, sort: '-year' })
      const year = Math.max(newest.docs[0]?.year ?? 0, 1400000) + 1
      editionID = (await createPublishedLiveEdition(payload, { title: `Declarations ${suffix}`, year })).id
    })

    it('refuses a submission without valid declarations', async () => {
      for (const declarations of [{}, { aiUse: 'none' }, { originalWork: 'on' }, { originalWork: 'on', aiUse: 'substantive' }]) {
        expect(await submitPaper(form('missing', declarations), 'en')).toEqual({ success: false, error: 'invalid_declarations' })
      }
      expect(await findSubmission('missing')).toBeUndefined()
    })

    it('stores the declarations with a server timestamp and keeps them fixed', async () => {
      const before = Date.now()
      expect(
        await submitPaper(form('ai', { originalWork: 'on', aiUse: 'substantive', aiUseDetails: 'Drafted the related-work outline with a chatbot.' }), 'en'),
      ).toEqual({ success: true })
      const submission = await findSubmission('ai')
      expect(submission.declarations).toMatchObject({
        originalWork: true,
        aiUse: 'substantive',
        aiUseDetails: 'Drafted the related-work outline with a chatbot.',
      })
      expect(Date.parse(submission.declarations!.declaredAt!)).toBeGreaterThanOrEqual(before - 1000)

      await payload.update({
        collection: 'submissions',
        id: submission.id,
        data: { declarations: { originalWork: false, aiUse: 'none', aiUseDetails: null }, reviewNotes: 'Checked' },
        overrideAccess: false,
        user: editor,
      })
      const after = await payload.findByID({ collection: 'submissions', id: submission.id, depth: 0, overrideAccess: true })
      expect(after.declarations).toMatchObject({ originalWork: true, aiUse: 'substantive' })
      expect(after.reviewNotes).toBe('Checked')
    })

    afterAll(async () => {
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
})

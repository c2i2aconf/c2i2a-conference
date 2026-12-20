import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import config from '@/payload.config'
import type { User } from '@/payload-types'
import { submitPaper } from '@/lib/actions/submit'
import {
  anonymizeDocx,
  detectManuscriptFormat,
  docxHasAuthorMetadata,
  DOCX_MIME,
  prepareManuscript,
} from '@/lib/manuscript-file'
import { createMinimalPDFBuffer, createPublishedLiveEdition } from '../helpers/securityFixtures'

const mocked = vi.hoisted(() => ({ requestHeaders: new Headers() }))
vi.mock('next/headers', () => ({ headers: async () => mocked.requestHeaders }))

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'

function docx({ macro = false, withWord = true } = {}) {
  const files: Record<string, Uint8Array> = {
    '[Content_Types].xml': strToU8(
      '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
    ),
    'docProps/core.xml': strToU8(
      '<?xml version="1.0"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>Paper</dc:title><dc:creator>Jane Secret</dc:creator><cp:lastModifiedBy>Jane Secret</cp:lastModifiedBy></cp:coreProperties>',
    ),
    'docProps/app.xml': strToU8('<?xml version="1.0"?><Properties><Company>Secret Lab</Company></Properties>'),
  }
  if (withWord) {
    files['word/document.xml'] = strToU8(
      `<?xml version="1.0"?><w:document ${W}><w:body><w:p><w:ins w:id="1" w:author="Jane Secret" w:date="2026-01-01T00:00:00Z"><w:r><w:t>Body text</w:t></w:r></w:ins></w:p></w:body></w:document>`,
    )
    files['word/comments.xml'] = strToU8(
      `<?xml version="1.0"?><w:comments ${W}><w:comment w:id="0" w:author="Jane Secret" w:initials="JS"><w:p><w:r><w:t>Note</w:t></w:r></w:p></w:comment></w:comments>`,
    )
  }
  if (macro) files['word/vbaProject.bin'] = new Uint8Array([1, 2, 3])
  return Buffer.from(zipSync(files))
}

describe('DOCX manuscripts', () => {
  it('recognises PDF and DOCX, and nothing else', () => {
    expect(detectManuscriptFormat(createMinimalPDFBuffer())).toBe('pdf')
    expect(detectManuscriptFormat(docx())).toBe('docx')
    expect(detectManuscriptFormat(docx({ withWord: false }))).toBeNull()
    expect(detectManuscriptFormat(docx({ macro: true }))).toBeNull()
    expect(detectManuscriptFormat(Buffer.from('PK\u0003\u0004 not really a zip'))).toBeNull()
    expect(detectManuscriptFormat(Buffer.from('hello'))).toBeNull()
  })

  it('removes author names from properties, comments and tracked changes', () => {
    const original = docx()
    expect(docxHasAuthorMetadata(original)).toBe(true)
    const cleaned = anonymizeDocx(original)!
    expect(docxHasAuthorMetadata(cleaned)).toBe(false)
    expect(detectManuscriptFormat(cleaned)).toBe('docx')
    const entries = unzipSync(new Uint8Array(cleaned))
    const everything = Object.values(entries).map((content) => strFromU8(content)).join('\n')
    expect(everything).not.toMatch(/Jane Secret|Secret Lab|"JS"/)
    expect(strFromU8(entries['word/document.xml'])).toContain('Body text')
    expect(strFromU8(entries['docProps/core.xml'])).toContain('<dc:title>Paper</dc:title>')
    expect(prepareManuscript(original)).toMatchObject({ extension: 'docx', mimetype: DOCX_MIME })
    expect(prepareManuscript(Buffer.alloc(5 * 1024 * 1024, 1))).toBeNull()
  })

  describe('through the portal', () => {
    let payload: Payload
    let author: User
    let editionID: number
    const suffix = `${Date.now()}-${Math.random().toString(36).slice(2)}`

    beforeAll(async () => {
      payload = await getPayload({ config: await config })
      author = await payload.create({
        collection: 'users',
        overrideAccess: true,
        data: { email: `docx-${suffix}@example.com`, password: 'docx-test-password', role: 'author' },
      })
      const login = await payload.login({
        collection: 'users',
        data: { email: author.email, password: 'docx-test-password' },
      })
      mocked.requestHeaders = new Headers({ Authorization: `JWT ${login.token}` })
      // submitPaper uses the newest live edition, so this edition must outrank any other.
      const newest = await payload.find({ collection: 'editions', depth: 0, limit: 1, overrideAccess: true, sort: '-year' })
      const year = Math.max(newest.docs[0]?.year ?? 0, 1400000) + 1
      editionID = (await createPublishedLiveEdition(payload, { title: `DOCX ${suffix}`, year })).id
    })

    it('accepts a DOCX submission and stores it anonymized', async () => {
      const data = new FormData()
      data.set('originalWork', 'on')
      data.set('aiUse', 'none')
      data.set('title', `DOCX paper ${suffix}`)
      data.set('abstract', 'An integration-test abstract sent as DOCX.')
      // Some browsers send DOCX with an empty type; the server goes by content.
      data.set('file', new File([docx()], 'My Paper.docx', { type: '' }))
      expect(await submitPaper(data, 'en')).toEqual({ success: true })
      const files = await payload.find({
        collection: 'submission-files',
        depth: 0,
        overrideAccess: true,
        where: { author: { equals: author.id } },
      })
      expect(files.docs).toHaveLength(1)
      expect(files.docs[0]).toMatchObject({ mimeType: DOCX_MIME, filename: expect.stringMatching(/^My-Paper.*\.docx$/) })
    })

    it('refuses a direct DOCX upload that still names its author', async () => {
      const original = docx()
      await expect(
        payload.create({
          collection: 'submission-files',
          data: { author: author.id, kind: 'original-review' },
          file: { data: original, mimetype: DOCX_MIME, name: 'direct.docx', size: original.length },
          user: author,
          overrideAccess: false,
        }),
      ).rejects.toThrow(/author names/)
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
    })
  })
})

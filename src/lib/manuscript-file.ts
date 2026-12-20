import { strFromU8, strToU8, unzipSync, zipSync, type Unzipped } from 'fflate'

import { hasPdfSignature, SUBMISSION_FILE_LIMIT } from './workflow-policy'

export const PDF_MIME = 'application/pdf'
export const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
export const MANUSCRIPT_MIME_TYPES = [PDF_MIME, DOCX_MIME]

export type ManuscriptFormat = 'pdf' | 'docx'

// A 4 MB DOCX that inflates past this is treated as a zip bomb.
const MAX_DOCX_UNCOMPRESSED = 64 * 1024 * 1024

function readDocx(buffer: Buffer): Unzipped | null {
  if (buffer.subarray(0, 4).toString('binary') !== 'PK\u0003\u0004') return null
  try {
    let total = 0
    let tooLarge = false
    const entries = unzipSync(new Uint8Array(buffer), {
      filter: (entry) => {
        total += entry.originalSize
        if (total > MAX_DOCX_UNCOMPRESSED) tooLarge = true
        return !tooLarge
      },
    })
    if (tooLarge) return null
    if (!entries['[Content_Types].xml'] || !entries['word/document.xml']) return null
    // Macro-enabled documents are not accepted.
    if (Object.keys(entries).some((name) => /vbaProject\.bin$/i.test(name))) return null
    return entries
  } catch {
    return null
  }
}

export function detectManuscriptFormat(buffer: Buffer): ManuscriptFormat | null {
  if (hasPdfSignature(buffer)) return 'pdf'
  if (readDocx(buffer)) return 'docx'
  return null
}

function blankElement(xml: string, tag: string) {
  return xml.replace(new RegExp(`<${tag}(\\s[^>]*)?>[\\s\\S]*?</${tag}>`, 'g'), `<${tag}$1></${tag}>`)
}

const IDENTITY_TAGS = ['dc:creator', 'cp:lastModifiedBy', 'Company', 'Manager']
const AUTHOR_ATTRIBUTE = /\b(w:author|w:initials)="[^"]*"/g

function hasIdentity(entries: Unzipped) {
  for (const [name, content] of Object.entries(entries)) {
    if (!/^(docProps\/(core|app)\.xml|word\/[^/]+\.xml)$/.test(name)) continue
    const xml = strFromU8(content)
    if (IDENTITY_TAGS.some((tag) => new RegExp(`<${tag}(\\s[^>]*)?>[^<\\s]`).test(xml))) return true
    if (/\bw:(author|initials)="[^"]+"/.test(xml)) return true
  }
  return false
}

/** True when a DOCX still names a person in its properties, comments or tracked changes. */
export function docxHasAuthorMetadata(buffer: Buffer) {
  const entries = readDocx(buffer)
  return entries ? hasIdentity(entries) : false
}

/** Removes author names from document properties, comments and tracked changes. */
export function anonymizeDocx(buffer: Buffer): Buffer | null {
  const entries = readDocx(buffer)
  if (!entries) return null
  const cleaned: Unzipped = {}
  for (const [name, content] of Object.entries(entries)) {
    if (/^(docProps\/(core|app)\.xml|word\/[^/]+\.xml)$/.test(name)) {
      let xml = strFromU8(content)
      for (const tag of IDENTITY_TAGS) xml = blankElement(xml, tag)
      xml = xml.replace(AUTHOR_ATTRIBUTE, '$1=""')
      cleaned[name] = strToU8(xml)
    } else {
      cleaned[name] = content
    }
  }
  return Buffer.from(zipSync(cleaned, { level: 6 }))
}

export type PreparedManuscript = {
  data: Buffer
  extension: ManuscriptFormat
  mimetype: string
}

/**
 * Checks an uploaded manuscript (PDF or DOCX, 4 MB max) and returns the bytes to store.
 * DOCX files lose their author metadata so blind review stays blind.
 */
export function prepareManuscript(buffer: Buffer): PreparedManuscript | null {
  if (buffer.length === 0 || buffer.length > SUBMISSION_FILE_LIMIT) return null
  const format = detectManuscriptFormat(buffer)
  if (format === 'pdf') return { data: buffer, extension: 'pdf', mimetype: PDF_MIME }
  if (format !== 'docx') return null
  const data = anonymizeDocx(buffer)
  if (!data || data.length > SUBMISSION_FILE_LIMIT) return null
  return { data, extension: 'docx', mimetype: DOCX_MIME }
}

export function safeManuscriptName(name: string, fallback: string, extension: ManuscriptFormat) {
  const base = name
    .replace(/\.(pdf|docx)$/i, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .slice(0, 80)
  return `${base || fallback}.${extension}`
}

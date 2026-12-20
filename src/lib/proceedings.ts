import type { Payload } from 'payload'

import { relationshipID } from './workflow-boundary'

export type ProceedingsRow = {
  submission: number
  title: string
  authors: string
  affiliations: string
  track: string
  contributionType: string
  registeredAuthors: string
  presentedBy: string
  cameraReady: 'yes' | 'no'
  inProceedings: 'yes' | 'no'
  reason: string
}

/**
 * Accepted papers of an edition with the argumentaire's proceedings rule applied: a paper goes in
 * the proceedings only if it was presented, meaning one of its presenting authors holds a
 * confirmed registration that was checked in at the venue.
 */
export async function buildProceedingsRows(payload: Payload, editionID: number): Promise<ProceedingsRow[]> {
  const [papers, registrations, axes] = await Promise.all([
    payload.find({
      collection: 'submissions',
      depth: 0,
      overrideAccess: true,
      pagination: false,
      sort: 'id',
      where: { and: [{ edition: { equals: editionID } }, { status: { equals: 'accepted' } }] },
    }),
    payload.find({
      collection: 'registrations',
      depth: 0,
      overrideAccess: true,
      pagination: false,
      select: { email: true, checkedIn: true },
      where: { and: [{ edition: { equals: editionID } }, { status: { equals: 'confirmed' } }] },
    }),
    payload.find({
      collection: 'thematic-axes',
      depth: 0,
      overrideAccess: true,
      pagination: false,
      where: { edition: { equals: editionID } },
    }),
  ])
  const registered = new Map(
    registrations.docs.map((registration) => [registration.email.toLowerCase(), Boolean(registration.checkedIn)]),
  )
  const trackCodes = new Map(axes.docs.map((axis) => [axis.id, axis.code || axis.title]))

  return papers.docs.map((paper) => {
    const authors = paper.authors ?? []
    const email = (value?: string | null) => value?.trim().toLowerCase() ?? ''
    const registeredAuthors = authors.filter((author) => registered.has(email(author.email)))
    const presenters = authors.filter(
      (author) => author.presenter && registered.get(email(author.email)) === true,
    )
    const inProceedings = presenters.length > 0
    const reason = inProceedings
      ? ''
      : registeredAuthors.length === 0
        ? 'no registered author'
        : 'no presenting author checked in'
    const trackID = relationshipID(paper.track)
    return {
      submission: paper.id,
      title: paper.title,
      authors: authors.map((author) => author.name).join('; '),
      affiliations: [...new Set(authors.map((author) => author.affiliation).filter(Boolean))].join('; '),
      track: trackID === null ? '' : (trackCodes.get(trackID) ?? ''),
      contributionType: paper.contributionType ?? '',
      registeredAuthors: registeredAuthors.map((author) => author.name).join('; '),
      presentedBy: presenters.map((author) => author.name).join('; '),
      cameraReady: paper.cameraReadyFile ? 'yes' : 'no',
      inProceedings: inProceedings ? 'yes' : 'no',
      reason,
    }
  })
}

function csvCell(value: string | number) {
  const text = String(value)
  // Leading = + - @ would run as a formula in spreadsheet apps.
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text
  return /[",\n;]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
}

export function proceedingsCSV(rows: ProceedingsRow[]) {
  const columns: (keyof ProceedingsRow)[] = [
    'submission',
    'title',
    'authors',
    'affiliations',
    'track',
    'contributionType',
    'registeredAuthors',
    'presentedBy',
    'cameraReady',
    'inProceedings',
    'reason',
  ]
  const lines = [columns.join(','), ...rows.map((row) => columns.map((column) => csvCell(row[column])).join(','))]
  // BOM so spreadsheet apps read the accents as UTF-8.
  return `﻿${lines.join('\r\n')}\r\n`
}

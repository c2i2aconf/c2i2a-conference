import { APIError, type PayloadRequest } from 'payload'

import { isSubmissionWindowOpen } from '@/lib/workflow-policy'

export function relationshipID(value: unknown): number | null {
  if (typeof value === 'number') return value
  if (value && typeof value === 'object' && 'id' in value && typeof value.id === 'number') {
    return value.id
  }
  return null
}

export async function requireLiveEdition(req: PayloadRequest, editionValue: unknown) {
  const editionID = relationshipID(editionValue)
  if (editionID === null) {
    throw new APIError('A valid edition is required.', 400, undefined, true)
  }

  const edition = await req.payload.findByID({
    collection: 'editions',
    id: editionID,
    depth: 0,
    overrideAccess: true,
    req,
  })

  if (edition._status !== 'published' || edition.editionStatus !== 'live') {
    throw new APIError(
      'The selected edition is not the published live edition.',
      400,
      undefined,
      true,
    )
  }

  return edition
}

export async function requireOpenSubmissionEdition(req: PayloadRequest, editionValue: unknown) {
  const edition = await requireLiveEdition(req, editionValue)
  if (!isSubmissionWindowOpen(edition)) {
    throw new APIError('Submissions are closed.', 400, undefined, true)
  }
  return edition
}

export async function requireOpenRegistrationEdition(req: PayloadRequest, editionValue: unknown) {
  const edition = await requireLiveEdition(req, editionValue)
  if (!edition.registrationEnabled) {
    throw new APIError('Registrations are closed.', 400, undefined, true)
  }
  return edition
}

export async function requireAnyOpenSubmissionEdition(req: PayloadRequest) {
  const result = await req.payload.find({
    collection: 'editions',
    depth: 0,
    limit: 1,
    overrideAccess: true,
    req,
    where: {
      and: [
        { _status: { equals: 'published' } },
        { editionStatus: { equals: 'live' } },
        { submissionsEnabled: { equals: true } },
        { submissionDeadline: { greater_than: new Date().toISOString() } },
      ],
    },
  })

  if (result.totalDocs === 0) {
    throw new APIError('Submissions are closed.', 400, undefined, true)
  }
}

/**
 * Checks the track (thematic axis) and contribution type chosen for a new submission.
 * Each choice is required only when the edition defines options for it, so editions
 * without axes or contribution types keep the plain title/abstract/file intake.
 */
export async function requireSubmissionClassification(
  req: PayloadRequest,
  editionID: number,
  trackValue: unknown,
  contributionTypeValue: unknown,
): Promise<{ track: number | null; contributionType: string | null }> {
  const axes = await req.payload.find({
    collection: 'thematic-axes',
    depth: 0,
    limit: 100,
    overrideAccess: true,
    pagination: false,
    req,
    where: { edition: { equals: editionID } },
  })
  const trackID = relationshipID(trackValue)
  if (axes.docs.length > 0) {
    if (trackID === null || !axes.docs.some((axis) => axis.id === trackID)) {
      throw new APIError('Choose one of this edition’s tracks.', 400, undefined, true)
    }
  } else if (trackID !== null) {
    throw new APIError('This edition has no tracks to choose from.', 400, undefined, true)
  }

  const details = await req.payload.find({
    collection: 'conference-details',
    depth: 0,
    limit: 1,
    overrideAccess: true,
    req,
    where: { edition: { equals: editionID } },
  })
  const codes = (details.docs[0]?.contributionTypes ?? [])
    .map((type) => type.code?.trim())
    .filter((code): code is string => Boolean(code))
  const contributionType =
    typeof contributionTypeValue === 'string' && contributionTypeValue.trim()
      ? contributionTypeValue.trim()
      : null
  if (codes.length > 0) {
    if (!contributionType || !codes.includes(contributionType)) {
      throw new APIError('Choose one of this edition’s contribution types.', 400, undefined, true)
    }
  } else if (contributionType) {
    throw new APIError('This edition has no contribution types to choose from.', 400, undefined, true)
  }

  return { track: axes.docs.length > 0 ? trackID : null, contributionType: codes.length > 0 ? contributionType : null }
}

import { APIError, type PayloadRequest } from 'payload'

import type { SubmissionAuthor } from './submission-authors'

/** Argumentaire rule: one person presents at most two papers per edition. */
export const MAX_PAPERS_PER_PRESENTER = 2

function presenterEmails(authors: SubmissionAuthor[] | null | undefined) {
  return [
    ...new Set(
      (authors ?? [])
        .filter((author) => author.presenter && author.email)
        .map((author) => author.email!.trim().toLowerCase()),
    ),
  ]
}

/** Throws when a presenter of this paper already presents the maximum number of papers. */
export async function requirePresenterCapacity(
  req: PayloadRequest,
  editionID: number,
  authors: SubmissionAuthor[] | null | undefined,
  excludeSubmissionID?: number,
) {
  for (const email of presenterEmails(authors)) {
    const others = await req.payload.find({
      collection: 'submissions',
      depth: 0,
      overrideAccess: true,
      pagination: false,
      req,
      select: { authors: true },
      where: {
        and: [
          { edition: { equals: editionID } },
          { status: { not_equals: 'rejected' } },
          { 'authors.email': { equals: email } },
          ...(excludeSubmissionID ? [{ id: { not_equals: excludeSubmissionID } }] : []),
        ],
      },
    })
    // The query matches any author row with this email; count only rows where that person presents.
    const presenting = others.docs.filter((doc) =>
      (doc.authors ?? []).some(
        (author) => author.presenter && author.email?.trim().toLowerCase() === email,
      ),
    )
    if (presenting.length >= MAX_PAPERS_PER_PRESENTER) {
      throw new APIError(
        `Presenters: ${email} already presents ${MAX_PAPERS_PER_PRESENTER} papers in this edition.`,
        409,
        undefined,
        true,
      )
    }
  }
}

/** Author emails of this paper that hold a confirmed registration for the edition. */
export async function registeredAuthorEmails(
  req: PayloadRequest,
  editionID: number,
  authors: SubmissionAuthor[] | null | undefined,
) {
  const emails = [
    ...new Set(
      (authors ?? []).flatMap((author) => (author.email ? [author.email.trim().toLowerCase()] : [])),
    ),
  ]
  if (emails.length === 0) return []
  const registrations = await req.payload.find({
    collection: 'registrations',
    depth: 0,
    overrideAccess: true,
    pagination: false,
    req,
    select: { email: true },
    where: {
      and: [
        { edition: { equals: editionID } },
        { status: { equals: 'confirmed' } },
        { email: { in: emails } },
      ],
    },
  })
  return [...new Set(registrations.docs.map((registration) => registration.email.toLowerCase()))]
}

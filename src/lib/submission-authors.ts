import { APIError } from 'payload'

/** One author line of the cover sheet. Order in the array is the author order on the paper. */
export type SubmissionAuthor = {
  name: string
  email?: string | null
  affiliation?: string | null
  country?: string | null
  corresponding?: boolean | null
  presenter?: boolean | null
}

export const MAX_SUBMISSION_AUTHORS = 20

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function text(value: unknown, max: number) {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

function invalid(message: string): never {
  throw new APIError(`Authors: ${message}`, 400, undefined, true)
}

type AccountHolder = {
  email: string
  firstName?: string | null
  lastName?: string | null
  affiliation?: string | null
  country?: string | null
}

/**
 * Validates the cover-sheet author list. With no list, the account holder becomes the sole,
 * corresponding and presenting author, so the single-author intake keeps working.
 */
export function normalizeSubmissionAuthors(
  value: unknown,
  accountHolder: AccountHolder | null | undefined,
): SubmissionAuthor[] {
  if (value === undefined || value === null || (Array.isArray(value) && value.length === 0)) {
    if (!accountHolder) invalid('at least one author is required.')
    const name = [accountHolder.firstName, accountHolder.lastName]
      .map((part) => part?.trim())
      .filter(Boolean)
      .join(' ')
    return [
      {
        name: name || accountHolder.email,
        email: accountHolder.email,
        affiliation: accountHolder.affiliation?.trim() || null,
        country: accountHolder.country?.trim() || null,
        corresponding: true,
        presenter: true,
      },
    ]
  }
  if (!Array.isArray(value)) invalid('the author list is malformed.')
  if (value.length > MAX_SUBMISSION_AUTHORS) {
    invalid(`at most ${MAX_SUBMISSION_AUTHORS} authors are allowed.`)
  }

  const authors = value.map((entry): SubmissionAuthor => {
    const row = (entry ?? {}) as Record<string, unknown>
    const name = text(row.name, 200)
    const affiliation = text(row.affiliation, 300)
    const email = text(row.email, 254).toLowerCase()
    if (!name) invalid('every author needs a name.')
    if (!affiliation) invalid('every author needs an affiliation.')
    if (email && !EMAIL_PATTERN.test(email)) invalid(`the email of ${name} is not valid.`)
    return {
      name,
      email: email || null,
      affiliation,
      country: text(row.country, 100) || null,
      corresponding: row.corresponding === true,
      presenter: row.presenter === true,
    }
  })

  const corresponding = authors.filter((author) => author.corresponding)
  if (corresponding.length !== 1) invalid('choose exactly one corresponding author.')
  if (!corresponding[0].email) invalid('the corresponding author needs an email.')
  const presenters = authors.filter((author) => author.presenter)
  if (presenters.length === 0) invalid('choose at least one presenting author.')
  if (presenters.some((author) => !author.email)) invalid('presenting authors need an email.')
  const emails = authors.flatMap((author) => (author.email ? [author.email] : []))
  if (new Set(emails).size !== emails.length) invalid('each author email must be unique.')
  return authors
}

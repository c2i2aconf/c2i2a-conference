import type { Payload } from 'payload'

import type { Edition, User } from '@/payload-types'
import { renderLetterPDF } from './letter-pdf'
import { relationshipID } from './workflow-boundary'

type Locale = 'fr' | 'en'

export type ParticipantDocument = { bytes: Uint8Array; filename: string }

function formatDate(value: string | null | undefined, locale: Locale) {
  if (!value) return ''
  return new Intl.DateTimeFormat(locale === 'fr' ? 'fr-FR' : 'en-GB', {
    dateStyle: 'long',
    timeZone: 'Africa/Casablanca',
  }).format(new Date(value))
}

function editionDates(edition: Edition, locale: Locale) {
  const start = formatDate(edition.startDate, locale)
  const end = formatDate(edition.endDate, locale)
  if (!start) return ''
  return end && end !== start ? `${start} – ${end}` : start
}

function datePhrase(edition: Edition, locale: Locale) {
  const start = formatDate(edition.startDate, locale)
  const end = formatDate(edition.endDate, locale)
  if (!start) return ''
  if (!end || end === start) return locale === 'fr' ? `le ${start}` : `on ${start}`
  return locale === 'fr' ? `du ${start} au ${end}` : `from ${start} to ${end}`
}

function header(edition: Edition, locale: Locale) {
  const dates = editionDates(edition, locale)
  return {
    conference: edition.title,
    subtitle: [dates, edition.venue].filter(Boolean).join(' · ') || null,
  }
}

async function loadEdition(payload: Payload, value: unknown, locale: Locale) {
  const id = relationshipID(value)
  if (id === null) return null
  return payload.findByID({ collection: 'editions', id, depth: 0, locale, fallbackLocale: 'fr', overrideAccess: true })
}

/**
 * The PDF of an invitation letter the user may read. Participants only see issued letters
 * (collection access); organizers can also preview drafts, which are marked as such.
 */
export async function invitationLetterDocument(
  payload: Payload,
  user: User,
  id: number,
  locale: Locale,
): Promise<ParticipantDocument | null> {
  const letter = await payload
    .findByID({ collection: 'invitation-letters', id, depth: 0, overrideAccess: false, user })
    .catch(() => null)
  if (!letter) return null
  const edition = await loadEdition(payload, letter.edition, locale)
  if (!edition) return null
  const fr = locale === 'fr'
  const draft = letter.status !== 'issued'
  const bytes = await renderLetterPDF({
    ...header(edition, locale),
    title: `${draft ? (fr ? '[BROUILLON] ' : '[DRAFT] ') : ''}${fr ? 'Lettre d’invitation' : 'Letter of invitation'}`,
    dateLine: letter.issuedAt ? formatDate(letter.issuedAt, locale) : null,
    body: [
      fr ? `À l’attention de ${letter.recipientName ?? ''}` : `To ${letter.recipientName ?? ''}`,
      '',
      letter.body,
    ].join('\n'),
    footer: fr
      ? `Référence INV-${letter.id}. Lettre émise par le comité d’organisation via la plateforme du colloque.${draft ? ' Brouillon non valable.' : ''}`
      : `Reference INV-${letter.id}. Issued by the organizing committee through the conference platform.${draft ? ' Draft, not valid.' : ''}`,
  })
  return { bytes, filename: `invitation-INV-${letter.id}.pdf` }
}

/**
 * Certificate of participation for a confirmed registration that was checked in at the venue.
 * Accepted papers the participant presented are named on it.
 */
export async function participationCertificateDocument(
  payload: Payload,
  user: User,
  registrationID: number,
  locale: Locale,
): Promise<ParticipantDocument | null> {
  const registration = await payload
    .findByID({ collection: 'registrations', id: registrationID, depth: 0, overrideAccess: false, user })
    .catch(() => null)
  if (!registration || registration.status !== 'confirmed' || !registration.checkedIn) return null
  const edition = await loadEdition(payload, registration.edition, locale)
  if (!edition) return null
  const email = registration.email.toLowerCase()
  const papers = await payload.find({
    collection: 'submissions',
    depth: 0,
    overrideAccess: true,
    pagination: false,
    select: { title: true, authors: true },
    where: {
      and: [
        { edition: { equals: edition.id } },
        { status: { equals: 'accepted' } },
        { 'authors.email': { equals: email } },
      ],
    },
  })
  const presented = papers.docs
    .filter((paper) =>
      (paper.authors ?? []).some((author) => author.presenter && author.email?.toLowerCase() === email),
    )
    .map((paper) => paper.title)
  const fr = locale === 'fr'
  const name = `${registration.firstName} ${registration.lastName}`
  const affiliation = registration.affiliation
  const when = datePhrase(edition, locale)
  const lines = [
    fr ? 'Le comité d’organisation atteste que' : 'The organizing committee certifies that',
    '',
    name,
    ...(affiliation ? [affiliation] : []),
    '',
    fr
      ? `a participé au colloque ${edition.title}${when ? `, tenu ${when}` : ''}${edition.venue ? ` à ${edition.venue}` : ''}.`
      : `attended the conference ${edition.title}${when ? `, held ${when}` : ''}${edition.venue ? ` at ${edition.venue}` : ''}.`,
  ]
  if (presented.length) {
    lines.push('', fr ? 'et y a présenté :' : 'and presented:')
    for (const title of presented) lines.push(fr ? `« ${title} »` : `“${title}”`)
  }
  const bytes = await renderLetterPDF({
    ...header(edition, locale),
    title: fr ? 'Attestation de participation' : 'Certificate of participation',
    body: lines.join('\n'),
    certificate: true,
    footer: fr
      ? `Référence ATT-${registration.id}. Délivrée via la plateforme du colloque après enregistrement de la présence.`
      : `Reference ATT-${registration.id}. Issued through the conference platform after attendance was recorded.`,
  })
  return { bytes, filename: `certificate-ATT-${registration.id}.pdf` }
}

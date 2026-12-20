import type { Payload, PayloadRequest } from 'payload'

import { withPayloadTransaction } from '../lib/payload-transaction'
import type { Edition } from '../payload-types'
import {
  centralQuestion,
  committees,
  objectives,
  onSiteIntake,
  partners,
  trackTopics,
} from './icaia2027-content'

// Calendar, themes, organizers and contacts come from the current ICAIA'27 Sciencesconf site.
// Since the public workflow still needs verification, the argumentaire remains the bootstrap
// source for conference-details on fresh databases, and both local intake gates stay closed.
const conferenceStart = '2027-05-20'
const conferenceEnd = '2027-05-21'

const importantDates = [
  {
    date: '2026-12-01',
    previousDate: '2026-09-01',
    label: 'Lancement de l’appel à communications',
    en: 'Call for Papers opens',
    status: 'closed',
  },
  {
    date: '2027-02-01',
    previousDate: '2026-12-15',
    label: 'Date limite de soumission du résumé étendu',
    en: 'Extended abstract submission deadline',
  },
  {
    date: '2027-02-15',
    previousDate: '2027-01-15',
    label: 'Notification d’acceptation du résumé',
    en: 'Abstract acceptance notification',
  },
  {
    date: '2027-03-15',
    label: 'Date limite de soumission de l’article complet',
    en: 'Full paper submission deadline',
  },
  {
    date: '2027-03-25',
    previousDate: '2027-04-05',
    previousLabel: 'Retour des évaluations finales',
    label: 'Retour des évaluations et notification finale',
    en: 'Review feedback and final notification',
  },
  {
    date: '2027-04-15',
    previousDate: '2027-04-20',
    label: 'Date limite des versions finales corrigées',
    en: 'Corrected final versions due',
  },
  { date: '2027-04-30', label: 'Clôture des inscriptions', en: 'Registration deadline' },
  { date: '2027-05-05', label: 'Publication du programme', en: 'Final programme publication' },
  {
    date: conferenceStart,
    endDate: conferenceEnd,
    label: 'Colloque ICAIA’27',
    en: 'ICAIA’27 conference',
  },
  {
    date: '2027-06-30',
    label: 'Soumission des versions étendues aux revues partenaires',
    en: 'Extended versions due to partner journals',
  },
] satisfies {
  date: string
  previousDate?: string
  previousLabel?: string
  endDate?: string
  label: string
  en: string
  status?: 'closed'
}[]

const thematicAxes = [
  {
    fr: 'IA et transformation numérique responsable',
    en: 'AI and Responsible Digital Transformation',
    descriptionFr:
      'Transformation des organisations, génie logiciel assisté par IA, modèles génératifs et ingénierie des données.',
    descriptionEn:
      'Organizational transformation, AI-assisted software engineering, generative models and data engineering.',
  },
  {
    fr: 'Confiance, éthique et sécurité des systèmes intelligents',
    en: 'Trust, Ethics, and Security of Intelligent Systems',
    descriptionFr:
      'Cybersécurité, équité algorithmique, protection des données, explicabilité et auditabilité.',
    descriptionEn:
      'Cybersecurity, algorithmic fairness, data protection, explainability and auditability.',
  },
  {
    fr: 'IA et développement durable : innover pour un avenir résilient',
    en: 'AI and Sustainable Development: Innovation for a Resilient Future',
    descriptionFr:
      'IA frugale, gestion des ressources, agriculture durable, villes intelligentes et résilience des infrastructures.',
    descriptionEn:
      'Energy-efficient AI, resource management, sustainable agriculture, smart cities and infrastructure resilience.',
  },
  {
    fr: 'Société numérique et inclusion : compétences, accessibilité et impact social',
    en: 'Digital Society and Inclusion: Skills, Accessibility, and Social Impact',
    descriptionFr:
      'Accessibilité, compétences numériques, impact social et traitement des langues arabe et amazighe.',
    descriptionEn:
      'Accessibility, digital skills, social impact and language technologies for Arabic and Amazigh.',
  },
  {
    fr: 'Gouvernance, réglementation et modèles économiques de l’IA',
    en: 'Governance, Regulation, and Economic Models for AI',
    descriptionFr:
      'Conformité, responsabilité, souveraineté des données, modèles économiques et services financiers.',
    descriptionEn:
      'Compliance, accountability, data sovereignty, business models and financial services.',
  },
  {
    fr: 'IA et technologies émergentes en génie civil et infrastructures durables',
    en: 'AI and Emerging Technologies in Civil Engineering and Sustainable Infrastructure',
    descriptionFr:
      'Conception d’infrastructures, bâtiments connectés, surveillance et maintenance prédictive.',
    descriptionEn:
      'Infrastructure design, connected buildings, monitoring and predictive maintenance.',
  },
]

// English labels follow the English call for papers on Sciencesconf.
const contributionTypes = [
  { code: 'research-paper', label: 'Articles de recherche', en: 'Research papers' },
  { code: 'case-study', label: 'Études de cas et retours d’expérience', en: 'Case studies and experience reports' },
  { code: 'systematic-review', label: 'Revues systématiques', en: 'Review papers' },
  { code: 'doctoral-communication', label: 'Communications doctorales', en: 'Doctoral research contributions' },
  { code: 'poster', label: 'Posters', en: 'Scientific posters' },
] as const

const registrationFees = [
  {
    code: 'morocco-faculty-professional',
    label: 'Enseignants-chercheurs et professionnels au Maroc',
    en: 'Faculty and professionals based in Morocco',
    amount: 1200,
    currency: 'MAD' as const,
    exempt: false,
  },
  {
    code: 'morocco-doctoral-student',
    label: 'Doctorants et étudiants au Maroc',
    en: 'Doctoral candidates and students based in Morocco',
    amount: 600,
    currency: 'MAD' as const,
    exempt: false,
  },
  {
    code: 'foreign-onsite',
    label: 'Participants étrangers en présentiel',
    en: 'International participants (on site)',
    amount: 150,
    currency: 'EUR' as const,
    exempt: false,
  },
  {
    code: 'remote',
    label: 'Participation à distance',
    en: 'Remote participation',
    amount: 60,
    currency: 'EUR' as const,
    alternateAmount: 600,
    alternateCurrency: 'MAD' as const,
    exempt: false,
  },
  {
    code: 'committee-invited-speaker',
    label: 'Membres des comités et conférenciers invités',
    en: 'Committee members and invited speakers',
    exempt: true,
  },
] as const

function richText(paragraph: string): NonNullable<Edition['description']> {
  return {
    root: {
      type: 'root',
      children: [
        {
          type: 'paragraph',
          version: 1,
          children: [
            {
              type: 'text',
              version: 1,
              detail: 0,
              format: 0,
              mode: 'normal',
              style: '',
              text: paragraph,
            },
          ],
          direction: 'ltr',
          format: '',
          indent: 0,
          textFormat: 0,
          textStyle: '',
        },
      ],
      direction: 'ltr',
      format: '',
      indent: 0,
      version: 1,
    },
  }
}

export type ICAIA2027SeedResult = {
  editionId: number
  editionCreated: boolean
  importantDatesCreated: number
  importantDatesUpdated: number
  thematicAxesCreated: number
  thematicAxesUpdated: number
  detailsCreated: boolean
  committeesCreated: number
  partnersCreated: number
}

export async function seedICAIA2027(payload: Payload): Promise<ICAIA2027SeedResult> {
  return withPayloadTransaction(payload, {}, (req) => importICAIA2027(payload, req))
}

export async function importICAIA2027(
  payload: Payload,
  req: PayloadRequest,
): Promise<ICAIA2027SeedResult> {
  const options = { req, overrideAccess: true, depth: 0 } as const

  const existingEdition = await payload.find({
    collection: 'editions',
    locale: 'fr',
    fallbackLocale: false,
    ...options,
    where: { year: { equals: 2027 } },
    limit: 1,
  })

  const editionCreated = existingEdition.docs.length === 0
  const editionData = {
    title: 'Intelligence Artificielle et ses Applications (ICAIA’27)',
    editionNumber: 3,
    theme:
      'Vers un Écosystème Numérique Augmenté : Innover, Protéger et Transformer notre Monde Connecté',
    startDate: conferenceStart,
    endDate: conferenceEnd,
    conferenceDateStatus: 'confirmed' as const,
    conferenceDateCandidates: [],
    conferenceDateNote: null,
    venue: 'HEEC Marrakech',
    organizers: [
      { name: 'HEEC Marrakech' },
      { name: 'Université Cadi Ayyad' },
      { name: 'ENSA Kénitra' },
      { name: 'EST Kénitra' },
    ],
    contactEmail: 'icaia@eheec.ac.ma',
    contactPhone: '+212 661 34 25 82',
    registrationContactEmail: 'icaia27@eheec.ac.ma',
    description: richText(
      'La troisième édition d’ICAIA, organisée par HEEC Marrakech en collaboration avec l’Université Cadi Ayyad, l’ENSA Kénitra et l’EST Kénitra, est consacrée à la construction d’un écosystème numérique augmenté, innovant, sûr et durable. Son sous-thème porte sur l’harmonisation des technologies intelligentes dans un monde convergent.',
    ),
    externalSubmissionUrl: null,
    submissionInstructions: onSiteIntake.submissionInstructions.fr,
    externalRegistrationUrl: null,
    registrationInstructions: onSiteIntake.registrationInstructions.fr,
    // Sciencesconf publishes no fee grid; organizers chose to follow it.
    showRegistrationFees: false,
    centralQuestion: centralQuestion.fr,
    objectives: objectives.map(({ fr }) => ({ text: fr })),
    submissionsEnabled: true,
    submissionMode: 'two-stage' as const,
    submissionDeadline: onSiteIntake.abstractDeadline,
    fullPaperDeadline: onSiteIntake.fullPaperDeadline,
    registrationEnabled: true,
    editionStatus: 'live' as const,
    _status: 'published' as const,
  }

  const edition = editionCreated
    ? await payload.create({
        collection: 'editions',
        locale: 'fr',
        draft: false,
        ...options,
        data: { year: 2027, ...editionData },
      })
    : await payload.update({
        collection: 'editions',
        id: existingEdition.docs[0].id,
        locale: 'fr',
        draft: false,
        ...options,
        data: editionData,
      })

  await payload.update({
    ...options,
    collection: 'editions',
    id: edition.id,
    locale: 'en',
    draft: false,
    data: {
      title: 'Artificial Intelligence and Its Applications (ICAIA’27)',
      theme:
        'Towards an Augmented Digital Ecosystem: Innovating, Protecting and Transforming Our Connected World',
      venue: editionData.venue,
      conferenceDateNote: null,
      contactPhone: editionData.contactPhone,
      registrationContactEmail: editionData.registrationContactEmail,
      externalSubmissionUrl: null,
      submissionInstructions: onSiteIntake.submissionInstructions.en,
      externalRegistrationUrl: null,
      registrationInstructions: onSiteIntake.registrationInstructions.en,
      centralQuestion: centralQuestion.en,
      // Array rows are shared across locales; reuse the ids created by the French update.
      objectives: (edition.objectives ?? []).map((row, index) => ({
        id: row.id,
        text: objectives[index]?.en ?? row.text,
      })),
      description: richText(
        'HEEC Marrakech, in collaboration with Cadi Ayyad University, ENSA Kenitra and EST Kenitra, is organizing the third edition of ICAIA. The conference explores how intelligent technologies can work together in a secure, inclusive and sustainable digital ecosystem.',
      ),
    },
  })

  const where = { edition: { equals: edition.id } }
  const dates = await payload.find({
    ...options,
    collection: 'important-dates',
    locale: 'fr',
    fallbackLocale: false,
    where,
    pagination: false,
    sort: 'id',
  })
  let importantDatesCreated = 0
  let importantDatesUpdated = 0
  for (const [order, item] of importantDates.entries()) {
    const matchingDates = dates.docs.filter(({ date, label }) => {
      const day = date.slice(0, 10)
      return (
        (label === item.label || label === item.previousLabel) &&
        (day === item.date || day === item.previousDate)
      )
    })
    // Prefer the existing published-date record if the old and new versions both exist.
    const existing =
      matchingDates.find(({ date }) => date.startsWith(item.date)) ?? matchingDates[0]
    const data = {
      date: item.date,
      endDate: item.endDate ?? null,
      label: item.label,
      status: item.status ?? 'upcoming',
      order,
    } as const
    const record = existing
      ? await payload.update({
          ...options,
          collection: 'important-dates',
          id: existing.id,
          locale: 'fr',
          data,
        })
      : await payload.create({
          ...options,
          collection: 'important-dates',
          locale: 'fr',
          data: { edition: edition.id, ...data },
        })
    if (existing) importantDatesUpdated++
    else importantDatesCreated++
    await payload.update({
      ...options,
      collection: 'important-dates',
      id: record.id,
      locale: 'en',
      data: { label: item.en },
    })
    for (const duplicate of matchingDates) {
      if (duplicate.id !== record.id) {
        await payload.delete({ ...options, collection: 'important-dates', id: duplicate.id })
      }
    }
  }

  const axes = await payload.find({
    ...options,
    collection: 'thematic-axes',
    locale: 'fr',
    fallbackLocale: false,
    where,
    pagination: false,
    sort: 'id',
  })
  let thematicAxesCreated = 0
  let thematicAxesUpdated = 0
  for (const [index, title] of thematicAxes.entries()) {
    const code = `AXE-${String(index + 1).padStart(2, '0')}`
    const existing = axes.docs.find((axis) => axis.code === code)
    const topics = trackTopics[index] ?? []
    const data = {
      code,
      title: title.fr,
      description: title.descriptionFr,
      order: index + 1,
      topics: topics.map(({ fr }) => ({ label: fr })),
    }
    const record = existing
      ? await payload.update({
          ...options,
          collection: 'thematic-axes',
          id: existing.id,
          locale: 'fr',
          data,
        })
      : await payload.create({
          ...options,
          collection: 'thematic-axes',
          locale: 'fr',
          data: { edition: edition.id, ...data },
        })
    if (existing) thematicAxesUpdated++
    else thematicAxesCreated++
    await payload.update({
      ...options,
      collection: 'thematic-axes',
      id: record.id,
      locale: 'en',
      data: {
        title: title.en,
        description: title.descriptionEn,
        topics: (record.topics ?? []).map((row, topicIndex) => ({
          id: row.id,
          label: topics[topicIndex]?.en ?? row.label,
        })),
      },
    })
  }

  // AXE-07 through AXE-15 were keys reserved by the original 2027 argumentaire import.
  for (const axis of axes.docs) {
    if (/^AXE-(0[7-9]|1[0-5])$/.test(axis.code)) {
      await payload.delete({ ...options, collection: 'thematic-axes', id: axis.id })
    }
  }

  const existingDetails = await payload.find({
    collection: 'conference-details',
    ...options,
    where: { edition: { equals: edition.id } },
    limit: 1,
  })
  // Organizer decisions of 13 Dec 2026: follow the published Sciencesconf rules (FR/EN,
  // at most 20 pages, partner-journal publication only "possible", no ISBN promise).
  // These are applied to an existing record too; fees and other policy stay untouched.
  const publishedPolicy = {
    submissionLanguages: ['fr', 'en'] as ('fr' | 'en' | 'ar')[],
    fullPaperMinPages: null,
    fullPaperMaxPages: 20,
    isbnProceedings: false,
    partnerJournalSelection: true,
  }
  const detailsData = {
    contributionTypes: contributionTypes.map(({ code, label }) => ({ code, label })),
    ...publishedPolicy,
    englishAbstractRequired: true,
    extendedAbstractMinWords: 800,
    extendedAbstractMaxWords: 1000,
    acceptedFormats: ['docx', 'pdf'] as ('docx' | 'pdf')[],
    anonymizedManuscriptRequired: true,
    separateAuthorCoverSheetRequired: true,
    reviewersPerSubmission: 2,
    thirdReviewerOnDisagreement: true,
    decisionOutcomes: ['acceptance', 'conditional-revision', 'rejection'] as (
      'acceptance' | 'conditional-revision' | 'rejection'
    )[],
    anonymizedReportsReturned: true,
    registrationRequired: true,
    paymentRequired: true,
    paymentProofRequired: true,
    // Argumentaire §7: payment by bank transfer or on site, then the proof is sent to the
    // organizing committee. It names no file format, so accept the usual receipt formats.
    paymentProofFormats: ['pdf', 'jpeg', 'png'] as ('pdf' | 'jpeg' | 'png')[],
    invitationLettersAvailable: true,
    registrationFees: registrationFees.map(({ en: _en, ...item }) => ({ ...item })),
  }
  const detailsCreated = existingDetails.docs.length === 0
  const details = detailsCreated
    ? await payload.create({
        ...options,
        collection: 'conference-details',
        locale: 'fr',
        data: { edition: edition.id, ...detailsData },
      })
    : await payload.update({
        ...options,
        collection: 'conference-details',
        id: existingDetails.docs[0].id,
        locale: 'fr',
        data: publishedPolicy,
      })
  // English labels for the contribution types, matched by their stable code.
  await payload.update({
    ...options,
    collection: 'conference-details',
    id: details.id,
    locale: 'en',
    data: {
      contributionTypes: (details.contributionTypes ?? []).map((row) => ({
        id: row.id,
        code: row.code,
        label: contributionTypes.find(({ code }) => code === row.code)?.en ?? row.label,
      })),
      // Required localized labels must exist in English for the record to validate.
      registrationFees: (details.registrationFees ?? []).map((row) => ({
        ...row,
        label: registrationFees.find(({ code }) => code === row.code)?.en ?? row.label,
      })),
    },
  })

  // Committees and partners are created once; later edits in /admin are kept.
  let committeesCreated = 0
  for (const committee of committees) {
    const existing = await payload.find({
      ...options,
      collection: 'committees',
      where: { and: [{ edition: { equals: edition.id } }, { type: { equals: committee.type } }] },
      limit: 1,
    })
    if (existing.docs.length > 0) continue
    const created = await payload.create({
      ...options,
      collection: 'committees',
      locale: 'fr',
      data: {
        edition: edition.id,
        type: committee.type,
        members: committee.members.map(({ name, affiliation, role }) => ({
          name,
          affiliation,
          role: role?.fr,
        })),
      },
    })
    if (committee.members.some(({ role }) => role)) {
      await payload.update({
        ...options,
        collection: 'committees',
        id: created.id,
        locale: 'en',
        data: {
          members: (created.members ?? []).map((row, index) => ({
            id: row.id,
            name: row.name,
            affiliation: row.affiliation,
            role: committee.members[index]?.role?.en ?? row.role,
          })),
        },
      })
    }
    committeesCreated++
  }

  let partnersCreated = 0
  for (const partner of partners) {
    const existing = await payload.find({
      ...options,
      collection: 'sponsors',
      where: { and: [{ edition: { equals: edition.id } }, { name: { equals: partner.name } }] },
      limit: 1,
    })
    if (existing.docs.length > 0) continue
    const created = await payload.create({
      ...options,
      collection: 'sponsors',
      locale: 'fr',
      data: {
        edition: edition.id,
        name: partner.name,
        tier: 'partner',
        partnerType: partner.partnerType,
        partnerScope: 'national',
        description: partner.description.fr,
      },
    })
    await payload.update({
      ...options,
      collection: 'sponsors',
      id: created.id,
      locale: 'en',
      data: { description: partner.description.en },
    })
    partnersCreated++
  }

  return {
    editionId: edition.id,
    editionCreated,
    importantDatesCreated,
    importantDatesUpdated,
    thematicAxesCreated,
    thematicAxesUpdated,
    detailsCreated,
    committeesCreated,
    partnersCreated,
  }
}

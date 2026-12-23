import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import { seedC2I2A2024 } from '@/seed/c2i2a2024'
import { seedICAIA2025 } from '@/seed/icaia2025'
import { seedICAIA2027 } from '@/seed/icaia2027'

let payload: Payload | undefined

function relationshipId(value: number | { id: number } | null | undefined): number | undefined {
  return typeof value === 'number' ? value : value?.id
}

async function editionChildren(editionId: number) {
  if (!payload) throw new Error('Payload was not initialized')
  const where = { edition: { equals: editionId } }
  const [sessions, speakers, rooms, dates, sponsors, committees, gallery, axes, details] = await Promise.all([
    payload.find({ collection: 'sessions', where, depth: 0, limit: 100, overrideAccess: true }),
    payload.find({ collection: 'speakers', where, limit: 100, overrideAccess: true }),
    payload.find({ collection: 'rooms', where, limit: 100, overrideAccess: true }),
    payload.find({ collection: 'important-dates', where, limit: 100, overrideAccess: true }),
    payload.find({ collection: 'sponsors', where, limit: 100, overrideAccess: true }),
    payload.find({ collection: 'committees', where, limit: 100, overrideAccess: true }),
    payload.find({ collection: 'gallery-items', where, limit: 100, overrideAccess: true }),
    payload.find({ collection: 'thematic-axes', where, limit: 100, overrideAccess: true }),
    payload.find({ collection: 'conference-details', where, limit: 10, overrideAccess: true }),
  ])
  return { sessions, speakers, rooms, dates, sponsors, committees, gallery, axes, details }
}

describe('historical archive imports', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
  })

  it('corrects 2024 from the official source and is idempotent', async () => {
    if (!payload) throw new Error('Payload was not initialized')

    const first = await seedC2I2A2024(payload)
    const firstChildren = await editionChildren(first.editionId)
    const idsAfterFirst = {
      edition: first.editionId,
      sessions: firstChildren.sessions.docs.map(({ id }) => id).sort((a, b) => a - b),
      speakers: firstChildren.speakers.docs.map(({ id }) => id).sort((a, b) => a - b),
      rooms: firstChildren.rooms.docs.map(({ id }) => id).sort((a, b) => a - b),
      dates: firstChildren.dates.docs.map(({ id }) => id).sort((a, b) => a - b),
      sponsors: firstChildren.sponsors.docs.map(({ id }) => id).sort((a, b) => a - b),
      committees: firstChildren.committees.docs.map(({ id }) => id).sort((a, b) => a - b),
    }

    const second = await seedC2I2A2024(payload)
    const edition = await payload.findByID({
      collection: 'editions',
      id: second.editionId,
      locale: 'fr',
      fallbackLocale: false,
      overrideAccess: false,
    })
    const children = await editionChildren(second.editionId)

    expect(edition).toMatchObject({
      year: 2024,
      title: "Colloque international sur l'intelligence artificielle et ses applications",
      theme: 'Hydrogène vert et l’intelligence artificielle : Défis et opportunités',
      startDate: expect.stringContaining('2024-06-01'),
      endDate: expect.stringContaining('2024-06-01'),
      venue: 'EIGSI Casablanca',
      venueAddress: null,
      venueMapUrl: null,
      submissionsEnabled: false,
      editionStatus: 'archived',
      _status: 'published',
    })
    expect(children.sessions.docs).toHaveLength(12)
    expect(children.speakers.docs).toHaveLength(12)
    expect(children.rooms.docs).toHaveLength(5)
    expect(children.dates.docs).toHaveLength(4)
    expect(children.sponsors.docs.map(({ name }) => name).sort()).toEqual([
      'ENSA de Marrakech UCA',
      "Faculté des sciences Ben M'sik FSBM",
    ])
    expect(children.committees.docs).toHaveLength(2)
    expect(
      children.committees.docs.find(({ type }) => type === 'scientific')?.members,
    ).toHaveLength(35)
    expect(
      children.committees.docs.find(({ type }) => type === 'organization')?.members,
    ).toHaveLength(16)
    expect(children.gallery.docs).toHaveLength(0)

    expect(
      children.sessions.docs.find(
        ({ startTime, room }) =>
          startTime === '11:00' &&
          relationshipId(room) ===
            children.rooms.docs.find(({ name }) => name === 'Amphi Ibn Batouta')?.id,
      )?.title,
    ).toBe('Inelligence artificielle et machine learning')
    expect(children.sessions.docs.find(({ startTime }) => startTime === '14:30')?.title).toBe(
      'IA Genrative',
    )
    expect(
      children.speakers.docs.find(({ name }) => name === 'Pr Mohammed Youssfi')?.affiliation,
    ).toBe('ENSET Mohammedia, Université Hassan II de Casablanca')

    expect({
      edition: second.editionId,
      sessions: children.sessions.docs.map(({ id }) => id).sort((a, b) => a - b),
      speakers: children.speakers.docs.map(({ id }) => id).sort((a, b) => a - b),
      rooms: children.rooms.docs.map(({ id }) => id).sort((a, b) => a - b),
      dates: children.dates.docs.map(({ id }) => id).sort((a, b) => a - b),
      sponsors: children.sponsors.docs.map(({ id }) => id).sort((a, b) => a - b),
      committees: children.committees.docs.map(({ id }) => id).sort((a, b) => a - b),
    }).toEqual(idsAfterFirst)
  }, 180_000)

  it('keeps the conservative 2025 import idempotent and independent', async () => {
    if (!payload) throw new Error('Payload was not initialized')
    const first = await seedICAIA2025(payload)
    const childrenAfterFirst = await editionChildren(first.editionId)
    const idsAfterFirst = {
      edition: first.editionId,
      dates: childrenAfterFirst.dates.docs.map(({ id }) => id).sort((a, b) => a - b),
      speakers: childrenAfterFirst.speakers.docs.map(({ id }) => id).sort((a, b) => a - b),
      sponsors: childrenAfterFirst.sponsors.docs.map(({ id }) => id).sort((a, b) => a - b),
    }
    const second = await seedICAIA2025(payload)
    const edition = await payload.findByID({
      collection: 'editions',
      id: second.editionId,
      locale: 'fr',
      fallbackLocale: false,
      overrideAccess: false,
    })
    const children = await editionChildren(second.editionId)

    expect(edition).toMatchObject({
      year: 2025,
      startDate: expect.stringContaining('2025-10-18'),
      endDate: expect.stringContaining('2025-10-18'),
      venue: 'HEEC Marrakech',
      submissionsEnabled: false,
      submissionDeadline: null,
      editionStatus: 'archived',
      _status: 'published',
    })
    expect(children.dates.docs).toHaveLength(3)
    expect(children.speakers.docs.map(({ name }) => name)).toEqual(['Prof. Mohammed Youssfi'])
    expect(children.sponsors.docs.map(({ name }) => name).sort()).toEqual([
      'ENSA Marrakech',
      'FST Marrakech',
    ])
    expect(children.sessions.docs).toHaveLength(0)
    expect(children.rooms.docs).toHaveLength(0)
    expect(children.committees.docs).toHaveLength(0)
    expect(children.gallery.docs).toHaveLength(0)
    expect({
      edition: second.editionId,
      dates: children.dates.docs.map(({ id }) => id).sort((a, b) => a - b),
      speakers: children.speakers.docs.map(({ id }) => id).sort((a, b) => a - b),
      sponsors: children.sponsors.docs.map(({ id }) => id).sort((a, b) => a - b),
    }).toEqual(idsAfterFirst)
  }, 180_000)

  it('reconciles legacy ICAIA 2027 content with the confirmed calendar and on-site intake', async () => {
    if (!payload) throw new Error('Payload was not initialized')
    const first = await seedICAIA2027(payload)
    const firstChildren = await editionChildren(first.editionId)
    const firstIDs = {
      edition: first.editionId,
      dates: firstChildren.dates.docs.map(({ id }) => id).sort((a, b) => a - b),
      axes: firstChildren.axes.docs.map(({ id }) => id).sort((a, b) => a - b),
      details: firstChildren.details.docs.map(({ id }) => id),
    }
    const abstractDeadline = firstChildren.dates.docs.find(({ date }) => date.startsWith('2027-02-01'))
    if (!abstractDeadline) throw new Error('Extended abstract deadline was not imported')
    await payload.update({
      collection: 'important-dates', id: abstractDeadline.id, locale: 'fr',
      data: { date: '2026-12-15' },
    })
    await payload.create({
      collection: 'important-dates', locale: 'fr',
      data: {
        edition: first.editionId, date: '2027-04-05', order: 4,
        label: 'Retour des évaluations finales', status: 'upcoming',
      },
    })
    await payload.create({
      collection: 'thematic-axes', locale: 'fr',
      data: { edition: first.editionId, code: 'AXE-15', title: 'IA, langues et patrimoine', order: 15 },
    })
    await payload.update({
      collection: 'editions', id: first.editionId, locale: 'fr', draft: false,
      data: {
        startDate: '2027-05-15', endDate: '2027-05-15', conferenceDateStatus: 'provisional',
        conferenceDateNote: 'Ancienne date de travail',
        conferenceDateCandidates: [
          { date: '2027-05-15', source: 'Calendrier V1' },
          { date: '2027-05-22', source: 'Affiche V1' },
        ],
        submissionsEnabled: true, submissionDeadline: '2027-02-01', registrationEnabled: true,
      },
    })

    // Legacy V1 policy on the existing record, and an editor's later committee edit.
    const legacyDetails = firstChildren.details.docs[0]
    if (!legacyDetails) throw new Error('Conference details were not imported')
    await payload.update({
      collection: 'conference-details', id: legacyDetails.id, locale: 'fr',
      data: { submissionLanguages: ['fr', 'en', 'ar'], fullPaperMinPages: 15, isbnProceedings: true },
    })
    const steering = firstChildren.committees.docs.find(({ type }) => type === 'steering')
    if (!steering) throw new Error('Steering committee was not imported')
    const steeringSizeAfterEdit = (steering.members?.length ?? 0) + 1
    await payload.update({
      collection: 'committees', id: steering.id, locale: 'fr',
      data: { members: [...(steering.members ?? []), { name: 'Pr. Membre ajouté', affiliation: 'HEEC Marrakech, Maroc' }] },
    })

    const second = await seedICAIA2027(payload)
    const edition = await payload.findByID({
      collection: 'editions',
      id: second.editionId,
      locale: 'fr',
      fallbackLocale: false,
      overrideAccess: false,
    })
    const children = await editionChildren(second.editionId)
    const details = children.details.docs[0]

    expect(edition).toMatchObject({
      year: 2027,
      editionNumber: 3,
      theme:
        'Vers un Écosystème Numérique Augmenté : Innover, Protéger et Transformer notre Monde Connecté',
      startDate: expect.stringContaining('2027-05-20'),
      endDate: expect.stringContaining('2027-05-21'),
      conferenceDateStatus: 'confirmed',
      venue: 'HEEC Marrakech',
      contactEmail: 'icaia@eheec.ac.ma',
      contactPhone: '+212 661 34 25 82',
      registrationContactEmail: 'icaia27@eheec.ac.ma',
      submissionsEnabled: true,
      submissionMode: 'two-stage',
      submissionDeadline: '2027-02-01T22:59:00.000Z',
      fullPaperDeadline: '2027-03-15T22:59:00.000Z',
      registrationEnabled: true,
      editionStatus: 'live',
      _status: 'published',
    })
    expect(edition.organizers?.map(({ name }) => name)).toEqual([
      'HEEC Marrakech',
      'Université Cadi Ayyad',
      'ENSA Kénitra',
      'EST Kénitra',
    ])
    expect(edition.conferenceDateCandidates).toEqual([])
    expect(edition.conferenceDateNote).toBeFalsy()
    expect(children.dates.docs.map(({ date }) => date.slice(0, 10)).sort()).toEqual([
      '2026-12-01', '2027-02-01', '2027-02-15', '2027-03-15', '2027-03-25',
      '2027-04-15', '2027-04-30', '2027-05-05', '2027-05-20', '2027-06-30',
    ])
    expect(children.dates.docs.find(({ date }) => date.startsWith('2027-05-20'))?.endDate)
      .toContain('2027-05-21')
    expect(children.axes.docs.map(({ code }) => code).sort()).toEqual([
      'AXE-01', 'AXE-02', 'AXE-03', 'AXE-04', 'AXE-05', 'AXE-06',
    ])
    expect(children.axes.docs.find(({ code }) => code === 'AXE-06')?.title).toContain('génie civil')
    expect(details).toMatchObject({
      submissionLanguages: ['fr', 'en'],
      englishAbstractRequired: true,
      extendedAbstractMinWords: 800,
      extendedAbstractMaxWords: 1000,
      fullPaperMinPages: null,
      fullPaperMaxPages: 20,
      acceptedFormats: ['docx', 'pdf'],
      anonymizedManuscriptRequired: true,
      separateAuthorCoverSheetRequired: true,
      reviewersPerSubmission: 2,
      thirdReviewerOnDisagreement: true,
      decisionOutcomes: ['acceptance', 'conditional-revision', 'rejection'],
      anonymizedReportsReturned: true,
      isbnProceedings: false,
      partnerJournalSelection: true,
      registrationRequired: true,
      paymentRequired: true,
      paymentProofRequired: true,
      invitationLettersAvailable: true,
    })
    expect(details.contributionTypes).toHaveLength(5)
    expect(details.registrationFees).toHaveLength(5)
    expect(edition).toMatchObject({
      externalSubmissionUrl: null,
      externalRegistrationUrl: null,
      showRegistrationFees: false,
    })
    expect(edition.centralQuestion).toContain('écosystème numérique augmenté')
    expect(edition.objectives).toHaveLength(6)
    expect(
      [...children.axes.docs]
        .sort((a, b) => a.order - b.order)
        .map(({ topics }) => topics?.length),
    ).toEqual([7, 6, 7, 7, 7, 7])
    expect(
      Object.fromEntries(children.committees.docs.map(({ type, members }) => [type, members?.length])),
    ).toEqual({ honorary: 2, steering: steeringSizeAfterEdit, organization: 39, scientific: 78 })
    expect(second.committeesCreated).toBe(0)
    expect(children.sponsors.docs).toHaveLength(10)
    expect(second.partnersCreated).toBe(0)
    expect(children.sponsors.docs.every(({ logo }) => Boolean(logo))).toBe(true)
    const description = JSON.stringify(edition.description)
    expect(description).toContain('Trois enjeux')
    expect(description).toContain('/fr/call-for-papers')
    const english = await payload.findByID({
      collection: 'editions', id: second.editionId, locale: 'en', fallbackLocale: false, overrideAccess: false,
    })
    expect(english.externalSubmissionUrl).toBeFalsy()
    expect(JSON.stringify(english.description)).toContain('Three challenges')
    expect(english.submissionInstructions).toMatch(/directly on this site/)
    expect(english.objectives?.[0]?.text).toMatch(/^Examine recent advances/)
    const englishAxes = await payload.find({
      collection: 'thematic-axes', where: { edition: { equals: second.editionId } },
      locale: 'en', fallbackLocale: false, sort: 'order', overrideAccess: false,
    })
    const englishDetails = await payload.findByID({
      collection: 'conference-details', id: details.id, locale: 'en', fallbackLocale: false, overrideAccess: false,
    })
    expect(englishDetails.contributionTypes?.map(({ label }) => label)).toContain('Research papers')
    expect(englishDetails.registrationFees).toHaveLength(5)
    expect(englishAxes.docs[0]?.topics?.[0]?.label).toBe('Digital transformation of public and private organizations.')
    expect(children.sessions.docs).toHaveLength(0)
    expect(children.speakers.docs).toHaveLength(0)
    expect(children.rooms.docs).toHaveLength(0)
    expect({
      edition: second.editionId,
      dates: children.dates.docs.map(({ id }) => id).sort((a, b) => a - b),
      axes: children.axes.docs.map(({ id }) => id).sort((a, b) => a - b),
      details: children.details.docs.map(({ id }) => id),
    }).toEqual(firstIDs)

  }, 360_000)

  it('contains no cross-edition relationships', async () => {
    if (!payload) throw new Error('Payload was not initialized')
    const editions = await Promise.all(
      [2024, 2025, 2027].map((year) =>
        payload?.find({
          collection: 'editions',
          where: { year: { equals: year } },
          limit: 1,
          overrideAccess: true,
        }),
      ),
    )
    const edition2024 = editions[0]?.docs[0]
    const edition2025 = editions[1]?.docs[0]
    const edition2027 = editions[2]?.docs[0]
    if (!edition2024 || !edition2025 || !edition2027) throw new Error('Conference editions are missing')

    for (const edition of [edition2024, edition2025, edition2027]) {
      const children = await editionChildren(edition.id)
      const roomIds = new Set(children.rooms.docs.map(({ id }) => id))
      const speakerIds = new Set(children.speakers.docs.map(({ id }) => id))
      for (const collection of [
        children.sessions.docs,
        children.speakers.docs,
        children.rooms.docs,
        children.dates.docs,
        children.sponsors.docs,
        children.committees.docs,
        children.gallery.docs,
        children.axes.docs,
        children.details.docs,
      ]) {
        expect(collection.every((doc) => relationshipId(doc.edition) === edition.id)).toBe(true)
      }
      for (const session of children.sessions.docs) {
        expect(session.room == null || roomIds.has(relationshipId(session.room) as number)).toBe(
          true,
        )
        expect(
          (session.speakers ?? []).every((speaker) =>
            speakerIds.has(relationshipId(speaker) as number),
          ),
        ).toBe(true)
      }
    }
  })

  it('serves official localization and deliberate French fallback', async () => {
    if (!payload) throw new Error('Payload was not initialized')
    const [editions2024, editions2025, editions2027] = await Promise.all([
      payload.find({
        collection: 'editions',
        where: { year: { equals: 2024 } },
        limit: 1,
        overrideAccess: true,
      }),
      payload.find({
        collection: 'editions',
        where: { year: { equals: 2025 } },
        limit: 1,
        overrideAccess: true,
      }),
      payload.find({
        collection: 'editions',
        where: { year: { equals: 2027 } },
        limit: 1,
        overrideAccess: true,
      }),
    ])
    const archive2024 = editions2024.docs[0]
    const archive2025 = editions2025.docs[0]
    const edition2027 = editions2027.docs[0]
    if (!archive2024 || !archive2025 || !edition2027) throw new Error('Conference editions are missing')
    const [
      en2024,
      en2024Sessions,
      en2024Dates,
      en2027,
      en2027Axes,
      en2027Details,
      fr2025,
      en2025,
      en2025Dates,
    ] = await Promise.all([
      payload.findByID({
        collection: 'editions',
        id: archive2024.id,
        locale: 'en',
        fallbackLocale: 'fr',
        overrideAccess: false,
      }),
      payload.find({
        collection: 'sessions',
        locale: 'en',
        fallbackLocale: 'fr',
        where: { edition: { equals: archive2024.id } },
        sort: 'startTime',
        limit: 100,
        overrideAccess: false,
      }),
      payload.find({
        collection: 'important-dates',
        locale: 'en',
        fallbackLocale: 'fr',
        where: { edition: { equals: archive2024.id } },
        sort: 'order',
        overrideAccess: false,
      }),
      payload.findByID({
        collection: 'editions',
        id: edition2027.id,
        locale: 'en',
        fallbackLocale: 'fr',
        overrideAccess: false,
      }),
      payload.find({
        collection: 'thematic-axes',
        locale: 'en',
        fallbackLocale: 'fr',
        where: { edition: { equals: edition2027.id } },
        sort: 'order',
        overrideAccess: false,
      }),
      payload.find({
        collection: 'conference-details',
        locale: 'en',
        fallbackLocale: 'fr',
        where: { edition: { equals: edition2027.id } },
        limit: 1,
        overrideAccess: false,
      }),
      payload.findByID({
        collection: 'editions',
        id: archive2025.id,
        locale: 'fr',
        fallbackLocale: false,
        overrideAccess: false,
      }),
      payload.findByID({
        collection: 'editions',
        id: archive2025.id,
        locale: 'en',
        fallbackLocale: 'fr',
        overrideAccess: false,
      }),
      payload.find({
        collection: 'important-dates',
        locale: 'en',
        fallbackLocale: 'fr',
        where: { edition: { equals: archive2025.id } },
        sort: 'order',
        overrideAccess: false,
      }),
    ])

    expect(en2024.title).toBe(
      "Colloque international sur l'intelligence artificielle et ses applications",
    )
    expect(en2024.theme).toBe(
      'Hydrogène vert et l’intelligence artificielle : Défis et opportunités',
    )
    expect(en2024Sessions.docs.some(({ title }) => title === 'Welcome speech')).toBe(true)
    expect(
      en2024Sessions.docs.some(
        ({ title }) => title === 'Inelligence artificielle et machine learning',
      ),
    ).toBe(true)
    expect(en2024Dates.docs.map(({ label }) => label)).toEqual([
      'Call for abstract submission',
      'Deadline for abstract submission',
      'extended deadline for abstract submission',
      'Notification for accepted abstract',
    ])
    expect(fr2025.theme).toBe('L’IA pour un Développement Durable et Inclusif')
    expect(en2025.theme).toBe('AI for Sustainable and Inclusive Development')
    expect(en2025Dates.docs.map(({ label }) => label)).toEqual([
      'Abstract Submission Deadline',
      'Notification of Acceptance',
      'Event Date',
    ])
    expect(en2027.theme).toBe(
      'Towards an Augmented Digital Ecosystem: Innovating, Protecting and Transforming Our Connected World',
    )
    expect(en2027Axes.docs[0]?.title).toBe('AI and Responsible Digital Transformation')
    expect(en2027Details.docs[0]?.contributionTypes?.[0]?.label).toBe('Research papers')
  })

  afterAll(async () => {
    await payload?.destroy()
  })
})

import { APIError, type CollectionConfig, type FieldAccess } from 'payload'
import { abstractAcceptedEmail, submissionDecisionEmail } from '@/emails/templates'
import { deliverEmailAfterResponse } from '@/lib/email-delivery'
import { enqueueEmail } from '@/lib/email-outbox'
import { getServerURL } from '@/lib/server-url'
import { MAX_SUBMISSION_AUTHORS, normalizeSubmissionAuthors } from '@/lib/submission-authors'
import { normalizeSubmissionDeclarations } from '@/lib/submission-declarations'
import { registeredAuthorEmails, requirePresenterCapacity } from '@/lib/author-rules'
import { shouldSendDecisionEmail } from '@/lib/workflow-policy'
import {
  relationshipID,
  requireOpenSubmissionEdition,
  requireSubmissionClassification,
} from '@/lib/workflow-boundary'

import {
  canReadSubmissionAuthor,
  canReadSubmissions,
  isAdmin,
  isAdminField,
  isAdminOrEditor,
  isAdminOrEditorField,
  isPortalUserOrAdmin,
} from '../access'
import {
  closeOpenRevisionRounds,
  isInternalRevisionTransition,
  lockSubmission,
  releaseCompletedReviews,
} from '@/lib/revision-workflow'

/** Compares author lists by content, ignoring row IDs, so an unchanged admin save is not re-validated. */
function authorListKey(value: unknown) {
  if (!Array.isArray(value)) return '[]'
  return JSON.stringify(
    value.map((row: Record<string, unknown>) =>
      ['name', 'email', 'affiliation', 'country', 'corresponding', 'presenter'].map((key) => row?.[key] ?? null),
    ),
  )
}

const canReadAuthorDecisionComments: FieldAccess = ({ doc, req: { user } }) => {
  if (user?.role === 'admin' || user?.role === 'editor') return true
  return (
    doc?.status === 'revision-required' ||
    doc?.status === 'accepted' ||
    doc?.status === 'rejected' ||
    // Comments on an accepted abstract stay visible only until the full paper is in.
    (doc?.stage === 'abstract' && doc?.abstractDecision === 'accepted')
  )
}

/**
 * Paper / abstract submissions by authors.
 * Reviewer reports live in reviewer-assignments; editors make the final decision here.
 */
export const Submissions: CollectionConfig = {
  slug: 'submissions',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'author', 'status', 'createdAt'],
    group: 'Workflow',
    description:
      'Proceedings list for an edition (accepted papers with a checked-in presenter): download /fr/account/documents/proceedings/<edition ID>.',
  },
  access: {
    create: isPortalUserOrAdmin,
    read: canReadSubmissions,
    update: isAdminOrEditor,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'edition',
      type: 'relationship',
      relationTo: 'editions',
      required: true,
      access: { update: isAdminField },
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      defaultValue: ({ user }: { user?: { id: string } | null }) => user?.id,
      access: { read: canReadSubmissionAuthor, update: isAdminField },
    },
    {
      name: 'title',
      type: 'text',
      required: true,
      access: { update: isAdminField },
    },
    {
      name: 'abstract',
      type: 'textarea',
      required: true,
      access: { update: isAdminField },
    },
    {
      name: 'track',
      label: 'Track',
      type: 'relationship',
      relationTo: 'thematic-axes',
      index: true,
      access: { update: isAdminField },
      admin: {
        description: 'Thematic axis chosen by the author. Required when the edition defines tracks.',
      },
    },
    {
      name: 'contributionType',
      label: 'Contribution type',
      type: 'text',
      index: true,
      access: { update: isAdminField },
      admin: {
        description:
          'Code of a contribution type from the edition’s conference details. Required when the edition defines types.',
      },
    },
    {
      // Cover sheet. Kept off the reviewer view (blind review) by field read access.
      name: 'authors',
      label: 'Authors (cover sheet)',
      type: 'array',
      maxRows: MAX_SUBMISSION_AUTHORS,
      access: { read: canReadSubmissionAuthor, update: isAdminOrEditorField },
      admin: {
        description:
          'In paper order. Exactly one corresponding author; presenting authors are the ones who will present at the conference.',
        initCollapsed: false,
      },
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'email', type: 'email' },
        { name: 'affiliation', type: 'text' },
        { name: 'country', type: 'text' },
        { name: 'corresponding', type: 'checkbox', defaultValue: false },
        { name: 'presenter', type: 'checkbox', defaultValue: false },
      ],
    },
    {
      // Argumentaire rule: an accepted paper needs at least one author with a confirmed registration.
      name: 'registeredAuthors',
      label: 'Authors with a confirmed registration',
      type: 'text',
      virtual: true,
      access: { read: isAdminOrEditorField, create: () => false, update: () => false },
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Empty means no author has a confirmed registration for this edition yet.',
      },
      hooks: {
        afterRead: [
          async ({ data, req }) => {
            if (req.user?.role !== 'admin' && req.user?.role !== 'editor') return undefined
            const editionID = relationshipID(data?.edition)
            if (editionID === null) return ''
            return (await registeredAuthorEmails(req, editionID, data?.authors)).join(', ')
          },
        ],
      },
    },
    {
      name: 'declarations',
      type: 'group',
      admin: {
        description: 'Made by the author at submission time. Read-only.',
      },
      access: { update: isAdminField },
      fields: [
        {
          name: 'originalWork',
          label: 'Original, unpublished work not under review elsewhere',
          type: 'checkbox',
          defaultValue: false,
          admin: { readOnly: true },
        },
        {
          name: 'aiUse',
          label: 'Use of generative AI',
          type: 'select',
          options: [
            { label: 'None', value: 'none' },
            { label: 'Language editing only', value: 'language-editing' },
            { label: 'Beyond language editing (described below)', value: 'substantive' },
          ],
          admin: { readOnly: true },
        },
        {
          name: 'aiUseDetails',
          label: 'How generative AI was used',
          type: 'textarea',
          admin: { readOnly: true, condition: (_, siblingData) => siblingData?.aiUse === 'substantive' },
        },
        { name: 'declaredAt', type: 'date', admin: { readOnly: true } },
      ],
    },
    {
      name: 'file',
      type: 'upload',
      relationTo: 'submission-files',
      required: true,
      access: { update: isAdminField },
      admin: {
        description:
          'The manuscript reviewers see. In a two-stage edition this is the extended abstract until the full paper arrives.',
      },
    },
    {
      // Set by hooks only: the create hook picks it from the edition, the full-paper upload moves it on.
      name: 'stage',
      type: 'select',
      defaultValue: 'full-paper',
      index: true,
      options: [
        { label: 'Extended abstract', value: 'abstract' },
        { label: 'Full paper', value: 'full-paper' },
      ],
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'abstractDecision',
      label: 'Extended abstract decision',
      type: 'select',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Accepted: full paper invited', value: 'accepted' },
        { label: 'Rejected', value: 'rejected' },
      ],
      access: { update: isAdminOrEditorField },
      admin: {
        position: 'sidebar',
        description:
          'Two-stage editions only. Accepting invites the author to upload the full paper; rejecting closes the submission.',
        condition: (data) => Boolean(data?.abstractDecision),
      },
    },
    {
      name: 'abstractFile',
      label: 'Extended abstract',
      type: 'upload',
      relationTo: 'submission-files',
      access: { read: canReadSubmissionAuthor, update: () => false },
      admin: { position: 'sidebar', readOnly: true, condition: (data) => Boolean(data?.abstractFile) },
    },
    {
      name: 'fullPaperSubmittedAt',
      type: 'date',
      access: { update: () => false },
      admin: { position: 'sidebar', readOnly: true, condition: (data) => Boolean(data?.fullPaperSubmittedAt) },
    },
    {
      name: 'locale',
      type: 'select',
      required: true,
      defaultValue: 'fr',
      options: [
        { label: 'Français', value: 'fr' },
        { label: 'English', value: 'en' },
      ],
      access: { update: isAdminField },
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: [
        { label: 'Pending review', value: 'pending' },
        { label: 'Revision / conditional acceptance', value: 'revision-required' },
        { label: 'Accepted', value: 'accepted' },
        { label: 'Rejected', value: 'rejected' },
      ],
      access: {
        create: isAdminField,
        update: isAdminOrEditorField,
      },
      admin: { position: 'sidebar' },
    },
    {
      name: 'reviewNotes',
      label: 'Editor-only notes',
      type: 'textarea',
      access: {
        read: isAdminOrEditorField,
        create: isAdminOrEditorField,
        update: isAdminOrEditorField,
      },
      admin: { position: 'sidebar' },
    },
    {
      name: 'authorDecisionComments',
      label: 'Decision comments for the author',
      type: 'textarea',
      access: {
        read: canReadAuthorDecisionComments,
        create: isAdminOrEditorField,
        update: isAdminOrEditorField,
      },
      admin: { position: 'sidebar' },
    },
    {
      name: 'reviewState',
      type: 'select',
      required: true,
      defaultValue: 'unassigned',
      options: [
        { label: 'Unassigned', value: 'unassigned' },
        { label: 'In review', value: 'in-review' },
        { label: 'Ready for editorial decision', value: 'ready-for-decision' },
        { label: 'Third review recommended', value: 'third-review-recommended' },
        { label: 'Third review in progress', value: 'third-review-in-progress' },
      ],
      access: {
        read: isAdminOrEditorField,
        create: () => false,
        update: () => false,
      },
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'cameraReadyFile',
      label: 'Camera-ready / final manuscript',
      type: 'upload',
      relationTo: 'submission-files',
      access: { read: canReadSubmissionAuthor, create: () => false, update: () => false },
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'cameraReadySubmittedAt',
      type: 'date',
      access: { read: canReadSubmissionAuthor, create: () => false, update: () => false },
      admin: { position: 'sidebar', readOnly: true },
    },
  ],
  hooks: {
    beforeValidate: [
      async ({ data, originalDoc, req, operation }) => {
        if (!data) return data
        if (operation === 'update') {
          const abstractStage = originalDoc?.stage === 'abstract'
          const previousDecision = originalDoc?.abstractDecision
          // In the abstract stage, rejecting the submission and rejecting the abstract are one decision.
          if (abstractStage && data.status === 'rejected' && previousDecision === 'pending') {
            data.abstractDecision = 'rejected'
          }
          const nextDecision = data.abstractDecision ?? previousDecision
          if (nextDecision !== previousDecision) {
            const editorialAbstractDecision =
              (req.user?.role === 'admin' || req.user?.role === 'editor') &&
              abstractStage &&
              previousDecision === 'pending' &&
              originalDoc?.status === 'pending' &&
              (nextDecision === 'accepted' || nextDecision === 'rejected')
            if (!editorialAbstractDecision) {
              throw new APIError('Invalid extended abstract decision.', 409, undefined, true)
            }
            if (nextDecision === 'rejected') data.status = 'rejected'
          }
          if (
            Array.isArray(data.authors) &&
            !isInternalRevisionTransition(req) &&
            authorListKey(data.authors) !== authorListKey(originalDoc?.authors)
          ) {
            data.authors = normalizeSubmissionAuthors(data.authors, null)
            const editionID = relationshipID(originalDoc?.edition)
            if (editionID !== null && (data.status ?? originalDoc?.status) !== 'rejected') {
              await requirePresenterCapacity(req, editionID, data.authors, originalDoc.id)
            }
          }
          const previousStatus = originalDoc?.status
          const nextStatus = data.status ?? previousStatus
          if (abstractStage && nextStatus !== previousStatus && nextDecision !== 'rejected') {
            throw new APIError(
              'An extended abstract can only be rejected; accept it to invite the full paper.',
              409,
              undefined,
              true,
            )
          }
          if (nextStatus !== previousStatus) {
            await lockSubmission(req, originalDoc.id)
            const current = await req.payload.findByID({
              collection: 'submissions', id: originalDoc.id, depth: 0,
              overrideAccess: true, req,
            })
            if (current.updatedAt !== originalDoc.updatedAt) {
              throw new APIError('Submission changed concurrently. Reload before retrying.', 409, undefined, true)
            }
            const internal = isInternalRevisionTransition(req)
            const internalTransition =
              internal &&
              ((previousStatus === 'pending' && nextStatus === 'revision-required') ||
                (previousStatus === 'revision-required' && nextStatus === 'pending'))
            const editorial = req.user?.role === 'admin' || req.user?.role === 'editor'
            const editorialDecision =
              editorial &&
              ((previousStatus === 'pending' &&
                (nextStatus === 'accepted' || nextStatus === 'rejected') &&
                originalDoc?.reviewState === 'ready-for-decision') ||
                (previousStatus === 'revision-required' && nextStatus === 'rejected') ||
                (abstractStage && previousStatus === 'pending' && nextStatus === 'rejected'))
            if (!internalTransition && !editorialDecision) {
              throw new APIError('Invalid editorial workflow transition.', 409, undefined, true)
            }
          }
          if (!isInternalRevisionTransition(req)) {
            return {
              ...data,
              cameraReadyFile: originalDoc?.cameraReadyFile,
              cameraReadySubmittedAt: originalDoc?.cameraReadySubmittedAt,
              reviewState: originalDoc?.reviewState,
              stage: originalDoc?.stage,
              ...(req.user?.role === 'admin' ? {} : { declarations: originalDoc?.declarations }),
              abstractFile: originalDoc?.abstractFile,
              fullPaperSubmittedAt: originalDoc?.fullPaperSubmittedAt,
            }
          }
          return data
        }

        const title = typeof data.title === 'string' ? data.title.trim() : data.title
        const abstract = typeof data.abstract === 'string' ? data.abstract.trim() : data.abstract
        if (!title || !abstract) {
          throw new APIError('A title and abstract are required.', 400, undefined, true)
        }
        const edition = await requireOpenSubmissionEdition(req, data.edition)
        const classification = await requireSubmissionClassification(
          req,
          edition.id,
          data.track,
          data.contributionType,
        )
        const accountHolder =
          req.user && req.user.role !== 'admin'
            ? await req.payload.findByID({
                collection: 'users',
                id: req.user.id,
                depth: 0,
                overrideAccess: true,
                req,
              })
            : null
        const authors =
          accountHolder || data.authors?.length
            ? normalizeSubmissionAuthors(data.authors, accountHolder)
            : data.authors
        if (authors?.length) await requirePresenterCapacity(req, edition.id, authors)
        const declarations = accountHolder
          ? normalizeSubmissionDeclarations(data.declarations)
          : data.declarations
        const twoStage = edition.submissionMode === 'two-stage'
        const intake = {
          ...classification,
          authors,
          declarations,
          abstractDecision: twoStage ? ('pending' as const) : null,
          abstractFile: null,
          fullPaperSubmittedAt: null,
          stage: twoStage ? ('abstract' as const) : ('full-paper' as const),
        }

        if (req.user && req.user.role !== 'admin') {
          const fileID = relationshipID(data.file)
          if (fileID === null) {
            throw new APIError('A valid submission file is required.', 400, undefined, true)
          }
          const file = await req.payload.findByID({
            collection: 'submission-files',
            id: fileID,
            depth: 0,
            overrideAccess: false,
            req,
            user: req.user,
          })
          if (relationshipID(file.author) !== req.user.id) {
            throw new APIError(
              'The submission file must belong to the author.',
              403,
              undefined,
              true,
            )
          }
          return {
            ...data,
            abstract,
            ...intake,
            author: req.user.id,
            authorDecisionComments: undefined,
            reviewNotes: undefined,
            reviewState: 'unassigned',
            status: 'pending',
            title,
          }
        }
        return { ...data, ...intake, abstract, title }
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        if (
          operation === 'update' &&
          previousDoc?.abstractDecision !== 'accepted' &&
          doc.abstractDecision === 'accepted'
        ) {
          const authorID = relationshipID(doc.author)
          const author =
            authorID === null
              ? null
              : await req.payload.findByID({ collection: 'users', id: authorID, overrideAccess: true, req })
          const edition =
            relationshipID(doc.edition) === null
              ? null
              : await req.payload.findByID({
                  collection: 'editions',
                  id: relationshipID(doc.edition)!,
                  depth: 0,
                  overrideAccess: true,
                  req,
                })
          if (author) {
            const locale = doc.locale === 'en' ? 'en' : 'fr'
            await enqueueEmail({
              req,
              eventKey: `abstract-accepted:${doc.id}`,
              eventType: 'abstract-accepted',
              message: {
                to: author.email,
                subject:
                  doc.locale === 'en'
                    ? 'Extended abstract accepted: please send your full paper'
                    : 'Résumé étendu accepté : merci d’envoyer votre article complet',
                html: await abstractAcceptedEmail({
                  accountUrl: `${getServerURL()}/${locale}/account`,
                  deadline: edition?.fullPaperDeadline,
                  locale,
                  title: doc.title,
                  decisionComments: doc.authorDecisionComments,
                }),
              },
            })
            deliverEmailAfterResponse(req.payload, `abstract-accepted:${doc.id}`)
          }
        }
        if (
          operation === 'update' &&
          previousDoc?.status !== doc.status &&
          (doc.status === 'accepted' || doc.status === 'rejected')
        ) {
          await releaseCompletedReviews(req, doc.id)
          if (doc.status === 'rejected') await closeOpenRevisionRounds(req, doc.id)
        }
        if (!shouldSendDecisionEmail(operation, previousDoc?.status, doc.status)) {
          return doc
        }

        const authorId = typeof doc.author === 'object' ? doc.author.id : doc.author
        const author = await req.payload.findByID({
          collection: 'users', id: authorId, overrideAccess: true, req,
        })
        const reviews = await req.payload.find({
          collection: 'reviewer-assignments', depth: 0, overrideAccess: true,
          pagination: false, req, sort: 'reviewerNumber',
          where: { and: [{ submission: { equals: doc.id } }, { status: { equals: 'completed' } }] },
        })
        await enqueueEmail({
          req,
          eventKey: `submission-decision:${doc.id}:${doc.status}`,
          eventType: 'submission-decision',
          message: {
            to: author.email,
            subject: doc.locale === 'en' ? 'Decision on your submission — ICAIA' : 'Décision concernant votre soumission — ICAIA',
            html: await submissionDecisionEmail({
              locale: doc.locale === 'en' ? 'en' : 'fr', title: doc.title, status: doc.status,
              decisionComments: doc.authorDecisionComments,
              reviewReports: reviews.docs.map((review) => review.authorComments),
            }),
          },
        })
        deliverEmailAfterResponse(req.payload, `submission-decision:${doc.id}:${doc.status}`)
        return doc
      },
    ],
  },
}

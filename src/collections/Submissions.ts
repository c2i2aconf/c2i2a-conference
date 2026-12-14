import { APIError, type CollectionConfig, type FieldAccess } from 'payload'
import { submissionDecisionEmail } from '@/emails/templates'
import { enqueueEmail } from '@/lib/email-outbox'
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

const canReadAuthorDecisionComments: FieldAccess = ({ doc, req: { user } }) => {
  if (user?.role === 'admin' || user?.role === 'editor') return true
  return (
    doc?.status === 'revision-required' || doc?.status === 'accepted' || doc?.status === 'rejected'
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
      name: 'file',
      type: 'upload',
      relationTo: 'submission-files',
      required: true,
      access: { update: isAdminField },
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
          const previousStatus = originalDoc?.status
          const nextStatus = data.status ?? previousStatus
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
                (previousStatus === 'revision-required' && nextStatus === 'rejected'))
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
            ...classification,
            author: req.user.id,
            authorDecisionComments: undefined,
            reviewNotes: undefined,
            reviewState: 'unassigned',
            status: 'pending',
            title,
          }
        }
        return { ...data, ...classification, abstract, title }
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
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
            subject: doc.locale === 'en' ? 'Decision on your submission — C2I2A' : 'Décision concernant votre soumission — C2I2A',
            html: await submissionDecisionEmail({
              locale: doc.locale === 'en' ? 'en' : 'fr', title: doc.title, status: doc.status,
              decisionComments: doc.authorDecisionComments,
              reviewReports: reviews.docs.map((review) => review.authorComments),
            }),
          },
        })
        return doc
      },
    ],
  },
}

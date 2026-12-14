import { APIError } from 'payload'

export const AI_USE_OPTIONS = ['none', 'language-editing', 'substantive'] as const
export type AIUse = (typeof AI_USE_OPTIONS)[number]

export type SubmissionDeclarations = {
  originalWork: true
  aiUse: AIUse
  aiUseDetails: string | null
  declaredAt: string
}

function invalid(message: string): never {
  throw new APIError(`Declarations: ${message}`, 400, undefined, true)
}

/**
 * The author's originality and generative-AI declarations. Required on every portal submission;
 * the timestamp is always set by the server.
 */
export function normalizeSubmissionDeclarations(value: unknown): SubmissionDeclarations {
  const row = (value ?? {}) as Record<string, unknown>
  if (row.originalWork !== true) invalid('confirm that the work is original.')
  const aiUse = row.aiUse
  if (typeof aiUse !== 'string' || !(AI_USE_OPTIONS as readonly string[]).includes(aiUse)) {
    invalid('state whether generative AI was used.')
  }
  const details = typeof row.aiUseDetails === 'string' ? row.aiUseDetails.trim().slice(0, 2000) : ''
  if (aiUse === 'substantive' && !details) invalid('describe how generative AI was used.')
  return {
    originalWork: true,
    aiUse: aiUse as AIUse,
    aiUseDetails: aiUse === 'substantive' ? details : null,
    declaredAt: new Date().toISOString(),
  }
}

/** Reads the declaration fields of the submission form. */
export function declarationsFromForm(formData: FormData) {
  return {
    originalWork: formData.get('originalWork') === 'on' || formData.get('originalWork') === 'true',
    aiUse: formData.get('aiUse'),
    aiUseDetails: formData.get('aiUseDetails'),
  }
}

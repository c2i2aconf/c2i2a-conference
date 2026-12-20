import { describe, expect, it } from 'vitest'

import { submissionReceivedEmail } from '@/emails/templates'

describe('submission receipt email', () => {
  it('quotes the submission number and the stage', async () => {
    const fr = await submissionReceivedEmail('fr', 'Mon article', 42, 'abstract')
    expect(fr).toContain('Numéro de soumission : 42')
    expect(fr).toContain('votre résumé étendu')
    const en = await submissionReceivedEmail('en', 'My paper', 7)
    expect(en).toContain('Submission number: 7')
    expect(en).toContain('your submission')
  })
})

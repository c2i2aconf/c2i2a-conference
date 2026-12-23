import { describe, expect, it } from 'vitest'

import { abstractAcceptedEmail, revisionRequestEmail } from '@/emails/templates'
import { formatDeadline } from '@/lib/dates'

describe('deadline times', () => {
  it('shows the Moroccan time, not the Paris time', () => {
    expect(formatDeadline('2027-03-15T23:59:00.000Z', 'fr')).toMatch(/^15 mars 2027.*23:59 \(heure du Maroc, GMT\)$/)
    expect(formatDeadline('2027-04-10T23:59:00.000Z', 'en')).toMatch(/^10 April 2027.*23:59 \(Morocco time, GMT\)$/)
  })

  it('uses it in the emails that carry a deadline', async () => {
    const common = { accountUrl: 'https://example.com', title: 'T', locale: 'fr' as const, deadline: '2027-03-15T23:59:00.000Z' }
    expect(await abstractAcceptedEmail(common)).toContain('23:59 (heure du Maroc, GMT)')
    expect(await revisionRequestEmail({ ...common, instructions: 'I', roundNumber: 1 })).toContain('23:59 (heure du Maroc, GMT)')
  })
})

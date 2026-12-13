import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server'
import { describe, expect, it, vi } from 'vitest'

// Only the matcher is under test; the next-intl handler itself is not needed.
vi.mock('next-intl/middleware', () => ({ default: () => () => undefined }))

import { config } from '@/proxy'

const matches = (url: string) => unstable_doesMiddlewareMatch({ config, url })

describe('locale proxy matcher', () => {
  it('localizes public pages', () => {
    expect(matches('/')).toBe(true)
    expect(matches('/fr/dates')).toBe(true)
    expect(matches('/registration')).toBe(true)
  })

  it('leaves Payload and the email-outbox worker routes alone', () => {
    // Vercel Cron and organizer retries call these without a locale prefix.
    expect(matches('/internal/email-outbox/run')).toBe(false)
    expect(matches('/internal/email-outbox/42/retry')).toBe(false)
    expect(matches('/admin')).toBe(false)
    expect(matches('/api/users/me')).toBe(false)
    expect(matches('/sitemap.xml')).toBe(false)
  })
})

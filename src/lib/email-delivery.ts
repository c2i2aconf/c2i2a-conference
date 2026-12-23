// 'next/server.js' (not 'next/server'): see hooks/revalidateSite.ts
import { after } from 'next/server.js'
import type { Payload } from 'payload'

import { processEmailOutbox } from './email-outbox'

/** Stays under Resend's per-second request limit when several emails are due. */
export const EMAIL_SEND_INTERVAL_MS = 200

/**
 * Sends a queued email once the response is out, so the save that queued it is already
 * committed, then up to ten others that are due. Whatever cannot be sent now stays in
 * the outbox for the daily cron.
 */
export function deliverEmailAfterResponse(payload: Payload, eventKey: string) {
  if (!process.env.RESEND_API_KEY?.trim()) return
  try {
    after(async () => {
      try {
        await processEmailOutbox(payload, { eventKey })
        await processEmailOutbox(payload, { limit: 10, intervalMs: EMAIL_SEND_INTERVAL_MS })
      } catch (error) {
        console.error('Email delivery deferred to the daily cron', error)
      }
    })
  } catch {
    // Outside a Next request (seed/migration scripts, tests) the cron delivers it.
  }
}

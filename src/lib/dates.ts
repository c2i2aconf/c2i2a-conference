/**
 * Calendar dates (sessions, edition dates, key dates) carry day-semantics
 * and are stored as UTC midnights. Anchor day-only strings and always
 * format in UTC so a visitor's timezone never shifts the label by a day —
 * and so server render and client hydration agree.
 */

export function toDateUTC(value: string): Date {
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value)
  return new Date(dateOnly ? `${value}T00:00:00Z` : value)
}

export function formatDate(
  value: string | null | undefined,
  locale: string,
  options: Intl.DateTimeFormatOptions = {},
): string {
  if (!value) return ''
  return toDateUTC(value).toLocaleDateString(locale, { ...options, timeZone: 'UTC' })
}

/** Time zone of the conference venue (HEEC Marrakech). */
export const CONFERENCE_TIME_ZONE = 'Africa/Casablanca'

/**
 * A deadline as an exact time in Morocco, labelled so authors abroad can convert it.
 * Morocco has been on UTC+0 all year since 20 September 2026 (Bulletin Officiel no. 7521,
 * tz database 2026c). Formatting in UTC gives the right time even where the runtime's
 * time zone data still has the former UTC+1.
 */
export function formatDeadline(value: string, locale: 'fr' | 'en'): string {
  const formatted = new Intl.DateTimeFormat(locale === 'fr' ? 'fr-FR' : 'en-GB', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'UTC',
  }).format(new Date(value))
  return `${formatted} ${locale === 'fr' ? '(heure du Maroc, GMT)' : '(Morocco time, GMT)'}`
}

/** Offset of `timeZone` from UTC at `instant`, in milliseconds (local minus UTC). */
function timeZoneOffsetMs(instant: number, timeZone: string): number {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
      .formatToParts(new Date(instant))
      .map(({ type, value }) => [type, Number(value)]),
  )
  const local = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second)
  return local - Math.floor(instant / 1000) * 1000
}

/**
 * The instant a calendar day begins at the venue. A day-semantics value
 * (stored as a UTC midnight) such as an edition start date becomes local
 * midnight in Marrakech, so a countdown reaches zero when the day starts there.
 */
export function startOfDayAtVenue(value: string, timeZone = CONFERENCE_TIME_ZONE): number {
  const day = toDateUTC(value)
  const utcMidnight = Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate())
  const firstGuess = utcMidnight - timeZoneOffsetMs(utcMidnight, timeZone)
  // Re-check at the corrected instant in case the offset changes that night.
  return utcMidnight - timeZoneOffsetMs(firstGuess, timeZone)
}

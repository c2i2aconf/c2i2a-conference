'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'

import { startOfDayAtVenue } from '@/lib/dates'

interface CountdownProps {
  /** ISO date string of the conference start */
  target: string
  tone?: 'dark' | 'card'
  /** Treat `target` as a calendar day that starts at midnight at the venue (Marrakech). */
  calendarDay?: boolean
}

function getParts(targetMs: number) {
  const diff = Math.max(0, targetMs - Date.now())
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff / 3_600_000) % 24),
    minutes: Math.floor((diff / 60_000) % 60),
    seconds: Math.floor((diff / 1_000) % 60),
    done: diff === 0,
  }
}

/** Live countdown to the conference start; renders nothing once the event begins. */
export function Countdown({ target, tone = 'dark', calendarDay = false }: CountdownProps) {
  const t = useTranslations('common')
  const targetMs = calendarDay ? startOfDayAtVenue(target) : new Date(target).getTime()
  const [parts, setParts] = useState(() => getParts(targetMs))

  useEffect(() => {
    const id = setInterval(() => setParts(getParts(targetMs)), 1000)
    return () => clearInterval(id)
  }, [targetMs])

  if (parts.done) return null

  const cells = [
    { value: parts.days, label: t('days') },
    { value: parts.hours, label: t('hours') },
    { value: parts.minutes, label: t('minutes') },
    { value: parts.seconds, label: t('seconds') },
  ]

  const inverse = tone === 'dark'

  return (
    <div
      className={`grid grid-cols-4 divide-x ${inverse ? 'divide-white/25 text-white' : 'divide-border'}`}
    >
      {cells.map(({ value, label }) => (
        <div key={label} className="px-3 first:pl-0 last:pr-0 sm:px-6">
          <span
            suppressHydrationWarning
            className={`font-display block text-4xl leading-none font-bold tabular-nums sm:text-5xl lg:text-6xl ${inverse ? '' : 'text-primary'}`}
          >
            {String(value).padStart(2, '0')}
          </span>
          <span
            className={`mt-2 block text-sm sm:text-base ${inverse ? 'text-white/85' : 'text-muted-foreground'}`}
          >
            {label}
          </span>
        </div>
      ))}
    </div>
  )
}

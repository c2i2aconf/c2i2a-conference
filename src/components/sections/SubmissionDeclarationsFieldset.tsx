'use client'

import * as React from 'react'
import { useTranslations } from 'next-intl'

import { Label } from '@/components/ui/label'

const AI_USE_OPTIONS = ['none', 'language-editing', 'substantive'] as const

/** Originality and generative-AI declarations. The server checks them again and timestamps them. */
export function SubmissionDeclarationsFieldset({ disabled }: { disabled?: boolean }) {
  const t = useTranslations('submission.declarations')
  const [aiUse, setAIUse] = React.useState<string>('')

  return (
    <fieldset className="space-y-4 rounded-lg border border-border p-4" disabled={disabled}>
      <legend className="px-1 text-sm font-medium">{t('legend')} *</legend>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="originalWork" required className="mt-1" />
        <span>{t('originalWork')}</span>
      </label>
      <div className="space-y-2">
        <p className="text-sm">{t('aiUse')}</p>
        {AI_USE_OPTIONS.map((option) => (
          <label key={option} className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              name="aiUse"
              value={option}
              required
              checked={aiUse === option}
              onChange={() => setAIUse(option)}
            />
            {t(`aiUseOptions.${option}`)}
          </label>
        ))}
      </div>
      {aiUse === 'substantive' ? (
        <div className="space-y-2">
          <Label htmlFor="aiUseDetails">{t('aiUseDetails')} *</Label>
          <textarea
            id="aiUseDetails"
            name="aiUseDetails"
            required
            maxLength={2000}
            rows={3}
            className="border-input bg-transparent placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 flex w-full rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]"
          />
        </div>
      ) : null}
    </fieldset>
  )
}

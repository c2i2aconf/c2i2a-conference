'use client'

import * as React from 'react'

import { MANUSCRIPT_ACCEPT } from '@/lib/workflow-policy'
import { useTranslations, useLocale } from 'next-intl'
import { CircleCheck, FileUp } from 'lucide-react'

import { submitPaper } from '@/lib/actions/submit'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { SubmissionDeclarationsFieldset } from '@/components/sections/SubmissionDeclarationsFieldset'
import { SubmissionAuthorsFieldset, type AuthorRow } from '@/components/sections/SubmissionAuthorsFieldset'

export type SubmissionChoice = { value: string; label: string }

const selectClassName =
  'border-input bg-transparent focus-visible:border-ring focus-visible:ring-ring/50 flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50'

export function SubmissionForm({
  tracks = [],
  contributionTypes = [],
  twoStage = false,
  defaultAuthor,
}: {
  defaultAuthor?: Partial<AuthorRow>
  tracks?: SubmissionChoice[]
  contributionTypes?: SubmissionChoice[]
  twoStage?: boolean
}) {
  const t = useTranslations('submission')
  const locale = useLocale() as 'fr' | 'en'
  const [status, setStatus] = React.useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [fileName, setFileName] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setStatus('loading')
    setError(null)

    const formData = new FormData(e.currentTarget)
    const result = await submitPaper(formData, locale)
    setStatus(result.success ? 'success' : 'error')
    if (!result.success) setError(result.error || 'server_error')
  }

  if (status === 'success') {
    return (
      <Card className="mx-auto max-w-xl border-green-500/50 bg-green-50/50 dark:bg-green-950/20">
        <CardContent className="pt-8 pb-8 text-center text-green-700 dark:text-green-400">
          <CircleCheck className="mx-auto mb-4 h-14 w-14" />
          <h2 className="text-2xl font-semibold">{t('success')}</h2>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="mx-auto max-w-xl">
      <CardHeader>
        <CardTitle>{t('title')}</CardTitle>
        <CardDescription>{t('subtitle')}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {twoStage ? (
            <p className="rounded-lg border border-primary/30 bg-primary/5 p-4 text-sm">
              {t('twoStageNotice')}
            </p>
          ) : null}
          <div className="space-y-2">
            <Label htmlFor="title">{t('paperTitle')} *</Label>
            <Input id="title" name="title" required disabled={status === 'loading'} />
          </div>

          <SubmissionAuthorsFieldset defaultAuthor={defaultAuthor} disabled={status === 'loading'} />

          {tracks.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="track">{t('track')} *</Label>
              <select
                id="track"
                name="track"
                required
                defaultValue=""
                disabled={status === 'loading'}
                className={selectClassName}
              >
                <option value="" disabled>
                  {t('trackPlaceholder')}
                </option>
                {tracks.map((track) => (
                  <option key={track.value} value={track.value}>
                    {track.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {contributionTypes.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="contributionType">{t('contributionType')} *</Label>
              <select
                id="contributionType"
                name="contributionType"
                required
                defaultValue=""
                disabled={status === 'loading'}
                className={selectClassName}
              >
                <option value="" disabled>
                  {t('contributionTypePlaceholder')}
                </option>
                {contributionTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="abstract">{t('abstract')} *</Label>
            <textarea
              id="abstract"
              name="abstract"
              required
              rows={6}
              disabled={status === 'loading'}
              className="border-input bg-transparent placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 flex w-full rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="file">{t(twoStage ? 'fileAbstract' : 'file')} *</Label>
            <label
              htmlFor="file"
              className="flex cursor-pointer items-center justify-center gap-3 rounded-lg border-2 border-dashed border-border px-4 py-8 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
            >
              <FileUp className="h-5 w-5" />
              {fileName || t('fileHint')}
            </label>
            <Input
              id="file"
              name="file"
              type="file"
              accept={MANUSCRIPT_ACCEPT}
              required
              disabled={status === 'loading'}
              className="sr-only"
              onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
            />
          </div>

          {status === 'error' && (
            <p className="text-sm font-medium text-destructive">
              {t(`errors.${error || 'server_error'}`)}
            </p>
          )}

          <SubmissionDeclarationsFieldset disabled={status === 'loading'} />

          <Button type="submit" className="w-full" disabled={status === 'loading'}>
            {status === 'loading' ? '…' : t('submit')}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

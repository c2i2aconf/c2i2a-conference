'use client'

import * as React from 'react'
import { useTranslations } from 'next-intl'
import { Plus, Trash2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export type AuthorRow = {
  name: string
  email: string
  affiliation: string
  country: string
  corresponding: boolean
  presenter: boolean
}

const MAX_AUTHORS = 20

function emptyRow(): AuthorRow {
  return { name: '', email: '', affiliation: '', country: '', corresponding: false, presenter: false }
}

/**
 * Cover-sheet author list. Rows are serialized into one hidden `authors` field; the server
 * validates it again (one corresponding author, presenters with emails, unique emails).
 */
export function SubmissionAuthorsFieldset({
  defaultAuthor,
  disabled,
}: {
  defaultAuthor?: Partial<AuthorRow>
  disabled?: boolean
}) {
  const t = useTranslations('submission.authors')
  const [rows, setRows] = React.useState<AuthorRow[]>(() => [
    { ...emptyRow(), ...defaultAuthor, corresponding: true, presenter: true },
  ])

  function update(index: number, patch: Partial<AuthorRow>) {
    setRows((current) => current.map((row, i) => (i === index ? { ...row, ...patch } : row)))
  }

  function setCorresponding(index: number) {
    setRows((current) => current.map((row, i) => ({ ...row, corresponding: i === index })))
  }

  function remove(index: number) {
    setRows((current) => {
      const next = current.filter((_, i) => i !== index)
      if (!next.some((row) => row.corresponding) && next[0]) next[0] = { ...next[0], corresponding: true }
      return next
    })
  }

  return (
    <fieldset className="space-y-4" disabled={disabled}>
      <legend className="text-sm font-medium">{t('legend')} *</legend>
      <p className="text-xs text-muted-foreground">{t('hint')}</p>
      <input type="hidden" name="authors" value={JSON.stringify(rows)} />
      {rows.map((row, index) => (
        <div key={index} className="space-y-3 rounded-lg border border-border p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium">{t('author', { number: index + 1 })}</p>
            {rows.length > 1 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => remove(index)}
                aria-label={t('remove', { number: index + 1 })}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            ) : null}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor={`author-${index}-name`}>{t('name')} *</Label>
              <Input
                id={`author-${index}-name`}
                value={row.name}
                required
                maxLength={200}
                onChange={(event) => update(index, { name: event.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor={`author-${index}-email`}>
                {t('email')}
                {row.corresponding || row.presenter ? ' *' : ''}
              </Label>
              <Input
                id={`author-${index}-email`}
                type="email"
                value={row.email}
                required={row.corresponding || row.presenter}
                maxLength={254}
                onChange={(event) => update(index, { email: event.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor={`author-${index}-affiliation`}>{t('affiliation')} *</Label>
              <Input
                id={`author-${index}-affiliation`}
                value={row.affiliation}
                required
                maxLength={300}
                onChange={(event) => update(index, { affiliation: event.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor={`author-${index}-country`}>{t('country')}</Label>
              <Input
                id={`author-${index}-country`}
                value={row.country}
                maxLength={100}
                onChange={(event) => update(index, { country: event.target.value })}
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="author-corresponding"
                checked={row.corresponding}
                onChange={() => setCorresponding(index)}
              />
              {t('corresponding')}
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={row.presenter}
                onChange={(event) => update(index, { presenter: event.target.checked })}
              />
              {t('presenter')}
            </label>
          </div>
        </div>
      ))}
      {rows.length < MAX_AUTHORS ? (
        <Button type="button" variant="outline" size="sm" onClick={() => setRows((current) => [...current, emptyRow()])}>
          <Plus className="h-4 w-4" />
          {t('add')}
        </Button>
      ) : null}
    </fieldset>
  )
}

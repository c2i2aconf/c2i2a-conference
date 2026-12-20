'use client'

import * as React from 'react'

import { MANUSCRIPT_ACCEPT } from '@/lib/workflow-policy'
import { useLocale, useTranslations } from 'next-intl'
import { CircleCheck, FileUp } from 'lucide-react'

import {
  uploadCameraReadyManuscript,
  uploadFullPaperManuscript,
  uploadRevisionManuscript,
} from '@/lib/actions/workflow-upload'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const SUCCESS_KEY = {
  'full-paper': 'fullPaperSuccess',
  revision: 'revisionSuccess',
  'camera-ready': 'cameraReadySuccess',
} as const

const FILE_KEY = {
  'full-paper': 'fullPaperFile',
  revision: 'revisionFile',
  'camera-ready': 'cameraReadyFile',
} as const

export function WorkflowUploadForm({
  kind,
  revisionRound,
  submission,
}: {
  kind: 'full-paper' | 'revision' | 'camera-ready'
  revisionRound?: number
  submission: number
}) {
  const t = useTranslations('submission.workflowUpload')
  const locale = useLocale() as 'fr' | 'en'
  const [status, setStatus] = React.useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [error, setError] = React.useState('server_error')

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('loading')
    const formData = new FormData(event.currentTarget)
    const upload = {
      'full-paper': uploadFullPaperManuscript,
      revision: uploadRevisionManuscript,
      'camera-ready': uploadCameraReadyManuscript,
    }[kind]
    const result = await upload(formData, locale)
    setStatus(result.success ? 'success' : 'error')
    if (result.error) setError(result.error)
  }

  if (status === 'success') {
    return (
      <p className="flex items-center gap-2 text-sm font-medium text-green-700 dark:text-green-400">
        <CircleCheck className="h-4 w-4" />
        {t(SUCCESS_KEY[kind])}
      </p>
    )
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <input type="hidden" name="submission" value={submission} />
      {revisionRound ? <input type="hidden" name="revisionRound" value={revisionRound} /> : null}
      <Label htmlFor={`${kind}-${submission}`}>
        {t(FILE_KEY[kind])}
      </Label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          id={`${kind}-${submission}`}
          name="file"
          type="file"
          accept={MANUSCRIPT_ACCEPT}
          required
          disabled={status === 'loading'}
        />
        <Button type="submit" disabled={status === 'loading'}>
          <FileUp className="h-4 w-4" />
          {status === 'loading' ? '…' : t('submit')}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">{t('fileHint')}</p>
      {status === 'error' ? (
        <p className="text-sm font-medium text-destructive">{t(`errors.${error}`)}</p>
      ) : null}
    </form>
  )
}

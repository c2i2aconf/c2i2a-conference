import { PDFDocument } from 'pdf-lib'
import { describe, expect, it } from 'vitest'

import { renderLetterPDF, toWinAnsi } from '@/lib/letter-pdf'

describe('letter PDF rendering', () => {
  it('keeps French text and replaces characters the PDF fonts cannot encode', () => {
    expect(toWinAnsi('Attestation – été « ç » ’')).toBe('Attestation – été « ç » ’')
    expect(toWinAnsi('مرحبا ok')).toBe('????? ok')
  })

  it('renders a multi-page A4 letter with its title', async () => {
    const bytes = await renderLetterPDF({
      conference: 'ICAIA’27',
      subtitle: '20 mai 2027 · HEEC Marrakech',
      title: 'Lettre d’invitation',
      dateLine: '14 décembre 2026',
      body: Array.from({ length: 80 }, (_, i) => `Paragraphe ${i + 1} avec des accents : é à ç.`).join('\n'),
      footer: 'Référence INV-1.',
    })
    const pdf = await PDFDocument.load(bytes)
    expect(pdf.getPageCount()).toBeGreaterThan(1)
    expect(pdf.getTitle()).toBe('Lettre d’invitation')
    expect(Math.round(pdf.getPage(0).getWidth())).toBe(595)
  })
})

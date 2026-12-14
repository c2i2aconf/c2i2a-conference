import { PDFDocument, rgb, StandardFonts, type PDFFont, type PDFPage } from 'pdf-lib'

const PAGE = { width: 595.28, height: 841.89 } // A4 in points
const MARGIN = 64
const PRIMARY = rgb(0.141, 0.333, 0.643) // HEEC royal blue (#2455a4)
const ACCENT = rgb(0.835, 0.655, 0.18) // Moroccan gold (#d5a72e)
const INK = rgb(0.13, 0.13, 0.13)
const MUTED = rgb(0.4, 0.4, 0.4)

/**
 * Standard PDF fonts only encode WinAnsi (Latin-1 plus a few signs). French and English fit;
 * anything else is replaced so a stray character cannot break the document.
 */
export function toWinAnsi(text: string) {
  return text
    .normalize('NFC')
    .replace(/[‘’ʼ]/g, '’')
    .replace(/[“”]/g, '"')
    .replace(/ | /g, ' ')
    .replace(/[^\n\t -~ -ÿ’–—…€•]/g, '?')
}

function wrap(text: string, font: PDFFont, size: number, width: number) {
  const lines: string[] = []
  for (const paragraph of toWinAnsi(text).split('\n')) {
    let line = ''
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word
      if (font.widthOfTextAtSize(next, size) <= width) {
        line = next
      } else {
        if (line) lines.push(line)
        line = word
      }
    }
    lines.push(line)
  }
  return lines
}

type Writer = {
  page: PDFPage
  y: number
}

export type LetterContent = {
  /** Conference name shown in the header band. */
  conference: string
  /** Second header line, such as the dates and venue. */
  subtitle?: string | null
  title: string
  /** Shown top right, such as the issue date. */
  dateLine?: string | null
  /** Body paragraphs, separated by newlines. */
  body: string
  /** Small print at the bottom, such as the document reference. */
  footer: string
  /** Larger centered layout for certificates. */
  certificate?: boolean
}

export async function renderLetterPDF(content: LetterContent): Promise<Uint8Array> {
  const pdf = await PDFDocument.create()
  pdf.setTitle(toWinAnsi(content.title))
  pdf.setProducer('ICAIA conference platform')
  pdf.setCreator('ICAIA conference platform')
  const regular = await pdf.embedFont(StandardFonts.Helvetica)
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold)
  const textWidth = PAGE.width - MARGIN * 2

  const newPage = (): Writer => {
    const page = pdf.addPage([PAGE.width, PAGE.height])
    page.drawRectangle({ x: 0, y: PAGE.height - 96, width: PAGE.width, height: 96, color: PRIMARY })
    page.drawRectangle({ x: 0, y: PAGE.height - 100, width: PAGE.width, height: 4, color: ACCENT })
    page.drawText(toWinAnsi(content.conference), {
      x: MARGIN,
      y: PAGE.height - 52,
      size: 16,
      font: bold,
      color: rgb(1, 1, 1),
      maxWidth: textWidth,
    })
    if (content.subtitle) {
      page.drawText(toWinAnsi(content.subtitle), {
        x: MARGIN,
        y: PAGE.height - 74,
        size: 10,
        font: regular,
        color: rgb(1, 1, 1),
        maxWidth: textWidth,
      })
    }
    for (const [index, line] of wrap(content.footer, regular, 8, textWidth).entries()) {
      page.drawText(line, { x: MARGIN, y: 40 - index * 11, size: 8, font: regular, color: MUTED })
    }
    return { page, y: PAGE.height - 140 }
  }

  let writer = newPage()
  if (content.dateLine) {
    const date = toWinAnsi(content.dateLine)
    writer.page.drawText(date, {
      x: PAGE.width - MARGIN - regular.widthOfTextAtSize(date, 10),
      y: writer.y,
      size: 10,
      font: regular,
      color: INK,
    })
    writer.y -= 36
  }

  const titleSize = content.certificate ? 26 : 16
  for (const line of wrap(content.title, bold, titleSize, textWidth)) {
    const x = content.certificate ? (PAGE.width - bold.widthOfTextAtSize(line, titleSize)) / 2 : MARGIN
    writer.page.drawText(line, { x, y: writer.y, size: titleSize, font: bold, color: PRIMARY })
    writer.y -= titleSize + 8
  }
  writer.y -= content.certificate ? 32 : 16

  const bodySize = content.certificate ? 13 : 11
  const lineHeight = bodySize * 1.5
  for (const line of wrap(content.body, regular, bodySize, textWidth)) {
    if (writer.y < 90) writer = newPage()
    const x = content.certificate ? (PAGE.width - regular.widthOfTextAtSize(line, bodySize)) / 2 : MARGIN
    if (line) writer.page.drawText(line, { x, y: writer.y, size: bodySize, font: regular, color: INK })
    writer.y -= lineHeight
  }
  return pdf.save()
}

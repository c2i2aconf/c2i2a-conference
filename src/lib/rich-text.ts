import type { SerializedEditorState, SerializedLexicalNode } from 'lexical'

type TextualNode = SerializedLexicalNode & { text?: string; tag?: string; children?: TextualNode[] }

/** Plain text of a Lexical node and its descendants. */
export function nodeText(node: TextualNode): string {
  return node.text ?? node.children?.map(nodeText).join('') ?? ''
}

/** URL fragment for a heading, e.g. "Comité d’honneur" → "comite-d-honneur". */
export function headingId(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/** The article's h2 headings, for an "on this page" list. */
export function articleOutline(
  data: SerializedEditorState | null | undefined,
): { id: string; text: string }[] {
  return ((data?.root.children ?? []) as TextualNode[])
    .filter((node) => node.type === 'heading' && node.tag === 'h2')
    .map(nodeText)
    .filter(Boolean)
    .map((text) => ({ id: headingId(text), text }))
}

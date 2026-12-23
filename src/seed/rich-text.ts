import type { Edition } from '../payload-types'

type RichText = NonNullable<Edition['description']>
type Node = RichText['root']['children'][number]

const block = { version: 1, direction: 'ltr' as const, format: '' as const, indent: 0 }

function text(value: string, bold = false): Node {
  return { type: 'text', version: 1, detail: 0, format: bold ? 1 : 0, mode: 'normal', style: '', text: value }
}

function link(label: string, url: string): Node {
  return {
    ...block,
    type: 'link',
    version: 3,
    fields: { linkType: 'custom', newTab: false, url },
    children: [text(label)],
  }
}

/** Inline markup used by the seeds: `**bold**` and `[label](url)`. */
function inline(source: string): Node[] {
  return source
    .split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/)
    .filter(Boolean)
    .map((part) => {
      const linked = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
      if (linked) return link(linked[1], linked[2])
      return part.startsWith('**') ? text(part.slice(2, -2), true) : text(part)
    })
}

export const p = (source: string): Node => ({
  ...block, type: 'paragraph', textFormat: 0, textStyle: '', children: inline(source),
})
export const h2 = (source: string): Node => ({ ...block, type: 'heading', tag: 'h2', children: inline(source) })
export const h3 = (source: string): Node => ({ ...block, type: 'heading', tag: 'h3', children: inline(source) })
export const quote = (source: string): Node => ({ ...block, type: 'quote', children: inline(source) })

function list(tag: 'ul' | 'ol', items: string[]): Node {
  return {
    ...block,
    type: 'list',
    listType: tag === 'ol' ? 'number' : 'bullet',
    tag,
    start: 1,
    children: items.map((item, index) => ({
      ...block, type: 'listitem', value: index + 1, children: inline(item),
    })),
  }
}
export const ul = (items: string[]): Node => list('ul', items)
export const ol = (items: string[]): Node => list('ol', items)

/** Wraps Lexical blocks in the document shape Payload stores for a richText field. */
export function richTextDocument(children: Node[]): RichText {
  return { root: { ...block, type: 'root', children } }
}

/** Plain text of a stored document, used to tell seeded content from edited content. */
export function plainText(value: unknown): string {
  if (!value || typeof value !== 'object') return ''
  const node = value as { root?: unknown; text?: unknown; children?: unknown }
  if (node.root) return plainText(node.root)
  if (typeof node.text === 'string') return node.text
  return Array.isArray(node.children) ? node.children.map(plainText).join('') : ''
}

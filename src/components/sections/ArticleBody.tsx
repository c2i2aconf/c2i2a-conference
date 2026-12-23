import { RichText, type JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'
import type { ComponentProps } from 'react'

import { headingId, nodeText } from '@/lib/rich-text'

/** Default rendering, plus an anchor id on every heading. */
const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  heading: ({ node, nodesToJSX }) => {
    const Tag = node.tag
    return <Tag id={headingId(nodeText(node))}>{nodesToJSX({ nodes: node.children })}</Tag>
  },
})

/** Long-form CMS text in the site's article style (`.rich-text` in globals.css). */
export function ArticleBody({ data }: { data: ComponentProps<typeof RichText>['data'] }) {
  return (
    <article className="rich-text max-w-[44rem]">
      <RichText data={data} converters={converters} />
    </article>
  )
}

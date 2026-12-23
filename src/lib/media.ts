import type { Media } from '@/payload-types'

type MediaField = Media | number | string | null | undefined

export interface ResolvedImage {
  url: string
  width?: number
  height?: number
}

/**
 * Payload prefixes file URLs with the site origin, which next/image treats as a remote
 * host and refuses. Our own files are served by this app, so keep only the path.
 */
export function toLocalMediaPath(url: string): string {
  return url.replace(/^https?:\/\/[^/]+(?=\/api\/media\/file\/)/, '')
}

/** The populated media doc for an upload relation, or null when only an ID. */
export function getMediaDoc(media: MediaField): Media | null {
  return media && typeof media === 'object' ? (media as Media) : null
}

/** Prefers a generated size variant (thumbnail/card/hero), falling back to the original. */
export function getMediaVariant(
  media: MediaField,
  size: keyof NonNullable<Media['sizes']>,
): ResolvedImage | null {
  const doc = getMediaDoc(media)
  if (!doc) return null
  const variant = doc.sizes?.[size]
  if (variant?.url) {
    return {
      url: toLocalMediaPath(variant.url),
      width: variant.width ?? undefined,
      height: variant.height ?? undefined,
    }
  }
  return doc.url
    ? { url: toLocalMediaPath(doc.url), width: doc.width ?? undefined, height: doc.height ?? undefined }
    : null
}

/** Original-file URL of a populated upload relation (hero backgrounds, OG images). */
export function getMediaUrl(media: MediaField): string | null {
  return getMediaDoc(media)?.url ?? null
}

/** Uncropped original, for logos: every generated size is cropped to a fixed ratio. */
export function getMediaOriginal(media: MediaField): ResolvedImage | null {
  const doc = getMediaDoc(media)
  return doc?.url
    ? { url: toLocalMediaPath(doc.url), width: doc.width ?? undefined, height: doc.height ?? undefined }
    : null
}

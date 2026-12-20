/** Fallback brand used when the CMS site settings are unavailable. Editable in /admin → Site Settings. */
export const BRAND_NAME = 'ICAIA'

/** "ICAIA’27": the site name followed by the edition's two-digit year. */
export function editionBrand(siteName: string | null | undefined, year?: number | null): string {
  const name = siteName?.trim() || BRAND_NAME
  return year ? `${name}’${String(year).slice(-2)}` : name
}

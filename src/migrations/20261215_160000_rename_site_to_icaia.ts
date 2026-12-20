import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

/**
 * The conference is now branded ICAIA (shown as "ICAIA’27" with the edition year).
 * Only replaces the old default values, so names typed in /admin are kept.
 */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  for (const locale of ['fr', 'en'] as const) {
    const settings = await payload.findGlobal({
      slug: 'site-settings', locale, fallbackLocale: false, req, overrideAccess: true, depth: 0,
    })
    const data: { siteName?: string; copyrightText?: string } = {}
    if (!settings.siteName || settings.siteName.trim() === 'C2I2A') data.siteName = 'ICAIA'
    if (settings.copyrightText?.trim() === 'C2I2A — HEEC Marrakech') {
      data.copyrightText = 'ICAIA — HEEC Marrakech'
    }
    if (Object.keys(data).length) {
      await payload.updateGlobal({ slug: 'site-settings', locale, data, req, overrideAccess: true })
    }
  }
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Branding only; rename it back in /admin → Site Settings if needed.
}

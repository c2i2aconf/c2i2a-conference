import { getPayload, type Payload } from 'payload'
import { NextRequest } from 'next/server'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import { createMagicLink, ensurePortalUser } from '@/lib/magic-link'
import { GET as verify } from '@/app/(frontend)/[locale]/auth/verify/route'

let payload: Payload
const suffix = `${Date.now()}-${Math.random().toString(36).slice(2)}`
const email = `magic-login-${suffix}@example.com`
let userId: number | undefined

describe('magic-link sign-in', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
  })

  afterAll(async () => {
    await payload.delete({ collection: 'magic-links', where: { email: { equals: email } }, overrideAccess: true })
    if (userId) await payload.delete({ collection: 'users', id: userId, overrideAccess: true })
  })

  it('issues a cookie that Payload accepts as a signed-in session', async () => {
    userId = (await ensurePortalUser(email, 'author'))?.id
    expect(userId).toBeTruthy()
    const link = await createMagicLink({
      email, locale: 'fr', ttlMinutes: 30, requestHeaders: new Headers(),
    })

    const url = new URL(link.url)
    const response = await verify(new NextRequest(`http://localhost${url.pathname}${url.search}`), {
      params: Promise.resolve({ locale: 'fr' }),
    })
    expect(response.headers.get('location')).toMatch(/\/fr\/account$/)
    const token = response.cookies.get('payload-token')?.value
    expect(token).toBeTruthy()

    const { user: authed } = await payload.auth({ headers: new Headers({ Authorization: `JWT ${token}` }) })
    expect(authed?.email).toBe(email)
  })
})

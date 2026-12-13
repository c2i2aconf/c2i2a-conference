import createMiddleware from 'next-intl/middleware'

import { routing } from './i18n/routing'

export default createMiddleware(routing)

export const config = {
  // Keep Payload, Next internals, worker routes (/internal), and static assets outside locale routing.
  matcher: ['/((?!admin|api|graphql|graphql-playground|internal|_next|_vercel|static|.*\\..*).*)'],
}

/**
 * Database setup — routes Neon connections through Neon's WebSocket-based serverless driver.
 * This bypasses firewalls/ISPs that block outbound PostgreSQL on port 5432
 * by tunneling through WebSockets (port 443).
 *
 * Any other PostgreSQL host (a local server, a CI service container) keeps the
 * standard TCP driver, because the WebSocket driver can only reach Neon.
 *
 * MUST be imported before @payloadcms/db-postgres to take effect.
 */
import { neonConfig, Pool as NeonPool } from '@neondatabase/serverless'
import pg from 'pg'
import ws from 'ws'

// Use the ws package for WebSocket connections (required in Node.js)
neonConfig.webSocketConstructor = ws

function isNeonConnection(connectionString: unknown): boolean {
  if (typeof connectionString !== 'string') return false
  try {
    return new URL(connectionString).hostname.toLowerCase().endsWith('.neon.tech')
  } catch {
    return false
  }
}

const TcpPool = pg.Pool

// Payload constructs `new pg.Pool(options)`; hand Neon URLs to NeonPool, which
// implements the same API as pg.Pool but connects via WSS.
function ConnectionPool(options?: pg.PoolConfig) {
  return isNeonConnection(options?.connectionString)
    ? new NeonPool(options as ConstructorParameters<typeof NeonPool>[0])
    : new TcpPool(options)
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
;(pg as any).Pool = ConnectionPool

export {}

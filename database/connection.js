/* global process */
import pg from 'pg'

function bounded(env, key, fallback, max) {
  const value = env[key] === undefined ? fallback : Number(env[key])
  if (!Number.isInteger(value) || value < 1 || value > max) throw new Error('Invalid database configuration.')
  return value
}
export function databaseConfig(env = process.env) {
  let address
  try { address = new URL(env.DATABASE_URL) } catch { throw new Error('DATABASE_URL is required on the backend.') }
  if (!['postgres:', 'postgresql:'].includes(address.protocol) || !address.hostname || !address.username || !address.pathname.slice(1)) throw new Error('Invalid database configuration.')
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(address.hostname)
  if (env.NODE_ENV === 'production' && local) throw new Error('Production requires a remote TLS database.')
  // Explicit TLS config cannot be overridden by pg connection-string ssl parameters.
  for (const key of ['sslmode', 'sslcert', 'sslkey', 'sslrootcert', 'uselibpqcompat']) address.searchParams.delete(key)
  const channelBinding = address.searchParams.get('channel_binding')
  if (channelBinding && channelBinding !== 'require') throw new Error('Invalid database configuration.')
  address.searchParams.delete('channel_binding')
  if ([...address.searchParams.keys()].length) throw new Error('Unsupported database URL parameters.')
  return { connectionString: address.toString(), ssl: local ? false : { rejectUnauthorized: true }, enableChannelBinding: channelBinding === 'require',
    max: bounded(env, 'DATABASE_POOL_MAX', 3, 10),
    connectionTimeoutMillis: bounded(env, 'DATABASE_CONNECTION_TIMEOUT_MS', 10000, 30000),
    idleTimeoutMillis: bounded(env, 'DATABASE_IDLE_TIMEOUT_MS', 10000, 60000),
    statement_timeout: 10000, query_timeout: 12000, idle_in_transaction_session_timeout: 15000,
    application_name: 'shalom-portfolio', allowExitOnIdle: true }
}
export function createPool(env = process.env) {
  const pool = new pg.Pool(databaseConfig(env))
  // Never print provider errors: they may contain connection details.
  pool.on('error', () => {})
  return pool
}

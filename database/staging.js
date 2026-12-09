import fs from 'node:fs'
import { parse } from 'dotenv'
import { createPool, databaseConfig } from './connection.js'

const definitions = [
  ['app', '.env.local', 'DATABASE_URL', 'portfolio_staging_app', 'portfolio_db'],
  ['migrator', '.env.neon-staging-migrate.local', 'DATABASE_URL', 'portfolio_staging_migrator', 'portfolio_db'],
  ['test', '.env.neon-staging-test.local', 'TEST_DATABASE_URL', 'portfolio_staging_test', 'portfolio_integration_test'],
]
export function stagingConnections(read = file => fs.readFileSync(file)) {
  const entries = definitions.map(([label, file, key, role, database]) => {
    const env = parse(read(file))
    let address
    try { address = new URL(env[key]) } catch { throw new Error(`${label}: staging connection URL missing or invalid.`) }
    const expected = env[label === 'test' ? 'TEST_DATABASE_EXPECTED_HOST' : 'DATABASE_EXPECTED_HOST']
    const target = env[label === 'test' ? 'TEST_DATABASE_TARGET' : 'DATABASE_TARGET']
    if (!expected || address.hostname !== expected || !address.hostname.endsWith('.neon.tech') || address.username !== role || address.pathname !== '/' + database || !address.password || target !== 'staging') throw new Error(`${label}: staging host, role, database or target verification failed.`)
    if (label === 'app' && !address.hostname.includes('-pooler.')) throw new Error('app: use the staging pooled endpoint.')
    if (label === 'test' && address.hostname.includes('-pooler.')) throw new Error('test: use the staging direct endpoint.')
    return { label, file, role, database, env: { ...env, DATABASE_URL: address.toString() }, endpoint: address.hostname.replace('-pooler.', '.') }
  })
  if (new Set(entries.map(entry => entry.endpoint)).size !== 1) throw new Error('Staging files reference different endpoint identities.')
  return entries
}

export async function inspectStaging(entries) {
  const results = []
  for (const entry of entries) {
    const pool = createPool(entry.env)
    try {
      const client = await pool.connect()
      try {
        const { rows: [role] } = await client.query("SELECT current_user AS name, current_database() AS database, rolcreatedb, rolcreaterole, rolsuper, rolreplication, rolbypassrls, rolinherit, pg_has_role(current_user, 'neon_superuser', 'MEMBER') AS neon_admin, has_database_privilege(current_user, current_database(), 'CREATE') AS database_create, has_database_privilege(current_user, current_database(), 'CONNECT') AS database_connect FROM pg_roles WHERE rolname = current_user")
        const verifiedTLS = client.connection.stream.authorized === true && databaseConfig(entry.env).ssl.rejectUnauthorized === true
        if (role.name !== entry.role || role.database !== entry.database || !verifiedTLS || role.rolsuper || role.rolcreaterole || role.rolreplication || role.rolbypassrls || role.neon_admin || role.rolinherit || !role.database_connect || role.rolcreatedb !== (entry.label === 'test') || (entry.label === 'migrator' && !role.database_create)) throw new Error(`${entry.label}: database permission or verified TLS check failed.`)
        const { rows: [schema] } = await client.query("SELECT to_regnamespace('portfolio') IS NOT NULL AS present")
        results.push({ label: entry.label, authenticated: true, verifiedTLS, limitedRole: true, databaseCreate: role.database_create, schemaPresent: schema.present })
      } finally { client.release() }
    } catch {
      // Do not echo provider errors or stack traces containing usernames/connection details.
      throw new Error(`${entry.label}: staging authentication, permissions or TLS verification failed.`)
    } finally { await pool.end() }
  }
  return results
}

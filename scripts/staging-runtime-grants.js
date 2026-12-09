/* global process */
import { stagingConnections, inspectStaging } from '../database/staging.js'
import { createPool } from '../database/connection.js'
import { collections } from '../database/repositories.js'
import { transaction } from '../database/migrate.js'

try {
  const entries = stagingConnections()
  await inspectStaging(entries)
  if (process.argv.slice(2).some(arg => arg !== '--apply')) throw new Error('Unknown option.')
  if (process.argv.includes('--apply')) {
    const migrationPool = createPool(entries.find(entry => entry.label === 'migrator').env)
    try {
      await transaction(migrationPool, async client => {
        await client.query('GRANT USAGE ON SCHEMA portfolio TO portfolio_staging_app')
        await client.query('GRANT SELECT, INSERT, UPDATE, DELETE ON portfolio.projects, portfolio.articles, portfolio.certificates, portfolio.events TO portfolio_staging_app')
        await client.query('GRANT SELECT, INSERT, UPDATE ON portfolio.site_content TO portfolio_staging_app')
        await client.query('GRANT SELECT ON portfolio.schema_migrations TO portfolio_staging_app')
        await client.query('GRANT USAGE ON ALL SEQUENCES IN SCHEMA portfolio TO portfolio_staging_app')
      })
    } finally { await migrationPool.end() }
  }
  const pool = createPool(entries.find(entry => entry.label === 'app').env)
  try {
    const { rows: [schema] } = await pool.query("SELECT has_schema_privilege(current_user, 'portfolio', 'USAGE') AS usage, has_schema_privilege(current_user, 'portfolio', 'CREATE') AS create, has_table_privilege(current_user, 'portfolio.schema_migrations', 'SELECT') AS migrations_read, has_table_privilege(current_user, 'portfolio.schema_migrations', 'INSERT,UPDATE,DELETE,TRUNCATE') AS migrations_write")
    const tables = []
    for (const kind of collections) {
      for (const privilege of ['SELECT', 'INSERT', 'UPDATE', 'DELETE']) {
        const { rows: [value] } = await pool.query('SELECT has_table_privilege(current_user, $1, $2) AS allowed', ['portfolio.' + kind, privilege])
        if (!value.allowed) throw new Error('Missing runtime collection privilege.')
      }
      tables.push(kind)
    }
    if (!schema.usage || schema.create || !schema.migrations_read || schema.migrations_write) throw new Error('Unsafe or incomplete runtime schema privileges.')
    const { rows: [site] } = await pool.query("SELECT has_table_privilege(current_user, 'portfolio.site_content', 'SELECT') AND has_table_privilege(current_user, 'portfolio.site_content', 'INSERT') AND has_table_privilege(current_user, 'portfolio.site_content', 'UPDATE') AS write, has_table_privilege(current_user, 'portfolio.site_content', 'DELETE') AS delete")
    if (!site.write || site.delete) throw new Error('Unsafe or incomplete site-content privileges.')
    console.log(JSON.stringify({ runtimeCollectionsVerified: tables, schemaUsage: true, schemaCreate: false, migrationTableRead: true, migrationTableWrite: false }))
  } finally { await pool.end() }
} catch {
  console.error('Staging grant operation failed; no credentials or provider detail logged. Verify staging identities, schema ownership and permissions.')
  process.exitCode = 1
}

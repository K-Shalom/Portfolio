import fs from 'node:fs/promises'
import { createHash } from 'node:crypto'

export async function transaction(pool, action) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const value = await action(client)
    await client.query('COMMIT')
    return value
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {})
    throw error
  } finally { client.release() }
}
export async function migrate(pool) {
  const migrations = await Promise.all(['001_initial_schema.sql', '002_site_content.sql'].map(async file => {
    const sql = await fs.readFile(new URL('./migrations/' + file, import.meta.url), 'utf8')
    return { sql, version: file.slice(0, 3), checksum: createHash('sha256').update(sql.replaceAll('\r\n', '\n')).digest('hex') }
  }))
  return transaction(pool, async client => {
    await client.query('SELECT pg_advisory_xact_lock(741901)')
    await client.query('CREATE SCHEMA IF NOT EXISTS portfolio')
    await client.query('CREATE TABLE IF NOT EXISTS portfolio.schema_migrations (version text PRIMARY KEY, checksum text NOT NULL, applied_at timestamptz NOT NULL DEFAULT clock_timestamp())')
    let applied = false
    for (const { sql, version, checksum } of migrations) {
      const previous = await client.query('SELECT checksum FROM portfolio.schema_migrations WHERE version = $1', [version])
      if (previous.rows.length) {
        if (previous.rows[0].checksum !== checksum) throw new Error('Migration checksum mismatch.')
        continue
      }
      await client.query(sql)
      await client.query('INSERT INTO portfolio.schema_migrations(version, checksum) VALUES ($1, $2)', [version, checksum])
      applied = true
    }
    return applied ? 'applied' : 'unchanged'
  })
}

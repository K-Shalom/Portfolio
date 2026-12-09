import { createHash } from 'node:crypto'
import { collections, table } from './repositories.js'
import { transaction } from './migrate.js'
import { record, object } from '../security/validation.js'
import { readSiteBackup } from './siteTransfer.js'

export function validateDataset(data) {
  object(data, collections)
  for (const kind of collections) {
    if (!Array.isArray(data[kind])) throw new Error('Incomplete dataset.')
    const ids = new Set()
    for (const item of data[kind]) {
      if (!item || typeof item.id !== 'string' || !/^[a-zA-Z0-9_-]{1,100}$/.test(item.id) || ids.has(item.id)) throw new Error('Invalid or duplicate record identifier.')
      ids.add(item.id)
      const { id, ...fields } = item
      void id
      record(kind, fields)
      if (JSON.stringify(item).includes('\\u0000')) throw new Error('Unsupported null character.')
    }
  }
  return data
}
function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical)
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]))
  return value
}
export const digest = bytes => createHash('sha256').update(bytes).digest('hex')
export const fingerprint = data => digest(JSON.stringify(canonical(data)))
export const counts = data => Object.fromEntries(collections.map(kind => [kind, data[kind].length]))
async function read(client) {
  const data = {}
  for (const kind of collections) data[kind] = (await client.query(`SELECT document FROM ${table(kind)} ORDER BY position DESC`)).rows.map(row => row.document)
  return data
}
export async function exportDataset(pool) {
  return transaction(pool, async client => {
    await client.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY')
    return validateDataset(await read(client))
  })
}
export async function exportPortfolio(pool) {
  return transaction(pool, async client => {
    await client.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY')
    return { data: validateDataset(await read(client)), siteContent: await readSiteBackup(client) }
  })
}
function assessment(source, existing) {
  const total = Object.values(counts(source)).reduce((sum, count) => sum + count, 0)
  const empty = collections.every(kind => existing[kind].length === 0)
  const same = fingerprint(source) === fingerprint(existing)
  return { inserted: empty ? total : 0, unchanged: same ? total : 0, conflicting: !empty && !same ? total || 1 : 0 }
}
export async function importDataset(pool, data, { dryRun = false } = {}) {
  validateDataset(data)
  if (dryRun) return assessment(data, await exportDataset(pool))
  return transaction(pool, async client => {
    // Serialize every importer and CMS writer for a consistent all-or-nothing import.
    for (const kind of collections) await client.query(`LOCK TABLE ${table(kind)} IN SHARE ROW EXCLUSIVE MODE`)
    const plan = assessment(data, await read(client))
    if (plan.conflicting) {
      const error = new Error('Import refused: destination is nonempty and differs. No records overwritten.')
      error.summary = plan
      throw error
    }
    if (plan.inserted) {
      for (const kind of collections) {
        // Identity order is descending for public APIs, so import oldest first.
        for (const item of [...data[kind]].reverse()) await client.query(`INSERT INTO ${table(kind)} (id, document) VALUES ($1, $2::jsonb)`, [item.id, JSON.stringify(item)])
      }
    }
    return plan
  })
}
export async function verifyDataset(pool, source) {
  validateDataset(source)
  const destination = await exportDataset(pool)
  if (fingerprint(source) !== fingerprint(destination)) throw new Error('Verification failed: data or ordering differs.')
  return { counts: counts(destination), canonicalSha256: fingerprint(destination) }
}

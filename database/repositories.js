import { HttpError } from '../security/controls.js'
import { siteContentRepository, memorySiteContent } from './siteContent.js'

export const collections = Object.freeze(['projects', 'articles', 'certificates', 'events'])
export function table(kind) {
  if (!collections.includes(kind)) throw new Error('Unknown collection.')
  return 'portfolio.' + kind
}
export function postgresRepository(pool) {
  return {
    ...siteContentRepository(pool),
    async ready() {
      const result = await pool.query("SELECT version FROM portfolio.schema_migrations ORDER BY version")
      if (!['001', '002'].every(version => result.rows.some(row => row.version === version))) throw new Error('Database migrations are required.')
      for (const kind of collections) await pool.query(`SELECT id FROM ${table(kind)} LIMIT 0`)
      await pool.query('SELECT section FROM portfolio.site_content LIMIT 0')
    },
    async list(kind, drafts = false) {
      const result = await pool.query(`SELECT document FROM ${table(kind)} WHERE ($1::boolean OR published) ORDER BY position DESC`, [drafts])
      return result.rows.map(row => row.document)
    },
    async assistantList(kind) {
      // Existing partial published/order index, fixed allowlisted table, bounded records.
      // Exclude media payloads before transfer; public projection further allowlists fields.
      const result = await pool.query(`SELECT document - ARRAY['coverImage','screenshots','gallery','architecture']::text[] AS document FROM ${table(kind)} WHERE published ORDER BY position DESC LIMIT 60`)
      return result.rows.map(row => row.document)
    },
    async create(kind, value) {
      const result = await pool.query(`INSERT INTO ${table(kind)} (id, document) VALUES ($1, $2::jsonb) RETURNING document`, [value.id, JSON.stringify(value)])
      return result.rows[0].document
    },
    async update(kind, id, fields) {
      const result = await pool.query(`UPDATE ${table(kind)} SET document = document || $2::jsonb, updated_at = clock_timestamp() WHERE id = $1 RETURNING document`, [id, JSON.stringify(fields)])
      if (!result.rows.length) throw new HttpError(404, 'Record not found.')
      return result.rows[0].document
    },
    async remove(kind, id) {
      const result = await pool.query(`DELETE FROM ${table(kind)} WHERE id = $1 RETURNING id`, [id])
      if (!result.rows.length) throw new HttpError(404, 'Record not found.')
    },
    async counts() {
      // One snapshot/query; no record content in health responses.
      const result = await pool.query(collections.map(kind => `SELECT '${kind}' AS kind, count(*)::integer AS count FROM ${table(kind)} WHERE published`).join(' UNION ALL '))
      return Object.fromEntries(result.rows.map(row => [row.kind, row.count]))
    },
  }
}

// Explicit injected test substitute only. Normal startup always requires PostgreSQL.
export function memoryRepository(data, persist = () => {}) {
  let db = structuredClone(data)
  function save(kind, values) { const next = { ...db, [kind]: values }; persist(next); db = next }
  return {
    ...memorySiteContent(() => persist(db)),
    list: async (kind, drafts = false) => structuredClone(db[kind].filter(item => drafts || item.published !== false)),
    create: async (kind, value) => { save(kind, [value, ...db[kind]]); return structuredClone(value) },
    update: async (kind, id, fields) => {
      const index = db[kind].findIndex(item => String(item.id) === id)
      if (index < 0) throw new HttpError(404, 'Record not found.')
      const values = [...db[kind]], updated = { ...values[index], ...fields }
      values[index] = updated; save(kind, values); return structuredClone(updated)
    },
    remove: async (kind, id) => {
      if (!db[kind].some(item => String(item.id) === id)) throw new HttpError(404, 'Record not found.')
      save(kind, db[kind].filter(item => String(item.id) !== id))
    },
    counts: async () => Object.fromEntries(collections.map(kind => [kind, db[kind].filter(item => item.published !== false).length])),
  }
}

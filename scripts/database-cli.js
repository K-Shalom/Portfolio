/* global process */
import fs from 'node:fs/promises'
import { Buffer } from 'node:buffer'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import 'dotenv/config'
import { createPool } from '../database/connection.js'
import { migrate } from '../database/migrate.js'
import { counts, digest, fingerprint, validateDataset, importDataset, exportPortfolio, verifyDataset } from '../database/transfer.js'
import { importSiteBackup, validateSiteBackup } from '../database/siteTransfer.js'

const repoRoot = path.resolve(fileURLToPath(new URL('..', import.meta.url)))
export async function writeBackup(directory, bytes, data, provenance, siteContent) {
  if (siteContent) validateSiteBackup(siteContent)
  const destination = path.resolve(directory)
  const parent = await fs.realpath(path.dirname(destination))
  const relative = path.relative(repoRoot, path.join(parent, path.basename(destination)))
  if (!relative || (!relative.startsWith('..' + path.sep) && !path.isAbsolute(relative))) throw new Error('Backup must be outside the repository.')
  // Exclusive directory and files: existing originals can never be overwritten.
  await fs.mkdir(destination, { mode: 0o700 })
  await fs.writeFile(path.join(destination, 'data.json'), bytes, { flag: 'wx', mode: 0o600 })
  const manifest = { exportedAt: new Date().toISOString(), provenance, counts: counts(data), sha256: digest(bytes), canonicalSha256: fingerprint(data) }
  if (siteContent) {
    const siteBytes = Buffer.from(JSON.stringify(siteContent, null, 2))
    await fs.writeFile(path.join(destination, 'site-content.json'), siteBytes, { flag: 'wx', mode: 0o600 })
    manifest.siteContentSha256 = digest(siteBytes)
    manifest.siteContentSections = siteContent.sections.length
  }
  await fs.writeFile(path.join(destination, 'manifest.json'), JSON.stringify(manifest, null, 2), { flag: 'wx', mode: 0o600 })
  return manifest
}
export async function loadSource(file) {
  const bytes = await fs.readFile(file)
  if (bytes.length > 10 * 1024 * 1024) throw new Error('Source file is too large.')
  const manifestFile = path.join(path.dirname(path.resolve(file)), 'manifest.json')
  let manifest
  try { manifest = JSON.parse(await fs.readFile(manifestFile, 'utf8')) } catch (error) { if (error.code !== 'ENOENT') throw error }
  if (manifest && manifest.sha256 !== digest(bytes)) throw new Error('Backup checksum mismatch.')
  return { bytes, data: validateDataset(JSON.parse(bytes.toString('utf8'))) }
}
async function main() {
  const [command, ...args] = process.argv.slice(2)
  if (!['validate', 'backup-json', 'migrate', 'import', 'import-site', 'export', 'verify'].includes(command)) throw new Error('Unknown database command.')
  if (args.some(arg => arg.startsWith('--') && !['--apply', '--dry-run'].includes(arg))) throw new Error('Unknown option.')
  if (['validate', 'backup-json'].includes(command)) {
    const { bytes, data } = await loadSource(args[0])
    if (command === 'validate') console.log(JSON.stringify({ counts: counts(data), sha256: digest(bytes), canonicalSha256: fingerprint(data) }))
    else console.log(JSON.stringify(await writeBackup(args[1], bytes, data, 'owner-supplied JSON; completeness requires separate verification')))
    return
  }
  // Destination identity is explicitly designated by operator, never inferred from NODE_ENV.
  const stage = process.env.DATABASE_TARGET
  if (!['local', 'staging', 'production'].includes(stage)) throw new Error('Set DATABASE_TARGET to the approved destination.')
  if (stage === 'production' && process.env.ALLOW_PRODUCTION_DATABASE !== 'I_HAVE_OWNER_APPROVAL') throw new Error('Production database execution requires separate owner approval.')
  const destination = new URL(process.env.DATABASE_URL)
  if (!['localhost', '127.0.0.1', '[::1]'].includes(destination.hostname) && (destination.hostname !== process.env.DATABASE_EXPECTED_HOST || destination.pathname.slice(1) !== process.env.DATABASE_EXPECTED_NAME)) throw new Error('Remote destination must match independently verified DATABASE_EXPECTED_HOST and DATABASE_EXPECTED_NAME.')
  if (['migrate', 'import', 'import-site'].includes(command) && !args.includes('--apply') && !args.includes('--dry-run')) throw new Error('Explicit --apply or --dry-run required.')
  const pool = createPool(process.env)
  try {
    if (command === 'migrate') {
      if (args.includes('--dry-run')) throw new Error('Schema dry-run unsupported; inspect SQL before --apply.')
      console.log(JSON.stringify({ migration: await migrate(pool) }))
    } else if (command === 'import-site') {
      const bytes = await fs.readFile(args[0])
      if (bytes.length > 1024 * 1024) throw new Error('Site-content backup too large.')
      const manifest = JSON.parse(await fs.readFile(path.join(path.dirname(path.resolve(args[0])), 'manifest.json'), 'utf8'))
      if (manifest.siteContentSha256 !== digest(bytes)) throw new Error('Site-content backup checksum mismatch.')
      console.log(JSON.stringify(await importSiteBackup(pool, JSON.parse(bytes.toString('utf8')), { dryRun: args.includes('--dry-run') })))
    } else if (command === 'import' || command === 'verify') {
      const { data } = await loadSource(args[0])
      const result = command === 'import' ? await importDataset(pool, data, { dryRun: args.includes('--dry-run') }) : await verifyDataset(pool, data)
      console.log(JSON.stringify(result))
      if (result.conflicting) process.exitCode = 1
    } else {
      const { data, siteContent } = await exportPortfolio(pool)
      console.log(JSON.stringify(await writeBackup(args[0], Buffer.from(JSON.stringify(data, null, 2)), data, 'PostgreSQL consistent collections and site-content snapshot', siteContent)))
    }
  } finally { await pool.end() }
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main().catch(error => {
    console.error('Database operation failed; no credentials or records logged. Check destination, validation and connectivity.')
    if (error.summary) console.error(JSON.stringify(error.summary))
    process.exitCode = 1
  })
}

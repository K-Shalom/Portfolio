import { projectContent } from "../fixtures/projectContent.js";
/* global process */
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { Buffer } from 'node:buffer'
import os from 'node:os'
import path from 'node:path'
import { randomBytes } from 'node:crypto'
import { createPool } from '../../database/connection.js'
import { migrate, transaction } from '../../database/migrate.js'
import { postgresRepository, collections } from '../../database/repositories.js'
import { importDataset, exportDataset, verifyDataset, validateDataset } from '../../database/transfer.js'
import { writeBackup, loadSource } from '../../scripts/database-cli.js'
import { createApp, configuration } from '../../server.js'
import { cmsPayload } from '../../src/services/cmsPayload.js'
import { siteContentDefaults } from '../../src/features/site-content/defaults.js'
import { exportPortfolio } from '../../database/transfer.js'
import { importSiteBackup, readSiteBackup } from '../../database/siteTransfer.js'
import { siteDocument } from '../../backend/modules/site-content/validation.js'

test('real isolated PostgreSQL migration, security APIs, restart persistence and restore', async t => {
  const root = new URL(process.env.TEST_DATABASE_URL || 'invalid:')
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(root.hostname)
  const staging = process.env.TEST_DATABASE_TARGET === 'staging' && process.env.TEST_DATABASE_EXPECTED_HOST === root.hostname && root.hostname.endsWith('.neon.tech') && root.username === 'portfolio_staging_test' && root.pathname === '/portfolio_integration_test'
  if ((!local && !staging) || !/^\/portfolio_[a-z0-9_]*test$/.test(root.pathname)) throw new Error('Tests require isolated loopback PostgreSQL or the explicitly designated Neon staging test role/host/database; production targets refused.')
  const connectionTimeout = staging ? '30000' : '10000'
  const admin = createPool({ DATABASE_URL: root.toString(), DATABASE_CONNECTION_TIMEOUT_MS: connectionTimeout })
  const databases = [], pools = []
  t.after(async () => {
    for (const pool of pools) await pool.end()
    for (const name of databases) await admin.query(`DROP DATABASE "${name}"`)
    await admin.end()
  })
  async function isolated() {
    const name = 'portfolio_' + randomBytes(6).toString('hex') + '_test'
    await admin.query(`CREATE DATABASE "${name}"`)
    databases.push(name)
    const address = new URL(root); address.pathname = '/' + name
    const pool = createPool({ DATABASE_URL: address.toString(), DATABASE_CONNECTION_TIMEOUT_MS: connectionTimeout }); pools.push(pool)
    return pool
  }
  const pool = await isolated(), restore = await isolated()
  const originalBytes = await fs.readFile(new URL('../../data_store.json', import.meta.url))
  const source = JSON.parse(originalBytes)
  const repo = postgresRepository(pool)
  await t.test('unmigrated schema fails closed; versioned migrations repeat safely', async () => {
    await assert.rejects(repo.ready())
    assert.equal(await migrate(pool), 'applied')
    assert.equal(await migrate(pool), 'unchanged')
    await repo.ready()
    await pool.query("UPDATE portfolio.schema_migrations SET checksum = 'tampered' WHERE version = '001'")
    await assert.rejects(migrate(pool), /checksum mismatch/)
    await pool.query('UPDATE portfolio.schema_migrations SET checksum = $1 WHERE version = $2', [(await restoreChecksum()), '001'])
  })
  async function restoreChecksum() {
    const { digest } = await import('../../database/transfer.js')
    return digest((await fs.readFile(new URL('../../database/migrations/001_initial_schema.sql', import.meta.url), 'utf8')).replaceAll('\r\n', '\n'))
  }
  await t.test('all 19 baseline records import/export exactly and repeated import cannot overwrite', async () => {
    assert.deepEqual(await importDataset(pool, source, { dryRun: true }), { inserted: 19, unchanged: 0, conflicting: 0 })
    assert.equal((await exportDataset(pool)).projects.length, 0)
    assert.deepEqual(await importDataset(pool, source), { inserted: 19, unchanged: 0, conflicting: 0 })
    assert.deepEqual(await exportDataset(pool), source)
    assert.deepEqual((await verifyDataset(pool, source)).counts, { projects: 9, articles: 3, certificates: 4, events: 3 })
    assert.equal((await importDataset(pool, source)).unchanged, 19)
    const conflicting = structuredClone(source); conflicting.projects[0].title = 'Would overwrite edits'
    assert.equal((await importDataset(pool, conflicting, { dryRun: true })).conflicting, 19)
    await assert.rejects(importDataset(pool, conflicting), /Import refused/)
    assert.deepEqual(await exportDataset(pool), source)
  })
  await t.test('duplicates rejected and SQL transaction errors roll back every insert', async () => {
    const duplicate = structuredClone(source); duplicate.events.push(duplicate.events[0])
    assert.throws(() => validateDataset(duplicate), /duplicate/)
    await assert.rejects(transaction(pool, async client => {
      const item = { id: 'rollback-proof', title: 'Not committed' }
      await client.query('INSERT INTO portfolio.projects(id, document) VALUES ($1, $2::jsonb)', [item.id, JSON.stringify(item)])
      await client.query('INSERT INTO portfolio.projects(id, document) VALUES ($1, $2::jsonb)', [item.id, JSON.stringify(item)])
    }))
    assert.ok(!(await repo.list('projects', true)).some(item => item.id === 'rollback-proof'))
  })
  await t.test('a later collection import failure rolls back earlier collections and permits clean retry', async () => {
    const failing = await isolated()
    await migrate(failing)
    await failing.query('ALTER TABLE portfolio.articles ADD CONSTRAINT isolated_failure CHECK (false)')
    await assert.rejects(importDataset(failing, source))
    for (const kind of collections) assert.equal((await exportDataset(failing))[kind].length, 0)
    await failing.query('ALTER TABLE portfolio.articles DROP CONSTRAINT isolated_failure')
    assert.equal((await importDataset(failing, source)).inserted, 19)
    assert.deepEqual(await exportDataset(failing), source)
  })
  let server
  async function serve() {
    const mail = []
    const app = createApp({ config: configuration({}), repository: postgresRepository(pool), sendMail: async message => mail.push(message), ai: async () => 'Mock public answer' })
    server = app.listen(0, '127.0.0.1'); await new Promise(resolve => server.once('listening', resolve))
    const base = 'http://127.0.0.1:' + server.address().port
    const call = async (kind, method = 'GET', body, token) => {
      const response = await fetch(base + '/api/' + kind, { method, headers: { Origin: 'http://localhost:3000', ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined })
      return { status: response.status, data: await response.json() }
    }
    return { call, login: async () => {
      await call('request-admin-code', 'POST', {})
      return (await call('verify-admin-code', 'POST', { code: mail.at(-1).text.match(/\b\d{6}\b/)[0] })).data.token
    } }
  }
  async function stop() { if (server) { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); server = null } }
  t.after(stop)
  let token
  await t.test('actual API CRUD all collections, drafts, schemas, SQL literals and metadata preserved', async () => {
    const f = await serve(); token = await f.login()
    for (const kind of collections) {
      assert.equal((await f.call(kind, 'POST', { title: 'Unauthorized' })).status, 401)
      const payload = cmsPayload(kind, { ...source[kind][0], title: "Unicode: Rwanda 🇷🇼 — é; '); DROP TABLE portfolio.projects; --", published: false })
      const created = await f.call(kind, 'POST', payload, token)
      assert.equal(created.status, 201)
      assert.deepEqual(cmsPayload(kind, created.data), payload)
      assert.equal((await f.call(kind + '?includeDrafts=true')).status, 401)
      assert.ok(!(await f.call(kind)).data.some(item => item.id === created.data.id))
      assert.equal((await f.call(kind + '?includeDrafts=true', 'GET', undefined, token)).data[0].id, created.data.id)
      assert.equal((await f.call(kind + '/' + created.data.id, 'PUT', { unknown: true }, token)).status, 400)
      const edited = await f.call(kind + '/' + created.data.id, 'PUT', { title: 'Edited 🧪', published: true }, token)
      assert.equal(edited.status, 200)
      assert.deepEqual(edited.data, { ...created.data, title: 'Edited 🧪', published: true })
      assert.equal((await f.call(kind + '/' + created.data.id, 'DELETE', {}, token)).status, 200)
      assert.equal((await f.call(kind + '/' + created.data.id, 'DELETE', {}, token)).status, 404)
    }
    assert.deepEqual(await exportDataset(pool), source)
    assert.equal((await f.call("projects/bad%27id", 'DELETE', {}, token)).status, 400)
    assert.equal((await f.call('health')).status, 200)
    await stop()
    const restarted = await serve()
    assert.equal((await restarted.call('admin-session', 'GET', undefined, token)).status, 401)
    for (const kind of collections) assert.deepEqual((await restarted.call(kind)).data, source[kind])
    await stop()
  })
  await t.test('rich project JSONB fields survive pool restart and leave the baseline intact', async () => {
    const value={...projectContent,id:'synthetic-content-project'};
    assert.deepEqual(await repo.create('projects',value),value);
    const reopenedURL=new URL(root); reopenedURL.pathname=new URL(pool.options.connectionString).pathname;
    const reopened=createPool({ DATABASE_URL: reopenedURL.toString(), DATABASE_CONNECTION_TIMEOUT_MS: connectionTimeout });
    try {
      const restarted=postgresRepository(reopened);
      assert.deepEqual((await restarted.list('projects')).find(row=>row.id===value.id),value);
      const updated=await restarted.update('projects',value.id,{developmentProgress:0,screenshots:[]});
      assert.equal(updated.developmentProgress,0);assert.deepEqual(updated.screenshots,[]);assert.deepEqual(updated.repositories,value.repositories);
    } finally {await reopened.end();await repo.remove('projects',value.id);}
    assert.deepEqual(await exportDataset(pool),source);
  })
  await t.test('site content persists across pools, rejects stale writes and restores with legacy records unchanged', async () => {
    for(const section of ['profile','skills','journey']) {
      const document=siteDocument(section,siteContentDefaults[section]);
      assert.equal((await repo.saveSiteContent(section,document,0)).revision,1);
      await assert.rejects(repo.saveSiteContent(section,document,0));
      const outcomes=await Promise.allSettled([repo.saveSiteContent(section,document,1),repo.saveSiteContent(section,document,1)]);
      assert.equal(outcomes.filter(result=>result.status==='fulfilled').length,1);
    }
    const reopenedURL=new URL(root);reopenedURL.pathname=new URL(pool.options.connectionString).pathname;
    const reopened=createPool({DATABASE_URL:reopenedURL.toString(), DATABASE_CONNECTION_TIMEOUT_MS: connectionTimeout});
    try {assert.deepEqual(await postgresRepository(reopened).readSiteContent(),await repo.readSiteContent());} finally {await reopened.end();}
    const snapshot=await exportPortfolio(pool);
    assert.deepEqual(snapshot.data,source);assert.equal(snapshot.siteContent.sections.length,3);
    const temporary=await fs.mkdtemp(path.join(os.tmpdir(),'portfolio-site-backup-'));
    t.after(()=>{
      if(!path.resolve(temporary).startsWith(path.resolve(os.tmpdir())+path.sep)||!path.basename(temporary).startsWith('portfolio-site-backup-')) throw new Error('Unexpected temporary backup path.');
      return fs.rm(temporary,{recursive:true,force:true});
    });
    const directory=path.join(temporary,'backup');
    const manifest=await writeBackup(directory,Buffer.from(JSON.stringify(snapshot.data)),snapshot.data,'synthetic isolated content snapshot',snapshot.siteContent);
    const bytes=await fs.readFile(path.join(directory,'site-content.json'));
    const {digest}=await import('../../database/transfer.js');assert.equal(digest(bytes),manifest.siteContentSha256);
    const target=await isolated();await migrate(target);
    assert.equal((await importSiteBackup(target,JSON.parse(bytes),{dryRun:true})).inserted,3);
    assert.equal((await importSiteBackup(target,JSON.parse(bytes))).inserted,3);
    assert.equal((await importSiteBackup(target,JSON.parse(bytes))).unchanged,3);
    const conflict=structuredClone(snapshot.siteContent);conflict.sections.find(row=>row.section==='profile').document.name='Conflicting';
    await assert.rejects(importSiteBackup(target,conflict));
    assert.deepEqual(await readSiteBackup(target),snapshot.siteContent);
    assert.deepEqual(await exportDataset(pool),source);
  })
  await t.test('full snapshot exported outside repo, checksummed and restored without changing original backup', async () => {
    const temporary = await fs.mkdtemp(path.join(os.tmpdir(), 'portfolio-restore-test-'))
    t.after(() => fs.rm(temporary, { recursive: true, force: true }))
    const directory = path.join(temporary, 'backup')
    const exported = await exportDataset(pool)
    const manifest = await writeBackup(directory, Buffer.from(JSON.stringify(exported)), exported, 'isolated seed rehearsal')
    const loaded = await loadSource(path.join(directory, 'data.json'))
    const { digest } = await import('../../database/transfer.js')
    assert.equal(digest(loaded.bytes), manifest.sha256)
    await assert.rejects(writeBackup(directory, loaded.bytes, loaded.data, 'overwrite'))
    await assert.rejects(writeBackup(path.resolve('test-sensitive-backup'), loaded.bytes, loaded.data, 'public'))
    await migrate(restore)
    assert.equal((await importDataset(restore, loaded.data)).inserted, 19)
    assert.deepEqual(await exportDataset(restore), source)
    assert.deepEqual((await verifyDataset(restore, source)).counts, manifest.counts)
    await fs.appendFile(path.join(directory, 'data.json'), ' ')
    await assert.rejects(loadSource(path.join(directory, 'data.json')), /checksum mismatch/)
    assert.deepEqual(await fs.readFile(new URL('../../data_store.json', import.meta.url)), originalBytes)
  })
  await t.test('connection failures return safe errors and never load JSON as fallback', async () => {
    const bad = createPool({ DATABASE_URL: 'postgresql://test@127.0.0.1:1/portfolio_unavailable_test', DATABASE_CONNECTION_TIMEOUT_MS: '500' })
    await assert.rejects(postgresRepository(bad).ready())
    await bad.end()
    const broken = createApp({ config: configuration({}), repository: { list: async () => { const error = new Error('SECRET_DATABASE_SENTINEL'); error.code = '08006'; throw error } } })
    const listener = broken.listen(0, '127.0.0.1'); await new Promise(resolve => listener.once('listening', resolve))
    try {
      const response = await fetch('http://127.0.0.1:' + listener.address().port + '/api/projects')
      assert.equal(response.status, 503)
      assert.ok(!(await response.text()).includes('SECRET_DATABASE_SENTINEL'))
    } finally { listener.closeAllConnections(); await new Promise(resolve => listener.close(resolve)) }
  })
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { createApp, configuration } from '../server.js'

async function fixture(t, env = {}) {
  const app = createApp({
    config: configuration(env),
    data: { projects: [], articles: [], certificates: [], events: [] },
    sendMail: async () => { throw new Error('Mail must not be used by proxy tests.') },
  })
  // Local-only fixture; never adds a diagnostic route to the deployed application.
  app.get('/proxy-fixture', (req, res) => res.json({ ip: req.ip, secure: req.secure }))
  const server = app.listen(0, '127.0.0.1')
  await new Promise(resolve => server.once('listening', resolve))
  t.after(async () => {
    server.closeAllConnections()
    await new Promise(resolve => server.close(resolve))
  })
  return 'http://127.0.0.1:' + server.address().port
}

test('default proxy policy ignores caller-supplied HTTPS and client-address headers', async t => {
  const root = await fixture(t)
  const headers = { 'X-Forwarded-Proto': 'https', 'X-Forwarded-For': '203.0.113.99' }
  const health = await fetch(root + '/api/health', { headers })
  assert.equal(health.status, 200)
  assert.equal(health.headers.get('strict-transport-security'), null)
  const client = await (await fetch(root + '/proxy-fixture', { headers })).json()
  assert.equal(client.secure, false)
  assert.notEqual(client.ip, '203.0.113.99')
})

test('verified one-hop proxy enables HTTPS security headers without trusting the forged leftmost address', async t => {
  const root = await fixture(t, { TRUST_PROXY_HOPS: '1' })
  // Simulates the verified platform proxy appending its observed client address.
  const headers = { 'X-Forwarded-Proto': 'https', 'X-Forwarded-For': '203.0.113.99, 198.51.100.20' }
  const health = await fetch(root + '/api/health', { headers })
  assert.equal(health.status, 200)
  assert.equal(health.headers.get('strict-transport-security'), 'max-age=31536000')
  assert.equal(health.headers.get('x-content-type-options'), 'nosniff')
  assert.equal(health.headers.get('x-frame-options'), 'DENY')
  const client = await (await fetch(root + '/proxy-fixture', { headers })).json()
  assert.deepEqual(client, { ip: '198.51.100.20', secure: true })
})

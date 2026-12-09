import test from 'node:test'
import assert from 'node:assert/strict'
import { createApp, configuration } from '../server.js'

test('AI configuration refuses paid models and a free-provider failure never retries a paid fallback', async () => {
  assert.equal(configuration({}).model, 'openrouter/free')
  assert.equal(configuration({ OPENROUTER_MODEL: 'provider/model:free' }).model, 'provider/model:free')
  for (const model of ['openai/gpt-4o-mini', 'openrouter/auto', 'provider/model:free,paid', 'provider/free']) assert.throws(() => configuration({ OPENROUTER_MODEL: model }), /Only free/)
  const nativeFetch = globalThis.fetch, calls = []
  globalThis.fetch = async (url, options) => {
    if (url !== 'https://openrouter.ai/api/v1/chat/completions') return nativeFetch(url, options)
    calls.push(JSON.parse(options.body))
    return { ok: false, status: 429 }
  }
  const app = createApp({ config: configuration({ OPENROUTER_API_KEY: 'mock-only' }), data: { projects: [], articles: [], certificates: [], events: [] } })
  const server = app.listen(0, '127.0.0.1')
  await new Promise(resolve => server.once('listening', resolve))
  try {
    const response = await nativeFetch('http://127.0.0.1:' + server.address().port + '/api/assistant', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'Public question' }) })
    assert.equal(response.status, 503)
    assert.equal(calls.length, 1)
    assert.equal(calls[0].model, 'openrouter/free')
    assert.equal(Object.hasOwn(calls[0], 'models'), false)
  } finally { globalThis.fetch = nativeFetch; server.closeAllConnections(); await new Promise(resolve => server.close(resolve)) }
})

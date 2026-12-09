import test from 'node:test'
import assert from 'node:assert/strict'
import { databaseConfig } from '../database/connection.js'
import { createApp, configuration } from '../server.js'

test('database configuration is bounded, TLS verified remotely, and secrets never appear in failures', () => {
  const remote = 'postgresql://user:SECRET_DATABASE_SENTINEL@example.neon.tech/portfolio_db?sslmode=require'
  const config = databaseConfig({ DATABASE_URL: remote })
  assert.deepEqual(config.ssl, { rejectUnauthorized: true })
  assert.ok(!config.connectionString.includes('sslmode'))
  assert.equal(config.max, 3)
  assert.equal(databaseConfig({ DATABASE_URL: remote + '&channel_binding=require' }).enableChannelBinding, true)
  assert.equal(databaseConfig({ DATABASE_URL: 'postgresql://test@127.0.0.1/portfolio_test' }).ssl, false)
  for (const env of [{}, { DATABASE_URL: 'invalid' }, { DATABASE_URL: remote, DATABASE_POOL_MAX: '0' }, { DATABASE_URL: remote, DATABASE_CONNECTION_TIMEOUT_MS: '40000' }, { DATABASE_URL: remote + '&options=unsafe' }, { DATABASE_URL: 'postgresql://test@localhost/test', NODE_ENV: 'production' }]) {
    assert.throws(() => databaseConfig(env), error => !error.message.includes('SECRET_DATABASE_SENTINEL'))
  }
  assert.throws(() => createApp({ config: configuration({}) }), /PostgreSQL repository is required/)
})

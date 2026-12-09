import test from 'node:test'
import assert from 'node:assert/strict'
import { stagingConnections } from '../database/staging.js'

function files() {
  const result = {}
  for (const [label, file, role, database] of [['app', '.env.local', 'portfolio_staging_app', 'portfolio_db'], ['migrator', '.env.neon-staging-migrate.local', 'portfolio_staging_migrator', 'portfolio_db'], ['test', '.env.neon-staging-test.local', 'portfolio_staging_test', 'portfolio_integration_test']]) {
    const host = `ep-isolated${label === 'app' ? '-pooler' : ''}.example.aws.neon.tech`
    const prefix = label === 'test' ? 'TEST_DATABASE' : 'DATABASE'
    result[file] = `${prefix}_URL=postgresql://${role}:FAKE_STAGING_SECRET@${host}/${database}?sslmode=require\n${prefix}_EXPECTED_HOST=${host}\n${prefix}_TARGET=staging`
  }
  return result
}
test('all staging identities are validated before connecting; production/missing/mixed targets rejected safely', () => {
  const original = files()
  assert.equal(stagingConnections(file => original[file]).length, 3)
  for (const change of [
    value => value.replace('DATABASE_EXPECTED_HOST=', 'UNUSED_HOST='),
    value => value.replace('TARGET=staging', 'TARGET=production'),
    value => value.replaceAll('ep-isolated-pooler', 'ep-production-pooler'),
    value => value.replace('portfolio_staging_app:', 'portfolio_owner:'),
  ]) {
    const modified = { ...original, '.env.local': change(original['.env.local']) }
    assert.throws(() => stagingConnections(file => modified[file]), error => !error.message.includes('FAKE_STAGING_SECRET'))
  }
})

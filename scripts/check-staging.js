/* global process */
import { execFileSync } from 'node:child_process'
import { stagingConnections, inspectStaging } from '../database/staging.js'

try {
  const entries = stagingConnections()
  for (const entry of entries) {
    const ignored = execFileSync('git', ['check-ignore', entry.file], { encoding: 'utf8' }).trim() === entry.file
    const tracked = execFileSync('git', ['ls-files', '--', entry.file], { encoding: 'utf8' }).trim().length > 0
    if (!ignored || tracked) throw new Error('Staging environment files must remain ignored and untracked.')
  }
  console.log(JSON.stringify({ expectedStagingEndpointsMatch: true, filesIgnoredAndUntracked: true }))
  console.log(JSON.stringify(await inspectStaging(entries)))
} catch (error) {
  // Only controlled errors from the validation module are printable.
  console.error(/^(app|migrator|test|Staging)/.test(error.message) && !error.message.includes('://') ? error.message : 'Staging preflight failed; no configuration values printed.')
  process.exitCode = 1
}

/* global process */
import { ESLint } from 'eslint'

// Legacy Timeline issues were corrected without behavioral changes. Require clean lint.
const results = await new ESLint().lintFiles(['.'])
const unexpected = []
for (const file of results) for (const message of file.messages) {
  unexpected.push(`${file.filePath}:${message.line} ${message.ruleId}: ${message.message}`)
}
if (unexpected.length) {
  console.error(unexpected.join('\n'))
  process.exitCode = 1
} else console.log('Lint passed without exceptions: zero errors/warnings.')

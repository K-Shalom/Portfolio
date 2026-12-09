/* global process */
import dotenv from 'dotenv'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { startServer } from './backend/server.js'
export { createApp } from './backend/app.js'
export { configuration } from './backend/config/environment.js'
export { startServer }
dotenv.config()
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
 startServer().catch(() => { console.error('Server startup failed; verify configuration and storage.'); process.exitCode = 1 })
}

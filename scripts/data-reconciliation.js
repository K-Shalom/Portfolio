import { isDeepStrictEqual } from 'node:util'
import { collections } from '../database/repositories.js'

// Report identities/field paths only; never include record values in review output.
export function compareDatasets(before, after) {
  const result = {}
  for (const kind of collections) {
    for (const data of [before, after]) {
      if (!Array.isArray(data[kind]) || data[kind].some(item => !item || typeof item.id !== 'string') || new Set(data[kind].map(item => item.id)).size !== data[kind].length) throw new Error('Invalid reconciliation identifiers or collection.')
    }
    const original = new Map(before[kind].map(item => [item.id, item]))
    const current = new Map(after[kind].map(item => [item.id, item]))
    const changed = []
    for (const [id, record] of original) {
      if (!current.has(id)) continue
      const next = current.get(id)
      const fields = [...new Set([...Object.keys(record), ...Object.keys(next)])].sort().filter(key => Object.hasOwn(record, key) !== Object.hasOwn(next, key) || !isDeepStrictEqual(record[key], next[key]))
      if (fields.length) changed.push({ id, fields })
    }
    const added = [...current.keys()].filter(id => !original.has(id))
    const removed = [...original.keys()].filter(id => !current.has(id))
    const sameOrder = isDeepStrictEqual([...original.keys()], [...current.keys()])
    result[kind] = { before: original.size, after: current.size, added, removed, changed, sameOrder, equal: !added.length && !removed.length && !changed.length && sameOrder }
  }
  return { equal: Object.values(result).every(item => item.equal), collections: result }
}

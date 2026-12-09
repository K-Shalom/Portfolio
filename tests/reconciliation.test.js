import test from 'node:test'
import assert from 'node:assert/strict'
import { compareDatasets } from '../scripts/data-reconciliation.js'

const baseline = () => ({ projects: [{ id: 'p1', title: 'Private sentinel', tags: ['a', 'b'], published: false }, { id: 'p2', image: '' }], articles: [], certificates: [], events: [] })
test('reconciliation compares every field, omitted versus empty, metadata and ordering without returning values', () => {
  const data = baseline()
  const reorderedKeys = { ...data, projects: [{ tags: ['a', 'b'], published: false, title: 'Private sentinel', id: 'p1' }, data.projects[1]] }
  assert.equal(compareDatasets(data, reorderedKeys).equal, true)
  const next = baseline()
  next.projects[0].published = true; next.projects[0].tags.reverse(); delete next.projects[1].image; next.projects[1].description = 'Changed private sentinel'
  const diff = compareDatasets(data, next)
  assert.deepEqual(diff.collections.projects.changed, [{ id: 'p1', fields: ['published', 'tags'] }, { id: 'p2', fields: ['description', 'image'] }])
  assert.equal(diff.equal, false)
  assert.ok(!JSON.stringify(diff).includes('sentinel'))
  const order = baseline(); order.projects.reverse()
  assert.equal(compareDatasets(data, order).collections.projects.sameOrder, false)
  const replaced = baseline(); replaced.projects[1] = { id: 'new' }
  assert.deepEqual(compareDatasets(data, replaced).collections.projects.added, ['new'])
  assert.deepEqual(compareDatasets(data, replaced).collections.projects.removed, ['p2'])
  assert.throws(() => compareDatasets(data, { ...data, projects: [data.projects[0], data.projects[0]] }), /identifiers/)
})

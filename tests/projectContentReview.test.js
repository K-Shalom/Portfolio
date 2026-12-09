import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { projectInventory, inventoryDraft } from '../src/features/admin/projectInventoryCatalog.js';
import { inventoryChanges, applyInventoryChanges, projectContentReview } from '../src/features/admin/projectContentReview.js';

test('selective content reconciliation preserves IDs, publication, images and unrelated metadata', () => {
  const spec = projectInventory[0];
  const original = { id: 'proj-7', title: 'Old title', description: 'Stored description', published: false, featured: true, featuredOrder: 7, currentlyBuilding: true, coverImage: 'https://example.test/original.png', screenshots: [{ title: 'Owner image', type: 'screenshot', url: 'https://example.test/image.png', alt: 'Original' }], privateMetadata: { retained: true } };
  const before = structuredClone(original), changes = inventoryChanges(original, spec);
  assert.ok(changes.some(change => change.field === 'description' && !change.empty));
  assert.ok(changes.some(change => change.field === 'repositories' && change.empty));
  assert.ok(changes.some(change => change.field === 'title'));
  assert.ok(!changes.some(change => ['published', 'featured', 'currentlyBuilding', 'featuredOrder', 'privateMetadata'].includes(change.field)));
  const changed = applyInventoryChanges(original, spec, ['description', 'repositories', 'published', 'id', '__proto__', 'privateMetadata']);
  assert.equal(changed.description, spec.description); assert.equal(changed.repositories.length, 2);
  for (const field of ['id', 'title', 'published', 'featured', 'featuredOrder', 'currentlyBuilding', 'coverImage', 'screenshots', 'privateMetadata']) assert.deepEqual(changed[field], original[field]);
  assert.deepEqual(applyInventoryChanges(original, spec, []), original);
  changed.privateMetadata.retained = false;
  assert.deepEqual(original, before);
  assert.ok(!inventoryChanges({ ...original, id: 'unconfirmed' }, spec).some(change => change.field === 'title'));
});

test('case-study review distinguishes placeholders, missing metadata and unverified declared images', () => {
  const draft = inventoryDraft(projectInventory[0]);
  const review = projectContentReview(draft);
  assert.equal(review.placeholders, 11); assert.equal(review.declaredImages, 0);
  assert.deepEqual(review.missing, []);
  assert.equal(projectContentReview({}).missing.length, 7);
  assert.deepEqual(projectContentReview({ screenshots: [{ title: 'Missing URL', type: 'screenshot', alt: 'Description' }, { title: 'Missing alt', type: 'prototype', url: 'https://example.test/a.png' }, { title: 'Editorial', type: 'editorial' }] }).imageIssues, ['Missing URL', 'Missing alt']);
});

test('CMS uses the same escaped case-study presentation and clearly labels unsaved content review', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  try {
    const { default: Presentation } = await vite.ssrLoadModule('/src/features/projects/ProjectPresentation.jsx');
    const { default: Review } = await vite.ssrLoadModule('/src/features/admin/ProjectContentReview.jsx');
    const { default: Compare } = await vite.ssrLoadModule('/src/features/admin/InventoryChangeReview.jsx');
    const project = inventoryDraft(projectInventory[0]);
    const html = renderToStaticMarkup(React.createElement(Presentation, { project }));
    for (const value of ['Backend Repository', 'Frontend Repository', 'Attendance scoring model', 'Hardware prototype', 'integration', '80']) assert.ok(html.includes(value), value);
    const review = renderToStaticMarkup(React.createElement(Review, { values: project }));
    assert.match(review, /private draft/); assert.match(review, /11 placeholder/); assert.match(review, /Preview unsaved case study/);
    assert.doesNotMatch(review, /ready to publish|verified screenshots/i);
    const comparison = renderToStaticMarkup(React.createElement(Compare, { record: { id: 'proj-7', title: 'Old', description: '<script>private text</script>' }, spec: projectInventory[0] }));
    assert.match(comparison, /&lt;script&gt;/); assert.doesNotMatch(comparison, /<script>/);
    assert.match(comparison, /Stored content/); assert.match(comparison, /Owner-supplied suggestion/);
  } finally { await vite.close(); }
});

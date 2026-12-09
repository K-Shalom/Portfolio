import test from "node:test";
import assert from "node:assert/strict";
import { projectInventory, inventoryCandidates, inventoryDraft, fillInventoryGaps } from "../src/features/admin/projectInventoryCatalog.js";
import { cmsPayload } from "../src/services/cmsPayload.js";
import { record } from "../security/validation.js";

test("all 19 owner-supplied starters validate and remain unpublished without invented progress or live URLs", () => {
  assert.equal(projectInventory.length, 19);
  assert.equal(new Set(projectInventory.map(item => item.slug)).size, 19);
  for (const spec of projectInventory) {
    const draft = inventoryDraft(spec);
    assert.deepEqual(record("projects", cmsPayload("projects", draft)), draft);
    assert.equal(draft.published, false);
    assert.equal(draft.featured, false);
    assert.equal(draft.developmentProgress, undefined);
    assert.equal(draft.live, undefined);
    draft.title = "Changed";
    assert.notEqual(inventoryDraft(spec).title, "Changed");
  }
});

test("confirmed identities retain IDs, content and metadata; distinct PHP library is not matched to C++", () => {
  const rp = projectInventory[0];
  const old = { id: "proj-7", title: "Smart Attendance System (IoT)", description: "Existing owner text", published: true, featured: true, privateMetadata: "retained" };
  const before = JSON.stringify(old);
  assert.deepEqual(inventoryCandidates(rp, [old]), [old]);
  const enriched = fillInventoryGaps(old, rp);
  assert.equal(enriched.title, "RP Smart Attendance");
  for (const key of ["id", "description", "published", "featured", "privateMetadata"]) assert.deepEqual(enriched[key], old[key]);
  assert.equal(JSON.stringify(old), before);
  assert.equal(enriched.repositories.length, 2);
  assert.equal(enriched.screenshots.length, 11);
  assert.ok(enriched.screenshots.every(image => image.type === "placeholder" && !image.url));
  assert.equal(fillInventoryGaps({ id: "proj-4", title: "Local Chat App" }, projectInventory[4]).title, "Chattova");
  assert.deepEqual(inventoryCandidates(projectInventory[8], [{ id: "proj-6", title: "Library Management System" }]), []);
});

test("matching includes drafts and repositories, never mutates the inventory or assumes business/portfolio identity", () => {
  const spec = projectInventory[18];
  const records = [{ id: "new", title: "Other", published: false, repositories: spec.extra.repositories }];
  assert.equal(inventoryCandidates(spec, records).length, 1);
  assert.equal(fillInventoryGaps({ id: "proj-3", title: "E-Portfolio System" }, spec).title, "E-Portfolio System");
  assert.equal(fillInventoryGaps({ id: "proj-1", title: "Original business title" }, projectInventory[11]).title, "Original business title");
});

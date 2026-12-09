import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { labCategories } from "../shared/labCategories.js";
import { filterLabEntries } from "../src/features/lab/labModel.js";
import { labStarters, labDraft, labStarterCandidates } from "../src/features/lab/labStarters.js";
import { cmsPayload } from "../src/services/cmsPayload.js";
import { record } from "../security/validation.js";

test("Lab taxonomy covers the sixteen required disciplines; starters are unpublished and contain no invented code or images", () => {
  const spec = fs.readFileSync("PORTFOLIO_MASTER_SPEC.md", "utf8").split("## 5. Developer Lab requirements")[1].split("## 6. Content accuracy")[0];
  const expected = [...spec.matchAll(/^- (.+)\.$/gm)].map(match => match[1].trim());
  assert.equal(labCategories.length, 16);
  assert.deepEqual(labCategories, expected);
  for (const starter of labStarters) {
    const draft = labDraft(starter);
    assert.deepEqual(record("projects", cmsPayload("projects", draft)), draft);
    assert.equal(draft.published, false);
    assert.equal(draft.labEntry, true);
    assert.equal(draft.codeSnippet, undefined);
    assert.ok(draft.screenshots.every(image => image.type === "placeholder" && !image.url));
    assert.deepEqual(labStarterCandidates(starter, [{ id: "existing", title: starter.title, published: false }]).map(item => item.id), ["existing"]);
  }
});

test("Lab filtering requires explicit opt-in, hides drafts, searches lessons, and preserves records and order", () => {
  const records = [
    { id: "one", title: "RFID", labEntry: true, labCategory: labCategories[6], lessonsLearned: ["Retries improve reliability"] },
    { id: "two", title: "Private experiment", labEntry: true, published: false },
    { id: "three", title: "Other work", categories: ["Lab"], projectType: "Lab experiment" },
  ];
  const before = JSON.stringify(records);
  assert.deepEqual(filterLabEntries(records).map(item => item.id), ["one"]);
  assert.equal(filterLabEntries(records, labCategories[6], "retries").length, 1);
  assert.equal(filterLabEntries(records, labCategories[0]).length, 0);
  assert.equal(filterLabEntries(records, "All", "private").length, 0);
  assert.equal(filterLabEntries([{ ...records[0], labEntry: false }]).length, 0);
  assert.equal(JSON.stringify(records), before);
});

test("Lab API contract remains strict and supports clearing without altering legacy metadata", () => {
  const payload = cmsPayload("projects", { labEntry: true, labCategory: labCategories[0], codeLanguage: "Synthetic HTML", codeSnippet: "<script>synthetic()</script>", lessonsLearned: "Validate inputs\nKeep evidence" });
  assert.equal(record("projects", payload, true).lessonsLearned.length, 2);
  for (const body of [{ labEntry: "yes" }, { labCategory: "Invented category" }, { codeSnippet: "x".repeat(20001) }, { lessonsLearned: ["x".repeat(301)] }, { executeCode: true }]) assert.throws(() => record("projects", body, true));
  assert.deepEqual(record("projects", { labEntry: false, labCategory: "", codeSnippet: "", lessonsLearned: [] }, true), { labEntry: false, labCategory: "", codeSnippet: "", lessonsLearned: [] });
});

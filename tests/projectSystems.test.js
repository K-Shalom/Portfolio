import test from "node:test";
import assert from "node:assert/strict";
import { record } from "../security/validation.js";
import { cmsPayload } from "../src/services/cmsPayload.js";

test("system and scoring fields are strictly validated, clearable and compatible with old projects", () => {
  assert.deepEqual(record("projects", { title: "Legacy" }), { title: "Legacy" });
  const payload = cmsPayload("projects", {
    architectureNodes: [{ title: "Sensor", status: "Integration in progress", detail: "Not completed" }],
    scoringRules: [{ label: "Absent", score: "0", detail: "No attendance" }],
    eligibilityThreshold: "80",
    rolePermissions: "Student: personal records\nLecturer: course records",
  });
  assert.equal(payload.scoringRules[0].score, 0);
  assert.equal(record("projects", payload, true).eligibilityThreshold, 80);
  for (const body of [
    { architectureNodes: [{ title: "Device", status: "Deployed everywhere" }] },
    { architectureNodes: [{ title: "Device", status: "Planned", secret: "unknown" }] },
    { scoringRules: [{ label: "Invalid", score: -1 }] },
    { scoringRules: [{ label: "Invalid", score: 101 }] },
    { scoringRules: [{ label: "Invalid", score: null }] },
    { scoringRules: [{ label: "Invalid", score: 50.5 }] },
    { scoringRules: [{ label: "Invalid", score: 50, unknown: "rejected" }] },
    { eligibilityThreshold: 101 },
    { architectureNodes: Array(13).fill({ title: "Device", status: "Planned" }) },
  ]) assert.throws(() => record("projects", body, true));
  assert.deepEqual(record("projects", { architectureNodes: [], scoringRules: [], eligibilityThreshold: null }, true), { architectureNodes: [], scoringRules: [], eligibilityThreshold: null });
});

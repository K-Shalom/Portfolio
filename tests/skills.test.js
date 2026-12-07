import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { skillGroups, filterSkills, skillStatuses } from "../src/features/skills/skillModel.js";
import { education, attachment, leadership } from "../src/config/professional.js";

test("all thirteen master-spec disciplines and supplied topics remain represented without arbitrary ratings", () => {
  const spec = fs.readFileSync("PORTFOLIO_MASTER_SPEC.md", "utf8").split("## 4. Complete technical skills inventory")[1].split("## 5. Developer Lab requirements")[0];
  const categories = [...spec.matchAll(/^### (.+)$/gm)].map(match => match[1].trim());
  assert.equal(categories.length, 13);
  assert.deepEqual(skillGroups.map(group => group.category), categories);
  const all = skillGroups.flatMap(group => group.skills);
  for (const match of spec.matchAll(/^- (.+)\.$/gm)) assert.ok(all.some(skill => skill.name === match[1].trim()), `Missing supplied topic: ${match[1]}`);
  for (const skill of all) {
    assert.ok(skillStatuses.includes(skill.status));
    assert.equal(Object.hasOwn(skill, "level"), false);
    assert.equal(Object.hasOwn(skill, "percentage"), false);
  }
  // Legacy public spellings stay searchable without duplicating the topics.
  for (const name of ["HTML5", "CSS3", "JavaScript", "React", "Bootstrap", "Tailwind CSS", "PHP", "Java", "Spring Boot", "Node.js", "REST APIs", "Authentication", "JDBC", "C / C++", "Arduino", "IoT Systems", "Sensors & Automation", "Wokwi Simulation", "MySQL", "Oracle DB", "ERD Modeling", "SQL Optimization", "Git / GitHub", "VS Code", "Linux CLI", "Hosting Basics", "GitHub Actions", "Figma", "UI/UX Thinking"]) assert.ok(filterSkills(skillGroups, name).length, `Lost legacy skill: ${name}`);
});

test("skill filters combine evidence levels and aliases without changing the source inventory", () => {
  const before = JSON.stringify(skillGroups);
  assert.equal(filterSkills(skillGroups, "laravel", "Practical Experience")[0].skills[0].name, "Laravel");
  assert.ok(filterSkills(skillGroups, "fingerprint", "Currently Learning")[0].skills.every(skill => skill.status === "Currently Learning"));
  assert.ok(filterSkills(skillGroups, "networking", "Not rated").length);
  assert.deepEqual(filterSkills(skillGroups, "no-such-skill-123"), []);
  assert.deepEqual(filterSkills(skillGroups, "laravel", "Currently Learning"), []);
  assert.deepEqual(filterSkills(skillGroups, "", "Familiar"), []);
  assert.equal(JSON.stringify(skillGroups), before);
});

test("profile facts preserve final-year education and exact attachment evidence", () => {
  assert.equal(education.completion, "Expected 2027");
  assert.equal(education.level, "Final year / Year 3");
  assert.equal(attachment.dates, "May 4–June 19, 2026");
  assert.equal(attachment.duration, "Seven weeks");
  assert.equal(leadership.role, "Class Representative");
  const activities = JSON.stringify(attachment.activities);
  for (const item of ["RFID RC522", "FC-28", "SIM800L", "LCD 20x4 I2C", "servo pump", "WebSocket"]) assert.ok(activities.includes(item));
});

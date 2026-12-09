import { isDeepStrictEqual } from "node:util";
import { siteSections } from "../shared/siteContent.js";
import { siteDocument } from "../backend/modules/site-content/validation.js";
import { object } from "../security/validation.js";
import { transaction } from "./migrate.js";
export function validateSiteBackup(bundle) {
  object(bundle, ["format", "sections"]);
  if (bundle.format !== 1 || !Array.isArray(bundle.sections) || bundle.sections.length > 3) throw new Error("Invalid site-content backup.");
  const seen = new Set();
  for (const row of bundle.sections) {
    object(row, ["section", "document", "revision"]);
    if (!siteSections.includes(row.section) || seen.has(row.section) || !Number.isInteger(row.revision) || row.revision < 1 || row.revision > 2147483647) throw new Error("Invalid site-content backup row.");
    seen.add(row.section);
    siteDocument(row.section, row.document);
  }
  return bundle;
}
export async function readSiteBackup(client) {
  const present = await client.query("SELECT to_regclass('portfolio.site_content') AS present");
  return validateSiteBackup({ format: 1, sections: present.rows[0].present ? (await client.query("SELECT section, document, revision FROM portfolio.site_content ORDER BY section")).rows : [] });
}
export async function importSiteBackup(pool, bundle, { dryRun = false } = {}) {
  validateSiteBackup(bundle);
  return transaction(pool, async client => {
    await client.query("LOCK TABLE portfolio.site_content IN SHARE ROW EXCLUSIVE MODE");
    const existing = await readSiteBackup(client);
    const source = [...bundle.sections].sort((a, b) => a.section.localeCompare(b.section));
    if (isDeepStrictEqual(existing.sections, source)) return { inserted: 0, unchanged: source.length };
    if (existing.sections.length) throw new Error("Site content restore refused: destination is nonempty and differs.");
    if (!dryRun) for (const row of source) await client.query("INSERT INTO portfolio.site_content(section, document, revision) VALUES ($1,$2::jsonb,$3)", [row.section, JSON.stringify(row.document), row.revision]);
    return { inserted: source.length, unchanged: 0 };
  });
}

import { HttpError } from "../security/controls.js";
export function siteContentRepository(pool) {
  return {
    async readSiteContent() {
      return (await pool.query("SELECT section, document, revision FROM portfolio.site_content ORDER BY section")).rows;
    },
    async saveSiteContent(section, document, revision) {
      const result = revision === 0
        ? await pool.query("INSERT INTO portfolio.site_content(section, document) VALUES ($1, $2::jsonb) ON CONFLICT (section) DO NOTHING RETURNING section, document, revision", [section, JSON.stringify(document)])
        : await pool.query("UPDATE portfolio.site_content SET document=$2::jsonb, revision=revision+1, updated_at=clock_timestamp() WHERE section=$1 AND revision=$3 RETURNING section, document, revision", [section, JSON.stringify(document), revision]);
      if (!result.rows.length) throw new HttpError(409, "This section changed elsewhere. Reload the saved content before saving again.");
      return result.rows[0];
    },
  };
}
// Explicit test substitute only; normal runtime still requires migrated PostgreSQL.
export function memorySiteContent(persist = () => {}) {
  let rows = [];
  return {
    readSiteContent: async () => structuredClone(rows),
    saveSiteContent: async (section, document, revision) => {
      const previous = rows.find(row => row.section === section);
      if ((previous?.revision || 0) !== revision) throw new HttpError(409, "This section changed elsewhere. Reload the saved content before saving again.");
      const row = { section, document: structuredClone(document), revision: revision + 1 };
      const next = [...rows.filter(item => item.section !== section), row];
      persist(next);
      rows = next;
      return structuredClone(row);
    },
  };
}

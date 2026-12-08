import { siteSections } from "../../../shared/siteContent.js";
import { siteWrite, siteDocument } from "./validation.js";
import { asyncRoute } from "../../middleware/asyncRoute.js";
export function registerSiteContent(app, { repository, auth, rate, assistantKnowledge }) {
  app.get("/api/site-content", asyncRoute(async (_req, res) => {
    const rows = await repository.readSiteContent();
    res.set("Cache-Control", "no-store").json(Object.fromEntries(siteSections.map(section => {
      const row = rows.find(item => item.section === section);
      return [section, row ? siteDocument(section, row.document) : null];
    })));
  }));
  app.get("/api/admin/site-content", auth.require, asyncRoute(async (_req, res) => {
    res.set("Cache-Control", "no-store").json(await repository.readSiteContent());
  }));
  app.put("/api/admin/site-content/:section", auth.require, rate("admin-write", 60, 60000), asyncRoute(async (req, res) => {
    const { revision, content } = siteWrite(req.params.section, req.body);
    const result = await repository.saveSiteContent(req.params.section, content, revision);
    assistantKnowledge.invalidate();
    res.json(result);
  }));
}

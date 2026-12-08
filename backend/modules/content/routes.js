import { randomUUID } from "node:crypto";
import { record } from "../../../security/validation.js";
import { fail } from "../../../security/controls.js";
import { collections } from "../../../database/repositories.js";
import { asyncRoute } from "../../middleware/asyncRoute.js";
export function registerContent(app, { repository, auth, rate, now, assistantKnowledge }) {
  const defaults = {
    projects: {
      description: "",
      tags: [],
      languages: [],
      categories: ["Web"],
      github: "",
      live: "",
      coverImage: "",
      featured: false,
    },
    articles: {
      summary: "",
      content: "",
      date: "",
      readTime: "5 min read",
      tags: [],
      author: "Shalom Kubwimbabazi",
      link: "",
      coverImage: "",
    },
    certificates: {
      issuer: "",
      issueDate: "",
      credentialId: "",
      credentialUrl: "",
      coverImage: "",
      category: "Certification",
      skills: [],
      verified: false,
    },
    events: {
      organization: "",
      location: "",
      date: "",
      role: "",
      coverImage: "",
      description: "",
      highlights: [],
      category: "Event",
    },
  };
  for (const kind of collections) {
    app.get(
      "/api/" + kind,
      asyncRoute(async (req, res) => {
        if (req.query.includeDrafts !== undefined && !auth.session(req))
          fail(401, "Administrator authentication required.");
        res.json(
          await repository.list(
            kind,
            Boolean(req.query.includeDrafts === "true" && auth.session(req)),
          ),
        );
      }),
    );
    const id = (req) => {
      if (!/^[a-zA-Z0-9_-]{1,100}$/.test(req.params.id))
        fail(400, "Invalid identifier.");
      return req.params.id;
    };
    app.post(
      "/api/" + kind,
      auth.require,
      rate("admin-write", 60, 60000),
      asyncRoute(async (req, res) => {
        const fields = record(kind, req.body);
        const day = new Date(now()).toISOString().slice(0, 10);
        const dated =
          kind === "certificates"
            ? { issueDate: day.slice(0, 7) }
            : ["articles", "events"].includes(kind)
              ? { date: day }
              : {};
        const created = {
          ...defaults[kind],
          ...dated,
          id: randomUUID(),
          published: true,
          ...fields,
        };
        const result = await repository.create(kind, created);
        assistantKnowledge.invalidate();
        res.status(201).json(result);
      }),
    );
    app.put(
      "/api/" + kind + "/:id",
      auth.require,
      rate("admin-write", 60, 60000),
      asyncRoute(async (req, res) => {
        const result = await repository.update(kind, id(req), record(kind, req.body, true));
        assistantKnowledge.invalidate();
        res.json(result);
      }),
    );
    app.delete(
      "/api/" + kind + "/:id",
      auth.require,
      rate("admin-write", 60, 60000),
      asyncRoute(async (req, res) => {
        await repository.remove(kind, id(req));
        assistantKnowledge.invalidate();
        res.json({ success: true, id: req.params.id });
      }),
    );
  }
}

import express from "express";
import { configuration } from "./config/environment.js";
import { authentication, limiter, HttpError } from "../security/controls.js";
import { memoryRepository } from "../database/repositories.js";
import { installSecurity, createRate } from "./middleware/security.js";
import { apiError } from "./middleware/errors.js";
import { asyncRoute } from "./middleware/asyncRoute.js";
import { mailService } from "./services/mail.js";
import { registerAuth } from "./modules/auth/routes.js";
import { registerContent } from "./modules/content/routes.js";
import { registerContact } from "./modules/contact/routes.js";
import { registerAssistant } from "./modules/assistant/routes.js";
import { registerSiteContent } from "./modules/site-content/routes.js";
import { assistantKnowledgeCache } from './modules/assistant/knowledge.js';

export function createApp(options = {}) {
  const config = options.config || configuration();
  const now = options.now || Date.now;
  const take = limiter(now);
  const repository =
    options.repository ||
    (!config.production && options.data
      ? memoryRepository(options.data, options.persist)
      : null);
  if (!repository) throw new Error("PostgreSQL repository is required.");
  const sendMail = mailService(config, options.sendMail);
  const auth = authentication({
    now,
    sendMail,
    adminEmail: config.adminEmail,
    from: config.from,
    ...options.authDurations,
  });
  const app = express();
  installSecurity(app, config, take);
  const context = {
    config,
    now,
    take,
    repository,
    assistantKnowledge: assistantKnowledgeCache(repository, now),
    sendMail,
    auth,
    options,
    rate: createRate(take),
  };
  registerAuth(app, context);
  registerContent(app, context);
  registerSiteContent(app, context);
  registerContact(app, context);
  registerAssistant(app, context);
  app.get(
    "/api/health",
    asyncRoute(async (_req, res) =>
      res.json({ status: "ok", storeSize: await repository.counts() }),
    ),
  );
  app.use("/api", (_req, _res, next) =>
    next(new HttpError(404, "Endpoint not found.")),
  );
  app.use(apiError);
  return app;
}

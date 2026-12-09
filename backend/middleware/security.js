import express from "express";
import cors from "cors";
import { HttpError, securityHeaders } from "../../security/controls.js";
export function installSecurity(app, config, take) {
  app.disable("x-powered-by");
  app.set("trust proxy", config.trustProxy);
  app.use("/api", securityHeaders);
  app.use("/api", (req, _res, next) => {
    const origin = req.get("origin");
    if (origin && !config.origins.includes(origin))
      return next(new HttpError(403, "Origin is not allowed."));
    next();
  });
  app.use(
    "/api",
    cors({
      origin: (origin, cb) =>
        cb(null, origin ? config.origins.includes(origin) : false),
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
      credentials: false,
      maxAge: 600,
    }),
  );
  app.use("/api", (req, _res, next) => {
    take("api:" + req.ip, 300, 60000);
    if (
      ["POST", "PUT", "DELETE"].includes(req.method) &&
      !req.is("application/json")
    )
      return next(new HttpError(415, "JSON content type required."));
    next();
  });
  app.use(express.json({ limit: "64kb", strict: true }));
}
export const createRate = (take) => (group, max, ms) => (req, _res, next) => {
  try {
    take(group + ":" + req.ip, max, ms);
    next();
  } catch (error) {
    next(error);
  }
};

/* global process */
import express from "express";
import path from "node:path";
import { configuration } from "./config/environment.js";
import { createApp } from "./app.js";
import { createPool } from "../database/connection.js";
import { postgresRepository } from "../database/repositories.js";
export async function startServer() {
  const config = configuration();
  const port = Number(process.env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw new Error("Invalid port");
  const pool = createPool();
  const repository = postgresRepository(pool);
  try {
    await repository.ready();
  } catch {
    await pool.end();
    throw new Error("Database unavailable or schema missing.");
  }
  const app = createApp({ config, repository });
  let vite;
  let server;
  try {
    if (!config.production) {
      const { createServer } = await import("vite");
      vite = await createServer({
        server: { middlewareMode: true },
        appType: "spa",
      });
      app.use(vite.middlewares);
    } else {
      app.use(express.static(path.join(process.cwd(), "dist")));
      app.get("*", (_req, res) =>
        res.sendFile(path.join(process.cwd(), "dist", "index.html")),
      );
    }
    server = app.listen(port, "0.0.0.0");
    await new Promise((resolve, reject) => {
      server.once("listening", resolve);
      server.once("error", reject);
    });
  } catch {
    await Promise.allSettled([pool.end(), vite?.close()]);
    throw new Error("Server startup failed.");
  }
  let shuttingDown = false;
  const shutdown = () => {
    if (shuttingDown) return;
    shuttingDown = true;
    const timer = setTimeout(() => server.closeAllConnections(), 10000);
    timer.unref();
    server.close(() => {
      clearTimeout(timer);
      process.removeListener("SIGTERM", shutdown);
      process.removeListener("SIGINT", shutdown);
      void Promise.allSettled([pool.end(), vite?.close()]);
    });
    server.closeIdleConnections();
  };
  process.once("SIGTERM", shutdown);
  process.once("SIGINT", shutdown);
  console.log("Portfolio server listening");
  return server;
}

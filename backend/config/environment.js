/* global process */
import { email } from "../../security/validation.js";
export function configuration(env = process.env) {
  const production = env.NODE_ENV === "production";
  const origins = [
    "https://shalomk.me",
    "https://www.shalomk.me",
    ...(production ? [] : ["http://localhost:3000", "http://localhost:5173"]),
  ];
  for (const origin of (env.ALLOWED_ORIGINS || env.ALLOWED_ORIGIN || "")
    .split(",")
    .filter(Boolean)) {
    const u = new URL(origin.trim());
    if (
      origin.includes("*") ||
      u.origin !== origin.trim() ||
      !["http:", "https:"].includes(u.protocol) ||
      (production && u.protocol !== "https:")
    )
      throw new Error("Invalid allowed origin configuration");
    origins.push(u.origin);
  }
  const adminEmail =
    env.ADMIN_EMAIL || (production ? "" : "shalomkubwimbabazi@gmail.com");
  if (adminEmail) email(adminEmail);
  if (production && (!adminEmail || !env.RESEND_API_KEY))
    throw new Error("Required server mail configuration is missing");
  const trustProxy = env.TRUST_PROXY_HOPS
    ? Number(env.TRUST_PROXY_HOPS)
    : false;
  if (
    trustProxy !== false &&
    (!Number.isInteger(trustProxy) || trustProxy < 1 || trustProxy > 2)
  )
    throw new Error("Invalid trusted proxy configuration");
  for (const key of ["MAIL_FROM", "RESEND_API_KEY", "OPENROUTER_API_KEY"])
    if (env[key] && /[\r\n]/.test(env[key]))
      throw new Error("Invalid server configuration");
  const model = env.OPENROUTER_MODEL || "openrouter/free";
  if (
    !/^[a-zA-Z0-9./:_-]{1,120}$/.test(model) ||
    (model !== "openrouter/free" && !model.endsWith(":free"))
  )
    throw new Error("Only free AI models are permitted.");
  return {
    production,
    origins: [...new Set(origins)],
    adminEmail,
    from: env.MAIL_FROM || "Portfolio <contact@contact.shalomk.me>",
    resendKey: env.RESEND_API_KEY,
    aiKey: env.OPENROUTER_API_KEY,
    model,
    trustProxy,
  };
}

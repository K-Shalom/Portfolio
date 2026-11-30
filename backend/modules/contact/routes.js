import { createHash } from "node:crypto";
import { contact } from "../../../security/validation.js";
import { fail, escapeHtml } from "../../../security/controls.js";
import { asyncRoute } from "../../middleware/asyncRoute.js";
export function registerContact(app, { config, sendMail, rate, take, now }) {
  const duplicates = new Map();
  app.post(
    "/api/send-email",
    rate("contact", 3, 900000),
    asyncRoute(async (req, res) => {
      const fields = contact(req.body);
      for (const [key, until] of duplicates)
        if (until <= now()) duplicates.delete(key);
      const fingerprint = createHash("sha256")
        .update(JSON.stringify(fields))
        .digest("hex");
      if (duplicates.has(fingerprint))
        fail(429, "Message already submitted. Please wait.");
      take("contact-global", 30, 3600000);
      duplicates.set(fingerprint, now() + 900000);
      try {
        await sendMail({
          from: config.from,
          to: config.adminEmail,
          replyTo: fields.email,
          subject: "[Portfolio Contact] " + fields.subject,
          text: fields.message,
          html:
            "<p><strong>Name:</strong> " +
            escapeHtml(fields.name) +
            "</p><p><strong>Email:</strong> " +
            escapeHtml(fields.email) +
            "</p><p>" +
            escapeHtml(fields.message).replace(/\n/g, "<br/>") +
            "</p>",
        });
      } catch {
        duplicates.delete(fingerprint);
        fail(503, "Message delivery is temporarily unavailable.");
      }
      res.json({ success: true });
    }),
  );
}

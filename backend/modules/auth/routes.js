import { object, text } from "../../../security/validation.js";
import { fail } from "../../../security/controls.js";
import { asyncRoute } from "../../middleware/asyncRoute.js";
export function registerAuth(app, { auth, rate, take }) {
  app.post(
    "/api/request-admin-code",
    rate("otp-request", 5, 900000),
    asyncRoute(async (req, res) => {
      object(req.body, []);
      take("otp-mail-global", 10, 3600000);
      res.json(await auth.request());
    }),
  );
  app.post(
    "/api/verify-admin-code",
    rate("otp-verify", 10, 900000),
    (req, res) => {
      object(req.body, ["code"]);
      const code = text(req.body.code, 6, true);
      if (!/^\d{6}$/.test(code)) fail(401, "Invalid or expired sign-in code.");
      res.json(auth.verify(code));
    },
  );
  app.get("/api/admin-session", auth.require, (req, res) =>
    res.json({ success: true, expiresAt: req.adminSession.expires }),
  );
  app.post("/api/logout", auth.require, (req, res) => {
    object(req.body, []);
    auth.logout(req);
    res.json({ success: true });
  });
}

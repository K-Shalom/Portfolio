import { Resend } from "resend";
export function mailService(config, supplied) {
  if (supplied) return supplied;
  const resend = config.resendKey ? new Resend(config.resendKey) : null;
  return async (payload) => {
    if (!resend) throw new Error("Mail unavailable");
    const result = await resend.emails.send(payload);
    if (result.error) throw new Error("Mail unavailable");
  };
}

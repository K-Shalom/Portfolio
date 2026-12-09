import { HttpError } from "../../security/controls.js";
// No provider errors, stack traces, passcodes, tokens or request bodies enter logs/responses.
export function apiError(error, _req, res, _next) {
  void _next;
  const unavailable =
    /^(08|53|57)/.test(error.code || "") ||
    ["ECONNREFUSED", "ECONNRESET", "ETIMEDOUT"].includes(error.code);
  const status =
    error instanceof HttpError
      ? error.status
      : error.code === "23505"
        ? 409
        : unavailable
          ? 503
          : error.type === "entity.too.large"
            ? 413
            : error instanceof SyntaxError && error.status === 400
              ? 400
              : 500;
  if (status === 429) res.set("Retry-After", "60");
  res
    .status(status)
    .json({
      success: false,
      error:
        error instanceof HttpError
          ? error.message
          : status === 413
            ? "Request payload too large."
            : status === 400
              ? "Invalid JSON payload."
              : "Request could not be completed.",
    });
}

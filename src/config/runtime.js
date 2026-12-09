// Cloudflare non-production branch builds are visual, read-only review previews.
// The secured local/staging application keeps its normal authenticated workflows.
export const reviewPreview = import.meta.env.VITE_REVIEW_PREVIEW === "true";

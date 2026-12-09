-- Additive singleton documents; existing collections and IDs are untouched.
CREATE TABLE portfolio.site_content (
  section text PRIMARY KEY CHECK (section IN ('profile', 'skills', 'journey')),
  document jsonb NOT NULL CHECK (jsonb_typeof(document) = 'object'),
  revision integer NOT NULL DEFAULT 1 CHECK (revision > 0),
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp()
);

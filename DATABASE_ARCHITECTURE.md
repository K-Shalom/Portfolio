# Phase 1A database architecture

## Professional content extension — December 8, 2026

Explicit migration002 adds portfolio.site_content(section PK allowlisted profile/skills/journey, document JSONB object, revision positive integer, updated_at). Existing four collection tables/order/counts and migration001 are unchanged. No startup migration/import. New backend requires001+002. Updates use revision-conditional SQL; first Save inserts only if absent, stale writes409. Runtime needs SELECT/INSERT/UPDATE only, no DELETE/DDL/migration writes. Public validated documents are immediately published on explicit admin Save; no draft/private fields belong here. Empty sections use explicit frontend defaults without claiming administrative persistence. Additive staging migration/grants verified; production not changed.

## Lab records reuse projects — December 8, 2026

Lab presentation uses additive project JSONB fields labEntry (boolean), labCategory (fixed taxonomy), codeLanguage/codeSnippet and lessonsLearned. Existing repository ordering, IDs, transactions, grants, migrations and backups unchanged. No new collection/table/startup import. Existing secured project CRUD manages entries; old records without labEntry are excluded from Lab but remain in the project archive. Synthetic rich-field API and isolated PostgreSQL CI fixture cover the extended payload.


## Additive case-study presentation fields — November 30, 2026

architectureNodes, scoringRules, eligibilityThreshold and case-study narrative/role fields use the existing project JSONB document and strict API allowlist. No table, privilege, import, schema migration or record changes. Old records need no backfill. Isolated API and PostgreSQL restart fixture covers the extended document. Historical recovery files remain untouched.


## Additive Projects CMS fields — November 30, 2026

Rich project metadata is stored losslessly in the existing JSONB document: repositories/documentation links, optional featuredOrder/developmentProgress, slug/type/summary, case-study text/lists, grouped technologies, screenshot metadata and SEO fields. These additions are explicitly type/bounds/nested-key validated at the authenticated API boundary; they do not add SQL generated columns or database-level constraints. Existing IDs, generated columns, position order and permissions are unchanged, and no migration/backfill/startup import is required. Omitted keys preserve old metadata; empty arrays clear structured content and null clears optional numeric fields. Legacy github/live remain supported. A synthetic isolated PostgreSQL test verifies restart persistence and restores the baseline by deleting only its newly created test record.

Neon-compatible PostgreSQL through official `pg`; no ORM or Phase 2 renovation. Normal server startup requires DATABASE_URL and an already migrated database. Startup never imports seeds, migrates schemas or falls back to a local JSON file. Explicit injected memory repositories exist only for the retained isolated Phase 1 tests. PostgreSQL errors produce generic API failures; failed writes never claim success.

## Schema and compatibility

Four independent relational collection tables in schema `portfolio`: projects, articles, certificates, events. Each has the original string `id` primary key, lossless JSONB `document`, monotonic identity `position`, operational `inserted_at` and nullable `updated_at`. The document retains exact API names, optional field presence, booleans, Unicode, lists, URLs and dates; JSON object key order is not semantically significant. All supported fields have typed generated columns (text, boolean, JSONB arrays) and type constraints. Publication defaults to true only for querying missing publication fields; exports do not invent a `published` property. No historical creation dates are fabricated. `inserted_at` records database insertion, not original authorship.

Projects: title, description, cover_image, tags, languages, categories, github, live, featured, published. Articles: title, summary, content, cover_image, date, read_time, tags, author, link, published. Certificates: title, issuer, issue_date, credential_id, credential_url, cover_image, category, skills, verified, published. Events: title, organization, location, date, role, cover_image, description, highlights, category, published. API responses are the original JSON documents, not snake_case column projections. Dates remain validated ISO date text; certificate issue months remain YYYY-MM, without fabricated days.

Each table has unique ID/order indexes and a partial index on descending position for published content. Lists use JSONB with array/string element constraints, maximum 30 entries. No extra tables for future features or artificial relationships between unrelated collections. Updates merge only server-validated writable keys atomically into one document; missing fields and extra stored metadata remain untouched. Deletes/updates return 404 when absent. Duplicate IDs conflict, not upsert. SQL values are parameterized; table names come only from a fixed four-item allowlist.

```mermaid
erDiagram
  PROJECTS {
    text id PK
    jsonb document
    bigint position UK
    boolean published
    boolean featured
    timestamptz inserted_at
    timestamptz updated_at
  }
  ARTICLES {
    text id PK
    jsonb document
    bigint position UK
    text date
    boolean published
    timestamptz inserted_at
    timestamptz updated_at
  }
  CERTIFICATES {
    text id PK
    jsonb document
    bigint position UK
    text issue_date
    boolean verified
    boolean published
    timestamptz inserted_at
    timestamptz updated_at
  }
  EVENTS {
    text id PK
    jsonb document
    bigint position UK
    text date
    boolean published
    timestamptz inserted_at
    timestamptz updated_at
  }
  SCHEMA_MIGRATIONS {
    text version PK
    text checksum
    timestamptz applied_at
  }
```

## Connection/security limits

DATABASE_URL is backend-only. Remote connections explicitly require TLS certificate/hostname verification; SSL query parameters cannot override the driver's verified SSL object. Unsupported URL options rejected, and errors never print URLs. Plain PostgreSQL is allowed only on loopback outside production. Pool max defaults 3 (allowed 1–10); connection wait 10 seconds (max 30), idle timeout 10 seconds (max 60), statement timeout 10 seconds, query timeout 12 seconds, idle transaction timeout 15 seconds. Pool error events are handled without logging connection details. SIGTERM/SIGINT stop HTTP, drain/close pool and Vite; remaining HTTP connections close after 10 seconds. Single backend process remains required for current OTP/session/rate state.

No DATABASE_URL_DIRECT required: migrations use transaction-scoped locks and no session-level features. Use Neon's pooled connection for the app; a direct connection can be supplied as DATABASE_URL for a manual migration/export when appropriate. The CLI additionally requires explicit DATABASE_TARGET and independently checked remote host/database name. These guards prevent common operator mistakes, not misuse by someone already holding production credentials. Isolation ultimately requires separate projects/roles and keeping production credentials out of staging.

Neon and Render can idle; allow cold starts, show accurate network failures and retry manually. Do not issue artificial keep-alives. Health performs one indexed count query, including all four tables in one snapshot. Assistant selects published projects through the repository; no drafts/credentials are passed to providers.

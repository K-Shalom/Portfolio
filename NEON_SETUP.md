# Owner-guided Neon staging setup

Scope: manual setup of a new Free project and isolated staging only. No Render/Cloudflare configuration, production import/cutover, credential rotation or PR merge. No existing production data is copied. Real connection strings never belong in this guide, Git, chat or VITE variables.

## 1. Project and branches

In Neon Console create `shalom-portfolio` on **Free**, PostgreSQL 17, AWS Oregon (`aws-us-west-2`) if offered for your account. Stay within Free quotas; do not enable paid upgrades, protected-branch paid features or unrelated backend products. See STAGING_TEST_REPORT.md for published allowances and caveats.

Keep the initial root branch named `production` (or rename a new empty default `main` branch to `production`). This name only reserves the future destination; do not connect it to Render, import data, create application production credentials or run migrations there now. Confirm it has no existing application/private data.

Create `staging` from that empty branch, choosing **Schema only** where available. Neon copies roles/schema as well as data when using a regular data branch, so branch creation is not credential isolation by itself. Create the staging roles below AFTER making the staging branch; do not reuse the default project-owner credentials in application/test files. Do not later reset/recreate staging from a populated production branch. A separate project is an alternative if schema-only creation is unavailable or owner requires an entirely separate administrative boundary; report that before changing the chosen layout.

Select **staging** and add database `portfolio_db` using its Databases page. The future production branch can remain empty. Every remaining SQL/editor/connect selection in this guide must show **staging**.

## 2. Roles (staging only)

Neon documents that normal Console-created roles inherit broad neon_superuser privileges. Use staging SQL Editor for limited roles instead, as the existing project owner. These commands contain no passwords and apply only to NEW roles; do not rerun them blindly if names already exist.

```sql
CREATE ROLE portfolio_staging_migrator
  LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
CREATE ROLE portfolio_staging_app
  LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
CREATE ROLE portfolio_staging_test
  LOGIN NOINHERIT NOSUPERUSER CREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
GRANT CONNECT, CREATE ON DATABASE portfolio_db TO portfolio_staging_migrator;
GRANT CONNECT ON DATABASE portfolio_db TO portfolio_staging_app;
```

The test role's CREATEDB is intentionally limited to the staging branch/endpoint: integration tests create uniquely named disposable databases and drop only those they created. It is never a runtime role. In the staging SQL Editor execute the next statement separately (CREATE DATABASE cannot run inside a transaction):

```sql
CREATE DATABASE portfolio_integration_test OWNER portfolio_staging_test;
```

For each newly created staging role, use **staging → Roles → role menu → Reset password** to assign its INITIAL generated password. This does not rotate an existing production credential. Copy each full connection string directly from Connect into the appropriate ignored local file. Do not post values or screenshots with unmasked strings. Keep project-owner credentials in the owner-controlled secret store, not the application files. Newly created roles without passwords cannot authenticate until you complete this step.

If SQL-created roles do not appear in the Console-managed role list, follow
NEON_PASSWORD_CHECK.md to verify their EXISTING initial passwords with psql and
construct URIs locally. Do not reset/recreate an existing role merely because the
Console list omits it. That path resolved the owner's staging setup in this phase.

## 3. Exact local files

Credential-free templates are created in the repository root and confirmed Git-ignored:

| File | DATABASE_URL / purpose |
| --- | --- |
| `.env.local` | **staging**, `portfolio_db`, `portfolio_staging_app`, pooled endpoint |
| `.env.neon-staging-migrate.local` | **staging**, `portfolio_db`, `portfolio_staging_migrator`; pooled or direct endpoint |
| `.env.neon-staging-test.local` | TEST_DATABASE_URL for **staging**, `portfolio_integration_test`, `portfolio_staging_test`, **direct** endpoint |

All paths are under `C:\xampp\htdocs\Portfolio`. Edit locally in VS Code. Place the complete Neon connection string after DATABASE_URL= (TEST_DATABASE_URL= in the test file). Use Neon-generated URL encoding; retain `sslmode=require` or `sslmode=verify-full` and optional `channel_binding=require`. The driver enforces verified TLS for every remote host. Never use VITE_DATABASE_URL or disable certificate checks. DATABASE_URL_DIRECT is not needed.

For runtime/migration files set DATABASE_EXPECTED_HOST to the hostname from that SAME staging connection URL and DATABASE_EXPECTED_NAME=portfolio_db. Pooled and direct hosts differ, so do not mix them. Keep DATABASE_TARGET=staging. Test file uses TEST_DATABASE_TARGET=staging and TEST_DATABASE_EXPECTED_HOST matching its direct staging host. No production connection string is needed anywhere locally.

Git verification commands reveal filenames only:

```text
git check-ignore .env.local .env.neon-staging-migrate.local .env.neon-staging-test.local
```

Leave NODE_ENV unset in shared local Vite environment files; a development override
also changes production bundle optimization. Hosting supplies production mode at
runtime. Local backend configuration defaults to development without the override.

Do not use Get-Content, cat, echo, screenshots or terminal history to share these files. Owner-only NTFS permissions are recommended; POSIX mode flags alone are not an NTFS ACL. Node --env-file loads values without printing them. Avoid conflicting pre-existing shell DATABASE_URL variables because shell variables take precedence over env-file values.

## 4. Migration and runtime grants

After saving the files, tell Codex only that setup is ready and the file paths. Codex will first verify redacted destination identity and staging-only roles, then perform the authorized staging migration/seed/verification tests. Do not execute production CLI flags. Migrate using the migrator file, never the runtime app file:

```text
node --env-file=.env.neon-staging-migrate.local scripts/database-cli.js migrate --apply
node --env-file=.env.neon-staging-migrate.local scripts/database-cli.js import data_store.json --dry-run
node --env-file=.env.neon-staging-migrate.local scripts/database-cli.js import data_store.json --apply
node --env-file=.env.neon-staging-migrate.local scripts/database-cli.js verify data_store.json
```

After schema creation, run the following as owner/migrator in staging portfolio_db, then verify grants before application startup:

```sql
GRANT USAGE ON SCHEMA portfolio TO portfolio_staging_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON
  portfolio.projects, portfolio.articles, portfolio.certificates, portfolio.events
  TO portfolio_staging_app;
GRANT SELECT ON portfolio.schema_migrations TO portfolio_staging_app;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA portfolio TO portfolio_staging_app;
```

Do not grant schema CREATE, migration-table writes, CREATEDB, CREATEROLE or neon_superuser membership to the app role. Tables are created/owned by the migrator. Future migration tables require explicit reviewed grants rather than blanket privileges. Staging integration tests use their separate test database/role; they do not delete/overwrite the main staging dataset.

```text
node --env-file=.env.neon-staging-test.local --test tests/database/*.test.js
node --env-file=.env.local server.js
```

Remote test guards require the exact approved staging host, dedicated test role/database and explicit staging designation. They are not proof of Neon branch identity by themselves; owner confirms branch endpoints in Connect before sharing readiness. The test role must not exist with matching credentials on production. Normal app startup uses only the app role. Keep email/AI mocked for browser tests; no real sends/paid requests are authorized. Production roles, URLs and grants are a later separately approved procedure, with distinct names/passwords and a verified live backup.

Sources checked November 28, 2026: [Neon roles](https://neon.com/docs/manage/roles), [Neon branches](https://neon.com/docs/manage/branches), [Connect](https://neon.com/docs/connect/connect-from-any-app). No account changes were performed by Codex to create these instructions.

# Owner-guided Neon setup

## Production proposal — DO NOT EXECUTE before separate approval

Owner accepted the reconstructed 19-record migration source; production resources, initial role credentials, settings and migration execution are NOT authorized yet. This section prepares exact future steps only. Existing staging instructions below remain staging-only; do not overwrite their files/roles or reuse staging passwords. No production role/password/project was created to prepare this guide.

### Project/database and identity

After approval, owner confirms actual Neon Free account/project/storage/compute/branch allowances and creates a separate empty Free project (suggestion shalom-portfolio-production), PostgreSQL 17 and Oregon if available. No billing card/upgrade/paid protection/retention/snapshot/other products. Use its production branch and database portfolio_db owned by the existing project owner; choose separate project rather than branching populated staging/production data or credentials. If Free account limits prevent it, STOP and propose an isolated empty branch within allowances, explicitly reviewing copied-role/isolation implications first.

In Connect independently record project, branch, database, pooled app hostname and direct migration hostname. Do not infer production from the database name (staging also uses portfolio_db). In SQL Editor confirm selected production project/branch/portfolio_db. Commands below apply ONLY to a NEW approved dedicated DB, never staging/shared DBs. Inspect existing role names first; if they exist, do not drop/reset/recreate them blindly.

### SQL as project owner in the new production database

```sql
SELECT current_database(), current_user;
SELECT datname, pg_get_userbyid(datdba) AS owner
FROM pg_database WHERE datname = current_database();
CREATE ROLE portfolio_production_migrator
  LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
CREATE ROLE portfolio_production_app
  LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
REVOKE ALL ON DATABASE portfolio_db FROM PUBLIC;
REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT CONNECT, CREATE ON DATABASE portfolio_db TO portfolio_production_migrator;
GRANT CONNECT ON DATABASE portfolio_db TO portfolio_production_app;
```

The owner retains database ownership; first confirm current_database()=portfolio_db and its owner is the selected project owner, NOT the application/migrator role. Stop on a different/shared destination. The migrator can create the application schema but cannot create databases/roles. PUBLIC revocation in this NEW isolated DB prevents implicit app CREATE/TEMP privileges. No test/CREATEDB role is created in production. SQL-created roles avoid the broad neon_superuser membership of ordinary Console/API-created roles; verify membership rather than assuming it. [Neon role behavior](https://neon.com/docs/manage/roles).

Owner assigns INITIAL passwords only after credential-creation approval, using psql as the existing project owner with verified TLS and an interactive existing-owner password prompt. SQL-created roles need not appear in the Console list. Example parameters contain NO password:

```text
psql -X -W "host=VERIFIED_DIRECT_HOST dbname=portfolio_db user=EXISTING_PROJECT_OWNER sslmode=verify-full sslrootcert=PATH_TO_TRUSTED_CA_FILE"
```

Neon-specific correction verified December9: do NOT use the psql password meta-command to initialize these roles. It hashes passwords on the client, which Neon rejects with "Neon only supports being given plaintext passwords". A Console reset can also fail when a SQL-created role has no password yet. Use a reviewed owner-operated client with a masked prompt that submits supported ALTER ROLE with an escaped plaintext password over certificate-verified TLS, without writing passwords into SQL history, command arguments, chat or logs. The ignored local initialize-production-passwords helper implements this for the independently verified existing production endpoint/roles and refuses a migrated application schema; it is an operator-local setup tool, not a fresh-clone dependency or a reusable post-migration reset tool. Never recreate roles to bypass this limitation. See [Neon role/password documentation](https://neon.com/docs/manage/roles).

### Ignored local configuration — prepare only after approval

Use distinct files C:\xampp\htdocs\Portfolio\.env.neon-production-migrate.local and .env.neon-production-app.local. They are already covered by .gitignore patterns; verify each is ignored/untracked before entering secrets. Do not overwrite .env.local or the three staging files. Do not place the project-owner URL on Render/in tests/builds.

Both file templates use these supported names only (placeholders, NOT real credentials):

```dotenv
NODE_ENV=production
DATABASE_URL=postgresql://ROLE:PERCENT_ENCODED_PASSWORD@VERIFIED_HOST/portfolio_db?sslmode=verify-full&channel_binding=require
DATABASE_TARGET=production
DATABASE_EXPECTED_HOST=VERIFIED_HOST
DATABASE_EXPECTED_NAME=portfolio_db
DATABASE_POOL_MAX=3
DATABASE_CONNECTION_TIMEOUT_MS=10000
DATABASE_IDLE_TIMEOUT_MS=10000
```

Migrator file: ROLE=portfolio_production_migrator, VERIFIED_HOST=independently selected direct production host. App file: ROLE=portfolio_production_app, pooled production host (usually -pooler). Owner constructs the full URI locally in a trusted editor with reserved password characters correctly percent-encoded, never pastes it into chat/terminal arguments. Test each selected role with psql -W and verified TLS; do not reset/recreate a role merely because Connect does not list it. Existing set-staging-uri.ps1 is hardcoded for STAGING and must not be used to populate production files. DATABASE_URL_DIRECT is not supported/needed.

DATABASE_TARGET/EXPECTED_* are CLI identity guards, NOT normal server runtime validation. Before Render configuration, independently verify its runtime URL actually selects the approved production app role/pooled host/database. Separate project and unique passwords provide isolation; branch names alone do not. Staging test commands must never load these files.

Inside a future approved window ONLY, use a new dedicated shell with no conflicting inherited DATABASE_* values. Inspect destination identity without printing URLs/passwords, then set the execution gate temporarily and run the reviewed CLI:

```powershell
$finalDataJson='REPLACE_WITH_VERIFIED_PRIVATE_FINAL_DATA_PATH'
if (!(Test-Path -LiteralPath $finalDataJson -PathType Leaf)) { throw 'Final source must be verified first.' }
$env:ALLOW_PRODUCTION_DATABASE='I_HAVE_OWNER_APPROVAL'
try {
  node --env-file=.env.neon-production-migrate.local scripts/database-cli.js migrate --apply
  if ($LASTEXITCODE -ne 0) { throw 'Migration failed; stop.' }
  node --env-file=.env.neon-production-migrate.local scripts/database-cli.js import $finalDataJson --dry-run
  if ($LASTEXITCODE -ne 0) { throw 'Import assessment failed; stop.' }
  node --env-file=.env.neon-production-migrate.local scripts/database-cli.js import $finalDataJson --apply
  if ($LASTEXITCODE -ne 0) { throw 'Import failed; stop.' }
  node --env-file=.env.neon-production-migrate.local scripts/database-cli.js verify $finalDataJson
  if ($LASTEXITCODE -ne 0) { throw 'Verification failed; stop.' }
} finally { Remove-Item Env:\ALLOW_PRODUCTION_DATABASE -ErrorAction SilentlyContinue }
# Apply/verify runtime grants below before ANY backend traffic.
```

The flag is an execution guard, never authorization by itself; do not set it now or permanently in templates. If a command fails, stop dependent steps and clear the temporary flag. Shell environment values override --env-file values; independently check selected production host/name/role/target rather than trusting filenames. Import into an empty DB only; preserve nonempty conflict refusal, no truncate/upsert. Final accepted source may differ only after explicit reconciliation of new changes. Review schema/hash, all fields/IDs/count/order/digest and repeated-import no-op before runtime traffic. None of these production commands were executed here.

### Grants after migrator applies schema (owner or migrator)

```sql
GRANT USAGE ON SCHEMA portfolio TO portfolio_production_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON
  portfolio.projects, portfolio.articles, portfolio.certificates, portfolio.events
  TO portfolio_production_app;
GRANT SELECT ON portfolio.schema_migrations TO portfolio_production_app;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA portfolio TO portfolio_production_app;
```

No schema CREATE, migration writes/TRUNCATE, blanket table/default privileges, role membership or administrative attributes for runtime. Future migrations explicitly grant only new required objects, not all future tables. Verify as owner, then authenticate the runtime role itself with psql -W before live traffic:

```sql
SELECT rolname, rolcanlogin, rolinherit, rolcreatedb, rolcreaterole,
       rolsuper, rolreplication, rolbypassrls
FROM pg_roles WHERE rolname IN ('portfolio_production_app','portfolio_production_migrator');
SELECT has_database_privilege('portfolio_production_app','portfolio_db','CREATE') AS db_create,
       has_database_privilege('portfolio_production_app','portfolio_db','TEMPORARY') AS db_temp,
       has_schema_privilege('portfolio_production_app','portfolio','USAGE') AS schema_usage,
       has_schema_privilege('portfolio_production_app','portfolio','CREATE') AS schema_create,
       has_schema_privilege('portfolio_production_app','public','CREATE') AS public_create,
       has_table_privilege('portfolio_production_app','portfolio.schema_migrations','SELECT') AS migration_read,
       has_table_privilege('portfolio_production_app','portfolio.schema_migrations','INSERT,UPDATE,DELETE,TRUNCATE') AS migration_write,
       pg_has_role('portfolio_production_app','neon_superuser','MEMBER') AS neon_admin,
       pg_has_role('portfolio_production_app','portfolio_production_migrator','MEMBER') AS migrator_member;
SELECT t.name, p.privilege,
       has_table_privilege('portfolio_production_app','portfolio.' || t.name,p.privilege) AS allowed
FROM (VALUES ('projects'),('articles'),('certificates'),('events')) AS t(name)
CROSS JOIN (VALUES ('SELECT'),('INSERT'),('UPDATE'),('DELETE')) AS p(privilege);
SELECT has_sequence_privilege('portfolio_production_app',
       pg_get_serial_sequence('portfolio.' || name,'position'),'USAGE') AS allowed
FROM (VALUES ('projects'),('articles'),('certificates'),('events')) AS t(name);
```

Expected: LOGIN true, all other listed app role flags false; schema_usage/migration_read and every listed CRUD/sequence check true; DB CREATE/TEMP, schema/public CREATE, migration_write, neon_admin and migrator_member false. Runtime connection must also verify TLS, current_user=portfolio_production_app and current_database()=portfolio_db. These are proposed checks, NOT recorded production pass results. Keep owner/migrator secrets offline and runtime only on approved Render service. Export later with the app file and CLI production guard into a NEW private directory; do not require runtime DDL rights to back up documents.

## Existing staging setup (preserved reference)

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

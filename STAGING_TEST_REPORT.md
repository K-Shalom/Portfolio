# Phase 1A staging and verification report

Status: Neon staging schema/import, roles/TLS and real integration/restore checks verified; final browser/delivery work remains in progress. The owner created the Neon project/roles and supplied ignored local credentials. A separately hosted secured staging backend is still unavailable. Earlier setup instructions remain below as a reference. No paid resources, accounts, credentials or production configuration created/changed. Existing frontend Preview is not a secured backend deployment. Do not claim hosted integration or browser success based on build/HTTP checks.

## Owner setup: Neon (not executed)

1. Create/sign into Neon yourself and remain on **Free** with no billing upgrade or automatic paid upgrade. Project suggestion: `shalom-portfolio-staging`; database `portfolio_db`. Reserve `shalom-portfolio` for future production approval. Separate projects and independently scoped credentials are preferable to copying a production branch, which may copy private data. Do not put production credentials in staging.
2. Published Postgres region AWS US West (Oregon), `aws-us-west-2`, aligns with Render Oregon. Confirm it is offered for your Free account in the creation UI before provisioning; actual account availability is unverified. If absent, stop and report available regions before choosing one. Do not enable unrelated Auth/AI Gateway/Object Storage products.
3. Create only the isolated development project/role/database when ready. Save the pooled TLS connection string directly into ignored `.env.local`, never chat or a committed file. Configure DATABASE_TARGET=staging and independent expected host/name checks. Retain certificate verification; never use rejectUnauthorized:false. Use pool max 3; no DATABASE_URL_DIRECT required by these scripts.
4. Apply schema, validate/dry-run/import repository seed and verify 19 records. Repository seed is allowed for isolated testing only. Use mock mail/AI locally. Hosted test mail/AI require separate approved controlled providers; no real sends/paid requests are authorized.

Provider facts checked November 28, 2026: [pricing](https://neon.com/pricing) advertises Free $0, no card required, 100 projects, 100 CU-hours/project/month and 1 GB storage/project. [plans](https://neon.com/docs/introduction/plans) lists 10 included branches/project, 5 GB public network transfer/project, free instant restore up to 6 hours capped at 1 GB change history. Scheduled backups require paid plans; one manual snapshot allowance is listed, with snapshot storage billing described separately, so do not create snapshots/enable paid retention without verifying Free account behavior. Some older provider pages/search excerpts still mention 0.5 GB; use the actual Free console limits at provisioning time. Free usage exhaustion can suspend compute; do not authorize an upgrade merely to export data. Keep independent logical backups.

[Regions](https://neon.com/docs/introduction/regions) lists Oregon Postgres. [Pooling](https://neon.com/docs/connect/connection-pooling) supports up to 10,000 pooler client connections; this is not concurrent-query capacity. Direct limits vary by compute. The local max-3 pool remains deliberately far below advertised ceilings. Idle suspension/cold starts are expected; no synthetic keep-alives.

## Staging options and isolation

No new hosted backend is provisioned. A separate Render Free web service may be possible within account quotas, but availability, remaining free hours/build/network budgets and provider terms must be checked before creation. Additional paid compute is not authorized. Local PostgreSQL plus local actual frontend is the no-hosted-resource alternative. Any hosted staging setup must use only its staging DB role, synthetic/seed records, independent provider substitutes and exact staging frontend origins. Production DB names/roles/secrets must be inaccessible to that service; verify grants from both roles and attempt a safe denied connection with owner-approved staging credentials. Never attempt a production write to demonstrate isolation.

VITE_API_BASE_URL is public, not a secret. The build validates an exact HTTPS API origin (loopback HTTP allowed for local tests) and generates connect-src for that same origin in dist/_headers. Production public/_headers remains unchanged. Never add wildcard production CORS/CSP. A standalone secured staging API must explicitly allow the final preview origin; local builds may use a same-machine localhost API. No production Render allowlist is widened for staging.

## Required browser checklist (record actual results, not assumptions)

| Flow | Expected result | Status |
| --- | --- | --- |
| Homepage/projects/articles/certificates/events | Existing content and order, details/navigation usable | Pending |
| OTP login | Controlled mock delivery; correct code succeeds; wrong/reused/expired codes fail | Pending |
| CMS four collections | Create/edit/delete synthetic records only; verified/author/category/publication metadata preserved; failed writes do not show saved | Pending |
| Draft access | Hidden publicly; authenticated draft read succeeds; anonymous mutation rejected | Pending |
| Logout | Server token rejected afterwards; simulated network failure says revocation unconfirmed while clearing local session | Pending |
| Session expiry/reload | Requires reauthentication; no token/draft browser-storage cache | Pending |
| Contact | Mock receipt only; invalid/duplicate/oversized requests rejected; no real email | Pending |
| Assistant | Mock response/local fallback, no paid calls or private/draft data access | Pending |
| Themes/responsive navigation | Light/dark and narrow/wide layouts remain usable, keyboard access intact | Pending |
| Console/network | No CSP/CORS/uncaught errors, no provider/DB credentials in requests or assets | Pending |
| Restart | Created staging record survives backend restart; prior session is invalidated | Pending |

Automated and browser execution evidence will be appended after the actual checks. If browser control fails, these remain open operator checks. The automated API suite does not establish a browser pass.

## Neon staging execution — verified latest checkpoint
Initial credential failures above are historical and resolved by owner-entered existing passwords. All three SELECT-only preflights now PASS: expected hosts/files, verified TLS/authentication, limited role flags. Staging schema migration applied; 19 seed records imported (9/3/4/3), canonical SHA-256 cea8bec306fddf86df99f745e4b762fd15a157536d9175d53ddd29e1a1c900c1. Identical repeat import: inserted 0, unchanged 19, conflicts 0. Runtime grants verified for all four collections; schema CREATE false and migration-table write false. Export timestamp 2026-11-28T14:56:21.148Z, raw SHA-256 33b5c8e8baec34a3c06804be5ecdec897d07eccb1a1dca441ad42e7c2de5a30f, canonical digest as above; private export directory is reported separately, not committed.

Neon integration suite PASS: 8 tests including parent, real independent disposable staging databases created/cleaned by the staging test role. Tests cover migration repeat/hash drift, exact seed round-trip, conflict refusal, duplicates, SQL transaction rollback, later-collection import failure/clean retry, all API CRUD/draft/auth/schema/SQL-literal cases, API instance restart, checksummed backup/restore and safe outage behavior. These are real Neon tests, not mocked persistence. Hosted staging backend remains unavailable; local browser fixture can use the actual limited Neon app role with mock providers. The final browser matrix and final checks will be recorded below after execution.

## Final staging execution evidence
- Core/security: 20 PASS. Real Neon integration: 8 PASS including parent; actual exported staging backup restored into a fresh isolated database and exact digest/count comparison passed.
- Limited app-role API: all four collection create/edit/delete, drafts/auth/unknown fields, mock contact/AI, logout revocation PASS. Browser-created project/article edits survived a complete backend process restart. Exact synthetic IDs cleaned up; original seed dataset unchanged at 9/3/4/3 with canonical SHA-256 cea8bec306fddf86df99f745e4b762fd15a157536d9175d53ddd29e1a1c900c1.
- Actual Neon frontend browser: homepage/data load, mock-inbox OTP sign-in and project creation PASS. Browser control timed out during the subsequent project edit/article sequence; DB proves edits persisted, but UI confirmation is not claimed. Earlier local PostgreSQL browser CRUD/theme/navigation/contact/logout evidence remains separate. The table above is the full remaining manual matrix, not a statement that every row passed remotely.
- Clean install: initial npm ci PASS; final retry Windows lock resolved by stopping fixture, network retries avoided with successful npm ci --offline --no-audit. Online audit separately reports zero known vulnerabilities. Build/bundle scan PASS; full lint baseline three Timeline.jsx errors only and lint:phase1 PASS.
- No hosted backend provisioned, no production DB connection/deployment, no real mail/AI charges. Owner Neon account plan/quotas should remain Free; no billing upgrade performed. Remaining browser matrix and hosted cross-origin verification are release prerequisites, not silently checked off. Local mock fixture stopped after tests.

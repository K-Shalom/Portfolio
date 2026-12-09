# Data preservation and recovery

## Verified production release — December 9, 2026 (authoritative latest)

Phase1 security and Phase1A PostgreSQL production release COMPLETE. PR5 merged583f2b046ec83414b62853787e177fb8483a9a7e, PR4 mergedbd47de1a3a5e0f155a49393d918b7f9c1ccd6520, PR3 merged97af2e709f94be8b4760e15b62ea23edbfb345cd, after current-head checks/mandatory requirements; no bypass or independent approval fabricated. Runtime main97af2e7 deployed backend-first to Render dep-dccrupflot8c73a32e50, then Cloudflare Production f81897ee-7631-45e4-8fb1-33b3307c3e3e. Both custom domains HTTPS200 with matching new assets/CSP/HSTS. Local main synchronized before creating this verification branch. No paid resources, DNS changes or repeat migrations.

Production API PASS: owner-code OTP login, all four collections synthetic draft CRUD, metadata preservation, unknown-field rejection, draft isolation, logout/token revocation, exact CORS/preflight and protected routes. Only exact synthetic IDs removed. Browser www PASS: current RP Smart Attendance fetched after Retry, case-study/repositories, light/dark switching, Work navigation, assistant contact knowledge answer, contact-form success feedback and mobile390 menu/navigation/no horizontal overflow. Captured console warnings/errors: none. Initial API refresh timed out to the explicitly labeled snapshot; Retry succeeded. Render Free cold-start latency remains. Mail API/UI acceptance does not prove mailbox receipt.

Accepted API-reconstructed19 retained privately and in its existing verified encrypted archive. Release18 (projects8/articles3/certificates4/events3) preserves owner-confirmed jasjas deletion and attendance edit; all3 professional-content sections/revisions intact. NEW consistent post-release backup under private production-release root, raw/canonical/site hashes checked; reloaded collection hash and collection/site parity PASS. Canonical SHA256 a4d0f8920299a8cc09dec055853549a7ee117e8a0bc1493def3965ba997b1a05. No synthetic records remain. Original backups never overwritten. New snapshot is private plaintext; its encryption and off-device copy remain owner follow-ups. Original-file completeness/no-freeze risks remain accepted, not erased.

Old browser OpenRouter key matched to revoked provider entry; saved Cloudflare legacy VITE provider secrets removed. Restricted DB app role/TLS, server-only mail, TRUST_PROXY_HOPS=1 and health path /api/health verified. OPENROUTER_API_KEY absent: portfolio knowledge/local fallback works; real remote AI not configured. Two local-only proxy security regression tests added, no runtime/dependency changes.

Actual production browser OTP/CMS-editor flows, natural session expiry, new tablet/keyboard sweep and delivered-message email-client checks were not repeated or claimed passed. Prior isolated staging/API evidence remains environment-specific. At this documentation checkpoint CF automatic production Disabled and Render Off pending final review/synchronization/queue check; report final restored settings in completion response without recursive tracker commits. Older pending/open/suspension paragraphs below are historical. Next: remaining practical modular/design/content work, without repeating PostgreSQL or claiming later phases complete.

## CMS site-content backup extension — December 8, 2026

Database export now reads the four collections and site_content in ONE repeatable-read read-only transaction. Exclusive backups contain data.json, site-content.json and manifest.json with separate SHA256/counts. Legacy pre002 databases export an empty sections bundle. Existing originals are never overwritten; backups must remain outside Git/webroot. This does not change the accepted historical encrypted recovery archive.

For a fresh isolated recovery target: migrate001+002, import data.json using existing dry-run/apply commands, then run `node scripts/database-cli.js import-site <backup-directory>/site-content.json --dry-run` and `--apply` with the independently verified target environment. The latter requires its adjacent manifest/hash, validates all sections and refuses nonempty differing content; identical content is a no-op. Verify BOTH legacy records and site documents/revisions before exposing any restored target. The two explicit imports are separate transactions: do not route traffic until both succeed. Never restore over a running production database. Local disposable PostgreSQL rehearsal verified both; no production restore occurred.

## Owner acceptance — RESOLVED, November 28, 2026

Owner explicitly accepts the API-reconstructed dataset as production migration source for the 19 verified API-visible records, subject to final reconciliation, acknowledging inaccessible original-file fields, previously lost ephemeral history, no original-file backup, no enforceable legacy freeze and capture-to-cutover writes. This replaces the strict original-file requirement for this migration. Do not request this decision again.

API-visible recovery VERIFIED; migration source ACCEPTED; original-file completeness NOT ESTABLISHED; legacy freeze NOT ESTABLISHED; residual risks ACKNOWLEDGED; production provisioning/settings/credentials/merge/deploy NOT AUTHORIZED. The accepted risk is not a claim that data cannot be lost or permission to discard new changes. No support contact/upgrade is part of this plan.

## Retained evidence and current verification

Private recovery root: C:\Users\Shalom\PortfolioBackups\phase1a-api-recovery-a1de146b02ca46438ae6a7b32c888a44 . It is outside Git AND the XAMPP web root, with owner/SYSTEM-only NTFS access. All eight raw capture hashes, API-reconstructed data/manifest, comparison/restore evidence and retained rehearsal export were rechecked and remain valid. No overwrite/recapture/repeated restore needed. Older private backups remain untouched.

Accepted data: 9 projects / 3 articles / 4 certificates / 3 events, original IDs/all available fields/ordering preserved. Canonical SHA-256 cea8bec306fddf86df99f745e4b762fd15a157536d9175d53ddd29e1a1c900c1; reconstructed data.json raw SHA-256 65db2d219dc8b0702721b73e566d3e427154159ae55bf0eee53e71a4abbfaa40, manifest time 2026-11-28T16:20:12.927Z. See PRODUCTION_DATA_RECONCILIATION.md for exact endpoint hashes/times/limits.

Earlier staging export 2026-11-28T14:56:21.148Z remains outside Git with raw SHA-256 33b5c8e8baec34a3c06804be5ecdec897d07eccb1a1dca441ad42e7c2de5a30f and same canonical digest. Prior public snapshots 09:33 UTC were non-atomic; both fresh captures and repository/staging matched every available value. Neither seed nor endpoint responses are labeled original-file backups.

Neon rehearsal already passed: first import 19, repeat unchanged 19, all-field/export checksum equality; duplicate/conflict/tamper refusal and later-collection rollback tested. Disposable DBs cleaned; existing staging retained. These facts do not require another migration just to update release documentation.

## Encryption and retention

Restricted NTFS access is verified; encryption at rest is NOT established. The read-only local volume query was inaccessible; do not infer BitLocker protection. No encryption password/key was created under the current no-credential-creation boundary.

Owner-only local step: use an existing trusted free/open-source tool such as [7-Zip 7z AES-256](https://www.7-zip.org/7z.html), select encryption of filenames, and enter a strong owner-controlled passphrase interactively (never command line/chat/Git). Preserve the raw originals until a fresh extraction outside the web root passes ALL manifests/checksums. Retain an encrypted second local/offline copy on already available storage; no automatic cloud upload or paid backup product. Keep the decryption secret separately in owner-controlled storage. If the tool is unavailable, owner may install the official free release; no installation or encryption claimed here.

Suggested lightweight retention: last 7 daily / 4 weekly verified exports while editing, plus immutable accepted-source/final-cutover artifacts; adjust for local capacity without deleting the only good copy. Occasional isolated restore validates recoverability. See maintenance/recovery table in PHASE_1A_RELEASE_PLAN.md.

## Final read-only capture — prepared, NOT executed now

Run immediately before a future authorized import/backend switch, after publication controls/resources are ready, to minimize accepted race. Use a new private owner-only folder under USERPROFILE\PortfolioBackups, never the repository/web root or an existing backup directory. Record UTC start/end, source revision evidence and whether an approved freeze exists; otherwise explicitly note accepted NO-FREEZE risk.

Only GET these exact existing endpoints, no admin/contact/AI/health mutation route or temporary export endpoint:

| Collection | Endpoint |
| --- | --- |
| projects | https://portfolio-backend-dvn5.onrender.com/api/projects |
| articles | https://portfolio-backend-dvn5.onrender.com/api/articles |
| certificates | https://portfolio-backend-dvn5.onrender.com/api/certificates |
| events | https://portfolio-backend-dvn5.onrender.com/api/events |

Procedure:
1. Verify accepted data.json against its adjacent manifest via existing loadSource/validate tooling; retain originals. Create a NEW owner/SYSTEM restricted directory before network capture.
2. Fetch each response verbatim to a separate file without logging contents. Record endpoint, UTC response time, HTTP status, raw SHA-256, count and ordered IDs in a private capture manifest. Require HTTP 200 + valid JSON arrays; retain failure artifacts privately and stop on error. Do not follow a redirect to an unknown host or include credentials.
3. Combine the four arrays offline without normalization/field projection/default insertion. Retain raw responses plus combined JSON; validate supported types/IDs/fields before any DB write. If unknown/new fields fail validation, preserve them and reconcile explicitly instead of deleting them.
4. Use scripts/data-reconciliation.js compareDatasets against the accepted backup, previous captures, repository and current staging snapshot; keep detailed per-record field differences private. Compare every value, optional-field presence, IDs, arrays/collection ordering and canonical checksum, not only counts.
5. Repeat the four GET captures to a second NEW directory and compare. Matching captures are observation, not proof of freeze. If any record/field/order/count differs, STOP the dependent import/release, preserve both versions, reconcile new changes and report the new final candidate/hash before proceeding.
6. Once reconciled, use existing writeBackup outside Git to retain an exclusive new API-reconstructed data.json/manifest with explicit provenance and raw/canonical checksums. The accepted dataset is not an instruction to force the old checksum or overwrite a newer destination.
7. Recheck the final checksum immediately before import and use db CLI dry-run/apply/verify. Keep final-capture-to-switch interval short; if known new writes appear, stop and reconcile again. The owner acceptance already covers residual unobserved race; do not silently ignore known changes.
8. After approved cutover, full PostgreSQL export includes drafts consistently via read-only REPEATABLE READ. Preserve new records before rollback and protect retained files with owner-managed encryption.

Existing command building blocks (read-only/offline; real paths stay private):
~~~text
node scripts/database-cli.js validate <PRIVATE_COMBINED_JSON>
node scripts/database-cli.js backup-json <PRIVATE_COMBINED_JSON> <NEW_PRIVATE_BACKUP_DIRECTORY>
~~~
backup-json preserves raw bytes and never overwrites a directory. Its default provenance is generic owner-supplied JSON, so retain an adjacent capture/provenance record explicitly saying API-RECONSTRUCTED / NOT ORIGINAL-FILE and referencing owner acceptance. The reviewed workspace capture helper is .local-state/recover-api.mjs (ignored, not a fresh-clone dependency); if used, its first/second capture actions are read-only against production, and the restore action is staging-only. Do not run that restore unnecessarily or point it at production.

## Recovery boundaries

### Owner-assisted encrypted backup verification — November 28, 2026

The existing private API-reconstruction recovery directory was archived locally with 7-Zip 26.06, AES-256 and encrypted filenames (`-mhe=on`). The owner entered the password privately; it was not supplied in chat, source, command arguments or documentation. The owner successfully tested and extracted the archive using interactive password prompts. Independent local comparison confirmed all 19 extracted files match the originals by relative path, size and SHA-256, with zero mismatches; extraction access is restricted to the owner and SYSTEM. Existing recovery manifests/captures and canonical dataset checksum remain valid. This verifies recovery of the accepted API reconstruction, not an original Render file backup.

An initial test using a bare `-p` did not prompt and failed to open the archive; testing again without that switch prompted privately and passed. Use the interactive prompt rather than embedding passwords in commands. The original backup, encrypted archive and verification extraction are retained in their existing private locations. A separate off-device copy is **PENDING** because the owner has no external storage available; the owner instructed retaining the current copies and continuing sign-off. Same-device copies do not protect against device loss. No storage purchase or paid service is authorized.

Render Free local changes disappear on restart/redeploy/spin-down; prior source falls back to seeds and endpoints expose loaded collections only. Accepted reconstruction does not retroactively recover inaccessible history. No file probe, provider shell, temporary public endpoint or support request was used.

Schema/import failures roll back; nonempty mismatches refuse overwrite. DB outage/auth/TLS/configuration errors keep writes closed, never JSON/seed fallback. After cutover preserve a fresh export BEFORE rollback; restore older data only into a separate recovery DB and reconcile new edits. Use only tested secured compatible code/artifacts, or fail closed/forward-fix. Never return to anonymous mutations or frontend provider keys. Full practical failure responses and approved-release sequence are in PHASE_1A_RELEASE_PLAN.md.

# Production API reconstruction — November 28, 2026

Status: **API-visible recovery VERIFIED; migration source ACCEPTED BY OWNER; original-file completeness NOT ESTABLISHED; legacy write freeze NOT ESTABLISHED; production deployment NOT AUTHORIZED.** No production writes, support contact, upgrade, configuration change or deployment occurred. Only the four owner-authorized public collection GET endpoints were fetched.

## Official owner acceptance — November 28, 2026

The owner explicitly accepted the API-reconstructed dataset as the production migration source for these 19 verified API-visible records, subject to final reconciliation. The owner acknowledged inaccessible original-file fields, previously lost ephemeral data, no verified original-file backup, concurrent capture-to-cutover writes and no established enforceable legacy freeze. For this specific migration, that decision replaces the strict original-file requirement and resolves the source/risk decision; do not request the same acceptance again. It does not establish missing evidence or authorize production provisioning/settings, credential creation/rotation, merges, DNS or deployment. Remaining release-critical checks and explicit production-action approval still apply.

Existing private artifacts were rechecked during final preparation: all eight raw capture checksums, reconstructed data/manifest, retained rehearsal export and comparison/restore evidence remain available and valid. No recapture, overwrite or repeated restore was needed. Canonical digest and 9/3/4/3 counts remain as recorded below. Files are owner/SYSTEM restricted; encryption at rest has not been established (the local volume query was inaccessible), so they are not described as encrypted.

## Capture and provenance

Backend origin: https://portfolio-backend-dvn5.onrender.com . Capture A: 2026-11-28T16:18:05.335Z–16:18:34.548Z. Capture B: 16:19:46.740Z–16:19:50.643Z. Combined observation spans approximately 105 seconds (18:18–18:19 Africa/Kigali). All eight responses HTTP 200; per-endpoint raw bytes and SHA-256 identical across A/B. This is sequential, non-atomic observation, not a write freeze.

Raw responses, exact endpoint/timestamp/status/count/hash/IDs/order manifests, datasets, full value-free difference report and checksummed backup are outside Git AND the XAMPP web root, under an owner/SYSTEM-only NTFS directory. Exact path is in the final report and ignored local recovery marker. Previous backups remain untouched. No private record values are included here.

| Collection | Records | Compared fields (including property presence and array order) | Differences |
| --- | --- | --- | --- |
| projects | 9 | id, title, description, categories, coverImage, featured, github, languages, live, tags | None |
| articles | 3 | id, title, author, content, coverImage, date, link, published, readTime, summary, tags | None |
| certificates | 4 | id, title, category, coverImage, credentialId, credentialUrl, issueDate, issuer, skills, verified | None |
| events | 3 | id, title, category, coverImage, date, description, highlights, location, organization, role | None |

All four comparisons match every available value, optional-field presence, IDs AND original collection/array order: fresh A vs B; previous 09:33 UTC snapshots vs fresh; repository data_store.json vs fresh; existing Neon staging vs fresh. No added/missing records, changed descriptions/URLs/images/metadata, missing fields or changed publication states found. No record has published=false; where published is absent it remains absent, not rewritten to true.

Canonical SHA-256 for all datasets: **cea8bec306fddf86df99f745e4b762fd15a157536d9175d53ddd29e1a1c900c1**. Raw endpoint SHA-256:

| Endpoint | A and B SHA-256 |
| --- | --- |
| /api/projects | bec8970c87a169bdeffbb34acac5b875ffc407b0696b7a47e254788b1023210e |
| /api/articles | 54273e323fd6ac8520fe1707741f22d7ce519b645344e899772dbd35861cbee5 |
| /api/certificates | dedb8e0235c907b6689de8d9fbb9d4c7ea3c7758e10c23d3ac978c8ba874e138 |
| /api/events | 842f36ac6dd013b19d272cc423b4b123bdfc2b9d9e3f12d76215531fd11bf096 |

## Source assessment and limits

Inspected last dashboard-observed deployed revision **51e632e6e54e1697c71ada5878f20f50bbef085d**, still origin/main in this assessment. The current running instance revision could not be independently re-read from its dashboard; this source assessment is conditional on that recorded revision, not a new runtime attestation.

At that revision each GET serializes the corresponding entire in-memory db collection directly. There is no published/draft filter, field projection, mapping, sort or pagination: loaded row fields and array order are exposed. Startup reads process.cwd()/data_store.json, but selects only four top-level collections and substitutes seed collections for absent/falsy values; parse/read failure falls back to seed data. Therefore API equality proves the current visible records, not the existence/raw bytes/completeness of the file. Unknown top-level file properties, unreadable/corrupt/previously lost data or state diverging after a failed file save cannot be recovered or ruled out through these endpoints. Earlier spin-down loss also cannot be disproved by matching seeds.

A public GET can wake a spun-down Free instance; it cannot recover that instance's already-lost ephemeral history. Current uptime/spin-down history was not independently verified. No manual restart or deployment was requested; the owner-authorized captures are evidence of what the API returned at those times only.

## API-reconstructed backup and recovery rehearsal

The new directory api-reconstructed-backup contains exclusive data.json plus manifest.json, explicitly labeled **API-RECONSTRUCTED, NOT original-file, no write freeze, owner risk acceptance required**. Existing backup directories were not overwritten. The adjacent manifest verifies raw and canonical hashes; capture manifests preserve IDs and ordering privately.

Reconstructed backup manifest time: 2026-11-28T16:20:12.927Z; data.json raw SHA-256 **65db2d219dc8b0702721b73e566d3e427154159ae55bf0eee53e71a4abbfaa40**. File ACL independently confirms inherited access only for the owner and SYSTEM.

Restored into a uniquely named NEW database owned by the existing restricted staging test role, never the application staging database. Schema applied, first import inserted 19, repeated import inserted 0 / unchanged 19 / conflicts 0, every field/ID/order/metadata and canonical digest matched export. New checksummed rehearsal-export retained privately. Disposable DB removed; separate metadata check found zero owned recovery-test databases remaining. Existing app staging still matches 9/3/4/3 and original digest. Initial rehearsal failed without a completed evidence artifact; safe retry passed. No prior failure is represented as success.

## Accepted residual risks and final-capture requirement

API reconstruction offers a tested zero-cost recovery source for the 19 visible records. It cannot establish original-file completeness or an enforceable freeze. Legacy anonymous API writes remain reachable directly on Render; frontend restrictions alone cannot freeze them. No safe existing Free freeze was established without a production action. A matching second capture does not close the capture-to-cutover race.

The owner has now accepted those limitations for this migration. Their absence is no longer an unresolved owner decision. Before a separately authorized cutover, follow the final read-only capture procedure in DATA_BACKUP_AND_RECOVERY.md immediately before import/switch; compare all fields/IDs/order and retain a NEW private checksummed backup. If anything differs, preserve it and reconcile before proceeding; do not discard new writes or assume the previous checksum still applies. The accepted residual race must remain visible and its interval minimized. No production import/deploy/merge is authorized by source acceptance alone.

# Data preservation and recovery

## Zero-cost continuation — latest decision boundary
Owner now explicitly authorizes public-API reconstruction/reconciliation and isolated restore, without support contact/upgrades. New capture A/B, prior snapshots, repository and Neon staging match all 19 visible records field-for-field/order; new API-reconstructed backup and restore rehearsal verified. See PRODUCTION_DATA_RECONCILIATION.md for timestamps/hashes/limits. Backups are retained outside Git/web root in an owner/SYSTEM-only NTFS directory; previous copies untouched. No original-file completeness or freeze claimed, and production use still requires explicit owner risk acceptance. Earlier support inquiry is historical advice, not an action to perform under the current instruction.

Free recovery option for owner decision: accept the tested API-visible dataset as the migration source, explicitly accepting inaccessible file/history and capture-to-cutover write risks; or retain the release block if that risk is unacceptable. Neither option authorizes silently discarding records. Final fresh reconciliation and separately approved publication/configuration controls remain mandatory. Logical backups can remain on owner-controlled local storage (retain a second free offline/encrypted copy where already available); no paid storage, automatic upload or overwrite was introduced. PostgreSQL must remain the durable source after an approved cutover; Render's ephemeral disk never becomes a backup.

## Verified status — November 28, 2026

Repository seed: 9 projects, 3 articles, 4 certificates, 3 events (19 total). Do not describe it as a live backup. Render dashboard: K-Shalom/Portfolio main, deployed 51e632e, Free Oregon, build npm install, start node server.js, Auto-Deploy On Commit. No persistent disk; UI explicitly gates disks behind paid compute. No disk snapshots exist for this service; external backup arrangements are unknown. These are read-only observations; no settings changed.

Read-only live API snapshots captured 2026-11-28T09:33:44Z outside Git in the private temporary directory reported to the owner. Endpoint counts: 9/3/4/3. Each original endpoint response has a SHA-256 manifest and timestamp. No record contents or credentials are published. Snapshots are non-atomic across collections and are NOT a verified byte-for-byte original data_store.json backup. The deployed revision's source returns all loaded entries from the four collection GETs without publication filtering; this is useful evidence but does not establish an unchanged runtime or original file completeness. No shell/export access to the actual live file was established; Render Free gates shell/SSH. Do not upgrade/restart/redeploy to obtain access before preserving current data.

**Production release blocker:** owner must establish an authorized read-only method to retrieve the actual running file, or explicitly assess/resolve original-file completeness and consistency. A new public export endpoint/auth bypass is prohibited. Public snapshots must not be silently promoted to authoritative backups. Stop before any production restart/cutover if this gate is unresolved. Temporary storage is not long-term backup: owner must move a verified copy to an encrypted, access-controlled durable location without overwriting originals.

## Original-file backup procedure (not executed)

1. Arrange a true write freeze: stop all admin operators AND block unauthorized legacy API mutations through an approved existing access-control mechanism. The deployed legacy API has anonymous writes, so asking only the owner to stop editing is insufficient. Render Free has no supported maintenance mode. If a safe freeze/read-only export cannot be achieved without an unsafe redeploy, release is blocked; do not invent a bypass.
2. Obtain the running file without restarting via separately approved secure operator/provider access. Keep it outside repository/public directories with owner-only access. Record source revision, export time and freeze interval; do not publish private content.
3. Run `npm run db -- backup-json <ORIGINAL_FILE> <NEW_PRIVATE_DIRECTORY>` to retain exact raw bytes plus SHA-256, canonical digest, collection counts and timestamp. Original file and backup are never overwritten. File structure must validate; resolve unexpected metadata explicitly rather than discarding it.
4. Rehearse restore into an isolated database, export again and run canonical verification. Compare original IDs/counts, all field values and array/collection order. Record pass evidence before releasing freeze or planning cutover.
5. After cutover retain approved periodic full logical exports outside Neon and the frontend; test restores. Provider point-in-time history is short and is not a substitute for retained independent backups.

## Secure recovery

Failed import: transaction rollback leaves existing records untouched; inspect safe counts/checksums and retry only against the intended destination. Do not truncate or rerun with overwrite options. Database outage: preserve data, keep CMS writes closed, correct connectivity/TLS/configuration, then check health; never switch silently to JSON/seeds. Connection/auth/rate-limit state resets on backend restart, requiring a fresh admin login.

Post-cutover recovery: freeze writes, take a fresh full PostgreSQL export first, and preserve all new IDs/edits. Restore an older export only into a separate recovery database; compare/reconcile changes with owner approval. Never overwrite newer production records with a stale seed/snapshot. Frontend/backend incompatibility: restore only compatible secured revisions or hold publication; do not restore the unauthenticated pre-Phase-1 backend or browser provider keys.

No known-good production PostgreSQL application revision exists yet. Establish and record a tested secured release candidate and its immutable artifact before deployment. Forward-fix or fail closed if there is no tested safe application rollback. Schema migration is additive; no automatic down migration/destructive rollback is supplied. Neon PITR/snapshots require verifying the account's configured retention and effects before use. Rollback readiness remains a production release gate.

## Neon staging backup and restore evidence
Authenticated Neon staging only: schema/import verified for 9 projects, 3 articles, 4 certificates, 3 events. Full consistent staging export made 2026-11-28T14:56:21.148Z with raw SHA-256 33b5c8e8baec34a3c06804be5ecdec897d07eccb1a1dca441ad42e7c2de5a30f and canonical SHA-256 cea8bec306fddf86df99f745e4b762fd15a157536d9175d53ddd29e1a1c900c1. Original export retained outside repository. Neon test-role restore into an independent disposable database passes exact comparison; tampered export checksum is rejected and existing backup directory overwrite refused. Later-collection import failure rolls back all earlier writes; retry into the empty destination succeeds. This establishes staging tooling/rehearsal, not a production file backup or production rollback approval.

## Final original-file backup gate assessment — November 28, 2026

**No supported, authorized non-disruptive retrieval method has been established for this Render Free service. Release remains BLOCKED.** [Render Free documentation](https://render.com/docs/free) excludes shell/SSH/jobs/disks; ephemeral changes disappear on restart/redeploy/spin-down. Thus no deployment does not prove current file existence/completeness. No production file probe, exploit, deploy hook, new export endpoint or configuration change attempted.

[Shell documentation](https://render.com/docs/ssh) describes a paid ephemeral shell as a separate instance from the latest build, not the current process filesystem. [Platform maintenance](https://render.com/docs/platform-maintenance) says compute-plan changes replace instances. Upgrading to obtain shell is therefore not a safe rescue method. A later disk cannot prove recovery of the old root file. No paid operation authorized.

| Owner option | Evidence / practical risk |
| --- | --- |
| Ask Render support about private read-only capture from the CURRENT instance without replacement | Preferred inquiry, not guaranteed. Request explicit no-restart confirmation, source revision/timestamp/checksum and secure transfer; no credentials in ticket. Codex sent no support message. |
| Locate an independently retained original export | Verify provenance/completeness/intervening edits and rehearse restore. None established; seed is insufficient. |
| Deliberately reconstruct API snapshots | Requires explicit owner change to the source-of-truth requirement and acceptance of lost/private/unknown fields and non-atomic capture. NOT an original-file backup; does not pass this gate. No exception authorized. |
| Upgrade/restart/disk/temporary job/service/export redeploy | Cannot be relied upon to preserve current ephemeral data; outside authorization. Do not use as a backup rescue procedure. |

Capture also requires a real write freeze covering the directly reachable Render API. Frontend/DNS-only restrictions cannot establish that freeze; legacy anonymous writes mean stopping owner edits is insufficient. [Maintenance mode](https://render.com/docs/maintenance-mode) is paid-only. No safe existing Free freeze plus original-instance access was verified. Support must resolve capture and consistency, or the owner must explicitly decide another approach with its data-loss implications; neither gate is silently waived.

Staging tests/grants/cleanup pass again with the original 19-record digest. This does not establish a production backup or a deployed secured rollback revision.

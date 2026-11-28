# Phase 1A migration runbook

All commands below are LOCAL/STAGING rehearsals. Production execution is not authorized. Keep data_store.json unchanged as historical seed, not a production backup.

1. Install Node 22 and PostgreSQL 17 (or use an isolated Docker container), then `npm ci`.
2. Create an empty development database and independent role. Put its connection string in ignored `.env.local`; use `node --env-file=.env.local ...` to load it. Never paste secrets into terminal arguments, chat, docs or Git. Use `.env.example` for variable names only.
3. Set DATABASE_TARGET=local or staging. For remote CLI operations, set DATABASE_EXPECTED_HOST and DATABASE_EXPECTED_NAME from the intended staging project; do not copy production credentials. Configure a verified TLS URL and pool limits. No schema is created on backend startup.
4. Review database/migrations/001_initial_schema.sql, then explicitly apply it. Migration version/hash tracked in portfolio.schema_migrations, one transaction plus advisory transaction lock. Reapplying unchanged SQL is a no-op; modified applied SQL refuses execution. Create a new reviewed migration for future changes.

```text
node --env-file=.env.local scripts/database-cli.js validate data_store.json
node --env-file=.env.local scripts/database-cli.js migrate --apply
node --env-file=.env.local scripts/database-cli.js import data_store.json --dry-run
node --env-file=.env.local scripts/database-cli.js import data_store.json --apply
node --env-file=.env.local scripts/database-cli.js verify data_store.json
node --env-file=.env.local scripts/database-cli.js export <NEW_ABSOLUTE_DIRECTORY_OUTSIDE_REPOSITORY>
```

Import validates the entire input before writing: exactly four collections, valid string IDs, no duplicates, supported metadata, field types/URLs/dates/list limits. Validation does not rewrite the original source. Schema types constrain direct writes too. Empty destination import inserts records in reverse array order so descending generated position reproduces the original API order. All four tables are locked in a fixed order; the import commits all collections together. On any SQL failure all inserts roll back. Identity gaps after rollback are harmless.

A repeated identical import reports unchanged and writes nothing. Any nonempty destination with different data, counts or ordering reports conflicts and refuses overwrite, including partial prior datasets and newer admin edits. Dry-run reads a consistent snapshot without inserting; apply rechecks under locks, so a concurrent change cannot bypass the conflict gate. Tools never truncate tables, replace existing records or silently merge a stale backup. Counts reported are proposed inserted, unchanged and conflicting source records; a destination mismatch reports a conservative conflict for the whole dataset rather than guessing which record should win. Empty source/destination is a no-op.

Export uses a read-only REPEATABLE READ transaction to obtain every row, including drafts, in original collection order. JSONB key order may differ; canonical SHA-256 comparison ignores object-key ordering but retains array/collection ordering and all values/optional fields. Export writes exclusively to a new private directory outside Git/public assets, with a manifest and raw/canonical checksums. Existing backup directories are never overwritten. On Windows protect backup directories with owner-only NTFS permissions; POSIX mode flags alone do not establish a Windows ACL.

Restore rehearsal: create a NEW isolated database/role, change only ignored local connection settings to that destination, apply schema, import `<backup-directory>/data.json --dry-run`, then `--apply`, then verify against that file. Adjacent manifest raw checksum is verified on load. Preserve the original immutable backup and use a new export directory after restore. Never point destructive tests or restore rehearsals at production. Integration tests enforce isolated loopback targets or the explicitly designated Neon staging endpoint with its dedicated test role/database. They create uniquely named databases and delete only those databases they created.

Production requires a separate approved execution window, write freeze, authoritative live file backup and verified restore. The CLI refuses production unless DATABASE_TARGET=production and ALLOW_PRODUCTION_DATABASE=I_HAVE_OWNER_APPROVAL; this is an operator guard, not permission in itself. This phase never sets that flag or runs a production DB command.

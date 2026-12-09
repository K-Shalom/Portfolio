# Verify existing staging passwords without resetting them

The SQL-created roles need not appear in the Console-managed roles list. Authentication is the verification; psql cannot recover or display an existing password. Use the initial password you saved for each role, not the project-owner password. No password reset, role recreation or production operation is part of this procedure.

## 1. Existing-role check (optional, read-only)

In Neon SQL Editor, select **staging** and use the existing owner connection:

```sql
SELECT rolname, rolcanlogin, rolinherit, rolcreatedb, rolcreaterole, rolsuper
FROM pg_roles
WHERE rolname IN ('portfolio_staging_app', 'portfolio_staging_migrator', 'portfolio_staging_test')
ORDER BY rolname;
```

Expected: three LOGIN roles, no superuser/CREATEROLE, NOINHERIT; only the test role has CREATEDB. No password fields are selected. If a role is missing or cannot log in, report that before changing it. If the original password is unavailable, stop: do not reset it under the current authorization.

## 2. Interactive psql verification

Use your own PowerShell terminal. Docker Desktop must be running; the PostgreSQL 17 client image is the same official image used for local integration testing. The client container is temporary, has no production mounts and starts no database server. These commands contain no passwords. `-W` prompts privately; paste/type the EXISTING password only at that prompt. `-X` ignores psql startup files. Certificate and hostname verification remain enabled using the public CA bundle generated from Node's trusted roots. The official image here does not include the usual system CA file; a read-only mount supplies the roots without disabling verification.

First set the public certificate mount (no credentials):

```powershell
New-Item -ItemType Directory -Path .local-state -Force | Out-Null
node --input-type=module -e "import fs from 'node:fs'; import {rootCertificates} from 'node:tls'; fs.writeFileSync('.local-state/psql-ca-bundle.pem',rootCertificates.join('\n'));"
$caMount = 'type=bind,source=C:\xampp\htdocs\Portfolio\.local-state\psql-ca-bundle.pem,target=/tmp/portfolio-ca.pem,readonly'
```

Run separately:

```powershell
docker run --rm -it --mount $caMount postgres:17 psql "host=ep-bold-math-arls46cj-pooler.c-4.us-west-2.aws.neon.tech port=5432 dbname=portfolio_db user=portfolio_staging_app sslmode=verify-full sslrootcert=/tmp/portfolio-ca.pem connect_timeout=10" -X -W -v ON_ERROR_STOP=1 -c "SELECT current_user, current_database();"

docker run --rm -it --mount $caMount postgres:17 psql "host=ep-bold-math-arls46cj.c-4.us-west-2.aws.neon.tech port=5432 dbname=portfolio_db user=portfolio_staging_migrator sslmode=verify-full sslrootcert=/tmp/portfolio-ca.pem connect_timeout=10" -X -W -v ON_ERROR_STOP=1 -c "SELECT current_user, current_database();"

docker run --rm -it --mount $caMount postgres:17 psql "host=ep-bold-math-arls46cj.c-4.us-west-2.aws.neon.tech port=5432 dbname=portfolio_integration_test user=portfolio_staging_test sslmode=verify-full sslrootcert=/tmp/portfolio-ca.pem connect_timeout=10" -X -W -v ON_ERROR_STOP=1 -c "SELECT current_user, current_database();"
```

Each should return the selected role/database. A 28P01/password failure means the attempted credentials did not authenticate on that endpoint; it does not prove whether the role is absent or the password is wrong. Verify role existence/branch and the initial password source. A certificate error must be fixed with trusted roots; do not change to sslmode=disable/allow or disable verification. Never pass a password in arguments or PGPASSWORD, and do not paste a URI/password into chat.

## 3. Construct the three URIs locally

After each role authenticates, from C:\xampp\htdocs\Portfolio run:

```powershell
.\scripts\set-staging-uri.ps1 -Role app
.\scripts\set-staging-uri.ps1 -Role migrator
.\scripts\set-staging-uri.ps1 -Role test
```

Each prompts via Read-Host -AsSecureString for that role's EXISTING raw password. It URL-encodes special characters, writes directly to the corresponding Git-ignored file and never prints the URI/password. Do not enter an already URL-encoded password. The helper checks the owner-confirmed staging hostname and Git exclusion before asking for input, preserves expected-host fields and never connects or changes a role/password. Credentials remain plaintext in the ignored environment file as required for runtime; protect the local files with owner-only NTFS access. Do not run an execution-policy bypass if your shell blocks the script; report the block instead.

## 4. Validate, still read-only

```powershell
node scripts/check-staging.js
```

This checks file exclusions, expected hosts, same endpoint family, exact role/database/target, authentication, verified TLS and role flags. It issues SELECT-only queries, never a migration. Share only PASS/FAIL or safe error codes. After all three pass, Codex can continue the already-authorized staging migration and grant verification. No production settings or credentials are needed.

References: [psql password prompting](https://www.postgresql.org/docs/17/app-psql.html), [libpq verified TLS](https://www.postgresql.org/docs/17/libpq-ssl.html).

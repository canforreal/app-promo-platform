# Codex Task — Phase 0 / PostgreSQL Local Setup
## Install and Configure Local PostgreSQL on Windows

This task prepares the developer's local Windows machine for Phase 0 Task 4 PostgreSQL verification.

Follow the project documentation reading order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `docs/architecture/DATABASE.md`
5. `docs/security/SECURITY.md`
6. `docs/operations/BACKUP_RESTORE.md`

Do not begin Phase 0 Task 5.

Do not implement product/domain database tables.

---

# Goal

Prepare a safe local PostgreSQL development environment on this Windows machine.

Expected local databases:

```text
app_promo_local
app_promo_test
```

After setup, the existing repository must be ready for:

```text
pnpm db:test
pnpm db:status
pnpm db:migrate
```

The actual verification is performed by the separate PostgreSQL verification task after this setup succeeds.

---

# 1. Inspect the Machine First

Before installing anything, inspect whether the following already exist:

- PostgreSQL server
- `psql`
- PostgreSQL Windows service
- a listener on `127.0.0.1:5432`
- `winget`
- Docker or another already-approved local PostgreSQL runtime

Do not install a duplicate PostgreSQL server if a suitable local instance already exists.

Report what is already available.

---

# 2. Preferred Installation Method

If PostgreSQL is not installed:

Prefer the official PostgreSQL Windows distribution through a trusted package source such as Windows Package Manager (`winget`) when available.

Before installation:

1. query available official PostgreSQL packages,
2. select a currently supported stable PostgreSQL major release compatible with this Windows machine,
3. avoid preview/beta/nightly releases,
4. do not download executables from random third-party sites.

Do not hard-code an obsolete PostgreSQL version if the package manager exposes a newer supported stable release.

---

# 3. Administrator Permission

PostgreSQL installation may require Windows administrator elevation.

If the current Codex execution environment cannot approve or complete an elevation/UAC prompt:

- stop only at the elevation-required step,
- tell the user the exact command/action that requires approval,
- do not bypass Windows security controls,
- continue automatically after the user completes that required approval if the environment supports resuming.

Do not disable UAC.

Do not weaken Windows security policy.

---

# 4. PostgreSQL Network Safety

The local PostgreSQL server must be for local development only.

Preferred listener:

```text
127.0.0.1
```

Preferred port:

```text
5432
```

Do not intentionally expose PostgreSQL to:

- public internet
- `0.0.0.0` unless already required and explicitly approved
- external networks

Do not modify Windows Firewall to create public PostgreSQL access.

---

# 5. Local Database Administrator

Use the normal local PostgreSQL administrative account required by the official installation.

Do not reuse:

- production credentials
- cloud database credentials
- real application production passwords

For local-only credentials:

- use a strong local development password,
- do not commit it,
- do not write it to `.env.example`,
- do not print it in the final report.

If interactive password entry is unavoidable and cannot be completed by Codex safely, ask the user only for the local installation interaction required by PostgreSQL.

Do not ask the user to paste the password into chat or commit it into the repository.

---

# 6. Confirm PostgreSQL Is Running

After installation, verify:

- PostgreSQL Windows service exists,
- service is running,
- PostgreSQL accepts local connections,
- `psql` or equivalent trusted client can connect,
- port `5432` is listening locally.

Use safe diagnostic commands.

Do not expose credentials in process listings or logs unnecessarily.

---

# 7. Create Development Database

Create the database:

```text
app_promo_local
```

This database is for normal local development.

Do not create product/domain tables manually.

The repository migration system owns schema evolution.

---

# 8. Create Test Database

Create the database:

```text
app_promo_test
```

The `_test` suffix is mandatory for the repository's test safety rules.

Do not rename or weaken this safety requirement.

Do not point automated tests at `app_promo_local`.

---

# 9. Database Encoding / Defaults

Use normal PostgreSQL UTF-8 defaults appropriate for a modern application.

Do not introduce unusual locale/encoding changes without a documented need.

Do not manually create schemas/tables beyond what is necessary to create the empty databases.

---

# 10. Inspect Repository Environment Loading

Inspect the current repository implementation created in earlier tasks.

Determine exactly which ignored local environment file(s) are supported.

Do not invent a second parallel environment-loading mechanism.

The repository currently expects server-only:

```text
DATABASE_URL
```

Use the existing configuration design.

---

# 11. Configure Local Development DATABASE_URL

Configure the ignored local environment used by the repository with a URL for:

```text
app_promo_local
```

Conceptual format:

```text
postgresql://LOCAL_USER:LOCAL_PASSWORD@127.0.0.1:5432/app_promo_local
```

Never place the real password in:

- `.env.example`
- tracked Markdown
- committed source
- final task report

---

# 12. Configure Test DATABASE_URL

Configure the repository's test environment using:

```text
app_promo_test
```

Conceptual format:

```text
postgresql://LOCAL_USER:LOCAL_PASSWORD@127.0.0.1:5432/app_promo_test
```

The existing test safety protection requiring:

```text
APP_ENV=test
```

and a database name ending with:

```text
_test
```

must remain enabled.

Do not modify safety checks just to make setup easier.

---

# 13. `.env.example`

Inspect `.env.example`.

It must contain a placeholder example only.

Example:

```text
DATABASE_URL=postgresql://user:password@127.0.0.1:5432/app_promo_local
```

If a correct placeholder already exists, leave it.

Do not write the real password there.

---

# 14. Git Safety

Before creating/updating local environment files:

- confirm they are ignored by Git,
- confirm `.env.example` remains trackable.

After configuration, verify with Git status that the local file containing the real password is not staged/tracked.

Do not commit credentials.

Do not push anything.

---

# 15. Basic Connectivity Check

After local configuration, verify the repository can reach:

```text
app_promo_local
```

and:

```text
app_promo_test
```

Use existing repository database code/scripts where possible.

Do not bypass the repository abstraction with an unrelated permanent script.

Temporary diagnostics may be used and removed afterward.

---

# 16. Do Not Run Product Schema Work

This task is machine/environment setup only.

Do NOT:

- create users table
- create projects table
- create templates table
- create media table
- create billing tables
- create render tables
- implement auth
- implement providers
- implement queue
- start Task 5

The repository migration runner remains the source of schema changes.

---

# 17. Do Not Weaken Database Safety

Do not:

- remove `_test` requirement
- disable production-target protection
- hard-code database passwords
- configure broad network access
- use production credentials
- commit `.env`
- create public firewall rules
- set PostgreSQL passwordless public access

---

# 18. Verification After Setup

After PostgreSQL installation/configuration succeeds, perform only basic setup verification:

- PostgreSQL service running
- `app_promo_local` exists
- `app_promo_test` exists
- repository can locate the configured `DATABASE_URL`
- test DB safety configuration remains intact

Do not mark Phase 0 Task 4 fully complete yet.

Full migration/database verification belongs to:

```text
docs/tasks/phase-0/PHASE_0_TASK_4A_POSTGRESQL_VERIFICATION.md
```

---

# 19. Documentation

Do not rewrite architecture documentation unless setup reveals a real contradiction.

If local setup instructions in README are inaccurate, make only the minimum correction.

Do not mark Task 4 completed in `CURRENT_STATE.md` merely because PostgreSQL was installed.

Task 4 is complete only after the separate verification task passes.

---

# Completion Report

At the end report:

## Existing / Installed
- whether PostgreSQL was already present or installed
- selected stable PostgreSQL major version
- whether `psql` is available
- whether PostgreSQL service is running

## Local Databases
Confirm existence of:
- `app_promo_local`
- `app_promo_test`

## Network
Confirm PostgreSQL is local-only and the port used.

Do not expose passwords.

## Repository Configuration
State:
- which ignored local environment file was used
- which variable names were configured

Do not print values containing credentials.

## Git Safety
Confirm no real local database credential file is tracked/staged.

## Known Issues
List anything requiring user action, especially administrator/UAC interaction.

## Next Step
If setup succeeded, state exactly:

**Run `docs/tasks/phase-0/PHASE_0_TASK_4A_POSTGRESQL_VERIFICATION.md` next.**

Do not run Task 5.

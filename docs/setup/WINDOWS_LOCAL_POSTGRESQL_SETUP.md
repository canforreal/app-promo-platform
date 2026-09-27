Windows Local PostgreSQL Setup

Phase 0 / Task 4 prerequisite

This guide is for the project owner, not Codex.

The purpose is to provide a real local PostgreSQL instance so the repository's database foundation can be verified safely.

1. Install PostgreSQL

Install a currently supported PostgreSQL release for Windows from the official PostgreSQL distribution.

Install at least:

PostgreSQL Server

Command Line Tools (psql)

pgAdmin is optional but useful

Recommended local port:

5432

Choose a strong local development password for the postgres administrator account.

Do not reuse any real production password.

2. Verify the PostgreSQL Service

After installation, confirm that the PostgreSQL Windows service is running.

You may verify using:

Windows Services

pgAdmin

psql

the project database verification task after installation

The local server should normally listen on:

127.0.0.1:5432

Do not expose the local PostgreSQL port publicly.

3. Create the Local Development Database

Create:

app_promo_local

This database is for normal local development.

4. Create the Test Database

Create:

app_promo_test

The _test suffix is important because the repository contains safety rules that reject unsafe production-like database targets during automated tests.

Never point automated tests at a production database.

5. Database User

For the first local verification, the default local postgres user may be used if necessary.

Later, a dedicated least-privilege development user may be introduced.

Do not use production credentials locally.

6. Local Database URLs

Example development URL:

postgresql://postgres:YOUR_LOCAL_PASSWORD@127.0.0.1:5432/app_promo_local

Example test URL:

postgresql://postgres:YOUR_LOCAL_PASSWORD@127.0.0.1:5432/app_promo_test

Replace:

YOUR_LOCAL_PASSWORD

with your own local PostgreSQL password.

Never commit the real value into Git.

7. Environment Files

Do not place the real password inside:

.env.example

.env.example must keep placeholder values only.

Use the repository's local ignored environment-file mechanism for real local values.

If you are unsure which local environment file the current implementation expects, do not guess.

After PostgreSQL is installed and the two databases exist, run the Codex verification task:

docs/tasks/phase-0/PHASE_0_TASK_4A_POSTGRESQL_VERIFICATION.md

Codex must inspect the existing configuration and tell you exactly which ignored local environment file/value must be set.

8. Verification Goal

Task 4 is complete only when the project can prove all of the following against a real local/test PostgreSQL server:

[ ] PostgreSQL connection succeeds

[ ] pnpm db:test succeeds

[ ] pnpm db:status succeeds

[ ] pnpm db:migrate succeeds

[ ] running migrations a second time is safe

[ ] failed migration fixture behaves correctly

[ ] test database safety protection still works

[ ] API readiness reports database readiness correctly

[ ] database pool closes during graceful shutdown

9. Do Not Do These

Do not:

expose PostgreSQL to the public internet

disable the repository's test-database safety checks

rename the test DB to remove _test

put the real password in .env.example

commit local .env files

create product/domain tables manually

start Task 5 before the real database verification passes

Final Step

Once PostgreSQL is installed and both databases exist, use the Codex verification task file.

Do not proceed to Phase 0 Task 5 until Task 4 verification is fully green.
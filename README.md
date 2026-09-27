# App Promo Platform

A modular SaaS platform for creating App Store, Google Play, and social-media promotional assets from reusable templates.

## Prerequisites

- Node.js 24 or newer
- pnpm 11
- PostgreSQL for API startup and database integration tests

## Setup

```bash
pnpm install
```

## Environment

The applications read validated configuration from the process environment. The committed
`.env.example` lists only the variables supported by the current foundation tasks. Local and
test network settings have safe localhost defaults; staging and production API network settings,
the public web URL, and `DATABASE_URL` must be supplied explicitly.

Browser code may access only `NEXT_PUBLIC_APP_ENV` and `NEXT_PUBLIC_APP_URL`. API and worker
settings remain server-only. Do not place secrets in `NEXT_PUBLIC_*` variables or commit local
`.env` files.

## Database

Create separate PostgreSQL databases for local development and automated tests. The example
configuration targets `app_promo_local`. Database tests additionally require `APP_ENV=test` and
a dedicated database whose name ends in `_test`, such as `app_promo_test`; each integration-test
run creates and automatically removes a unique schema inside that database.

The reusable `@app-promo/database` package uses the maintained, MIT-licensed `pg` driver for a
small process-level pool, parameterized queries, and transactions without introducing an ORM or
speculative product models. The API keeps `/health` as a shallow liveness endpoint and exposes
database-backed readiness at `/ready`.

The migration runner owns the PostgreSQL `schema_migrations` table and records SHA-256 checksums.
Migration files use `NNNN_readable_name.sql`, run transactionally in order, and are immutable once
applied. The current migration creates only the generic queue infrastructure table; it does not
create product-domain tables. Automatic down migrations are not assumed: later reversible changes
may define a safe rollback, while other failures require a forward fix or the documented
restore/recovery process.

See [the database architecture](docs/architecture/DATABASE.md) for the full policy.

## Providers and local storage

`STORAGE_ROOT` configures durable LocalDiskStorage content and `TEMP_STORAGE_ROOT` configures
disposable processing files. Local/test environments default to `./var/storage` and `./var/tmp`;
staging and production require explicit absolute paths. The roots must remain separate, are
server-only, and are ignored by Git. Private storage is the default; no public file route or
signed-URL behavior exists in this foundation.

Local development storage is not a production backup. Persistent storage requires the separate
backup policy documented in [the backup and restore guide](docs/operations/BACKUP_RESTORE.md),
while temporary storage is excluded. MailProvider and PaymentProvider contracts exist for later
adapters, but Task 5 does not provide SMTP, iyzico, Stripe, or other network integrations. See
[the provider architecture](docs/architecture/PROVIDERS.md).

## Queue and worker

`@app-promo/queue` provides the PostgreSQL-backed generic job queue, handler registry, and
interval scheduler foundation. Claims use PostgreSQL row locking, retries reuse the same job
record, and scheduled occurrences are protected by transaction-scoped advisory locks plus a
unique occurrence key. Phase 0 registers no product jobs or schedules.

Apply migrations before starting the worker. The worker validates its server-only environment,
checks the database and queue table, polls with bounded concurrency, sends controlled heartbeats,
recovers stale claims, and drains active jobs up to the shutdown timeout on SIGINT/SIGTERM.

```bash
pnpm db:migrate
pnpm --filter @app-promo/worker dev
```

Queue integration tests require `APP_ENV=test` and a dedicated database name ending in `_test`.
They create and remove an isolated schema inside `app_promo_test`:

```bash
pnpm queue:test
```

## Commands

```bash
pnpm dev
pnpm build
pnpm db:migrate
pnpm db:status
pnpm db:test
pnpm queue:test
pnpm storage:smoke
pnpm security:secrets
pnpm audit:dependencies
pnpm lint
pnpm typecheck
pnpm test
pnpm format
pnpm format:check
```

`pnpm dev` starts the web, API, and worker application workspaces. Library workspaces do not run fake development processes.

`pnpm db:migrate` applies pending migrations, `pnpm db:status` reports applied and pending state,
and `pnpm db:test` runs the required PostgreSQL integration suite. The database commands never
print `DATABASE_URL`; integration tests fail instead of being silently skipped when their safe
test configuration or PostgreSQL service is unavailable.

## Continuous integration

The GitHub Actions workflow runs for pull requests and pushes to `main` with read-only repository
permissions. It uses Node.js 24, pnpm 11.19.0, frozen lockfile installation, dependency and
foundation secret-safety checks, formatting, linting, type checking, tests, builds, storage smoke
verification, and real PostgreSQL database/queue integration tests.

CI provisions a disposable `app_promo_ci_test` PostgreSQL database with test-only placeholder
credentials. Migrations run twice and their final status is checked. CI storage roots use the
runner's temporary directory and are discarded with the runner; they are not production backups.

## Workspace

- `apps/web`: minimal Next.js application
- `apps/api`: minimal Fastify service bootstrap
- `apps/worker`: PostgreSQL queue consumer and scheduler lifecycle foundation
- `packages/*`: shared and future product-domain workspaces

Implementation decisions and task-specific reading guidance begin at [docs/index.md](docs/index.md).

Local development data is disposable and is not a production backup. Production backup and restore requirements are documented separately.

# DATABASE.md

# Database Architecture

## 1. Purpose

This document defines the database principles and Phase 0 database foundation for the application-promotion asset platform.

The primary database for V1 is PostgreSQL.

The database must support a long-lived commercial SaaS product while avoiding premature modeling of future domains.

Phase 0 establishes:

* PostgreSQL connectivity,
* environment separation,
* migration infrastructure,
* migration tracking,
* health checking,
* transaction foundations,
* testing foundations.

Detailed product-domain tables must be introduced only when their implementation phase begins.

---

# 2. Primary Database

Use:

```text
PostgreSQL
```

V1 uses one primary relational database.

Logical product domains remain separated through clear schema/table/module ownership.

Possible future logical domains include:

```text
auth
users
projects
media
templates
render
billing
credits
support
analytics
audit
legal
```

These domains do not all need to be created during Phase 0.

---

# 3. Phase 0 Database Scope

Phase 0 must establish only the database foundation.

Required:

* PostgreSQL connection configuration,
* connection pooling,
* startup validation,
* health checking,
* migration runner,
* migration history tracking,
* migration status command,
* development database configuration,
* test database configuration,
* transaction-capable database access.

Phase 0 must NOT create the complete final product schema.

---

# 4. Environment Separation

Database configuration must be separate for:

```text
local
test
staging
production
```

Production database credentials must never be used automatically in:

* local development,
* tests,
* CI.

Test execution must fail safely if configuration appears to target production.

---

# 5. Configuration

Database connection data must come from validated environment configuration.

Example conceptual variable:

```text
DATABASE_URL
```

Do not hard-code:

* hostname,
* username,
* password,
* database name,
* production connection strings.

Missing required production database configuration must fail application startup.

---

# 6. Connection Management

Database access must use a controlled connection pool.

The API and worker applications may each maintain their own process-level pool.

Do not create a new database connection for every request.

Applications must close their pools during graceful shutdown.

---

# 7. Database Health

The API health system must be able to verify database connectivity.

Health checks should confirm that the database can respond to a lightweight query.

Health responses must not expose:

* credentials,
* internal connection strings,
* database passwords,
* sensitive server details.

---

# 8. Migration System

All database schema changes must use versioned migrations.

Migration files must use predictable ordered identifiers.

Example:

```text
0001_foundation.sql
0002_users.sql
0003_projects.sql
```

Exact naming may differ, but ordering must remain deterministic.

---

# 9. Migration History

The database must contain migration history metadata.

At minimum record:

* migration identifier,
* applied timestamp,
* successful application state.

A failed migration must never be silently marked as successful.

---

# 10. Migration Execution

Migration execution must:

1. determine already applied migrations,
2. identify pending migrations,
3. apply them in deterministic order,
4. stop immediately after a failure,
5. provide a useful error,
6. avoid continuing to later migrations after a failure.

Migration behavior must be deterministic.

---

# 11. Migration Status

Provide a way to inspect migration status.

The result should make it possible to determine:

* applied migrations,
* pending migrations,
* current latest migration.

This may be exposed through a development/operations command.

It must not expose sensitive database data publicly.

---

# 12. Production Migration Safety

Production migration should eventually follow:

```text
Pre-check
   ↓
Backup / safety verification
   ↓
Migration
   ↓
Application deployment
   ↓
Health check
```

Phase 0 only needs to establish compatible migration infrastructure.

Full automated production deployment belongs to a later operations phase.

---

# 13. Rollback Strategy

Not every SQL migration is safely reversible.

Therefore do not assume:

> every migration must have an automatic DOWN migration.

Instead, each significant migration must have one of:

* safe automatic rollback,
* forward-fix strategy,
* documented restore/recovery plan.

Destructive migrations require explicit attention before production release.

---

# 14. Transaction Rules

Use database transactions for operations that must succeed or fail atomically.

Future examples include:

* render job creation + credit reservation,
* subscription state changes,
* credit ledger changes,
* entitlement snapshot creation,
* payment webhook state transitions.

Do not allow partial state where financial or ownership integrity would be broken.

---

# 15. Render Job and Credit Reservation Atomicity

The canonical model is:

1. validate render request,
2. validate entitlement and available credits,
3. begin database transaction,
4. create render job,
5. create credit reservation ledger entry,
6. set the render job's initial persisted state to `credit_reserved`,
7. commit transaction,
8. enqueue the committed render job for worker processing.

If any step inside the transaction fails:

* neither the render job nor reservation becomes committed.

A render job must not become worker-processable without a valid reservation when credits are required.

This resolves ambiguity between job creation and credit reservation ordering.

---

# 16. Render State Persistence

Future render states may include:

```text
credit_reserved
queued
processing
finalizing
completed
failed
cancelled
```

The exact state machine belongs to the render documentation.

Database design must support validated state transitions.

Do not permit arbitrary client-provided state changes.

---

# 17. Credit Ledger Principle

Credits use immutable ledger semantics.

Do not implement credits only as:

```text
user.credits = 25
```

without transaction history.

Future ledger events may include:

```text
subscription_grant
credit_purchase
render_reservation
render_consumption
render_release
refund
admin_adjustment
expiration
```

Ledger design will be finalized during the billing phase.

---

# 18. Data Ownership

User-owned records must contain sufficient ownership relationships to enforce server-side authorization.

Examples may include:

```text
project → user/workspace
media → project/user
render → project/user
brand kit → user/workspace
```

Never depend on unpredictable IDs as the authorization mechanism.

---

# 19. Referential Integrity

Use foreign keys and database constraints where appropriate.

Application validation does not replace relational integrity.

Avoid unnecessary cascading deletes for financially or historically important records.

Deletion behavior must reflect product retention rules.

---

# 20. Soft Delete

Soft delete may be used where product recovery requirements require it.

Examples:

* projects in 7-day Trash,
* account deletion recovery window.

Do not automatically soft-delete every table.

Use it only where product behavior requires recoverability or audit history.

---

# 21. Immutable Historical Data

Some records must remain historically stable.

Examples may include:

* accepted legal document versions,
* audit records,
* financial ledger entries,
* entitlement snapshots.

Do not silently overwrite historical truth.

---

# 22. Query Safety

All database queries must be parameterized or use an approved safe query builder/ORM.

Prevent SQL injection.

Never concatenate untrusted user input directly into SQL.

---

# 23. Query Efficiency

Avoid uncontrolled N+1 query behavior.

Use:

* appropriate joins,
* batching,
* indexes,
* pagination,
* query limits.

Do not load entire large tables into application memory.

---

# 24. Pagination

Large collections must support pagination.

Examples include:

* templates,
* projects,
* render history,
* transactions,
* support tickets,
* audit records.

Do not design APIs that return unlimited collections.

---

# 25. API Data Minimization

Database models must not automatically become API response models.

Do not expose unnecessary columns.

Sensitive fields must remain server-side.

Examples:

* password hashes,
* encryption metadata,
* internal risk flags,
* provider secrets,
* private billing metadata.

---

# 26. Indexes

Indexes should be introduced according to real query patterns.

Likely future examples:

* user ownership,
* project listing,
* template category/tag search,
* render queue state,
* billing lookup,
* migration history.

Avoid speculative excessive indexing during Phase 0.

---

# 27. Full-Text Search

Template discovery is expected to initially use PostgreSQL full-text capabilities and structured filters.

Do not introduce a separate search engine during Phase 0.

Search architecture may evolve later if scale requires it.

---

# 28. IDs

Use a consistent non-sequential public-safe identifier strategy where appropriate.

Internal implementation may use:

* UUID,
* UUIDv7,
* another documented suitable identifier.

The exact choice should be consistent across domains.

Public IDs must not be treated as an authorization mechanism.

---

# 29. Timestamps

Persistent records should use consistent timestamps.

Store canonical timestamps in UTC.

User locale/timezone conversion occurs at presentation boundaries.

Use timezone-aware database/application types.

---

# 30. Monetary Values

Future monetary values must not rely on floating-point arithmetic.

Use appropriate integer minor units or exact decimal representations.

Examples:

```text
TRY kuruş
USD cents
EUR cents
```

Payment-provider-specific values must be normalized safely.

---

# 31. Currency

Regional pricing supports multiple currencies.

The database model must not assume only one global currency.

Currency should be stored explicitly with monetary amounts where required.

---

# 32. Audit Records

Critical admin changes must create append-only audit history.

Audit records should not be casually modified or deleted.

Detailed audit structure belongs to the admin/security phase.

---

# 33. Legal Acceptance

Future legal acceptance records must reference:

* user,
* legal document,
* exact document version,
* acceptance timestamp.

Changing current legal text must not mutate previously accepted legal history.

---

# 34. Retention

Different data types have different retention rules.

Examples:

* orphan media: approximately 30 days,
* final render binary: approximately 7 days,
* project trash: 7 days,
* account recovery: 7 days,
* financial/legal data: according to required retention policy.

Do not implement one universal deletion policy for all database records.

---

# 35. Phase 0 Schema

During Phase 0, only foundation tables strictly required by infrastructure should be created.

Likely example:

```text
schema_migrations
```

Additional operational foundation tables may be introduced only if necessary for the selected tooling.

Do not create speculative final tables for all V1 domains.

The Phase 0 runner creates `schema_migrations` automatically with:

* `migration_id`,
* `checksum`,
* `applied_at`.

No product migration file or product table is created by Phase 0 Task 4.

---

# 36. Database Library Selection

Phase 0 uses the maintained, MIT-licensed `pg` driver through the dedicated
`@app-promo/database` package.

Requirements:

* maintained,
* TypeScript-friendly,
* transaction support,
* parameterized queries,
* migration compatibility,
* testability.

Do not adopt an ORM only because it can generate the entire schema automatically.

The database architecture must remain understandable from migrations.

The package owns process-level pooling, parameterized query and transaction helpers, health
checks, migration execution, and graceful pool shutdown. API routes receive the narrow database
capability they require rather than reading global mutable connection state. The worker can use
the same package in a later task without adding worker behavior during Task 4.

---

# 37. Database Tests

Phase 0 must include tests or verification for:

* successful connection,
* failed invalid configuration,
* migration execution,
* migration status,
* repeated migration execution being safe,
* failed migration not being silently accepted.

Tests must use a test/local database, never production.

---

# 38. Database Test Isolation

Database tests should isolate their data.

Possible strategies include:

* dedicated test database,
* transaction rollback,
* unique schema/database per test suite.

Do not allow tests to mutate developer production-like data unexpectedly.

The implemented strategy requires both `APP_ENV=test` and a database name ending in `_test`.
The PostgreSQL integration suite then creates a unique schema for the suite and removes it
automatically. Missing safe configuration fails the suite; it is never silently skipped.

---

# 39. Backup Relationship

Database architecture must remain compatible with the backup policy defined in:

```text
/docs/operations/BACKUP_RESTORE.md
```

Backup implementation is not owned by individual feature modules.

---

# 40. Security Relationship

Database configuration and access must comply with:

```text
/docs/security/SECURITY.md
```

Credentials are secrets.

Database access must not be directly exposed to the browser.

---

# 41. Provider Relationship

Storage blobs are not automatically stored inside PostgreSQL.

File metadata belongs in the database where appropriate.

Binary user media belongs behind:

```text
StorageProvider
```

unless a later documented decision changes this.

---

# 42. Failure Behavior

Database failures must fail safely.

Do not:

* silently skip failed writes,
* pretend transactions succeeded,
* consume credits when persistence failed,
* report payment success without committed state.

Errors should be logged with correlation IDs where applicable.

---

# 43. Phase 0 Completion Criteria

Database foundation is Phase 0 complete when:

```text
[x] PostgreSQL connection configuration works

[x] Environment validation protects production values

[x] API can health-check database connectivity

[x] Versioned migration runner exists

[x] Migration history is tracked

[x] Migration status can be inspected

[x] Failed migration stops the migration sequence

[x] Database tests do not target production

[x] Repeated migration execution behaves safely

[x] Documentation reflects the actual selected implementation
```

---

# 44. Non-Goals for Phase 0

Do not implement during database foundation:

* complete auth schema,
* complete project schema,
* full Template Studio tables,
* billing ledger implementation,
* final render queue schema,
* support system,
* analytics warehouse,
* marketplace schema.

Those belong to their respective phases.

---

# 45. Final Principle

The database is a source of durable product truth.

Prefer:

* explicit migrations,
* transactional consistency,
* traceable history,
* clear ownership,
* safe recovery

over rapid speculative schema generation.

Phase 0 should create a small, reliable PostgreSQL foundation—not the complete final database.

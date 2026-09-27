# Database migrations

Production migration files belong here and use the immutable
`NNNN_readable_name.sql` convention. The runner creates and owns the
`schema_migrations` history table automatically.

`0001_queue_foundation.sql` adds the generic PostgreSQL-backed background-job
table required by Phase 0 Task 6. It intentionally contains no product-specific
job type, handler, render, billing, or notification schema.

Migrations are transaction-only. A future operation that PostgreSQL cannot run
inside a transaction requires an explicit runner and recovery-policy decision;
it must not be added with an implicit non-transactional escape hatch.

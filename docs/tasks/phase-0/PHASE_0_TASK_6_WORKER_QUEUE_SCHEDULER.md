# Codex Task — Phase 0 / Task 6
## Worker Foundation Hardening & Queue / Scheduler Abstraction

Follow the project documentation reading order exactly:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `docs/plans/PHASE_0_FOUNDATION.md`
5. `ARCHITECTURE.md`
6. `docs/architecture/DATABASE.md`
7. `docs/security/SECURITY.md`
8. `docs/architecture/PROVIDERS.md`

Read additional documentation only if this task genuinely requires it.

Do not load unrelated product documentation unnecessarily.

---

# Current Task

Implement only:

**Phase 0 — Task 6: Worker Foundation Hardening and Queue/Scheduler Abstraction**

This task creates the generic asynchronous job-processing foundation that later phases will use.

Do not implement render jobs, Template Factory jobs, email jobs, media processing or billing jobs yet.

Do not begin Task 7.

---

# Required Outcomes

By the end of this task, the repository must have:

- a stable generic queue abstraction
- a PostgreSQL-backed queue foundation suitable for V1
- worker registration / identity
- safe job claiming
- job lifecycle foundation
- retry metadata foundation
- stale-job recovery foundation
- cancellation signal foundation
- scheduler abstraction
- scheduled-job registration foundation
- graceful worker shutdown
- concurrency control foundation
- worker heartbeats or equivalent liveness metadata where justified
- focused tests
- documentation updates
- no product-specific background jobs

---

# 1. Queue Package Ownership

Use the existing:

```text
packages/queue
```

package as the canonical home for queue/scheduler abstractions.

Do not create a second competing queue package.

Keep product-specific job handlers out of the core queue package.

Preferred dependency direction:

```text
product/application service
        ↓
queue interface
        ↓
PostgreSQL queue adapter
        ↓
PostgreSQL
```

Do not let the queue package depend on:

- Template Engine
- billing product logic
- rendering product logic
- admin UI
- web UI

---

# 2. QueueProvider / Queue Interface

Create a generic queue contract.

It should expose only the capabilities required by documented architecture.

Conceptual operations may include:

```text
enqueue()
claim()
complete()
fail()
cancel()
heartbeat()
releaseOrRetry()
getStatus()
```

Exact method names may differ.

Do not over-design speculative methods.

The interface must support later jobs such as:

- render
- media normalization
- cleanup
- Template Factory
- notifications

without hard-coding those job types now.

---

# 3. Job Identity

Every job must have a stable non-sensitive identifier.

Use the repository's chosen ID strategy consistently.

A job ID must not include:

- user email
- secrets
- raw payload data

The ID should be suitable for:

- logs
- correlation
- status lookup
- retry tracking

Do not treat job IDs as authorization.

---

# 4. Generic Job Model

Create a minimal generic job persistence model.

Suggested fields may include:

```text
id
type
payload
status
priority
attempt_count
max_attempts
available_at
claimed_at
claimed_by
heartbeat_at
completed_at
failed_at
cancel_requested_at
created_at
updated_at
last_error_code
```

Exact schema may differ if justified.

Do not add render-specific fields.

Do not add billing-specific fields.

Do not add user/project ownership fields unless the generic queue truly requires them.

Product job metadata belongs in future job payload/domain tables.

---

# 5. Job Status Model

Use a small generic lifecycle suitable for infrastructure.

Example:

```text
queued
processing
completed
failed
cancelled
```

A retryable failure may transition back to:

```text
queued
```

with a future `available_at`.

Do not reuse the future render-specific `credit_reserved` state inside the generic queue.

The render domain will layer its own state machine above this queue later.

---

# 6. PostgreSQL-Backed Queue

V1 should use a PostgreSQL-backed queue foundation.

Use the existing database package.

Do not introduce Redis, RabbitMQ, SQS or another external broker in Phase 0.

Requirements:

- safe concurrent claims
- no duplicate worker ownership
- transactionally safe state transitions
- retryable jobs
- delayed availability
- priority support where appropriate
- stale claim recovery

Use PostgreSQL primitives appropriate for safe job claiming.

Possible mechanisms may include:

- `FOR UPDATE SKIP LOCKED`
- advisory locks where appropriate

Choose one clean approach.

Document the choice.

---

# 7. Queue Migration

Add only the minimum infrastructure migration(s) required by the generic queue.

This is an allowed Phase 0 infrastructure table.

Do NOT create:

- render_jobs domain table
- template_factory_jobs domain table
- email_jobs product table
- billing jobs
- user/project tables

The generic queue table is infrastructure.

Migration must follow the existing migration system.

---

# 8. Migration Safety

Run and test the new migration using the established migration runner.

Verify:

- first migration run applies queue table
- second run is safe
- migration status is correct
- checksum/integrity behavior remains valid
- no product-domain table is added

Do not bypass migration tooling.

---

# 9. Job Payload

Generic job payload should support structured data.

Use:

```text
JSON / JSONB
```

where appropriate.

Treat payload as untrusted application data.

Do not allow payload to become executable code.

Do not deserialize into arbitrary classes/functions.

Keep payload size bounded.

Add a reasonable size/config boundary if practical.

---

# 10. Job Type

Job type should be an explicit validated identifier.

Examples later might be:

```text
render.export
media.normalize
cleanup.storage
template.generate
```

Do not register these real product handlers yet.

For Phase 0 tests use test-only types such as:

```text
test.echo
test.retry
test.cancel
```

Do not leave production test handlers enabled in production bootstrap.

---

# 11. Priority

Queue should support a generic priority value.

Do not encode:

```text
Free
Creator
Pro
```

inside queue infrastructure.

The future render application service may map entitlement to queue priority.

Queue only understands numeric or normalized priority.

Use a bounded range.

---

# 12. Enqueue

Enqueue must:

- validate job type
- validate payload
- validate priority
- validate max attempts
- set initial state
- set `available_at`
- persist transactionally

Return stable job metadata.

Do not execute the job inside `enqueue()`.

---

# 13. Claiming

Workers must claim jobs safely.

Requirements:

- two workers must not process the same job simultaneously
- only eligible queued jobs may be claimed
- delayed jobs are not claimed before `available_at`
- higher priority may be preferred
- ordering should remain deterministic enough for testing

Use one database transaction for claim state transition.

---

# 14. Worker Identity

Every worker process should have a stable runtime identifier.

Task 2 already introduced:

```text
WORKER_NAME
```

Use or extend this safely.

Worker identity should appear in:

- claim metadata
- logs
- heartbeat metadata where used

Do not expose host secrets.

If multiple worker instances share the same configured name, append a non-sensitive runtime instance identifier.

---

# 15. Worker Concurrency

Add a configurable worker concurrency foundation.

Keep the default conservative.

Example conceptual config:

```text
WORKER_CONCURRENCY=1
```

or a small safe default.

Requirements:

- validated positive integer
- bounded maximum
- server-only
- configurable per environment

Do not launch unbounded parallel processing.

Do not add render-specific concurrency yet.

---

# 16. Worker Polling

Implement a simple queue-consumption loop.

Requirements:

- controlled polling interval
- no busy-spin loop
- graceful stop
- handles no-job case efficiently
- logs safe lifecycle information

A PostgreSQL LISTEN/NOTIFY optimization is optional.

Do not introduce complexity unless necessary.

---

# 17. Job Handlers

Create a generic handler registry.

Conceptual pattern:

```text
registerHandler(jobType, handler)
```

or equivalent.

Requirements:

- duplicate registration rejected
- unknown job type fails safely
- test handlers isolated from production
- handler receives typed/safe execution context

Do not hard-code handlers in the queue core.

---

# 18. Handler Context

Handler context may include:

- job ID
- payload
- attempt number
- cancellation-check function
- logger/correlation context
- provider dependencies later

Keep it minimal.

Do not pass unrestricted database/admin internals unless required.

---

# 19. Job Completion

On successful handler completion:

```text
processing → completed
```

Persist terminal metadata.

Completion must be idempotent where practical.

Do not allow a stale worker to complete a job owned by another worker after ownership changed.

---

# 20. Job Failure

On handler failure:

- record safe internal error metadata
- increment attempt count
- decide retry or terminal failure
- do not expose stack traces in persisted public-facing fields
- retain enough diagnostic information for operations

Do not persist secrets from thrown exceptions.

---

# 21. Retry Policy

Provide generic retry support.

Use:

- `attempt_count`
- `max_attempts`
- `available_at`

Backoff may be:

- fixed
- linear
- exponential

Choose a simple deterministic default.

Allow future job types to customize within safe bounds.

Do not retry forever.

---

# 22. Retry Safety

A retry must not create a new independent job unless explicitly designed.

Prefer reusing the same logical job ID/record with updated attempt metadata.

Later product domains will be responsible for idempotent side effects.

Queue infrastructure must not pretend all handlers are idempotent automatically.

---

# 23. Cancellation Request

Support a generic cancellation request signal.

Requirements:

- queued jobs can be cancelled before processing
- processing jobs can receive a cancellation request
- worker handler can check whether cancellation was requested
- queue infrastructure must not forcibly kill arbitrary code unsafely

Do not implement OS-process termination for jobs in this task.

---

# 24. Cancellation Semantics

For queued job:

```text
queued → cancelled
```

For processing job:

```text
cancel_requested_at set
```

The handler may exit cooperatively.

After cooperative cancellation:

```text
processing → cancelled
```

Do not claim every processing job can be instantly stopped.

---

# 25. Heartbeat

Evaluate and implement lightweight processing heartbeat support.

Purpose:

- detect dead/stuck workers
- support stale-job recovery

A processing worker may update:

```text
heartbeat_at
```

at a controlled interval.

Do not update database every few milliseconds.

Choose a reasonable interval.

---

# 26. Stale Job Recovery

Implement generic stale processing recovery.

Example:

If:

```text
status=processing
heartbeat_at older than threshold
```

then a recovery process may:

- return job to queue if attempts remain
- or fail the job if retry limit is exhausted

This transition must be transactional.

Do not recover healthy active jobs.

---

# 27. Recovery Threshold

Add validated server-only config such as:

```text
QUEUE_STALE_AFTER_SECONDS
```

or an equivalent safe constant/config.

Use sensible local defaults.

Production may require explicit config if needed.

Do not expose this value to the browser.

---

# 28. Scheduler Abstraction

Create a central scheduler abstraction.

The scheduler is responsible for producing jobs at defined times/frequencies.

It should support future tasks such as:

- storage cleanup
- render reconciliation
- backups entry points
- subscription checks
- Template Factory schedules

Do not implement those product schedules now.

---

# 29. Scheduler Registry

Create a registry for scheduled job definitions.

Conceptual structure:

```text
name
schedule/frequency
job type
payload factory
enabled
```

Do not require cron syntax if a simpler interval abstraction is sufficient for Phase 0.

Choose an approach that can grow without over-engineering.

---

# 30. Scheduler Leadership

Prevent multiple worker processes from all enqueueing the same scheduled job simultaneously.

For PostgreSQL-backed V1, use a safe single-leader or distributed lock approach.

Possible:

- PostgreSQL advisory lock

Document the choice.

Do not rely only on "we usually run one worker."

---

# 31. Scheduler Idempotency

Scheduled enqueueing must avoid duplicates.

Use a deterministic schedule occurrence key or equivalent.

Example concept:

```text
schedule_name + scheduled_time
```

Do not enqueue duplicate instances for the same schedule occurrence after restart.

---

# 32. Scheduler Phase 0 Test Jobs

Use test-only schedule definitions if needed to prove the system.

Do not add real cleanup/render/template schedules yet.

Test-only schedules must not run in production bootstrap.

---

# 33. Queue Health

Provide an internal queue health/readiness capability.

Potential checks:

- DB reachable
- queue table exists
- basic lightweight query works

Do not expose job payloads in health output.

Do not automatically make public `/health` list sensitive queue details.

---

# 34. Worker Startup

Worker startup should:

1. validate environment
2. connect database
3. initialize queue
4. register allowed handlers
5. start scheduler if enabled
6. start polling workers
7. log safe startup metadata

If critical initialization fails:

- exit non-zero
- do not run half-initialized

---

# 35. Worker Graceful Shutdown

On SIGINT/SIGTERM:

- stop claiming new jobs
- stop scheduler leadership
- wait for active jobs up to configured timeout
- request cooperative cancellation/finish behavior as designed
- release resources
- close DB pool
- exit cleanly

Do not abandon owned jobs silently if recovery metadata can be updated safely.

---

# 36. Shutdown Timeout

Use the existing worker shutdown config or extend it with a bounded timeout.

Do not wait forever.

Do not forcibly corrupt job state just to exit quickly.

Document behavior.

---

# 37. Worker Failure Recovery

If process crashes unexpectedly:

- stale-job recovery should eventually detect abandoned processing jobs
- claimed jobs should not remain permanently stuck
- retries must respect max attempts

Do not require manual DB editing for ordinary worker crash recovery.

---

# 38. Queue Logging

Use structured logging.

Include safe fields:

- job ID
- job type
- attempt
- worker ID
- status transition
- duration
- correlation ID if available

Do not log full payloads by default.

Do not log secrets.

---

# 39. Error Persistence

Persist only safe diagnostic error information.

Possible fields:

```text
last_error_code
last_error_message_safe
```

Do not persist:

- full stack trace in public fields
- secrets
- raw provider responses

Detailed stack traces may remain in controlled application logs.

---

# 40. Queue Metrics Foundation

You may expose internal counters/hooks for future metrics:

- queued count
- processing count
- failed count
- retry count
- stale recovered count

Do not build a full metrics platform in Phase 0.

Keep the API minimal.

---

# 41. Admin Visibility

Do not build admin queue screens yet.

Queue query/service code should make future admin visibility possible without exposing raw payloads.

No public endpoint is required.

---

# 42. Test Database

Queue integration tests must use:

```text
app_promo_test
```

and existing test safety rules.

Never run queue integration tests against:

```text
app_promo_local
```

unless explicitly designed as a manual smoke check.

Never run against production.

---

# 43. Queue Integration Tests

Add real PostgreSQL integration tests for:

1. enqueue
2. claim
3. two workers cannot claim same job
4. priority ordering
5. delayed `available_at`
6. complete
7. fail terminally
8. retry
9. max attempts
10. queued cancellation
11. processing cancellation request
12. heartbeat update
13. stale-job recovery
14. scheduler duplicate prevention
15. unknown job type handling
16. worker shutdown behavior where practical

Use isolated test data.

Clean up after tests.

---

# 44. Concurrency Test

Include at least one real concurrency test.

Example:

- enqueue one job
- run two claim attempts concurrently
- verify only one receives ownership

Do not rely only on unit mocks for queue ownership.

---

# 45. Scheduler Leadership Test

Test that two scheduler instances/process-like actors cannot both claim leadership for the same schedule cycle.

Use PostgreSQL integration.

Do not simulate this only with in-memory locks.

---

# 46. Migration Tests

Verify queue infrastructure migration:

- applies successfully
- second run safe
- status clean
- checksum intact

Do not modify existing applied migrations.

Add a new migration file using the established naming convention.

---

# 47. Queue Schema Boundaries

The generic queue migration must not include product columns such as:

- user plan
- project ID
- render resolution
- template ID
- billing amount
- credit cost

Those belong to product/application layers.

Keep the queue infrastructure generic.

---

# 48. Payload Size

Add a reasonable maximum payload size.

The queue should not become a binary-storage mechanism.

Do not store:

- images
- videos
- large files
- base64 media

inside job payloads.

Payloads should reference storage IDs/keys later.

---

# 49. JSON Safety

Ensure payload serialization is JSON-safe.

Reject unsupported values such as functions.

Do not deserialize arbitrary prototypes/classes.

Use plain structured data.

---

# 50. Scheduler Time Standard

Store scheduler timestamps in UTC.

Do not use machine-local timezone as persistent scheduling truth.

User-facing timezone behavior belongs to product/application logic later.

---

# 51. Scheduler Clock Tests

Where time-based tests exist, use controllable/fake clock utilities if practical.

Avoid flaky tests that wait real minutes.

Do not introduce a large time framework unless necessary.

---

# 52. Environment Configuration

Extend typed server/worker config minimally.

Possible values:

```text
WORKER_CONCURRENCY
QUEUE_POLL_INTERVAL_MS
QUEUE_STALE_AFTER_SECONDS
QUEUE_HEARTBEAT_INTERVAL_SECONDS
WORKER_SHUTDOWN_TIMEOUT_MS
SCHEDULER_ENABLED
```

Use only values actually required.

Validate:

- positive ranges
- sensible bounds
- server-only behavior

Do not expose them to browser config.

---

# 53. `.env.example`

Update placeholders for new queue/worker config.

Use safe development values.

Do not include secrets.

Do not include real DB credentials.

---

# 54. README

Update README minimally.

Include:

- how to run worker
- how queue depends on PostgreSQL
- test DB requirement for queue integration tests
- scheduler is infrastructure-only in Phase 0

Do not document non-existent product jobs.

---

# 55. Architecture Documentation

If implementation requires a small clarification to queue ownership in `ARCHITECTURE.md`, make the minimum update.

Do not rewrite unrelated architecture.

If a new dedicated queue doc would be useful, do not create it automatically unless clearly necessary for this task.

The existing docs should remain sufficient unless a real gap is discovered.

---

# 56. Scope Restrictions

Do NOT implement:

- render jobs
- media processing jobs
- Template Factory jobs
- email delivery jobs
- cleanup product jobs
- billing jobs
- subscription scheduler
- Store Validator jobs
- provider network integrations
- Redis/RabbitMQ/SQS
- FFmpeg
- Template Schema
- Scene Engine
- auth
- billing
- public APIs for queue management
- admin queue UI

Do not start Task 7.

---

# 57. Dependencies

Prefer using:

- existing PostgreSQL package
- Node built-ins

Do not add Redis or another broker client.

If a helper package is needed for scheduling/backoff, justify it.

Avoid paid dependencies.

Avoid large workflow engines.

---

# 58. Verification

Run at minimum:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Run real PostgreSQL queue integration tests against `app_promo_test`.

Run migration commands/status as needed.

Perform a controlled worker smoke test.

Verify:

- worker boots
- queue connects
- test job can enqueue/process in test-only mode
- shutdown is clean
- stale-job recovery test passes
- scheduler duplicate prevention passes

Do not leave test jobs in the local database.

---

# 59. Git Safety

Verify:

- no secrets staged
- no runtime job payload dumps tracked
- no test DB artifacts tracked
- no generated logs committed

Do not commit or push unless explicitly instructed.

---

# 60. CURRENT_STATE Update

Update:

```text
docs/plans/CURRENT_STATE.md
```

Record:

- queue package/adapter
- migration added
- job lifecycle
- retry model
- cancellation model
- worker concurrency
- scheduler leadership strategy
- config variables
- integration tests
- known limitations

The next recommended task should be:

> Phase 0 — Task 7: CI Foundation, Repository Quality Gates and Phase 0 Completion Audit

unless a blocker exists.

Do not mark Phase 0 complete yet.

---

# 61. Completion Report

At the end report:

## Changed
Important files/modules.

## Queue
- persistence model
- claim strategy
- retry strategy
- cancellation
- stale recovery

## Scheduler
- abstraction
- leadership
- duplicate prevention

## Worker
- concurrency
- polling
- shutdown

## Database
List migration(s) created.

## Environment
List new variable names only.

## Tests / Verification
Exact commands and results.

## Security
Confirm:
- payloads are bounded
- full payloads are not logged
- test DB safety preserved

## Known Issues
Remaining limitations.

## Documentation
Confirm README / CURRENT_STATE updates.

## Next Recommended Task
State Task 7 only.

Do not begin it automatically.

---

# Final Principle

Phase 0 needs a boring, reliable asynchronous foundation.

The queue must be:

- generic
- PostgreSQL-backed
- concurrency-safe
- retry-aware
- cancellation-aware
- recoverable after worker crashes
- testable

The scheduler must be:

- centralized
- duplicate-safe
- UTC-based
- ready for future product jobs

without implementing those product jobs yet.

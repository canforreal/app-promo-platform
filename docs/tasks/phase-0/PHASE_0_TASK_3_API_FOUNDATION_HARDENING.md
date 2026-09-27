# Codex Task — Phase 0 / Task 3
## API Foundation Hardening — Structured Logging, Correlation IDs, Error Handling, CORS & Security Headers

Follow the project documentation reading order exactly:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `docs/plans/PHASE_0_FOUNDATION.md`
5. `docs/security/SECURITY.md`
6. `ARCHITECTURE.md`

Read additional documentation only if the current task genuinely requires it.

Do not load unrelated product documentation unnecessarily.

---

# Current Task

Implement only:

**Phase 0 — Task 3: API Foundation Hardening**

This task establishes shared API safety and operational behavior before database/provider implementation.

Do not begin Task 4 or later work.

---

# Required Outcomes

By the end of this task, `apps/api` must have:

- structured logging
- request/correlation IDs
- centralized error handling
- standardized safe error responses
- validated CORS behavior
- foundational production security headers
- graceful shutdown behavior verified
- focused tests for these behaviors

Do not implement product routes beyond minimal foundation routes required for testing.

---

# 1. Structured Logging

Use Fastify's logging capabilities or a minimal compatible structured-logging approach.

Requirements:

- machine-readable structured logs
- environment-aware log level from validated config
- request/correlation ID included where practical
- safe startup/shutdown logs
- safe error logs

Do not log secrets.

Do not log raw private request bodies by default.

Do not introduce a second unrelated logging framework if Fastify/Pino already satisfies requirements.

---

# 2. Log-Level Integration

Use the validated `LOG_LEVEL` configuration introduced in Task 2.

The logger must honor the configured allowlisted level.

Do not parse `process.env.LOG_LEVEL` directly in random modules.

All access must flow through the validated config boundary.

---

# 3. Sensitive Logging Rules

Create or document redaction for known sensitive fields where relevant.

Examples to protect:

- `password`
- `token`
- `authorization`
- `cookie`
- `set-cookie`
- `secret`
- `apiKey`
- `accessToken`
- `refreshToken`

Use the logging library's redaction facilities where practical.

Do not invent fake security guarantees if a field is not actually redacted.

Add focused tests where practical.

---

# 4. Correlation / Request IDs

Every API request must have a stable request/correlation identifier.

Requirements:

- generate a secure identifier when no valid incoming value exists
- optionally accept a trusted-format incoming correlation ID if explicitly designed
- include the ID in request logs
- include the ID in safe error responses
- make it available to route handlers/services

Do not use:

- user email
- user ID
- project ID
- IP address

as the correlation ID.

Use a non-sensitive random identifier.

---

# 5. Response Header

Expose the request/correlation ID in a response header.

Use a consistent header, for example:

```text
x-request-id
```

If another documented Fastify convention is selected, use it consistently.

Add a test proving the header exists.

---

# 6. Centralized Error Model

Create a small application error model.

At minimum distinguish:

- expected/safe operational errors
- validation errors
- unknown/internal errors

Do not build the entire future product error taxonomy yet.

The foundation should support fields such as:

```text
code
message
statusCode
details?   // only when safe
```

Do not leak internal implementation details.

---

# 7. Standard API Error Response

External API errors should use a consistent shape.

Target concept:

```json
{
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "An unexpected error occurred.",
    "correlationId": "..."
  }
}
```

For safe validation/operational errors, use an appropriate safe message/code.

Never return:

- stack trace
- filesystem paths
- raw SQL
- env values
- secret/provider details

to the client.

---

# 8. Unknown/Internal Errors

For unexpected errors:

- log the real exception internally
- return a generic safe external error
- include correlation ID
- use HTTP 500

Do not expose `error.message` directly unless explicitly marked safe.

---

# 9. Validation Errors

Normalize Fastify/schema validation errors into the standard API error format.

Requirements:

- safe validation code
- HTTP 400
- useful but non-sensitive message
- correlation ID

Do not expose framework internals unnecessarily.

---

# 10. Not Found Behavior

Unknown API routes must return a standardized safe 404 response.

Example concept:

```text
ROUTE_NOT_FOUND
```

Use the same API error envelope.

Do not return framework default HTML error pages.

---

# 11. Method / Request Errors

Where practical, ensure malformed request behavior remains JSON and follows the standard error policy.

Do not over-engineer every HTTP edge case in this task.

Focus on a consistent API foundation.

---

# 12. CORS

Connect Fastify CORS behavior to the validated `CORS_ORIGINS` config created in Task 2.

Requirements:

- explicit allowlist
- multiple origins supported
- production must not fall back to `*`
- reject/deny unapproved origins appropriately
- requests without `Origin` that are valid server-to-server/tool requests should not be broken unnecessarily
- local development origins may be allowed through config

Do not hard-code the final production domain.

Do not create a permissive wildcard fallback.

---

# 13. CORS Tests

Add focused tests for:

1. allowed origin receives appropriate CORS response
2. disallowed origin is not granted access
3. production config cannot silently become wildcard
4. multiple configured origins behave correctly if supported

Use the actual Fastify app/test injection where practical.

---

# 14. Security Headers Foundation

Add foundational HTTP security headers appropriate for the API.

Evaluate at minimum:

- `X-Content-Type-Options: nosniff`
- `Referrer-Policy`
- framing policy where relevant
- `Permissions-Policy` where relevant
- HSTS behavior for production HTTPS deployments
- CSP considerations where relevant to an API response

Use a maintained Fastify-compatible security-header plugin if appropriate.

Do not add a conflicting custom header implementation when a maintained plugin solves the problem.

---

# 15. HSTS Safety

Do not force unsafe HSTS behavior in local HTTP development.

Production behavior should be environment-aware.

If HSTS is only appropriate behind confirmed HTTPS/proxy behavior, document/configure it correctly.

Do not create local-development breakage merely to check a security box.

---

# 16. CSP Scope

The API itself is mostly JSON.

Do not invent a complex browser-page CSP in `apps/api` if it does not serve HTML.

If the selected security plugin sets API-safe defaults, keep them appropriate.

Public web-app CSP will be handled with the web application later.

Document any intentionally deferred web CSP work rather than pretending it is complete.

---

# 17. API Health Route

Preserve the existing minimal API health/smoke route behavior if it already exists.

This task may normalize its headers/logging/error behavior.

Do not add database/provider health dependencies yet.

Database health belongs to the dedicated database task.

---

# 18. Health Response Safety

Health responses must not expose:

- environment secrets
- internal paths
- configuration dumps
- credentials

A minimal foundation response is enough.

---

# 19. Graceful Shutdown

Verify and harden API shutdown behavior.

At minimum handle appropriate termination signals for the runtime environment where practical.

Shutdown should:

- stop accepting new work
- close the Fastify server
- exit cleanly

No database/provider cleanup exists yet, so do not invent fake cleanup logic.

Design bootstrap so future cleanup hooks can be added.

---

# 20. Startup Failures

If API bootstrap fails:

- log the failure safely
- return a failing process exit code
- do not print secrets
- do not continue in a half-started state

Add focused test or smoke verification where practical.

---

# 21. App Factory / Testability

If not already present, separate Fastify app construction from the process `listen()` bootstrap.

Preferred concept:

```text
buildApp()
startServer()
```

This allows tests to use Fastify injection without opening real ports.

Do not restructure unrelated applications unnecessarily.

---

# 22. API Foundation Module Boundaries

Keep foundation concerns organized.

Possible structure:

```text
apps/api/src/
  app.ts
  server.ts
  config/
  errors/
  logging/
  plugins/
```

Exact structure may differ.

Avoid one giant bootstrap file.

Do not create excessive layers for a small foundation.

---

# 23. Tests

Add focused automated tests.

At minimum cover:

- request ID returned
- standardized 404 error
- standardized internal error
- validation error normalization
- stack traces not exposed
- allowed CORS origin
- disallowed CORS origin
- security headers present where expected
- log/config integration where practical

Do not create brittle tests that assert irrelevant framework internals.

---

# 24. No Secret Leakage Tests

Add at least one focused test or verification proving an internal thrown error containing a sensitive-looking detail is not returned verbatim to the client.

Example internal error:

```text
DATABASE_URL=secret-example
```

The response must not include the sensitive string.

Do not use any real secret in tests.

---

# 25. Security Header Tests

Verify selected API security headers through Fastify injection.

Only assert headers intentionally required by this task.

Do not create a test that locks the project permanently to every default header of a third-party plugin.

---

# 26. Request ID Tests

Verify:

- response contains ID
- error response includes same correlation ID
- two independent requests receive distinct generated IDs

If incoming ID support is implemented, test validation behavior.

Do not accept arbitrary extremely long/untrusted IDs without constraints.

---

# 27. Scope Restrictions

Do NOT implement:

- PostgreSQL
- database migrations
- database health
- StorageProvider
- LocalDiskStorage
- MailProvider
- PaymentProvider
- SMTP
- authentication
- OAuth
- sessions
- 2FA
- RBAC
- billing
- credits
- queue
- rendering
- FFmpeg
- Template Schema
- Scene Engine
- Store Validator
- public website

Do not start Task 4 automatically.

---

# 28. Dependency Rules

Only add dependencies needed for this API-hardening task.

Likely candidates may include maintained Fastify plugins for:

- CORS
- security headers

Use existing Fastify/Pino logging where possible.

Do not add:

- a second logger
- a broad security framework
- database packages
- auth packages

unless explicitly required by this task, which they should not be.

---

# 29. Verification

Run at minimum:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Also perform an API smoke test.

Verify:

- valid local config boots
- health/minimal route responds
- 404 uses standard error format
- an intentionally failing test route/test harness proves internal errors are sanitized

Do not expose a permanent public debug/error route solely for testing.

Use test-only routes/hooks where possible.

---

# 30. CURRENT_STATE Update

Update:

```text
docs/plans/CURRENT_STATE.md
```

Record:

- API logging foundation
- correlation IDs
- centralized errors
- CORS hardening
- security-header foundation
- tests passed
- known limitations

The next recommended task should be:

> Phase 0 — Task 4: PostgreSQL Connection and Migration Foundation

unless a blocker exists.

Do not mark Phase 0 complete.

---

# 31. Completion Report

At the end report:

## Changed
Important files/modules changed.

## Dependencies
New dependencies and why they were required.

## API Behavior
Summarize:
- request ID
- error envelope
- CORS
- security headers
- shutdown behavior

## Tests / Verification
Exact commands run and results.

## Known Issues
Current failures or intentionally deferred items.

## Documentation
Confirm `CURRENT_STATE.md` update.

## Next Recommended Task
State the next task only.

Do not begin Task 4 automatically.

---

# Final Principle

This task should make the API foundation:

- observable
- safe by default
- consistent in failure behavior
- testable
- ready for database/provider integration

without introducing product features.

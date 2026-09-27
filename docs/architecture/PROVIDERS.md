# PROVIDERS.md

# Provider Architecture

## 1. Purpose

This document defines the provider-abstraction architecture for infrastructure and third-party integrations.

The product must not tightly couple core business logic to a specific external service.

Primary V1 provider abstractions include:

* StorageProvider
* MailProvider
* PaymentProvider

Future provider abstractions may include:

* AIProvider
* SearchProvider
* AnalyticsProvider
* NotificationProvider

Only introduce new provider abstractions when they solve a real integration boundary.

Do not create abstractions merely for abstraction's sake.

---

# 2. Core Principle

Business logic should depend on provider interfaces, not provider-specific SDKs.

Preferred direction:

```text
Business / Domain Logic
        ↓
Provider Interface
        ↓
Concrete Adapter
        ↓
External Service
```

Example:

```text
Billing Service
      ↓
PaymentProvider
      ↓
IyzicoPaymentProvider
      ↓
iyzico API
```

Do not allow provider-specific behavior to spread throughout unrelated modules.

---

# 3. Provider Responsibilities

A provider should:

* expose a stable application-facing interface,
* normalize provider-specific behavior,
* translate external errors into internal error types,
* hide low-level SDK differences,
* support testing through mocks/fakes,
* remain replaceable.

A provider should not:

* own unrelated product/business decisions,
* silently change entitlement rules,
* bypass authorization,
* expose provider secrets to the frontend.

---

# 4. Configuration

All provider credentials must come from validated environment configuration or an approved future Secret Manager.

Do not hard-code:

* API keys,
* client secrets,
* merchant keys,
* SMTP passwords,
* storage credentials,
* webhook secrets.

Each environment may use different provider configuration.

Examples:

```text
local
test
staging
production
```

Test environments should use sandbox/test credentials where available.

---

# 5. Provider Lifecycle

Providers may need initialization and cleanup.

Common capabilities may include:

* initialize,
* health check,
* graceful shutdown.

Do not assume every provider requires all lifecycle hooks.

Use them only where technically necessary.

---

# 6. Error Normalization

External provider errors must be translated into internal application errors.

Example:

Provider-specific:

```text
IYZICO_INVALID_CARD
```

Application-facing:

```text
PAYMENT_METHOD_REJECTED
```

Do not leak:

* raw provider stack traces,
* private request payloads,
* credentials,
* provider secrets.

Internal logs may retain safe diagnostic metadata.

---

# 7. Retry Rules

Retries must be provider-specific and safe.

Do not automatically retry every external request.

Safe retry candidates may include:

* transient network errors,
* temporary 5xx responses,
* timeouts,
* idempotent operations.

Unsafe automatic retry candidates may include:

* non-idempotent payment creation,
* destructive provider operations,
* ambiguous external state changes.

Where available, use idempotency keys.

---

# 8. Timeouts

All network-based providers must use explicit timeouts.

Do not allow external providers to block application requests indefinitely.

Timeout behavior should produce a clear internal error state.

---

# 9. Observability

Provider interactions should record safe operational telemetry.

Examples:

* provider name,
* operation,
* success/failure,
* duration,
* correlation ID.

Do not log full sensitive payloads.

---

# 10. Health Checks

Where meaningful, providers may expose health/readiness checks.

Examples:

* storage writable/readable,
* SMTP configuration available,
* payment provider configuration valid.

Public health endpoints must not expose provider credentials or detailed private account information.

---

# 11. StorageProvider

StorageProvider abstracts persistent binary/object storage.

V1 implementation:

```text
LocalDiskStorage
```

Future implementations may include:

```text
S3Storage
R2Storage
```

Business logic must not depend on local filesystem paths.

---

# 12. StorageProvider Responsibilities

StorageProvider may support operations such as:

```text
put()
get()
delete()
exists()
copy()
move()
createReadAccess()
getMetadata()
```

Exact method names may differ.

The interface must support the product's real needs without exposing unnecessary filesystem details.

---

# 13. Storage Keys

Use logical storage keys rather than allowing arbitrary user filesystem paths.

Example:

```text
users/{userId}/projects/{projectId}/media/{mediaId}
```

Provider adapters may map logical keys to:

* local disk paths,
* object storage keys.

User input must never directly determine unrestricted filesystem paths.

---

# 14. LocalDiskStorage

V1 uses LocalDiskStorage.

LocalDiskStorage must:

* operate only inside an approved storage root,
* prevent path traversal,
* create directories safely,
* handle missing files predictably,
* use safe file permissions where applicable,
* be testable with temporary directories.

Do not allow storage keys such as:

```text
../../secret.env
```

to escape the storage root.

---

# 15. Storage Namespaces

Separate logical storage categories where appropriate.

Examples:

```text
uploads/
working/
thumbnails/
renders/
temporary/
public/
```

Private user files must not automatically be stored in public namespaces.

---

# 16. Private Storage

Private storage is the default for:

* user logos,
* screenshots,
* videos,
* music,
* custom fonts,
* project source media.

Access should occur through authorized application routes or secure temporary access mechanisms.

Do not expose predictable public URLs for private source media.

---

# 17. Public Storage

Public storage may be used only for deliberately public assets such as:

* published template thumbnails,
* approved template previews,
* public showcase derivatives,
* marketing assets.

Public publication must be explicit.

Private originals should remain private.

---

# 18. Temporary Access

Future object-storage implementations may use signed URLs.

LocalDiskStorage may implement equivalent authorized download routes.

Temporary read access should:

* expire where appropriate,
* validate ownership/authorization,
* avoid exposing server filesystem paths.

---

# 19. Storage Retention

StorageProvider itself should not independently decide product retention.

Retention rules belong to application/domain policies.

Examples:

* orphan uploads: approximately 30 days,
* final render outputs: approximately 7 days,
* project trash: 7 days.

Cleanup jobs use StorageProvider to enforce these policies.

---

# 20. Storage Deletion

Deletion should be explicit.

Before deleting a working asset, the application should verify that it is no longer required by an active project/version.

Do not recursively delete user directories based only on untrusted client input.

---

# 21. Storage Testing

Phase 0 LocalDiskStorage tests should use isolated temporary directories.

Minimum tests should verify:

* write,
* read,
* exists,
* delete,
* invalid traversal rejection,
* cleanup.

Tests must not write into production/user storage.

---

# 22. Storage Migration

Future LocalDisk → S3/R2 migration must be possible without changing project/business logic.

A migration may require:

* copying existing binaries,
* updating storage metadata if representation changes,
* verification,
* controlled cutover.

Provider abstraction is intended to make this possible.

---

# 23. Multi-Worker Constraint

LocalDiskStorage is valid while web/API/worker services share access to the same disk.

If render workers move to separate physical machines, one of the following becomes necessary:

* shared filesystem,
* object storage,
* another documented distributed storage solution.

Do not assume local disk remains valid after horizontal worker scaling.

---

# 24. MailProvider

MailProvider abstracts transactional email delivery.

V1 implementation may use SMTP.

Examples of system emails:

* email verification,
* password reset,
* security notifications,
* render completion,
* support replies,
* billing notifications,
* account events.

---

# 25. MailProvider Interface

MailProvider should expose product-oriented operations or a safe generic send method.

Conceptual example:

```text
send({
  to,
  subject,
  template,
  data
})
```

Do not scatter direct SMTP calls across product modules.

---

# 26. Email Templates

Email templates should be versionable or centrally managed where necessary.

Do not embed long duplicated email HTML inside business services.

Email content should support:

* localization,
* branding,
* safe escaping.

---

# 27. Mail Security

Do not allow users to control:

* arbitrary SMTP headers,
* unrestricted from-addresses,
* raw provider credentials.

User-controlled content must be escaped/sanitized as appropriate.

---

# 28. Email Queueing

V1 may send some simple email directly through MailProvider where safe and fast.

Architecture should allow later asynchronous mail jobs.

High-volume or retry-sensitive mail should eventually move to the background queue.

---

# 29. SMTP V1 Scope

V1 only requires SMTP/MailProvider integration.

Advanced infrastructure such as:

* bounce processing,
* complaint handling,
* separate marketing domains,
* advanced deliverability automation

is outside the initial V1 scope.

These may be added later without changing business services.

---

# 30. PaymentProvider

PaymentProvider abstracts payment-provider-specific behavior.

V1 likely uses:

```text
IyzicoPaymentProvider
```

Future:

```text
StripePaymentProvider
```

or another approved provider may be introduced.

Billing business rules must remain provider-neutral.

---

# 31. PaymentProvider Responsibilities

Typical capabilities may include:

```text
createPayment()
verifyPayment()
createSubscription()
updateSubscription()
cancelSubscription()
refund()
verifyWebhook()
getPaymentStatus()
```

Exact API depends on real product/payment-provider needs.

Do not add unused methods speculatively.

---

# 32. Billing vs Payment Provider

The billing domain owns:

* plans,
* entitlements,
* credits,
* subscription rules,
* upgrade/downgrade rules,
* billing profile,
* refund policy.

PaymentProvider owns:

* communication with payment service,
* provider transaction IDs,
* provider request/response normalization,
* webhook verification.

Do not let iyzico define the product's internal billing model.

---

# 33. Payment Secrets

Payment-provider keys and merchant secrets are server-only.

Never expose them to browser JavaScript.

Only publish provider values specifically designed to be public where required.

---

# 34. Payment Verification

Client-side success redirects are not sufficient proof of payment.

The server must verify authoritative payment/provider state.

Where webhooks are used:

* verify signatures/authenticity,
* handle duplicate delivery,
* make processing idempotent.

---

# 35. Payment Idempotency

Payment operations must protect against duplicates.

Examples:

* duplicate webhook,
* user double-click,
* retry after timeout.

The same provider event must not grant credits twice or activate subscriptions twice.

---

# 36. Payment Metadata

Persist the minimum provider metadata needed for:

* reconciliation,
* refunds,
* dispute handling,
* customer support,
* audit.

Do not persist sensitive payment data unnecessarily.

The product must never store raw card data unless explicitly designed and legally compliant; V1 should not do so.

---

# 37. Refunds

The billing domain determines whether a refund is allowed.

PaymentProvider executes the provider-specific refund operation.

After successful provider refund, application state must update transactionally.

Do not mark a refund completed before provider confirmation.

---

# 38. Subscriptions

Internal subscription state must be normalized.

Do not let different providers produce incompatible business behavior.

Conceptual statuses may include:

```text
active
past_due
grace_period
cancel_at_period_end
cancelled
expired
```

Exact states should be finalized during billing implementation.

---

# 39. Provider Webhooks

Provider webhook endpoints must:

* authenticate provider event,
* validate payload,
* use idempotency,
* process transactionally,
* return appropriate HTTP status.

Webhook handlers must not trust user session authentication because providers call them directly.

---

# 40. Provider Test Doubles

Each provider interface should support a fake/mock implementation for tests.

Examples:

```text
FakeStorageProvider
FakeMailProvider
FakePaymentProvider
```

Tests should not depend on real external providers unless explicitly running integration/sandbox tests.

---

# 41. Provider Selection

Provider implementation is selected through configuration/dependency injection.

Example:

```text
STORAGE_DRIVER=local
MAIL_DRIVER=smtp
PAYMENT_DRIVER=iyzico
```

Exact configuration names may differ.

Invalid provider configuration must fail clearly at startup.

---

# 42. Dependency Injection

Provider instances should be created in application composition/bootstrap layers.

Do not instantiate provider SDK clients inside random domain functions.

This improves:

* testability,
* replaceability,
* lifecycle management.

---

# 43. Provider-Specific SDKs

Provider SDK imports should remain inside provider adapters where possible.

Example:

```text
packages/billing/providers/iyzico/
```

rather than spreading SDK imports across:

* routes,
* UI,
* project service,
* credit service.

---

# 44. Provider Feature Differences

Different providers may support different capabilities.

Do not fake unsupported behavior.

Provider capability checks may be needed.

Example:

```text
supportsSubscriptions
supportsPartialRefund
supportsSavedPaymentMethod
```

The billing domain can respond appropriately.

---

# 45. Failure Modes

Provider integrations must handle:

* timeout,
* invalid credentials,
* service unavailable,
* rate limit,
* malformed response,
* rejected request,
* duplicate callback.

External failure must not corrupt internal application state.

---

# 46. Circuit/Degraded Behavior

V1 does not require a full circuit-breaker framework.

However, provider failures should fail predictably and surface through health/operations monitoring.

Feature flags may temporarily disable affected features.

---

# 47. AIProvider

AI is optional in V1.

Core platform functionality must work without any AIProvider.

If later introduced, AIProvider may be used for optional tasks such as:

* text suggestions,
* categorization assistance,
* design suggestions.

Do not make template rendering or editing dependent on a paid AI API.

---

# 48. AI Safety Boundary

AI output must be treated as untrusted data.

AI must not directly generate executable template code.

Any AI-assisted template information must still pass:

* Template Schema validation,
* product rules,
* security rules.

---

# 49. SearchProvider

Initial template search uses PostgreSQL.

A SearchProvider abstraction is not required during Phase 0 unless a real integration boundary appears.

Future external search engines should not force business logic rewrites.

---

# 50. AnalyticsProvider

Analytics integration is separate from core product logic.

The application may emit internal analytics events through an abstraction later.

Analytics must respect:

* user consent,
* privacy rules,
* environment separation.

Private media must never be sent as analytics content.

---

# 51. Provider Logging

Provider logs may include:

* provider name,
* operation,
* duration,
* result,
* safe external reference ID,
* correlation ID.

Never log:

* card details,
* passwords,
* API secrets,
* SMTP credentials,
* full OAuth tokens.

---

# 52. Provider Metrics

Operational monitoring may measure:

* request count,
* success rate,
* failure rate,
* latency,
* timeout count.

These metrics may later appear in health/admin monitoring.

---

# 53. Phase 0 Provider Scope

Phase 0 must implement:

### Required

* StorageProvider contract,
* LocalDiskStorage,
* LocalDiskStorage tests.

### Required foundation

* MailProvider interface,
* PaymentProvider interface.

### Optional minimal implementation

* SMTP adapter only if necessary for foundation validation.

### Explicitly not required

* iyzico integration,
* Stripe integration,
* billing flows,
* subscription logic,
* production email templates,
* AIProvider,
* external search provider.

---

# 54. Phase 0 Storage Requirement

LocalDiskStorage is mandatory in Phase 0.

This resolves previous ambiguity.

Phase 0 verification must include tests proving:

* safe write,
* safe read,
* exists,
* delete,
* path traversal protection.

---

# 55. Provider Documentation

When adding a new concrete provider, document:

* why it is needed,
* required configuration,
* sandbox/test behavior,
* failure modes,
* relevant security concerns.

Do not add undocumented critical external dependencies.

---

# 56. Final Principle

Providers are replaceable infrastructure boundaries.

Core product behavior must remain stable even if infrastructure changes.

The product should be able to move from:

```text
Local Disk → S3/R2
SMTP → another mail provider
iyzico → another payment provider
```

without rewriting unrelated application domains.

Prefer clear adapters and normalized internal behavior over direct SDK coupling.

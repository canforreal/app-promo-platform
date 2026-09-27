# AGENTS.md

## 1. Project Purpose

This repository contains a commercial SaaS platform for creating professional App Store, Google Play and social-media promotional images and videos from reusable templates.

The product must work without requiring users to write prompts or understand professional video/design software.

The core product flow is:

Application Name + Logo + Screenshots / Videos
→ Automatic Category Detection
→ Template Recommendations
→ Live Editing
→ Store Validation
→ Image / Video Export

The technical core of the product is:

Template Schema
→ Scene Engine
→ Live Preview
→ Render Pipeline

These components must remain the architectural priority.

---

## 2. Source of Truth

This file does not contain the full product specification.

Before implementing anything, use the project documentation under `/docs`.

Always begin with:

* `/docs/index.md`
* `/docs/plans/CURRENT_STATE.md`

Then read only the documents relevant to the current task.

The main product specification is:

* `/docs/product/PRODUCT_SPEC.md`

Do not repeatedly load every documentation file when the task only concerns one subsystem.

The goal is to minimize unnecessary context usage while preserving architectural consistency.

---

## 3. V1 Feature Freeze

The V1 scope is frozen.

Do not invent, silently introduce or implement new product features outside the documented V1 specification.

New ideas must not be added directly to V1.

They should be treated as future backlog items unless they are necessary to fix:

* a security vulnerability,
* a data-loss risk,
* a critical architectural defect,
* a regression,
* a problem preventing an existing V1 feature from functioning.

Do not broaden the scope simply because an additional feature appears useful.

---

## 4. General Engineering Principles

The project must be:

* modular,
* secure,
* testable,
* maintainable,
* API-first,
* versioned where compatibility matters,
* suitable for future scaling,
* suitable for a future native mobile application.

Prefer clear domain boundaries over large monolithic modules.

Avoid unnecessary abstraction, but do not tightly couple major infrastructure concerns to business logic.

---

## 5. Repository Architecture

Use a modular monorepo architecture.

Expected high-level structure:

```text
/apps
  /web
  /api
  /worker

/packages
  /template-schema
  /template-engine
  /scene-renderer
  /template-factory
  /component-library
  /device-library
  /store-validator
  /auth
  /billing
  /storage
  /queue
  /shared
  /testing

/docs
```

The exact internal structure may evolve if justified, but major architectural changes must be documented.

Do not create duplicate implementations of the same responsibility in different packages.

---

## 6. Frontend Rules

The frontend must not become the sole owner of business logic.

React components should primarily manage:

* presentation,
* interaction,
* local UI state,
* client-side preview state.

Business rules must live in reusable domain/application modules or backend services where appropriate.

Do not embed payment, entitlement, credit, template validation or authorization rules directly inside UI components.

---

## 7. API-First Rule

The backend must remain API-first.

The future native mobile application must be able to use the same backend.

Do not design backend behavior only around the current web frontend.

API contracts should be:

* explicit,
* validated,
* versionable when required,
* secure,
* documented.

---

## 8. Template Security Rule

Templates must never contain executable user-provided JavaScript, TypeScript or arbitrary runtime code.

Templates must use a versioned and validated Template Schema.

Template data is declarative.

The Template Factory must produce valid Template Schema data only.

Never use:

* `eval`,
* dynamically executed arbitrary template code,
* arbitrary package loading from templates,
* user-defined executable scripts.

Invalid templates must never reach the Scene Engine.

---

## 9. Template Schema Rule

The Template Schema is a critical compatibility contract.

Do not change it casually.

Any schema change must include:

1. a clear reason,
2. schema version consideration,
3. validation updates,
4. migration or compatibility consideration,
5. tests,
6. documentation updates.

Published projects must not silently break because a newer template version exists.

---

## 10. Template Versioning

Templates must be versioned.

A project created with a specific template version must remain bound to that version unless the user explicitly upgrades it.

The same principle applies where required to:

* reusable components,
* device definitions,
* critical template dependencies.

Never automatically mutate old projects to a newer incompatible template version.

---

## 11. Scene Engine Rule

Live Preview and final rendering must use the same Scene Engine model.

The architecture must follow:

Template Schema
→ Scene Engine
→ Browser Preview / Final Renderer

Do not implement completely separate preview and export layout engines.

The goal is WYSIWYG behavior:

What the user sees in preview should closely match final exported output.

---

## 12. Deterministic Rendering

Rendering should be deterministic where possible.

The same:

* template version,
* user inputs,
* asset fingerprints,
* render settings,
* random seed

should produce the same logical result.

Do not introduce uncontrolled randomness into published template rendering.

---

## 13. Template Factory Rule

Template Factory must only use approved:

* components,
* devices,
* fonts,
* animation presets,
* transitions,
* assets,
* Design DNA rules,
* design recipes.

It must not download and execute arbitrary external content.

It must not directly publish generated templates.

Generated templates must pass:

* validation,
* similarity checks,
* accessibility checks,
* visual QA checks,
* render tests,

before entering admin review.

---

## 14. Rendering Architecture

Do not perform heavy image/video rendering inside a normal HTTP request.

Rendering must use the architecture:

API
→ Queue
→ Worker
→ Renderer
→ Storage

Video rendering must not block the main web/API process.

Workers must support safe retry behavior.

Where possible, jobs should be idempotent.

---

## 15. Render Credit Rules

Do not permanently consume credits when a render merely starts.

Expected lifecycle:

available
→ reserved
→ processing

Then:

success
→ consumed

or:

failure / safe cancellation
→ released

Credit balances must never become negative.

Credit history must use immutable ledger semantics.

Do not implement credits as an untraceable mutable integer only.

---

## 16. Render Cancellation

Queued jobs must be cancellable.

Processing jobs may be cancellable only when safe cancellation is technically possible.

Credit reservation must be released correctly after a valid cancellation.

Do not leave orphan temporary files or stale job states.

---

## 17. Render Cache

Render cache should use a stable fingerprint based on relevant inputs such as:

* template version,
* project inputs,
* asset fingerprints,
* export settings.

If an identical valid output already exists, unnecessary render work should be avoided.

Do not return stale output after relevant project data changes.

---

## 18. Storage Rules

All storage access must go through the StorageProvider abstraction.

V1 may use local server disk storage.

Do not scatter direct filesystem access throughout unrelated modules.

The architecture must allow future migration to:

* S3,
* Cloudflare R2,
* other S3-compatible object storage.

If render workers move to separate physical servers, shared/object storage must be considered.

---

## 19. File Upload Security

Treat all uploaded files as untrusted.

Do not trust file extensions alone.

Validate where applicable:

* MIME type,
* actual file structure,
* filesize,
* dimensions,
* codec,
* duration,
* FPS,
* media integrity.

Prevent:

* path traversal,
* executable upload abuse,
* unsafe SVG/HTML execution,
* malicious filenames,
* unauthorized cross-user file access.

Images should be safely re-encoded where appropriate.

Videos should be normalized/transcoded when required.

---

## 20. User Media Privacy

User-uploaded:

* logos,
* screenshots,
* videos,
* music,
* fonts

must remain private by default.

Do not expose original user media through public URLs unless explicitly required and securely authorized.

Public project previews must not expose private source media.

Do not send user media to external analytics systems.

---

## 21. Authentication

The V1 authentication architecture supports:

* email/password,
* Google,
* GitHub.

Email/password accounts require email verification.

Account linking must be handled securely.

Do not create duplicate accounts simply because different login providers are used.

---

## 22. Authorization

Every protected resource must be checked for ownership or authorization.

Never trust a client-provided:

* project ID,
* user ID,
* render ID,
* billing ID,
* template administration ID

without permission verification.

Cross-user data exposure is a critical security defect.

---

## 23. Admin Security

Admin accounts require stronger protection.

The architecture must support:

* mandatory 2FA,
* new-device notifications,
* re-authentication for critical actions,
* audit logging.

Critical administrative actions must be traceable.

---

## 24. Password Security

Use secure modern password hashing.

Do not store plaintext or reversible passwords.

Apply:

* brute-force protection,
* rate limiting,
* compromised-password checks where documented.

Do not expose authentication details in public error responses.

---

## 25. Secrets

Never hard-code:

* API keys,
* passwords,
* payment credentials,
* OAuth secrets,
* webhook secrets,
* encryption keys,
* SMTP passwords,
* database credentials.

Secrets belong in environment configuration or an approved secret provider.

Use separate configuration for:

* local,
* staging,
* production.

Never commit real production secrets into the repository.

---

## 26. Environment Validation

Application startup should validate required configuration.

Fail early with a clear configuration error when a required environment value is missing.

Do not silently run production code with unsafe default secrets.

---

## 27. Payment Rules

Payment logic must use the PaymentProvider abstraction.

Do not tightly couple core billing business logic to iyzico or any future provider.

Provider-specific code belongs behind adapter boundaries.

Billing domain rules such as:

* plans,
* credits,
* entitlements,
* upgrades,
* downgrades

must remain independent of payment provider implementation where possible.

---

## 28. Entitlements

Do not scatter logic such as:

```text
if plan == "pro"
```

throughout the codebase.

Use a centralized entitlement system.

Feature access should resolve through plan/entitlement rules.

The system must support future:

* grandfathering,
* entitlement snapshots,
* controlled migration.

---

## 29. Billing Integrity

Billing and credit operations must be transactional where necessary.

Avoid race conditions in:

* credit reservation,
* credit consumption,
* subscription updates,
* payment callbacks,
* refunds.

Payment webhooks must be idempotent.

Never trust client-side payment confirmation as the final source of truth.

---

## 30. Database Rules

Use versioned migrations for schema changes.

Do not modify production schemas manually as part of normal development.

Never silently drop important production data.

Migration changes must include:

* forward migration,
* rollback or documented recovery strategy where practical,
* tests where relevant,
* documentation updates.

---

## 31. Database Access

Use safe parameterized database queries or approved ORM/query-builder behavior.

Prevent SQL injection.

Avoid uncontrolled N+1 query patterns.

Do not return unnecessary sensitive fields from API responses.

---

## 32. Rate Limiting

Rate limits should be endpoint-aware.

Protect sensitive operations including:

* login,
* registration,
* password reset,
* uploads,
* render creation,
* contact form,
* public sharing,
* payment-sensitive actions.

Rate limiting should work with the documented risk-based abuse protection system.

---

## 33. Caching

Do not cache everything globally.

Use controlled caching.

Examples:

Public templates/categories/blog:
cache allowed.

Auth/payment/private sensitive APIs:
generally no-store unless specifically designed otherwise.

Cache invalidation must be deliberate.

Where documented, use:

* version-based invalidation,
* tag-based invalidation,
* TTL.

---

## 34. Error Handling

Do not show vague generic errors when the actual cause is known.

User-facing errors should explain:

* what happened,
* what the user can do,
* whether retry is possible.

When appropriate include:

* error code,
* correlation ID,
* support action.

Never expose:

* stack traces,
* database details,
* secrets,
* internal filesystem paths.

---

## 35. Logging

Logs must help diagnose problems without leaking sensitive information.

Do not log:

* passwords,
* full tokens,
* payment secrets,
* private user media contents.

Use correlation IDs where applicable.

Different log types may have different retention policies.

---

## 36. Audit Logging

Critical administrative actions must create immutable audit records.

Examples:

* pricing changes,
* credit adjustments,
* user account interventions,
* template publication,
* legal document changes,
* permission changes.

Audit history must not be silently editable.

---

## 37. Accessibility

The web application targets WCAG 2.2 AA.

Where applicable implement and test:

* keyboard navigation,
* visible focus,
* semantic HTML,
* proper form labels,
* accessible names,
* contrast,
* reduced motion,
* skip links,
* modal focus management,
* accessible error messaging.

Do not make essential interactions dependent only on hover.

---

## 38. Responsive Design

Use the shared responsive Design System.

Support:

* mobile,
* tablet,
* desktop,
* wide desktop.

Do not create unrelated breakpoint logic independently on every page.

Safe-area support must be considered for modern mobile devices with notches and bottom indicators.

---

## 39. Design System

UI must use shared tokens for:

* color,
* typography,
* spacing,
* radius,
* shadows,
* breakpoints,
* motion,
* focus states.

Do not create visually inconsistent one-off components without justification.

Use semantic button variants.

---

## 40. Dark / Light Theme

Dark mode must not simply invert light-mode colors.

Use dedicated theme tokens.

Both modes require QA for:

* text,
* surfaces,
* borders,
* inputs,
* shadows,
* glow,
* hover,
* focus,
* disabled state,
* loading state.

---

## 41. Icon System

Use Lucide as the primary icon set.

Custom SVG icons are allowed only when necessary.

Maintain consistent:

* size,
* stroke,
* alignment.

Do not mix unrelated icon styles.

---

## 42. SEO Rules

Public pages should follow documented SEO requirements.

Private application pages must not be accidentally indexed.

Use where appropriate:

* unique H1,
* unique title,
* meta description,
* canonical,
* structured data,
* breadcrumbs,
* alt text,
* sitemap,
* robots directives.

Do not keyword-stuff content.

---

## 43. Analytics Privacy

Analytics must not receive private uploaded media content.

Technical logs and product analytics are separate concerns.

Do not introduce session replay in V1.

Analytics must respect consent requirements.

---

## 44. Public Content Integrity

Do not fabricate:

* customer testimonials,
* user counts,
* usage statistics,
* case-study results,
* customer avatars.

Public statistics must come from real system data.

Real testimonials require proper permission.

---

## 45. Legal Versioning

Legal documents must be versioned.

When a user accepts a legal document, record:

* document version,
* acceptance time,
* relevant user ID.

Do not mutate old accepted legal text retroactively.

Current legal pages may use central legal variables, but accepted historical versions must remain immutable.

---

## 46. User Deletion

Account deletion must follow documented recovery and deletion policies.

Do not immediately destroy legally required financial records if they must be retained.

Private user data scheduled for deletion must not remain indefinitely without documented reason.

---

## 47. Testing

A task is not complete simply because the code compiles.

Use the relevant test type:

* unit,
* integration,
* API,
* E2E,
* render snapshot,
* migration,
* accessibility,
* security,
* smoke tests.

When fixing a reproducible bug, add a regression test when practical.

Do not knowingly leave the repository in a failing state.

---

## 48. Render Snapshot Tests

Changes to rendering or Template Schema may visually break existing templates.

Use render snapshot/reference tests where appropriate.

Do not approve unexpected visual differences without investigation.

---

## 49. Release Discipline

Do not deploy production changes simply because local development works.

Production readiness may require:

* test suite,
* migration checks,
* security checks,
* accessibility checks,
* render smoke tests,
* health checks,
* manual approval.

Follow `/docs/operations/RELEASE_CHECKLIST.md` once it exists.

---

## 50. Documentation

Documentation is part of the product.

If a change affects:

* architecture,
* Template Schema,
* API contract,
* database schema,
* security behavior,
* billing behavior,
* user-visible workflow,

update the relevant documentation.

---

## 51. CURRENT_STATE.md

Before meaningful implementation work, read:

`/docs/plans/CURRENT_STATE.md`

After a meaningful task, update it with:

* current phase,
* completed work,
* changed architecture,
* migrations added,
* tests run,
* known issues,
* recommended next task.

Keep it concise and factual.

Do not turn it into a full project history.

---

## 52. Change Discipline

Prefer small, focused changes.

Do not combine a feature implementation with unrelated refactors.

Do not rewrite working modules without a concrete need.

Inspect existing code before creating new parallel implementations.

Avoid duplicate abstractions.

---

## 53. Dependency Discipline

Before adding a dependency:

1. check whether the project already has equivalent functionality,
2. verify the dependency is maintained,
3. check licensing where relevant,
4. avoid unnecessarily large or risky packages,
5. document critical new infrastructure dependencies.

Do not add paid third-party dependencies when a free/open implementation already satisfies the documented requirement unless explicitly approved.

---

## 54. Performance

Avoid unnecessary heavy work in request paths.

Do not perform expensive media processing in the web request lifecycle when it belongs in workers.

Avoid unnecessary rerenders in the frontend.

Use lazy loading where appropriate.

Public landing pages must not load the entire Template Studio/editor bundle.

---

## 55. Browser Support

Target the documented supported browser matrix.

Use feature detection for capabilities that may not exist.

Do not silently fail on unsupported browsers.

Show an explanatory compatibility state when a required feature is unavailable.

---

## 56. Mobile Application Preparation

Do not place web-only assumptions inside backend business logic.

Future mobile apps must be able to reuse:

* authentication rules,
* projects,
* templates,
* credits,
* billing,
* user data,
* render API.

Native mobile implementation itself is not part of V1.

---

## 57. White-Label Readiness

Do not hard-code final brand identity throughout the codebase.

Where documented, use central configuration for:

* brand name,
* logo,
* domain,
* support email,
* social links,
* legal identity.

Changing the final brand later should not require large architectural rewrites.

---

## 58. No Fake Data in Production

Development seeds and fixtures are allowed.

Production marketing or dashboard screens must not present fake:

* user counts,
* revenue,
* exports,
* reviews,
* case studies,
* system status.

If real data does not exist yet, display an appropriate empty state.

---

## 59. Task Workflow

For every implementation task:

1. Read this `AGENTS.md`.
2. Read `/docs/index.md`.
3. Read `/docs/plans/CURRENT_STATE.md`.
4. Use `/docs/index.md` to identify only the documents relevant to the current task.
5. Read those task-specific documents.
6. Inspect the existing code related to the task.
7. Determine the smallest safe implementation.
8. Implement the change.
9. Add or update tests.
10. Run the relevant tests.
11. Fix failures caused by the change.
12. Update relevant documentation.
13. Update `CURRENT_STATE.md`.
14. Summarize what changed.

Do not skip directly to unrelated future phases.


---

## 60. Completion Report

At the end of an implementation task, report:

### Changed

Important files/modules changed.

### Database

Any migrations or schema changes.

### Tests

Which tests were run and whether they passed.

### Known Issues

Remaining relevant issues.

### Documentation

Documentation files updated.

### Next Recommended Task

The next logical task according to the current phase.

Do not claim a test passed unless it was actually run.

---

## 61. Conflict Priority

When instructions conflict, use this priority order:

1. security and data integrity,
2. explicit current user instruction,
3. documented V1 product specification,
4. architecture documentation,
5. this AGENTS.md,
6. CURRENT_STATE.md,
7. existing repository conventions,
8. minimal safe implementation.

If an important conflict cannot be safely resolved, report the conflict instead of silently choosing an incompatible behavior.

---

## 62. Scope Control

Do not implement future backlog items unless explicitly requested.

The following are not V1 priorities unless documentation is formally changed:

* full 3D scene editor,
* real-time multiplayer editing,
* template marketplace,
* public developer API,
* enterprise SSO/SAML,
* full offline editing,
* native mobile application,
* user-provided executable template code,
* AI-dependent core functionality,
* advanced email deliverability infrastructure.

---

## 63. Primary Development Order

The intended high-level development order is:

1. Engineering Foundation
2. Template Schema
3. Scene Engine
4. Live Preview
5. Template Studio
6. Export / Render Pipeline
7. User Projects / Brand Kit / Media
8. Template Discovery / Store Validator
9. Template Factory
10. Authentication / Security
11. Plans / Credits / Billing
12. Admin / Support / Moderation
13. Public Website / SEO
14. Production Hardening
15. Closed Beta
16. Public V1 Launch

Do not jump ahead without a documented reason.

---

## 64. Critical Product Rule

Do not prioritize the landing page, billing interface or marketing polish before validating the technical product core.

The technical core must first prove that:

* a valid Template Schema can be created,
* the Scene Engine can interpret it,
* Live Preview works,
* the same model can generate final exports.

If this core is unstable, stop and fix it before expanding the product.

---

## 65. Final Reminder

This repository represents a long-lived commercial product.

Optimize for:

* correctness,
* maintainability,
* security,
* predictable rendering,
* stable user projects,
* clear migrations,
* measurable behavior,
* controlled scope.

Do not optimize for producing the largest amount of code in the shortest amount of time.

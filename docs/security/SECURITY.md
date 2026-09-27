# SECURITY.md

# Security Architecture and Requirements

## 1. Purpose

This document defines the security requirements for the application-promotion asset platform.

Security is a cross-cutting system concern.

It applies to:

* authentication,
* authorization,
* uploads,
* private media,
* rendering,
* billing,
* admin operations,
* public sharing,
* moderation,
* secrets,
* deployment,
* logging,
* APIs.

Security requirements must be considered throughout development rather than added only before launch.

---

# 2. Security Priorities

Security decisions should prioritize:

1. user data protection,
2. billing integrity,
3. cross-user isolation,
4. secret protection,
5. administrative security,
6. upload/media safety,
7. availability and abuse prevention,
8. traceability.

---

# 3. Trust Model

Assume that:

* browser input is untrusted,
* URL parameters are untrusted,
* uploaded files are untrusted,
* external provider responses can fail or be malformed,
* users may alter IDs manually,
* clients may repeat requests,
* webhooks may be delivered multiple times,
* workers may crash,
* temporary files may remain after failures,
* attackers may probe public endpoints.

Do not rely on client behavior for security.

---

# 4. Server-Side Authorization

All protected resources must be authorized server-side.

Never assume that hiding a button in the UI prevents access.

Examples requiring ownership/permission validation:

* projects,
* media,
* render jobs,
* Brand Kits,
* user profiles,
* invoices,
* credit history,
* template-admin actions,
* support tickets,
* public/private sharing controls.

---

# 5. Resource Ownership

Predictable or random IDs are not an authorization mechanism.

A user who knows another project's ID must still be unable to access it.

Every protected operation must verify:

* authenticated identity,
* ownership or workspace relationship,
* role/permission,
* relevant entitlement where required.

---

# 6. Authentication Methods

V1 supports:

* email/password,
* Google,
* GitHub.

Authentication implementations must normalize these into the same internal user identity model.

---

# 7. Email Verification

Email/password accounts require email verification.

Unverified accounts may have restricted capabilities until verification completes.

Verified OAuth provider identities may not require redundant email verification.

---

# 8. Password Storage

Passwords must use a secure modern password hashing algorithm.

Never store:

* plaintext passwords,
* reversibly encrypted passwords.

Password hashes are sensitive and must never be returned by APIs.

---

# 9. Password Policy

Password requirements should prioritize real security rather than excessive complexity rules.

Support:

* minimum secure length,
* compromised-password detection where implemented,
* brute-force protection,
* rate limiting.

Do not require arbitrary patterns that significantly reduce usability without security benefit.

---

# 10. Password Reset

Password-reset flows must use:

* cryptographically secure tokens,
* limited lifetime,
* single-use or effectively invalidated tokens,
* server-side verification.

Reset tokens must not be stored in plaintext where avoidable.

Successful password reset may invalidate existing sessions where product policy requires it.

---

# 11. User 2FA

Normal users may enable optional TOTP-based 2FA.

Support:

* setup confirmation,
* TOTP verification,
* recovery codes,
* disable flow requiring authentication.

Recovery codes should be displayed securely and stored safely.

---

# 12. Admin 2FA

Administrative accounts require mandatory 2FA.

Admin access should not be granted until 2FA setup requirements are satisfied.

Critical admin operations may require recent authentication/re-authentication.

---

# 13. Account Linking

Email/password, Google and GitHub identities may link to one user account.

Account linking must require sufficient verification.

Do not merge accounts based solely on untrusted client-supplied email text.

Linked identities must be visible/manageable in the user's Security Center.

---

# 14. Email Change

Changing primary email requires:

1. authenticated session,
2. current password or 2FA/re-authentication where appropriate,
3. verification of the new email,
4. security notification to the previous email.

The email should not change before the new address is verified.

---

# 15. Sessions

Sessions should support:

* multiple devices,
* revocation,
* session listing,
* sign out all devices.

Session metadata may include:

* device/browser information,
* approximate location if safely available,
* created time,
* last activity.

Do not expose overly precise sensitive location information unnecessarily.

---

# 16. Session Cookies

Where cookie-based sessions are used, production cookies should use appropriate:

* Secure,
* HttpOnly,
* SameSite

settings.

Session identifiers must be unpredictable.

Do not place sensitive auth tokens into insecure client storage unless specifically justified.

---

# 17. Session Revocation

Security Center must support:

* revoke individual session,
* revoke all other sessions,
* revoke all sessions if required.

Critical credential changes may invalidate sessions according to security policy.

---

# 18. Suspicious Login Detection

The system may detect unusual login behavior using safe signals such as:

* new device,
* unusual IP change,
* repeated failed attempts.

Suspicious events may trigger:

* email warning,
* additional verification,
* risk flag.

Do not permanently lock accounts solely from a weak single signal.

---

# 19. Brute-Force Protection

Authentication endpoints must use adaptive brute-force protection.

Signals may include:

* account,
* IP,
* device,
* failure rate.

Protection may include:

* progressive delay,
* temporary blocking,
* risk-based challenge.

---

# 20. Rate Limiting

Apply endpoint-specific rate limits.

Critical protected areas include:

* login,
* registration,
* email verification,
* password reset,
* account linking,
* uploads,
* render creation,
* share link creation,
* contact forms,
* support forms,
* payment-sensitive actions.

Do not use one universal rate limit for every endpoint.

---

# 21. Bot and Spam Protection

Use risk-based challenge behavior.

Normal users should not face CAPTCHA on every action.

Challenge should appear when risk increases.

Possible protected flows:

* registration,
* password reset,
* public contact,
* public reports,
* suspicious free-account creation.

---

# 22. Input Validation

Validate all external input.

Use explicit schemas for:

* API payloads,
* query parameters,
* route parameters,
* template data,
* provider callbacks.

Reject unexpected fields where practical.

---

# 23. Output Encoding

Prevent XSS.

User-controlled content rendered as HTML must be escaped or sanitized.

Do not render arbitrary user-provided HTML by default.

Special attention is required for:

* template text,
* public showcase text,
* support tickets,
* blog/admin content,
* markdown rendering.

---

# 24. SQL Injection

Use parameterized database access.

Never directly concatenate untrusted user input into SQL.

Query-builder or ORM use does not eliminate the need to validate dynamic sorting/filtering fields.

---

# 25. Path Traversal

All file operations must go through approved storage abstractions.

Reject attempts such as:

```text id="40gckw"
../../secret.env
```

Storage keys must resolve only inside the approved storage root/namespace.

---

# 26. File Upload Validation

Do not trust file extensions alone.

Validate where relevant:

* MIME type,
* actual file signature/structure,
* filesize,
* dimensions,
* duration,
* codec,
* FPS,
* integrity.

Reject malformed or unsupported content.

## 26.1 Browser Live Preview Resource Acceptance

Generic upload validation does not by itself define browser-preview decode limits. Browser Live
Preview V1 applies these acceptance limits to user/application-provided preview resources before a
prepared resource can succeed. `1 MiB` is `1,048,576` bytes.

Admission is allowlist-based and requires both an allowlisted declared canonical MIME/format and
successful browser metadata/decode. The exact V1 allowlist is:

```text
Images: image/png, image/jpeg, image/webp
Video containers: video/mp4, video/webm
Custom fonts: woff2/font/woff2, woff/font/woff, ttf/font/ttf, otf/font/otf
```

The preview core does not trust filename extensions, guess MIME aliases, or admit another format
merely because the browser can decode it. An application authorization layer may normalize a known
legacy MIME to a canonical value before the preview mapping boundary. Missing/empty MIME on an
untrusted local `Blob`/`File`, declared-kind mismatch, and decoded-kind contradiction are rejected.
SVG is explicitly unsupported: Browser Live Preview does not load, parse, sanitize, inline, or
execute `image/svg+xml`. Arbitrary remote/font URLs, stylesheet URLs, filesystem paths, data URLs,
and caller-supplied blob-URL strings are not preview resource mappings.

Allowed font sources are approved application/catalog fonts, application-bundled trusted fonts,
and explicitly authorized local `Blob`/`File` custom fonts. Browser registration and exact family
readiness remain mandatory; system-font fallback is forbidden.

| Resource | Encoded bytes | Dimensions / pixels | Duration | FPS |
| --- | ---: | --- | ---: | ---: |
| Image | `<= 25 MiB` | each axis `<= 8192`; total `<= 40,000,000 px` | n/a | n/a |
| Video | `<= 256 MiB` | width `<= 3840`; height `<= 2160`; total `<= 8,294,400 px` | `<= 300,000 ms` | `<= 60` when reliable metadata exists |
| Font | `<= 10 MiB` | n/a | n/a | n/a |

Current local `Blob`/`File` mappings are limited to `512 MiB` encoded bytes per preview session,
counting each current source once. Bundled trusted Device assets do not count toward this aggregate.
Byte limits are checked before decode; image intrinsic dimensions/pixels and video
resolution/pixels/duration are checked after safe metadata acquisition and before prepared-resource
success. Video FPS above 60 rejects only when trustworthy source-FPS metadata is available; missing
reliable FPS metadata alone is not rejection, and FPS must not be estimated from wall-clock
playback.

Exceeding a preview limit fails safely in the browser-resource diagnostic domain. Preview does not
silently downscale, transcode, trim, change FPS, compress, or weaken origin-clean/CORS/CSP rules.
Persisted/private mappings must expose enough trusted metadata to enforce relevant limits before
unsafe decode where possible. The preview core does not fetch arbitrary URLs.

Provider-owned object URLs remain private and session-scoped. They must not enter persistent state,
Scene Graph, user-facing diagnostics, logs, or analytics, and may be revoked only after all active
provider/renderer borrows settle.

Preview diagnostics, logs, and analytics must not expose raw browser/provider errors, stacks,
objects, `Blob`/`File`, private or blob URLs, paths, Canvas/media/font/device handles, prepared
resources, or authorization material. Safe fixed domains, codes, messages, and canonical paths are
allowed.

---

# 27. Image Safety

Images should be re-encoded to safe working formats where appropriate.

Strip unnecessary metadata.

Do not directly serve dangerous SVG/HTML uploads as trusted active content.

SVG support, if added, must be sanitized or handled as an untrusted asset.

---

# 28. Video Safety

Uploaded video should be probed before use.

Validate:

* codec,
* container,
* resolution,
* duration,
* FPS,
* file integrity.

Normalize/transcode unsupported but valid content where product rules allow.

---

# 29. Audio Safety

Audio uploads must be validated for:

* container,
* codec,
* filesize,
* duration,
* integrity.

Do not trust client-reported metadata.

---

# 30. Custom Fonts

Custom font uploads are allowed only for eligible plans.

Validate font file type and integrity.

Users must confirm they have rights to use uploaded fonts.

Do not execute embedded content from font files.

---

# 31. Temporary Files

Temporary processing files must use controlled directories.

Workers should clean temporary files after:

* success,
* failure,
* cancellation.

Scheduled cleanup should remove orphan temporary files.

Temporary paths must never be derived directly from unrestricted user input.

---

# 32. Private User Media

User source media is private by default.

Examples:

* logo,
* screenshot,
* video,
* audio,
* custom font.

Do not expose private files through permanent public URLs.

Authorized temporary download/access routes may be used.

---

# 33. Public Showcase

Publishing a project publicly must be explicit opt-in.

Public showcase should use approved derived assets where possible.

Do not expose original private media unnecessarily.

---

# 34. Share Links

Read-only share links should use unguessable tokens.

Share links may expire.

Share-link access must reveal only intended project-preview data.

Do not expose:

* billing,
* private media originals,
* user account data,
* internal project metadata.

---

# 35. Public Content Moderation

Public showcase content may undergo:

* automated risk checks,
* user reports,
* admin moderation,
* temporary hiding.

Moderation actions must be auditable.

---

# 36. Intellectual Property Reports

Rights-infringement reports should support:

* URL/content reference,
* reporter details,
* supporting evidence,
* admin review,
* temporary hiding,
* user response,
* final decision.

Do not silently delete contested content without trace where a moderated workflow is required.

---

# 37. Template Security

Templates are declarative data only.

Templates must never contain executable arbitrary user JavaScript.

Template data must pass Template Schema validation before use.

Invalid templates must not reach rendering systems.

---

# 38. Template Factory Safety

Template Factory may only use approved:

* components,
* assets,
* devices,
* fonts,
* transitions,
* animations.

It must not:

* execute generated code,
* install packages,
* fetch arbitrary code,
* bypass validation.

---

# 39. Scene Rendering Security

Rendering systems must treat template/project values as untrusted.

Prevent injection through:

* text content,
* media URLs,
* file names,
* template metadata.

Do not allow render jobs to execute arbitrary local commands from user input.

---

# 40. FFmpeg Safety

FFmpeg command construction must not directly concatenate untrusted shell strings.

Use argument arrays/process APIs safely.

Validate all file paths and media options before execution.

Do not expose unrestricted FFmpeg flags to end users.

---

# 41. Worker Isolation

Workers should process only jobs retrieved from the trusted queue.

Workers must validate job ownership/context where needed.

A malformed job must fail safely rather than performing arbitrary filesystem/network actions.

---

# 42. Render Job Idempotency

Render retries must not:

* consume credits twice,
* create duplicate billing state,
* produce conflicting completion events.

Use stable job IDs/idempotency controls.

---

# 43. Credit Integrity

Credit operations must use transactions and immutable ledger semantics.

Do not allow:

* negative balances,
* duplicate consumption,
* double-release,
* client-authoritative balance changes.

---

# 44. Payment Security

Payment credentials are server-only.

Do not store raw card data.

Payment success must be confirmed by trusted provider state.

Client redirects alone are not authoritative.

---

# 45. Webhook Security

Payment/provider webhooks must:

* authenticate provider origin/signature where supported,
* validate payload,
* use idempotency,
* process transactionally,
* reject malformed requests.

Webhook endpoints do not rely on user sessions.

---

# 46. Billing Authorization

Users may access only their own:

* billing profile,
* invoices,
* subscriptions,
* credit ledger,
* payment history.

Admins require explicit finance permissions.

---

# 47. Admin RBAC

Admin authorization uses role/permission checks.

Possible roles:

* Super Admin,
* Template Editor,
* Support,
* Finance.

Do not give all admin functions to every administrative account.

---

# 48. Admin Re-Authentication

Critical operations may require recent authentication.

Examples:

* credit adjustment,
* permission change,
* billing intervention,
* template destructive changes,
* legal-document publication.

---

# 49. Audit Logging

Critical admin and security actions must create audit records.

Audit records should include:

* actor,
* action,
* target,
* timestamp,
* relevant safe metadata,
* correlation ID where useful.

Audit records are append-only.

---

# 50. Secret Management

Never hard-code secrets.

Secrets include:

* database credentials,
* SMTP passwords,
* OAuth secrets,
* payment keys,
* encryption keys,
* webhook secrets,
* API tokens.

Use environment variables or approved secret storage.

---

# 51. Environment Separation

Use separate secrets/config for:

* local,
* test,
* staging,
* production.

Never use production secrets in CI or local development unless explicitly and securely required.

---

# 52. Secret Scanning

Before release, scan for leaked secrets.

Checks should include:

* source code,
* `.env.example`,
* logs,
* frontend bundles,
* configuration files,
* git-tracked secret patterns.

A detected real secret must block release.

Rotate compromised credentials.

---

# 53. Frontend Secret Isolation

Only explicitly public configuration may be included in browser bundles.

Never expose:

* database URL,
* SMTP password,
* payment private key,
* OAuth client secret,
* encryption key.

Build configuration must clearly separate public and server-only environment variables.

---

# 54. Encryption

Sensitive data may use application-level encryption where justified.

Potential examples:

* provider-sensitive metadata,
* selected integration credentials.

Encryption keys must be separated from encrypted database values.

Do not build custom cryptography.

Use well-established libraries/primitives.

---

# 55. Security Headers

Production must define an appropriate security-header policy.

At minimum evaluate:

* Content-Security-Policy,
* Strict-Transport-Security,
* X-Content-Type-Options,
* Referrer-Policy,
* Permissions-Policy,
* frame/embed policy,
* secure cookie behavior.

Header configuration must be tested before release.

---

# 56. Content Security Policy

CSP should be as restrictive as practical.

Avoid unsafe broad directives without justification.

Third-party sources must be explicitly approved.

CSP must account for real product requirements such as:

* fonts,
* analytics,
* payment provider,
* media preview.

Do not disable CSP merely to resolve development issues.

---

# 57. CORS

CORS must be locked to approved origins.

Do not use unrestricted:

```text id="mx1447"
Access-Control-Allow-Origin: *
```

for authenticated/private APIs.

Environment-specific allowed origins should be configured explicitly.

---

# 58. HTTPS

Production must use HTTPS.

Sensitive cookies and authentication flows must assume secure transport.

Do not support plaintext production login/payment traffic.

---

# 59. Error Security

Public errors must not reveal:

* stack traces,
* SQL,
* filesystem paths,
* secrets,
* provider credentials,
* internal hostnames unnecessarily.

Use safe user-facing messages plus correlation IDs.

---

# 60. Logging Security

Never log:

* passwords,
* raw auth tokens,
* recovery codes,
* full payment credentials,
* secrets,
* private media content.

Redact sensitive fields.

---

# 61. Analytics Privacy

Analytics must not contain:

* private source images,
* private source videos,
* private audio,
* auth tokens,
* private billing payloads.

Track product behavior using safe event metadata only.

---

# 62. Cookie Consent

Non-essential analytics/marketing tracking must respect the documented consent system.

Categories:

* Required,
* Analytics,
* Marketing,
* Preferences.

Users must be able to modify choices later.

---

# 63. Legal Acceptance Security

Legal acceptance must record exact document version and timestamp.

Do not let admins retroactively modify previously accepted legal-document versions.

---

# 64. Account Deletion

Account deletion must require appropriate authentication.

Critical delete confirmation may require:

* password,
* 2FA,
* explicit typed confirmation.

Deletion follows the documented recovery window.

---

# 65. Data Export

Data-export requests must require authentication.

Exports must not accidentally include:

* other users' data,
* internal secrets,
* platform-owned template source,
* payment secrets.

---

# 66. CSRF

If cookie-based authentication is used, protect state-changing requests against CSRF using an appropriate modern strategy.

Do not assume SameSite alone is always sufficient without evaluating architecture.

---

# 67. SSRF

Server-side URL fetching must be restricted.

Do not allow arbitrary user-supplied URLs to cause unrestricted network access.

Where remote fetching is required, use:

* protocol allowlist,
* hostname/IP validation,
* timeout,
* size limit,
* redirect limits.

Block access to internal/private network targets.

---

# 68. Open Redirects

Redirect targets must be validated.

Do not allow arbitrary external redirect parameters after:

* login,
* payment,
* logout,
* OAuth.

Use allowlisted internal destinations where possible.

---

# 69. OAuth Security

OAuth flows must use proper:

* state validation,
* redirect URI restrictions,
* provider configuration.

Do not accept user-controlled redirect URIs.

Link identities only after trusted provider verification.

---

# 70. User Enumeration

Authentication error messages should avoid unnecessary user-account enumeration.

Balance security with useful UX.

For password reset, prefer responses that do not expose whether a target account exists.

---

# 71. Email Security

Transactional emails must not expose sensitive secrets.

Links such as:

* verification,
* password reset

must use expiring secure tokens.

V1 uses MailProvider/SMTP.

Advanced email deliverability security is outside initial V1 scope.

---

# 72. Support Ticket Security

Users may only view their own support tickets.

Support staff access depends on RBAC.

Attachments, if supported later, use the same upload security rules as other media.

---

# 73. Public Contact Security

Contact forms require:

* validation,
* rate limiting,
* spam protection,
* output escaping.

Do not allow contact-form content to become executable admin HTML.

---

# 74. Search Safety

Search/filter inputs must be validated.

Dynamic sorting fields must come from approved allowlists.

Do not pass raw user sorting/filter expressions directly into SQL.

---

# 75. Pagination Safety

Public APIs should apply reasonable maximum page sizes.

Do not allow clients to request unlimited database rows.

---

# 76. Caching Security

Do not cache private responses globally.

Private/user-specific responses must use appropriate:

* no-store,
* private cache,
* user-scoped cache

rules.

Auth/payment responses should generally avoid shared caching.

---

# 77. Public Cache Separation

Public template/category/blog content may be cacheable.

Private project/media/billing content must never leak through a shared cache key.

Cache keys must include necessary scope dimensions.

---

# 78. Browser Compatibility Security

Unsupported browser behavior must fail safely.

Do not disable critical security features merely to support very old browsers.

The supported matrix targets current browsers and approximately their last two major versions.

---

# 79. Dependency Security

Before adding dependencies:

* verify maintenance,
* review licensing,
* avoid abandoned security-sensitive packages,
* minimize unnecessary dependencies.

Security-critical dependency updates should be reviewed promptly.

---

# 80. Package Audit

Dependency audit tooling should run during development/release processes where practical.

Do not blindly auto-upgrade security-sensitive dependencies without compatibility testing.

---

# 81. Build Security

Production builds must not include:

* development secrets,
* test credentials,
* private source maps if policy forbids them,
* debug-only endpoints.

Review build artifacts for accidental secret exposure.

---

# 82. Source Maps

If production source maps are used for diagnostics, access must be controlled according to deployment policy.

Do not unintentionally publish sensitive source maps where they increase risk.

---

# 83. Health Endpoint Security

Health endpoints should reveal only necessary status.

Do not expose:

* DB connection strings,
* provider credentials,
* detailed internal infrastructure topology.

Internal readiness endpoints may be protected separately.

---

# 84. Public Status Page Security

Public status page shows summarized status only.

Do not expose internal hostnames, stack traces or security-sensitive infrastructure details.

---

# 85. Backups

Backups contain sensitive data.

Backup files must be access-controlled.

Do not store backups in public web directories.

Encryption at rest should be used where practical.

Backup access should be limited to authorized operational roles.

---

# 86. Restore Security

Restore procedures must prevent accidental restoration into production without explicit authorization.

Test restores should use isolated environments.

---

# 87. Staging

Staging must not use real production user data by default.

If production-like fixtures are needed, use synthetic/anonymized data.

Do not reuse production secrets unnecessarily.

---

# 88. Feature Flags

Feature flags are not authorization.

A user must still pass real permission/entitlement checks even when a feature flag is enabled.

---

# 89. Security Events

Important security events may include:

* failed login spikes,
* new 2FA setup,
* 2FA disabled,
* password changed,
* email changed,
* OAuth identity linked/unlinked,
* suspicious session,
* admin permission change.

Events should be recorded appropriately.

---

# 90. Security Notifications

Users should receive relevant security notifications for events such as:

* email changed,
* password changed,
* suspicious login,
* 2FA changed.

Notifications must not contain sensitive secrets.

---

# 91. Release Security Gate

Production release must not proceed if critical security checks fail.

Release gate should include relevant:

* secret scan,
* dependency/security checks,
* authorization tests,
* upload tests,
* header checks,
* rate-limit checks,
* critical E2E security flows.

---

# 92. Code Review Security

Critical code areas require explicit security attention.

Examples:

* auth,
* authorization,
* billing,
* uploads,
* rendering command execution,
* admin,
* migrations,
* public sharing.

Where operationally possible, critical changes require a second reviewer.

---

# 93. Automated Security Tests

Add automated tests where practical for:

* ownership/authorization,
* upload validation,
* path traversal,
* rate limiting,
* webhook idempotency,
* protected endpoints,
* admin permissions.

---

# 94. Manual Security QA

Before public launch, manually test:

* cross-user project access,
* predictable ID attempts,
* upload abuse,
* private-media exposure,
* session revocation,
* password reset,
* account deletion,
* public share restrictions,
* admin RBAC.

---

# 95. Security Incident Handling

The system should support operational response to security incidents.

At minimum:

1. identify affected subsystem,
2. use feature flag/maintenance mode if required,
3. rotate affected credentials,
4. preserve relevant audit/log evidence,
5. fix vulnerability,
6. verify remediation,
7. notify affected users where legally/operationally required.

---

# 96. Phase 0 Security Scope

Phase 0 must establish:

* validated environment configuration,
* secrets excluded from source,
* `.env.example`,
* safe request logging,
* correlation IDs,
* centralized error handling,
* CORS foundation,
* basic security-header foundation where applicable,
* database config isolation,
* LocalDiskStorage path-traversal protection,
* dependency/test foundation.

Phase 0 does NOT require:

* complete auth,
* Google/GitHub OAuth,
* full RBAC,
* full 2FA,
* payment security implementation,
* full moderation.

Those belong to later phases.

---

# 97. Phase 0 Security Verification

Before Phase 0 is complete, verify:

```text id="x21wet"
[ ] no real secrets are committed

[ ] .env files are ignored

[ ] .env.example contains placeholders only

[ ] private env values are not exposed to web bundle

[ ] API error responses hide stack traces

[ ] correlation IDs exist

[ ] CORS is not unrestricted for private API

[ ] LocalDiskStorage rejects path traversal

[ ] tests never point to production DB

[ ] logging avoids known secret fields
```

---

# 98. Security vs UX

Security controls should avoid unnecessary friction where a safer adaptive approach exists.

Examples:

Prefer:
risk-based challenge

over:
CAPTCHA on every request.

Prefer:
clear actionable errors

over:
mysterious failure.

Prefer:
re-authentication only for critical actions

over:
asking for password on every page.

---

# 99. Security vs Feature Scope

Do not add large security products/services merely because they exist.

Use proportional security controls aligned with the documented product.

However, do not weaken critical protections to reduce implementation effort.

---

# 100. Final Security Principle

The platform processes:

* private user media,
* account credentials,
* paid credits,
* payment state,
* public user content.

Security must therefore be treated as part of the product architecture.

The default rule is:

> authorize server-side, validate all external input, keep private data private, keep secrets out of code, and make critical state changes traceable.

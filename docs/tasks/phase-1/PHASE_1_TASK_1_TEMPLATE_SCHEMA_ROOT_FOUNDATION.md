# Codex Task — Phase 1 / Task 1
## Template Schema Package & Root Foundation

Phase 1 implementation is now approved.

This task implements only:

**Phase 1 — Task 1: Package and Root Schema Foundation**

Do not begin Task 2.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `ARCHITECTURE.md`
5. `docs/architecture/TEMPLATE_SCHEMA_V1.md`
6. `docs/plans/PHASE_1_TEMPLATE_SCHEMA.md`
7. `docs/product/PRODUCT_SPEC.md`

Read only the Product Spec sections required to confirm Template Schema V1 behavior.

Do not load unrelated billing, SEO, deployment, admin or operations documentation.

---

# Current State

Phase 0 is complete.

Phase 1 documentation has passed the final pre-implementation review:

```text
Blocker: 0
High: 0
Medium: 0
Low: 0
```

Final review decision:

```text
Phase 1 implementation may begin.
```

Phase 1 implementation has not yet started.

---

# Goal

Establish the low-level, renderer-independent foundation of:

```text
packages/template-schema
```

Implement only the parts assigned to Task 1.

By the end of this task the package must contain a stable foundation for later Template Schema tasks without implementing future layer, dependency, animation or semantic-validation work.

---

# 1. Existing Package

Inspect the existing workspace first.

Use:

```text
packages/template-schema
```

Do not create a second schema package.

If it is currently a placeholder package, convert it into the real Template Schema package.

Keep the existing workspace/package conventions.

---

# 2. Package Responsibility

`packages/template-schema` owns:

- Template Schema V1 constants
- low-level schema primitives
- V1 root identity foundation
- metadata
- category reference
- tags
- access tier
- canvas
- schema-version validation
- template-version validation
- foundational validation/result types
- canonical documented safety-limit constants

It does NOT own:

- renderer
- Scene Graph
- Template Engine evaluation
- storage
- database
- queue
- billing
- auth
- media processing
- Template Studio UI

---

# 3. Dependency Direction

The package must remain low-level and renderer-neutral.

Allowed dependency:

- the repository's existing Zod version, if useful

Do not introduce another validation library unless a concrete blocker exists.

The package must NOT depend on:

```text
React
Next.js
Fastify
pg
database package
queue package
storage package
billing package
worker package
FFmpeg
browser APIs
```

---

# 4. Schema Version Constant

Implement the canonical constant:

```text
TEMPLATE_SCHEMA_VERSION = "1.0"
```

Also expose an explicit supported-version representation.

Conceptually:

```text
SUPPORTED_TEMPLATE_SCHEMA_VERSIONS = ["1.0"]
```

Do not accept unknown future versions.

Do not silently upgrade them.

---

# 5. Schema Version Validation

Implement strict validation for:

```text
schemaVersion
```

Only:

```text
"1.0"
```

is valid in Phase 1.

Invalid examples must fail:

```text
"1"
"1.1"
"2.0"
"latest"
""
```

---

# 6. Template Version

Implement validation for:

```text
templateVersion
```

It is an exact SemVer value.

Examples valid:

```text
1.0.0
1.2.3
2.0.0
```

No version ranges.

Reject examples such as:

```text
^1.0.0
~1.0.0
latest
1.0
```

Use a maintained existing SemVer capability only if already available and appropriate.

Do not add a large dependency solely for this if a small, correct implementation is sufficient.

If a new dependency is required, justify it in the completion report.

---

# 7. Identifier Primitive

Implement a reusable bounded schema/type for canonical identifiers.

Use the exact rules in `TEMPLATE_SCHEMA_V1.md`.

At minimum:

- length 1..128
- conservative allowed identifier charset
- no whitespace
- no path separators
- no traversal semantics
- no empty values

Use it for appropriate IDs in Task 1.

Do not interpret IDs as authorization secrets.

---

# 8. Template ID

Implement:

```text
templateId
```

using the canonical identifier rules.

It is required.

Do not auto-generate it inside the schema parser.

Generation belongs to higher-level application code later.

---

# 9. Metadata Contract

Implement `TemplateMetadataV1` exactly as documented.

Required:

```text
name
locale
```

Optional:

```text
description
```

Rules:

```text
name         1..120 Unicode characters
description  0..1000 Unicode characters
locale       documented BCP-47-style validation/bounds
```

Plain text only.

Do not allow executable markup semantics.

Do not add unrelated SEO metadata.

---

# 10. Category Reference

Implement `TemplateCategoryRefV1`.

Required:

```text
categoryId
```

Optional:

```text
subcategoryId
```

Use canonical bounded identifier rules.

Do NOT query a category database/catalog.

Phase 1 validates shape only.

Catalog existence belongs to application-level validation later.

---

# 11. Tags

Implement canonical tags behavior.

Rules:

```text
default: []
maximum: 50
unique
each tag: 1..64 chars
normalized identifier format
```

Duplicate tags MUST be rejected.

Do not silently deduplicate input.

Do not sort tags automatically unless the canonical specification explicitly requires sorting.

---

# 12. Access Tier

Implement:

```text
accessTier
```

Allowed values only:

```text
free
creator
pro
```

This is descriptive template metadata.

Do not implement entitlement checks.

Do not trust this field for authorization.

---

# 13. CanvasV1

Implement:

```text
CanvasV1 {
  width
  height
}
```

Both required.

Rules:

```text
integer
minimum 1
maximum 16384
finite
```

Reject floating-point dimensions.

Do not add DPI or export-resolution concerns.

---

# 14. Canonical Limits Constants

Create/export the canonical V1 limit constants documented in `TEMPLATE_SCHEMA_V1.md`.

They should be centralized rather than scattered as magic numbers.

Include at least the documented values for:

```text
serialized template bytes
scenes
total layers
inputs
tags
animation tracks per layer
keyframes per track
transitions
audio tracks
aspect variants
duration variants
total computed duration
identifier length
name/label lengths
description length
```

Task 1 does not need to enforce future-section limits that cannot yet be reached.

However, the constants must be established now for later tasks.

Do not silently choose different limits.

---

# 15. Root Schema Foundation

Implement the stable root-level foundation defined by the canonical documentation.

The root eventually contains:

```text
schemaVersion
templateId
templateVersion
metadata
category
tags
accessTier
canvas
inputs
themeTokens
scenes
aspectVariants
durationVariants
transitions
dependencies
audioTracks
```

However, Task 1 MUST NOT fake validation for child models that belong to Tasks 2–8.

Important rule:

> Do not use `any`, permissive `unknown[]`, passthrough objects or fake placeholder schemas merely so a final `TemplateV1` parser can be claimed as complete.

Use a composable internal root-foundation architecture that later tasks can safely extend.

---

# 16. No False Full Parser

The final canonical:

```text
parseTemplateV1()
validateTemplateV1()
```

must eventually validate the COMPLETE Template Schema V1 contract.

Task 1 must not expose an unsafe public parser that accepts unimplemented child structures.

If the current Phase plan expects parser scaffolding during Task 1:

- create the orchestration/result foundation
- keep incomplete composition internal or explicitly incomplete
- do not claim full TemplateV1 parsing until all required nested schemas exist

Never solve incremental development by accepting unvalidated arbitrary child JSON.

This safety rule takes precedence over producing a misleading "complete" parser too early.

---

# 17. Strict Object Validation

All Task 1 object schemas must be strict.

Unknown fields must fail for:

- metadata
- category
- canvas
- any Task 1 root-foundation object

Do not use `.passthrough()` for canonical schema objects.

---

# 18. Normalization

Only apply defaults explicitly documented by the canonical specification.

For fields implemented in Task 1:

```text
tags → []
```

must normalize accordingly where the containing schema is parsed.

Do not invent defaults for:

```text
schemaVersion
templateId
templateVersion
metadata
category
accessTier
canvas
```

These are required.

---

# 19. Validation Result Types

Create the foundation for structured validation results.

Canonical severities:

```text
error
warning
```

Error shape should support:

```text
code
path
message
severity
```

Rules:

- error invalidates
- warning does not invalidate
- no stack trace in user-facing validation result

Task 1 does not need to implement all later semantic errors.

---

# 20. Stable Validation Codes

Use machine-readable validation codes.

Do not make downstream callers parse English messages to identify error type.

Examples may cover:

```text
unsupported_schema_version
invalid_template_version
invalid_identifier
invalid_metadata
invalid_canvas
duplicate_tag
unknown_field
```

Use a consistent naming convention.

Do not attempt to predefine every future Phase 1 code.

---

# 21. TypeScript Types

Export inferred or explicit TypeScript types for Task 1 models.

At minimum:

```text
TemplateSchemaVersionV1
TemplateId
TemplateMetadataV1
TemplateCategoryRefV1
TemplateAccessTierV1
CanvasV1
ValidationSeverity
TemplateValidationIssue
```

Exact naming should follow the canonical docs and repository naming conventions.

Avoid duplicate manual types when Zod inference can safely remain the source of truth.

---

# 22. Package Public API

Keep exports deliberate.

Task 1 public exports may include:

```text
TEMPLATE_SCHEMA_VERSION
SUPPORTED_TEMPLATE_SCHEMA_VERSIONS
TEMPLATE_SCHEMA_LIMITS

Task 1 primitive/root-foundation types
Task 1 validated schemas/utilities
validation issue/result types
```

Do not export every internal helper.

Do not expose unfinished child-model implementation as stable public API.

---

# 23. No Executable Content

Add regression coverage proving Task 1 does not introduce an executable-template mechanism.

At this task level:

- no function values in parsed JSON structures
- no executable metadata field
- no arbitrary root extension field
- no script field

Do not build a generalized expression parser.

---

# 24. JSON Compatibility

All accepted Task 1 data must remain plain JSON-compatible.

Do not rely on persisted:

- Date
- Map
- Set
- class instances
- functions
- cyclic objects

---

# 25. Serialized Size Helper Foundation

The canonical template JSON limit is:

```text
<= 1 MiB UTF-8
```

Task 1 may establish a reusable byte-size validation helper for later final parsing.

Use UTF-8 byte length, not JavaScript character count.

Do not attempt to accept oversized input and validate it only after expensive processing if a cheap pre-check is available.

Do not implement a full streaming JSON parser unless genuinely necessary.

---

# 26. SemVer Separation

Tests must prove:

```text
schemaVersion = "1.0"
templateVersion = "1.0.0"
```

are independent concepts.

Do not reuse one validator for both.

---

# 27. No DependencyV1 Yet

Task 2 owns:

```text
DependencyId
DependencyV1
font dependency
device dependency
asset dependency
```

Do NOT implement those in Task 1.

Task 1 may expose only the root-extension/composition point required for Task 2.

Do not skip ahead.

---

# 28. No Inputs Yet

Task 3 owns:

- text input
- image input
- video input
- audio input
- color input
- font input
- value bindings
- theme token model

Do NOT implement them now.

---

# 29. No Scenes / Layers Yet

Task 4+ own:

- scenes
- transforms
- common layer contract
- concrete layer unions

Do NOT implement them now.

---

# 30. No Timing Yet

Do NOT implement:

- activeRange
- keyframes
- easing
- typewriter timing
- transitions
- duration variants
- audio timeline

Those belong to later tasks.

---

# 31. No Semantic Cross-Reference Validation Yet

Task 9 owns document-wide cross-reference and semantic validation.

Task 1 should validate only the models it actually defines.

Do not invent references to models that do not yet exist.

---

# 32. File Organization

Use a maintainable internal layout.

For example, a structure similar to:

```text
packages/template-schema/
  src/
    constants.ts
    primitives.ts
    metadata.ts
    category.ts
    canvas.ts
    validation.ts
    root-foundation.ts
    index.ts
  test/
    ...
```

is acceptable.

Do not follow this literally if repository conventions suggest a better equivalent.

Avoid one huge file.

---

# 33. Tests — Required Coverage

Add focused unit tests for Task 1.

At minimum test:

## Schema version

- `"1.0"` accepted
- unsupported versions rejected

## Template version

- exact SemVer accepted
- ranges rejected
- malformed versions rejected

## IDs

- valid ID
- empty rejected
- over-length rejected
- whitespace/path-separator invalid values rejected

## Metadata

- valid metadata
- name required
- locale required
- oversized strings rejected
- unknown fields rejected

## Category

- required categoryId
- optional subcategoryId
- invalid identifier rejected
- unknown field rejected

## Tags

- default empty behavior where parsed
- duplicate rejected
- >50 rejected
- invalid tag rejected

## Access tier

- free/creator/pro accepted
- unknown tier rejected

## Canvas

- valid integer dimensions
- zero rejected
- negative rejected
- floating-point rejected
- >16384 rejected
- unknown fields rejected

## Strictness

- unexpected fields rejected

## Version separation

- schema version and template version use separate rules

## UTF-8 byte-size utility

- ASCII case
- multibyte Unicode case
- boundary behavior

---

# 34. No Fake Tests

Do not write tests that merely assert constants equal themselves.

Tests should exercise runtime validation behavior.

Do not use snapshots as the only validation.

---

# 35. Existing Repository Quality

Run all relevant existing checks.

At minimum:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Also run the template-schema package test command directly if one exists or is added.

Do not skip failing unrelated tests.

---

# 36. Database / Queue

This task does not change:

- database
- migrations
- queue

Do not add migrations.

`pnpm db:test` and `pnpm queue:test` are not mandatory for a package-only schema task unless shared changes accidentally affect them.

If root `pnpm test` already includes relevant checks, let the repository scripts behave normally.

---

# 37. Dependency Audit

If Zod is already available in the workspace, reuse the repository-supported version.

Do not upgrade Zod across the repository just for this task.

Do not add a second schema-validation package.

---

# 38. CURRENT_STATE Update

After successful implementation and verification, update:

```text
docs/plans/CURRENT_STATE.md
```

Record:

```text
Current Phase:
Phase 1 — In Progress

Completed:
Task 1 — Package and Root Schema Foundation

Next:
Task 2 — Dependency Identity and Core Runtime Dependency Union
```

Also record:

- package implemented
- schema version
- root foundation scope
- tests added
- verification results
- known limitations

Do not mark Phase 1 complete.

---

# 39. Do Not Rewrite Canonical Docs Casually

`TEMPLATE_SCHEMA_V1.md` already passed final review.

Do not change canonical semantics merely to make implementation easier.

If a real contradiction is discovered:

- stop
- report the contradiction
- do not silently reinterpret the schema

Minor typo/clarity corrections are allowed only if they do not alter semantics and are clearly reported.

---

# 40. Git Safety

Verify no generated build/test artifacts are accidentally tracked.

Do not commit or push unless explicitly instructed elsewhere.

Do not add secrets.

---

# 41. Completion Gate

Task 1 is complete only if:

```text
[ ] existing template-schema placeholder is converted cleanly
[ ] schema version is implemented
[ ] exact template SemVer validation exists
[ ] identifier primitive exists
[ ] metadata schema exists
[ ] category schema exists
[ ] tags validation exists
[ ] access tier exists
[ ] canvas schema exists
[ ] canonical limits are centralized
[ ] validation issue/result foundation exists
[ ] object schemas are strict
[ ] no permissive placeholder child schema is exposed
[ ] unit tests pass
[ ] format passes
[ ] lint passes
[ ] typecheck passes
[ ] full tests pass
[ ] build passes
[ ] CURRENT_STATE updated
```

---

# 42. Completion Report

Report exactly these sections:

## Changed

List important files changed.

## Package

Report:

- package name
- dependency changes
- public exports

## Implemented Schema Foundation

Report:

- schema version
- template version
- identifiers
- metadata
- category
- tags
- access tier
- canvas
- limits
- validation result foundation

## Root Foundation

Explain how future child schemas can extend/compose the root safely.

Explicitly confirm that no permissive `any` / raw `unknown[]` placeholder was used to fake complete TemplateV1 validation.

## Tests

Report exact package and repository test results.

## Quality Gates

Report:

- format
- lint
- typecheck
- test
- build

## Scope Check

Confirm these were NOT implemented:

- DependencyV1
- inputs
- theme tokens
- scenes
- layers
- animation
- transition
- aspect variants
- duration variants
- audio tracks
- Scene Engine

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List only real remaining Task 1 limitations.

## Final Decision

Use exactly one:

**Phase 1 Task 1 complete. Task 2 may begin.**

or:

**Phase 1 Task 1 incomplete. Do not begin Task 2.**

Do not begin Task 2 automatically.

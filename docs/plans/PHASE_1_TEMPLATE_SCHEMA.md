# PHASE_1_TEMPLATE_SCHEMA.md
# Phase 1 — Template Schema v1 Documentation & Implementation Plan

## 1. Purpose

Phase 1 defines and implements the canonical Template Schema v1 contract.

This phase begins only after Phase 0 is complete.

The primary source document is:

```text
/docs/architecture/TEMPLATE_SCHEMA_V1.md
```

Phase 1 does not implement the Scene Engine.

---

# 2. Phase 1 Goals

Phase 1 must deliver:

- versioned Template Schema v1
- strict runtime parsing
- TypeScript types
- V1 layer models
- input/binding models
- theme-token model
- scene model
- animation/keyframe model
- transition model
- aspect variants
- duration variants
- root-level audio timeline
- dependency references
- defensive limits
- cross-reference validation
- semantic/timing validation
- representative fixtures
- compatibility tests
- clear public package API

---

# 3. Explicit Non-Goals

Do NOT implement during Phase 1:

- Scene Engine
- resolved Scene Graph
- animation interpolation engine
- renderer
- browser preview
- Template Studio UI
- Template Factory
- Device Library persistence
- media processing
- image export
- video export
- FFmpeg
- Store Validator rules
- billing
- auth
- admin UI

Only the data contract and validation belong here.

---

# 4. Required Documentation Before Implementation

Before Phase 1 code begins, these documents must exist and be reviewed:

```text
AGENTS.md
ARCHITECTURE.md
docs/index.md
docs/plans/CURRENT_STATE.md
docs/architecture/TEMPLATE_SCHEMA_V1.md
docs/plans/PHASE_1_TEMPLATE_SCHEMA.md
```

Relevant product sections may be consulted from:

```text
docs/product/PRODUCT_SPEC.md
```

Do not load unrelated billing/SEO documentation.

---

# 5. Phase 1 Task Sequence

Use small tasks.

Recommended sequence:

```text
Task 1 — Package and root schema foundation
Task 2 — Dependency identity and core runtime dependency union
Task 3 — Inputs, bindings and theme tokens
Task 4 — Scene and common layer foundation
Task 5 — Text/Image/Video/Shape layers
Task 6 — Device/Card/Effect/Group layers
Task 7 — Animations and keyframes
Task 8 — Transitions, aspect/duration variants and audio timeline
Task 9 — Dependency cross-reference and semantic validation
Task 10 — Limits, security/compatibility fixtures and round-trip tests
Task 11 — Final schema audit and Phase 1 closure
```

Do not collapse the entire phase into one large Codex task.

---

# 6. Task 1 — Package and Root Schema Foundation

Implement only:

- schema version
- template identity
- metadata
- category
- tags
- access tier
- base canvas
- root strict object
- public parse entry point skeleton
- base validation result types
- schema constants/limits skeleton

Do not implement layer variants yet.

---

# 7. Task 2 — Dependency Identity and Core Runtime Union

Implement only the structural dependency foundation:

- `DependencyId`
- strict `DependencyV1` discriminated union
- font dependency
- device dependency
- media-typed asset dependency
- exact SemVer
- unique `dependencyId`
- basic field validation

Do not perform document-wide reference validation or external catalog lookups yet. Do not
implement a runtime component dependency.

---

# 8. Task 3 — Inputs, Bindings and Theme Tokens

Implement:

- text input
- image input
- video input
- audio input
- color input
- font input
- constraints
- static value source
- input binding
- theme binding
- required core theme tokens: `primary`, `secondary`, `accent`, `background`, `text`
- bounded custom theme tokens, maximum 32
- custom-token identifier validation
- collision rejection with core token names

Add strict tests. Basic token structure belongs here; document-wide binding validation, including
unknown token rejection, belongs to Task 9.

---

# 9. Task 4 — Scene and Common Layer Foundation

Implement:

- scenes
- scene duration
- layer common fields
- transforms
- opacity
- z-index
- active range
- common layer ID uniqueness
- required `id`, `type`, and complete `transform`
- optional common-field normalization

Do not implement all concrete layer payloads in one change.

---

# 10. Task 5 — Core Media Layers

Implement:

- text
- image
- video
- shape

Add valid/invalid fixtures for each.

TextLayer includes the required exact-version `fontDependencyId` fallback and optional
`fontInputId` override slot. FontInput project values may later resolve to an authorized catalog
or project-owned custom font; project persistence, ownership, upload security, and entitlements
remain outside Phase 1.

Do not implement rendering.

---

# 11. Task 6 — Structured/Platform Layers

Implement:

- device
- card
- effect
- group

Add:

- child-reference rules
- no-cycle validation for groups
- typed dependency IDs from Task 2 where required

---

# 12. Task 7 — Animations and Keyframes

Implement:

- animatable property allowlist
- `BlurAmountV1` as a renderer-neutral finite logical blur amount in [0,500]
- animation tracks
- keyframes
- timeMs
- finite values
- duplicate-time rejection
- at most one animation track per property per layer
- duplicate-property rejection with stable `duplicate_animation_property` code
- easing allowlist
- layer/scene timing constraints

Duplicate property tracks have no merge, priority, first-wins, last-wins, additive, or blending
semantics. Track order is preserved but never determines precedence. The general safety limit
remains 32 tracks per layer; the exact seven-property V1 allowlist and uniqueness rule mean a valid
current V1 layer naturally has at most seven tracks.

Task 7 acceptance requirements include:

```text
[ ] animation blur uses canonical BlurAmountV1 [0,500]
[ ] duplicate animation-property tracks are rejected
[ ] duplicate-property failures use duplicate_animation_property
[ ] no merge/priority semantics exist for duplicate property tracks
```

Do not implement interpolation.

---

# 13. Task 8 — Transitions, Variants and Audio Timeline

Implement:

- scene transitions
- transition type allowlist
- aspect variants
- layer overrides
- duration variants
- complete scene duration maps
- root-level audio tracks
- template-global audio timing and source bindings
- transition-overlap/global-duration rules

Validate cross references and reject invalid variant timing without normalization.

---

# 14. Task 9 — Dependency Cross-Reference and Semantic Validation

Use the structural dependency model from Task 2 to validate:

- TextLayer `fontDependencyId` → font dependency
- FontInput `defaultValue` → font dependency
- DeviceLayer `deviceDependencyId` → device dependency
- asset sources → compatible media-typed asset dependency
- `fontInputId` → existing font input
- duplicate/conflicting references
- missing dependency and wrong dependency type
- input, theme-token, group, transition, aspect, duration, and audio cross references
- all base/variant timing semantics

Unknown theme-token bindings are rejected here. Do not validate future project custom-font
ownership or entitlement in Template Schema. No external lookup/network call belongs in this
package.

Runtime `component` dependencies remain invalid. Reusable components are versioned Template Studio
authoring entities that expand to concrete canonical layers before persistence; Phase 1 implements
neither that expansion nor a component layer.

---

# 15. Task 10 — Limits, Security/Compatibility Fixtures and Round Trips

Implement and test:

- maximum template size
- maximum scenes
- maximum layers
- maximum inputs
- maximum tags
- maximum animations
- maximum keyframes
- maximum transitions
- maximum audio tracks
- maximum aspect variants
- maximum duration variants
- maximum duration
- string length limits

Limits must be exported/documented.

Create valid fixtures for:

- minimal valid fixture
- realistic complex valid fixture
- image template
- multi-scene video template
- device template
- responsive template
- duration variant template
- animated template
- audio template

Create invalid fixtures for major validation failures. They must include runtime `component`
dependency, remote audio URL, wrong AudioTrack input type,
missing/unknown duration-map scene, a variant invalidating a keyframe, transition longer than an
adjacent scene, unsorted keyframes, multiple group parents, forbidden aspect override fields, and
wrong font/device/asset dependency types.

Animation invalid fixtures/tests must include blur keyframe values below 0 and above 500,
NaN/infinity blur values where runtime construction permits, and duplicate `x`, `opacity`, and
`blur` tracks on one layer.

Also include layers missing `id`, `type`, or `transform`; TextLayer missing
`fontDependencyId`; `fontDependencyId` referencing a non-font dependency; `fontInputId`
referencing a non-font input; FontInput default referencing a non-font dependency; duplicate or
core-colliding custom theme tokens; and unknown theme-token bindings.

Do not create a Template Schema fixture that rejects an authorized project-owned custom font;
ownership and entitlement validation are later application concerns.

Fixtures must contain no copyrighted production asset.

Use placeholders/IDs only.

Complete compatibility and parse/serialize/parse round-trip tests in this task.

---

# Task 11 — Final Schema Audit & Phase 1 Closure

After Tasks 1–10, perform a separate closure task. It must:

- audit the implementation against the complete schema specification and acceptance checklist,
- audit all valid, invalid, security, compatibility, and round-trip fixtures,
- audit package dependencies and the public API,
- run the full relevant root verification suite,
- confirm no Scene Engine, renderer, database, billing, or product feature leaked into Phase 1,
- update `CURRENT_STATE.md`,
- report exactly `PHASE 1 COMPLETE` or `PHASE 1 NOT COMPLETE`.

Do not begin Scene Engine implementation automatically.

---

# 16. Round-Trip Tests

Verify:

```text
valid JSON
→ parse
→ typed template
→ JSON serialize
→ parse again
→ valid
```

Do not require byte-for-byte property ordering unless explicitly canonicalized.

---

# 17. Strict Validation

Unknown critical fields must fail.

Do not use permissive passthrough objects for canonical Template Schema unless the specification explicitly defines an extension container.

This protects against typos and stale editor output.

---

# 18. Cross-Reference Validation

A second validation stage must check document-wide rules.

At minimum:

- unique scene IDs
- unique layer IDs
- input references
- theme-token references
- unknown custom theme-token references
- group child references
- group cycles
- transition scene references
- aspect override layer references
- duration override scene references
- dependency references
- audio source/input/dependency references
- TextLayer fallback-font and FontInput reference types

---

# 19. Semantic Timing Validation

Validate:

- scene durations
- active ranges
- transition durations
- keyframe times
- duration variants
- transition overlap and computed template-global duration
- audio-track timing for base and every duration variant

Duration variants use complete scene maps. Do not silently clip, reorder, rescale, normalize, or
otherwise repair invalid timing.

Return actionable validation errors.

---

# 20. Error Format

Validation errors should include:

```text
code
path
message
severity
```

Allowed severity values are exactly `error` and `warning`. An error makes the template invalid;
a warning does not. `parseTemplateV1` fails when any error exists, while `validateTemplateV1` may
return warnings with a valid normalized template.

Use stable machine-readable codes.

Messages should help Template Studio/admin tooling later.

Do not leak stack traces.

---

# 21. Schema Version Behavior

Only explicitly supported versions parse.

V1 begins with:

```text
1.0
```

Unsupported versions return a clear validation error.

Do not auto-upgrade unknown versions.

---

# 22. Template Version

Template content version is separate from schema version.

Test this distinction.

Do not treat template `1.2.0` as schema `1.2`.

---

# 23. Security Tests

Test rejection of:

- arbitrary executable/script field
- remote URL media source
- remote audio URL
- AudioTrack bound to the wrong input type
- path traversal-like source
- unknown layer type
- arbitrary animation property
- runtime `component` dependency
- duration variant missing or adding a scene
- duration variant invalidating a keyframe
- transition longer than an adjacent scene
- unsorted keyframes
- multiple groups parenting one child
- forbidden aspect override field
- wrong dependency type for a font/device/asset reference
- layer missing `id`, `type`, or `transform`
- TextLayer missing `fontDependencyId`
- `fontDependencyId` referencing a non-font dependency
- `fontInputId` referencing a non-font input
- FontInput default referencing a non-font dependency
- duplicate/core-colliding custom theme token
- unknown theme-token binding
- NaN/Infinity
- oversized structures
- maliciously deep/cyclic group semantics

Use safe test strings only.

---

# 24. Package Dependency Audit

At Phase 1 completion, verify `packages/template-schema` does not depend on:

- React
- Next.js
- Fastify
- pg
- storage provider
- billing
- queue
- FFmpeg

A validation library such as existing Zod is acceptable.

---

# 25. Performance

Schema parsing must be predictable for bounded valid input.

Do not prematurely micro-optimize.

Defensive limits are the primary DoS boundary.

Add a simple large-valid-document test near supported limits if useful.

---

# 26. No Database Persistence Yet

Do not create template database tables during Phase 1 unless a separate approved task explicitly requires persistence.

Phase 1 validates the domain document format.

Database persistence comes later.

---

# 27. No Device Catalog Lookup

Device dependency validation in this phase validates structure/reference declarations only.

Do not query a Device Library database/service.

Catalog existence checks belong to higher-level application validation later.

Reusable components likewise have no runtime schema lookup. Template Studio expansion is outside
Phase 1; persisted Template Schema contains only concrete layers.

---

# 28. No Font Downloading

Font IDs are references.

Do not download or load Google Fonts in Template Schema package.

Font rendering belongs later.

---

# 29. No Remote Assets

Schema tests must confirm arbitrary remote asset URLs are not accepted as canonical sources.

Managed asset identifiers are used instead.

---

# 30. Documentation Update Rule

After each Phase 1 task:

- update `CURRENT_STATE.md`
- update `TEMPLATE_SCHEMA_V1.md` if implementation requires an approved specification clarification
- do not silently change schema semantics

---

# 31. Phase 1 Verification Commands

Every implementation task should run relevant root checks:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Package-specific tests should also run.

Database/queue tests do not need to be rerun after every schema-only task unless root `pnpm test` includes them or a shared change affects them.

At final Phase 1 audit, run the full relevant repository suite.

---

# 32. Phase 1 Final Audit

Before closing Phase 1, audit against:

```text
docs/architecture/TEMPLATE_SCHEMA_V1.md
```

Use its acceptance checklist.

No Blocker/High schema ambiguity may remain before Scene Engine work begins.

---

# 33. Phase 1 Completion State

If Phase 1 passes:

```text
Current Phase:
Phase 1 — Complete
```

Next work must be documentation preparation for Scene Engine.

Do not begin Scene Engine automatically.

According to `docs/index.md`, create/review:

```text
docs/architecture/SCENE_ENGINE.md
```

before Scene Engine implementation.

---

# 34. Phase 1 Completion Report

Final report must include:

## Schema
- supported version
- root model
- layer types
- variants
- dependency model

## Validation
- structural
- cross-reference
- semantic
- limits

## Fixtures
- valid
- invalid

## Tests
- exact results

## Dependencies
- template-schema package dependencies

## Documentation
- updated files

## Known Issues
- only real remaining non-blockers

## Final Decision

Use exactly:

```text
PHASE 1 COMPLETE
```

or:

```text
PHASE 1 NOT COMPLETE
```

Do not start Scene Engine automatically.

---

# 35. Final Principle

Phase 1 should make Template Schema boring and trustworthy.

The output of this phase is not a visual editor.

It is a stable declarative contract that later systems can safely depend on.

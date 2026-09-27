# Codex Task — Phase 1 Final Documentation Review
## Template Schema v1 Pre-Implementation Gate

This is a documentation-review-only task.

Do NOT:

- write application code
- modify TypeScript source
- install dependencies
- modify package manifests
- modify migrations
- add tests
- implement Template Schema
- begin Scene Engine
- begin Phase 1 implementation

---

# Reading Order

Read in this exact order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `ARCHITECTURE.md`
5. `docs/product/PRODUCT_SPEC.md`
6. `docs/architecture/TEMPLATE_SCHEMA_V1.md`
7. `docs/plans/PHASE_1_TEMPLATE_SCHEMA.md`
8. `docs/tasks/phase-1/PHASE_1_DOCUMENTATION_REVIEW.md`
9. `docs/tasks/phase-1/PHASE_1_DOCUMENTATION_FIXES.md`
10. `docs/tasks/phase-1/PHASE_1_DOCUMENTATION_FIXES_ROUND_2.md`

Read other files only if needed to resolve a direct contradiction.

---

# Goal

Perform the final independent documentation audit before Phase 1 implementation.

Do not assume previous fixes are correct.

Verify the current repository documentation itself.

The final decision must determine whether Phase 1 Template Schema implementation may begin.

---

# 1. Required Documents

Verify these exist:

```text
docs/architecture/TEMPLATE_SCHEMA_V1.md
docs/plans/PHASE_1_TEMPLATE_SCHEMA.md
```

Verify both are marked:

```text
AVAILABLE
```

in:

```text
docs/index.md
```

---

# 2. Previous High Findings

Confirm both are fully closed.

## High A — Common Layer Contract

Final truth must be:

Required:

```text
id
type
transform
```

Optional with canonical defaults:

```text
visible
locked
zIndex
opacity
animations
```

Optional without default:

```text
name
activeRange
```

There must be no contradictory sentence elsewhere.

---

## High B — Custom Font Model

Final truth must be:

- every TextLayer has required `fontDependencyId`
- `fontDependencyId` references exact-version template `font` dependency
- optional `fontInputId` may override the fallback
- project runtime value may be:
  - approved catalog font
  - authorized project-owned custom font
- custom font upload/ownership/entitlement/file validation remains outside Template Schema
- template `dependencies[]` does not contain project-owned custom font entries
- browser/system-font fallback is not canonical
- remote font URLs are not allowed

No contradiction with Product Spec may remain.

---

# 3. Dependency Ordering

Verify the Phase 1 plan now defines the structural dependency model before inputs/layers that reference dependency IDs.

Expected order:

```text
Task 1 — Package and Root Schema Foundation
Task 2 — Dependency Identity and Core Runtime Dependency Union
Task 3 — Inputs, Bindings and Theme Tokens
Task 4 — Scene and Common Layer Foundation
Task 5 — Text/Image/Video/Shape Layers
Task 6 — Device/Card/Effect/Group Layers
Task 7 — Animations and Keyframes
Task 8 — Transitions, Aspect/Duration Variants and Audio Timeline
Task 9 — Dependency Cross-Reference and Semantic Validation
Task 10 — Limits, Security/Compatibility Fixtures and Round-Trip Tests
Task 11 — Final Schema Audit and Phase 1 Closure
```

Equivalent naming is acceptable if responsibilities are identical.

---

# 4. Theme Tokens

Verify Phase 1 plan explicitly includes:

Core tokens:

```text
primary
secondary
accent
background
text
```

and bounded custom tokens:

```text
maximum 32
```

Also verify:

- identifier validation
- core-name collision rejection
- unknown token reference validation

---

# 5. Canonical Root Contract

Verify the root contract is normative.

Required:

```text
schemaVersion
templateId
templateVersion
metadata
category
accessTier
canvas
themeTokens
scenes
```

Optional input fields with normalized defaults:

```text
tags              → []
inputs            → []
aspectVariants    → []
durationVariants  → []
transitions       → []
dependencies      → []
audioTracks       → []
```

Unknown root fields must fail strict validation.

---

# 6. Layer Union

Verify all eight V1 layer types are normatively defined:

```text
text
image
video
shape
device
card
effect
group
```

For every layer variant verify:

- exact required fields
- optional fields
- defaults
- constraints
- allowed bindings/references

No "may include" ambiguity should remain for canonical fields.

---

# 7. Timing Model

Verify all timing rules are single-meaning.

Scene-local:

```text
activeRange
keyframes
typewriter start
```

Template-global:

```text
audioTracks
```

Verify:

- keyframes are scene-local absolute ms
- unsorted keyframes rejected
- duplicate keyframe times rejected
- invalid timing rejected
- no silent clipping/normalization

---

# 8. Transition Semantics

Verify:

- transitions only between adjacent scenes
- transition duration overlaps scene tail/head
- transitions do not add duration
- total duration formula is explicit
- one transition max per adjacent pair
- invalid transition length rejected

Expected formula:

```text
sum(scene durations) - sum(transition durations)
```

---

# 9. Duration Variants

Verify:

- duration variant uses complete scene map
- every scene appears exactly once
- unknown scenes rejected
- missing scenes rejected
- transitions are not auto-scaled
- invalid keyframes/active ranges/typewriter timing cause variant rejection
- no silent repair

---

# 10. Aspect Variants

Verify:

- aspect IDs are bounded to portrait/square/landscape
- override layer IDs must exist
- allowed override fields are explicit
- text-only overrides are rejected on non-text layers
- missing override falls back to base layer

---

# 11. Dependencies

Verify runtime dependency types are only:

```text
font
device
asset
```

Verify:

- exact SemVer only
- no version ranges
- dependency IDs unique
- reference type compatibility is defined
- no remote URLs
- no raw filesystem paths

---

# 12. Reusable Components

Verify canonical decision:

> reusable components are authoring-time library objects that expand to concrete canonical layers before persistence.

Therefore:

- no runtime `component` dependency
- no `component` layer type
- Template Engine does not expand component definitions at runtime

This must not remove broader component versioning from the authoring system concept.

---

# 13. Audio

Verify root-level:

```text
audioTracks
```

is normative.

Check:

- typed source
- input or compatible asset reference
- start/end/source offset
- volume
- loop
- fades
- template-global timing
- duration-variant rules
- wrong input types rejected

Product Spec music/audio requirement must be representable.

---

# 14. Group Determinism

Verify:

- single-parent model
- same-scene membership
- no self-reference
- no cycles
- no multiple parents

---

# 15. Z-Index Determinism

Verify:

1. lower `zIndex` draws first
2. higher `zIndex` draws later
3. equal `zIndex` uses scene `layers[]` order

No conflicting lexical-ID ordering rule should remain.

---

# 16. Typewriter

Verify typed persisted model is canonical.

Do not allow implementation to choose between:

- runtime typed model
- expanded per-character keyframes

The persisted representation must already be decided.

---

# 17. Validation Semantics

Verify severity enum:

```text
error
warning
```

and:

- `error` invalidates template
- `warning` does not invalidate template

Verify canonical APIs are documented:

```text
parseTemplateV1()
validateTemplateV1()
```

No stack traces in validation result.

---

# 18. Defensive Limits

Verify normative limits exist for:

- serialized JSON size
- scenes
- total layers
- inputs
- tags
- animations
- keyframes
- transitions
- audio tracks
- aspect variants
- duration variants
- total duration
- identifier/string lengths

No unbounded canonical collections should remain.

---

# 19. Executable-Code Safety

Confirm Template Schema cannot contain arbitrary:

- JavaScript
- expressions
- shell commands
- remote scripts
- executable HTML
- package imports
- custom shaders
- filesystem paths
- arbitrary remote media URLs

---

# 20. Architecture Boundary

Confirm Phase 1 still excludes:

- Scene Graph
- Template Engine evaluation
- animation interpolation
- renderer
- React rendering
- FFmpeg
- browser preview
- Template Studio UI
- Template Factory
- auth
- billing
- database persistence
- Store Validator

No downstream implementation should have leaked into the plan.

---

# 21. Product Coverage

Confirm V1 Product Spec requirements needed by Template Schema are representable:

- app name/text
- images/screenshots
- videos
- music/audio
- colors
- fonts
- custom font override boundary
- device frames
- locked design behavior
- animations
- transitions
- portrait/square/landscape variants
- duration variants
- theme tokens
- versioned dependencies

Do not evaluate unrelated billing/SEO features.

---

# 22. Task Plan Integrity

Verify tasks 1–11 are:

- correctly ordered
- reasonably scoped
- non-overlapping enough
- implementable without inventing schema semantics
- not prematurely implementing Scene Engine

---

# 23. CURRENT_STATE

Verify it still states:

```text
Phase 1 — Documentation Preparation
```

or equivalent.

Implementation must still be:

```text
Not started
```

Do not accept a document that incorrectly claims implementation already began.

---

# 24. Finding Classification

Classify any finding as:

```text
Blocker
High
Medium
Low
```

For every finding include:

- document
- section
- problem
- impact
- minimum correction

Do not invent hypothetical V2 requirements.

---

# 25. Approval Rule

Phase 1 implementation may begin only if:

```text
Blocker = 0
High = 0
```

Any remaining Medium issue that changes persisted schema semantics, timing, dependency behavior or security boundary should also block implementation until fixed.

Pure editorial Low findings do not block implementation.

---

# 26. No File Changes

This review must not edit files.

Do not:

- auto-fix wording
- format docs
- update CURRENT_STATE
- write code

Review only.

---

# Final Report

Use exactly these sections:

## Document Status

## Previous Findings

Report status for:

- Common layer contract
- Custom font model
- Dependency task order
- Custom theme-token scope

Use:

```text
CLOSED
PARTIALLY CLOSED
OPEN
```

## New Findings

Group by:

- Blocker
- High
- Medium
- Low

If none, say:

```text
None.
```

## Confirmed Consistency

Summarize the major verified contracts.

## Implementation Status

State:

```text
Phase 1 implementation has not started.
```

## Final Decision

End with exactly one:

**Phase 1 implementation may begin.**

or:

**Phase 1 implementation must not begin.**

Do not write code.

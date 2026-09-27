# Codex Task — Phase 1 / Task 7 Documentation Fix
## Resolve Animation Blur and Duplicate-Track Ambiguities

This is a documentation-only correction task.

Do NOT:

- write application code
- modify TypeScript source
- add tests
- install dependencies
- modify package manifests
- modify migrations
- begin Task 7 implementation
- begin Task 8
- begin Scene Engine

The purpose of this task is to resolve the two canonical animation ambiguities that correctly blocked Task 7.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `ARCHITECTURE.md`
5. `docs/architecture/TEMPLATE_SCHEMA_V1.md`
6. `docs/plans/PHASE_1_TEMPLATE_SCHEMA.md`
7. `docs/tasks/phase-1/PHASE_1_TASK_7_ANIMATIONS_KEYFRAMES.md`

Do not load unrelated documentation.

---

# Current Status

Task 7 implementation was correctly stopped before code changes because the canonical schema did not define:

1. the exact animation `blur` value range/unit
2. whether multiple animation tracks may target the same property

No Task 7 code was implemented.

Task 8 must not begin.

---

# 1. Canonical Blur Value

Update:

```text
docs/architecture/TEMPLATE_SCHEMA_V1.md
```

Define one canonical renderer-neutral blur scalar:

```text
BlurAmountV1
```

Canonical persisted meaning:

> `BlurAmountV1` is a renderer-neutral logical blur radius amount.

Rules:

```text
finite number
minimum: 0
maximum: 500
```

Boundary behavior:

```text
0     = no blur
500   = maximum V1 blur amount
```

Reject:

```text
negative values
values > 500
NaN
Infinity
-Infinity
strings such as "20px"
CSS blur expressions
```

---

# 2. Blur Unit Is Not CSS Pixels

Document explicitly:

`BlurAmountV1` is NOT persisted as:

```text
CSS px
device pixels
physical pixels
FFmpeg filter syntax
browser filter string
```

It is a logical Template Schema value.

The future renderer is responsible for mapping this logical value into its concrete rendering implementation while preserving deterministic visual semantics as closely as possible.

Do not add renderer-specific conversion logic to Phase 1 documentation.

---

# 3. Shared Blur Primitive

Use the same canonical logical blur value semantics for V1 fields that represent the same kind of blur radius.

At minimum:

```text
AnimationTrackV1 property="blur"
EffectLayer glow.blur
```

must both use:

```text
BlurAmountV1 = finite [0,500]
```

This does NOT mean:

- EffectLayer glow and animated layer blur are the same feature
- one automatically controls the other
- one is implemented through the other

It only means the persisted scalar value uses the same canonical logical blur amount/range.

Do not alter the existing EffectLayer feature semantics.

---

# 4. Animation Blur Track

For animation property:

```text
property: "blur"
```

every keyframe `value` MUST satisfy:

```text
BlurAmountV1
```

Therefore:

```text
0 <= value <= 500
```

with finite numeric validation.

No normalization/clamping.

Invalid values are rejected.

---

# 5. Duplicate Animation Property — Canonical Decision

For one final `LayerV1`:

> At most one animation track may target a given animatable property.

Canonical V1 behavior:

```text
x            max 1 track
y            max 1 track
scaleX       max 1 track
scaleY       max 1 track
rotationDeg  max 1 track
opacity      max 1 track
blur         max 1 track
```

Two tracks with the same `property` in one layer are invalid.

---

# 6. No Merge / Priority Semantics

V1 MUST NOT define:

- merge
- additive animation tracks
- track priority
- last-wins
- first-wins
- weighted blending
- override stacks

for duplicate tracks.

Instead:

> duplicate animation-property tracks are a validation error.

This keeps future Template Engine evaluation deterministic.

---

# 7. Duplicate Track Validation Code

Document/plan a stable validation code:

```text
duplicate_animation_property
```

or the repository's equivalent stable naming convention.

The implementation must not require callers to parse an English message.

---

# 8. Track Ordering

Animation track array order is preserved for editor/document stability.

However, because property names are unique per layer:

- track array order does NOT determine property precedence
- no two tracks compete for the same property

Do not sort tracks during parsing unless another canonical rule explicitly requires sorting.

Keyframes inside each track still MUST already be strictly ascending by `timeMs`.

---

# 9. Maximum Track Count

Existing canonical maximum remains:

```text
32 animation tracks per layer
```

Do not reduce this merely because V1 currently exposes seven animatable properties.

The generic safety limit remains 32 for schema forward-compatibility within the same documented contract/tooling architecture.

However, because V1 currently permits only seven property names and only one track per property, a valid current V1 layer can naturally contain at most seven useful animation tracks.

Document this distinction clearly.

Do not change `TEMPLATE_SCHEMA_LIMITS.animationTracksPerLayer` from 32 solely for this reason.

---

# 10. Animatable Property Set Remains Unchanged

Do not add/remove properties.

V1 canonical set remains exactly:

```text
x
y
scaleX
scaleY
rotationDeg
opacity
blur
```

---

# 11. Update Animation Section

Ensure `TEMPLATE_SCHEMA_V1.md` explicitly states for each property:

```text
x            finite number
y            finite number
scaleX       finite (0,100]
scaleY       finite (0,100]
rotationDeg  finite number
opacity      finite [0,1]
blur         BlurAmountV1 finite [0,500]
```

Do not add CSS units.

Do not add interpolation behavior.

---

# 12. Keyframe Rules Remain Unchanged

Preserve existing canonical rules:

- `timeMs` is scene-local absolute integer milliseconds
- keyframes strictly ascending
- duplicate keyframe times rejected
- no silent sorting
- no clipping
- no normalization

This task changes only the two blocked ambiguities.

---

# 13. Update Phase 1 Task Plan

Update:

```text
docs/plans/PHASE_1_TEMPLATE_SCHEMA.md
```

Task 7 must explicitly include:

```text
BlurAmountV1 finite [0,500]
one animation track per property per layer
duplicate_animation_property rejection
```

Do not otherwise expand Task 7 scope.

---

# 14. Update Task 7 Acceptance Criteria

Ensure the Phase 1 plan / relevant acceptance criteria clearly require:

```text
[ ] animation blur uses canonical BlurAmountV1 [0,500]
[ ] duplicate animation-property tracks are rejected
[ ] no merge/priority semantics exist for duplicate property tracks
```

---

# 15. Update Invalid Fixture Plan

Add invalid fixture/test planning for:

```text
blur keyframe value < 0
blur keyframe value > 500
blur keyframe NaN/Infinity where runtime test construction permits
two x tracks on one layer
two opacity tracks on one layer
two blur tracks on one layer
```

Do not implement the tests in this documentation-only task.

---

# 16. CURRENT_STATE

Update:

```text
docs/plans/CURRENT_STATE.md
```

Documentation/status only.

Recommended status:

```text
Current Phase:
Phase 1 — In Progress

Task 7:
Implementation blocked by two canonical animation ambiguities.
Documentation ambiguity resolved:
- BlurAmountV1 = finite [0,500]
- one track per property per layer

Implementation:
Task 7 not yet started

Next:
Re-run Phase 1 Task 7 implementation.
```

Do NOT mark Task 7 complete.

---

# 17. Allowed Files To Change

Expected:

```text
docs/architecture/TEMPLATE_SCHEMA_V1.md
docs/plans/PHASE_1_TEMPLATE_SCHEMA.md
docs/plans/CURRENT_STATE.md
```

Optionally the Task 7 task file itself ONLY if the repository workflow intentionally keeps task files synchronized with canonical decisions.

Prefer not to edit historical task files unless necessary.

Do NOT change:

- `packages/template-schema/**/*.ts`
- tests
- package manifests
- lockfile
- migrations

---

# 18. No Code

At completion verify:

```text
no .ts source changed
no test source changed
no package dependency changed
no migration changed
Task 7 implementation still not started
Task 8 not started
```

---

# 19. Final Documentation Check

Before completing, confirm:

## Blur

Canonical truth:

```text
BlurAmountV1
finite [0,500]
renderer-neutral logical blur radius amount
not CSS pixels
no clamping
```

## Duplicate Property Tracks

Canonical truth:

```text
one property → maximum one track per layer
duplicates invalid
no merge
no priority
no first/last wins
```

There must be no contradictory animation text elsewhere in the Phase 1 documents.

---

# Completion Report

Report exactly:

## Documents Changed

List files.

## Blur Decision

State:

```text
BlurAmountV1 = finite [0,500]
```

and explain renderer-neutral meaning briefly.

## Duplicate Track Decision

State:

```text
maximum one animation track per property per layer
```

and confirm duplicates are validation errors.

## Task 7 Status

State exactly:

```text
Task 7 implementation has not started.
```

## Code Changes

Confirm no source/test/dependency/migration changes.

## Known Issues

List any remaining animation-contract ambiguity.

## Final Recommendation

Use exactly one:

**Re-run Phase 1 Task 7 implementation.**

or:

**Documentation ambiguity remains. Do not re-run Task 7 yet.**

Do not begin Task 8.

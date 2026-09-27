# Codex Task — Phase 2 / Task 3
## Aspect, Duration & Timeline Compilation

Phase 2 Task 2 is complete.

Verified state:

```text
Template Engine tests: 133 passed
Repository tests: 698 passed
Template Schema tests: 470/470 passed
Typecheck: 17/17
Build: 17/17
```

Implement only:

**Phase 2 — Task 3: Aspect, Duration & Timeline Compilation**

Do not begin Task 4.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `ARCHITECTURE.md`
5. `docs/architecture/TEMPLATE_SCHEMA_V1.md`
6. `docs/architecture/SCENE_ENGINE.md`
7. `docs/plans/PHASE_2_SCENE_ENGINE.md`
8. `packages/template-schema/src/index.ts`
9. only Template Schema modules required to verify:
   - canvas
   - scenes
   - transitions
   - aspect variants
   - duration variants
   - layer overrides
10. current `packages/template-engine/src/index.ts`
11. current `packages/template-engine/src/runtime/*`
12. existing Template Engine tests

Do not load unrelated renderer, billing, database, queue, admin, deployment or SEO documentation.

---

# 0. Mandatory Preflight Contract Gate

BEFORE writing code, compare the CURRENT canonical documentation against the CURRENT Phase 1 Template Schema public API.

Verify exact field names/shapes for:

```text
CanvasV1
SceneV1
TransitionV1
AspectVariantV1
DurationVariantV1
layerOverrides
transform override
fontSize override
maxLines override
minFontSize override
scene-duration map
transition duration/easing/type
aspect/duration variant IDs
```

Also verify canonical rules for:

```text
base selection when no aspectVariantId exists
base selection when no durationVariantId exists
unknown selected variant behavior
duration variant completeness
scene ordering
transition adjacency
transition overlap
total duration
global scene start
final endpoint
```

The ownership portion of preflight MUST additionally verify:

```text
Task 3 owns static timeline fields only
Task 7 owns per-time validation and active timeline resolution
Task 9 owns public resolve integration
no canonical document assigns active-time evaluation back to Task 3
```

The final endpoint is inspected here only to verify ownership and the sufficiency of Task 3's
static timing metadata. Its per-time evaluation belongs to Task 7.

If any genuine contradiction exists that requires choosing one behavior:

```text
STOP.
Do not modify implementation.
Do not modify tests.
Do not modify dependencies.
Report the exact conflicting files/sections and minimum documentation fix.
```

Do not silently choose a side.

---

# Goal

Implement deterministic compile-time selection and timeline foundations for:

- selected aspect variant
- selected duration variant
- resolved canvas
- resolved layer override lookup
- selected scene durations
- scene global starts
- transition overlap windows
- total resolved duration
- timeline metadata later consumed by Tasks 4–9

Task 3 MUST NOT implement:

- animation sampling
- easing evaluation
- typewriter evaluation
- group transform composition
- group flattening
- active-scene resolution at a specific `timeMs`
- transition progress evaluation
- audio logical-state evaluation
- final Scene Graph generation
- public `compileTemplateV1()` behavior
- public `resolveSceneGraphAtTime()` behavior
- renderer behavior

---

# 1. Runtime Selection Source

Aspect and duration selection come only from the already-defined:

```text
TemplateRuntimeContextV1
```

fields:

```text
aspectVariantId?
durationVariantId?
```

Do not introduce:

```text
aspect
ratio
orientation
durationMs
preset
frame
fps
```

as competing public runtime selection fields.

---

# 2. Aspect Selection — Base Case

If:

```text
runtimeContext.aspectVariantId
```

is absent:

Use the canonical base template canvas and base layer values.

No aspect variant overrides are applied.

Do not auto-select the first aspect variant merely because one exists.

If canonical docs explicitly define another base-selection rule, docs win and preflight must report it.

---

# 3. Aspect Selection — Explicit Variant

If:

```text
aspectVariantId
```

is present:

It MUST match one declared TemplateV1 aspect variant.

If no declared aspect variant matches:

return:

```text
unknown_aspect_variant
```

with canonical path:

```text
["aspectVariantId"]
```

or the exact documented path if canonical docs prescribe another root path.

Do NOT silently fall back to base canvas.

---

# 4. Duration Selection — Base Case

If:

```text
runtimeContext.durationVariantId
```

is absent:

Use each base SceneV1 duration.

Do not auto-select a duration variant.

---

# 5. Duration Selection — Explicit Variant

If:

```text
durationVariantId
```

is present:

It MUST match one declared TemplateV1 duration variant.

If not:

return:

```text
unknown_duration_variant
```

with canonical path:

```text
["durationVariantId"]
```

or exact documented equivalent.

Do NOT silently use base durations.

---

# 6. Validated Template Assumption

Task 3 operates on canonical valid `TemplateV1`.

Structural problems already guaranteed by Phase 1 validation include, as applicable:

- valid scene IDs
- unique IDs
- transition adjacency
- transition duration validity
- duration variant complete scene maps
- valid aspect override targets/types
- valid override value ranges

If an impossible invalid structure appears after validation assumptions are bypassed internally:

use:

```text
engine_invariant_violation
```

Do not reinterpret it as a normal runtime caller selection error.

---

# 7. No Template Mutation

Aspect/duration compilation MUST NOT mutate:

```text
TemplateV1
runtimeContext
scenes
layers
transitions
variant definitions
override records
```

Add regression tests.

---

# 8. Resolved Canvas

Task 3 must produce a renderer-neutral resolved canvas contract/value for the selected aspect state.

Base selection:

```text
TemplateV1.canvas
```

Explicit aspect selection:

use the canonical canvas fields declared by that aspect variant.

The resulting value must conform to existing Task 1:

```text
ResolvedCanvasV1
```

Do not add DPI/export resolution.

---

# 9. Aspect Variant Does Not Stretch Base Canvas Implicitly

Use explicit canonical aspect-variant canvas dimensions.

Do NOT calculate new dimensions by merely stretching or ratio-scaling the base canvas unless the canonical schema explicitly defines that behavior.

No responsive inference beyond declared overrides.

---

# 10. Aspect Layer Override Scope

Use only override fields actually allowed by canonical Template Schema V1.

Expected canonical set from Phase 1 documentation includes:

```text
transform
visible
fontSize
maxLines
minFontSize
```

Preflight MUST verify exact names and optionality.

Do not invent:

```text
opacity
blur
content
font
color
zIndex
locked
animation
```

aspect overrides unless the current canonical schema explicitly contains them.

---

# 11. Layer Override Lookup

Compile selected aspect overrides into a deterministic lookup keyed by target layer ID.

This lookup is INTERNAL compile-time metadata.

It must not become a competing public Scene Graph structure.

Later tasks consume it when resolving layer state.

---

# 12. Override Target Identity

Preserve stable target identity:

```text
layerId
```

No index-only addressing.

Do not change layer IDs.

---

# 13. Resolved Layer Base-State Helper Contract

Task 3 MAY provide narrow internal helpers that later tasks use to determine a layer's selected-aspect base state.

Conceptually:

```text
resolveAspectAdjustedLayerBase(...)
```

may combine:

```text
base layer
+ selected aspect override
```

but MUST NOT:

- evaluate animation
- compose group transforms
- produce world matrices
- perform typewriter
- generate final resolved nodes

Keep it compile/base-state focused.

---

# 14. Transform Override Merge

For the selected aspect variant, canonical partial transform override behavior is:

```text
resolved transform field =
override field when present
otherwise base transform field
```

Use exact Template Schema transform-override fields.

Do not replace the entire transform when only one field is overridden.

No mutation.

---

# 15. Visibility Override

If selected aspect layer override contains:

```text
visible
```

it replaces the layer base visible value for this compiled selection.

If absent:

use base layer visible value.

Ancestor group propagation occurs later in Task 6.

---

# 16. Text Layout Overrides

For TextLayer aspect override fields such as:

```text
fontSize
maxLines
minFontSize
```

when present:

override corresponding base TextLayer values.

If absent:

use base values.

Do not measure text.

Do not implement shrink/overflow layout.

---

# 17. Type Compatibility

Aspect override fields restricted to TextLayer MUST NOT be applied to other layer types.

Phase 1 validation should already guarantee compatibility.

If impossible mismatch appears internally after validation is bypassed:

```text
engine_invariant_violation
```

---

# 18. Duration Variant Scene Map

An explicit duration variant supplies a complete selected duration for every scene, according to canonical Phase 1 contract.

Use exact schema field names.

Do not normalize missing scene durations.

Do not inherit missing map entries from base scene durations.

A missing entry in a supposedly valid selected duration variant is an invariant failure.

---

# 19. Base Scene Durations

Without a duration variant:

```text
resolvedSceneDuration(scene) = scene.durationMs
```

Use exact canonical base duration field.

---

# 20. Selected Scene Durations

With a duration variant:

```text
resolvedSceneDuration(scene) =
selectedDurationVariant.durationForScene(scene.id)
```

Use exact canonical map representation from Template Schema.

Do not scale animation keyframes in Task 3.

Do not rewrite stored layer activeRange/keyframe times.

Later resolution uses the selected scene timing against existing local-time semantics.

---

# 21. Scene Order

Timeline order is exactly:

```text
TemplateV1.scenes[]
```

Do not sort by:

- scene ID
- duration
- transition
- name

Array order is canonical.

---

# 22. Transition Ownership

Transitions are between adjacent scenes only, as guaranteed by Template Schema V1 semantic validation.

Task 3 compiles transition WINDOW METADATA.

Task 7 later evaluates:

- whether transition is active at a specific `timeMs`
- raw progress
- eased progress
- active from/to scene set

Do not implement Task 7 logic now.

---

# 23. Transition Duration

Transition duration remains the persisted canonical:

```text
transition.durationMs
```

Duration variants change scene durations but do NOT automatically rescale transition durations unless canonical documentation explicitly says otherwise.

Preflight must verify this.

---

# 24. Timeline Recurrence

For scenes:

```text
S0, S1, ... Sn
```

with transition from scene `i` to scene `i+1` of duration:

```text
T_i
```

Canonical global start recurrence:

```text
globalStart(S0) = 0

globalStart(Si) =
globalStart(Si-1)
+ resolvedDuration(Si-1)
- transitionDuration(Si-1 → Si)
```

for:

```text
i > 0
```

This creates the intended transition overlap.

---

# 25. Scene Global End

For each scene:

```text
globalEnd(scene) =
globalStart(scene)
+ resolvedDuration(scene)
```

This is an integer millisecond boundary because persisted scene/transition durations are integers.

Do not make scene boundary markers fractional in Task 3.

---

# 26. Transition Window

For transition:

```text
A → B
```

canonical compiled window:

```text
transitionStartMs =
globalStart(B)

transitionEndMs =
globalStart(A) + resolvedDuration(A)
```

and:

```text
transitionEndMs - transitionStartMs
=
transition.durationMs
```

This equality MUST be tested.

---

# 27. Total Duration

Canonical:

```text
totalDurationMs =
sum(resolved scene durations)
-
sum(transition durations)
```

Equivalent:

```text
globalStart(lastScene)
+
resolvedDuration(lastScene)
```

Both calculations MUST agree.

Add regression tests proving equality.

---

# 28. One-Scene Template

For one scene and no transitions:

```text
globalStart = 0
totalDuration = resolvedDuration(scene)
```

No synthetic transition.

---

# 29. Multiple Scene Example

Add a test with at least three scenes and two transitions.

Example conceptual values:

```text
scene durations:
1000, 2000, 1500

transitions:
200, 300
```

Expected:

```text
S0 start = 0
S1 start = 800
S2 start = 2500
total = 4000
```

Use canonical fields/fixtures, not necessarily these exact numbers if repository fixtures already cover it.

---

# 30. Middle Scene Overlap Safety

For a middle scene with incoming and outgoing transitions, valid TemplateV1 guarantees the canonical overlap safety rule.

Verify selected duration variants still satisfy the canonical middle-scene rule.

If Phase 1 validation already revalidates each duration variant against transitions, Task 3 may treat violation as invariant failure.

Do not silently clamp transitions.

---

# 31. No Runtime Repair

Do NOT:

- shorten transition duration
- extend scene duration
- remove transition
- reorder scenes

to make an invalid timeline fit.

Valid template contracts are authoritative.

---

# 32. Compiled Timeline Metadata

Create a focused internal representation.

Conceptually:

```text
CompiledSceneTimingV1 {
  sceneId
  sceneIndex
  globalStartMs
  durationMs
  globalEndMs
}
```

and:

```text
CompiledTransitionTimingV1 {
  transitionIndex
  fromSceneId
  toSceneId
  startMs
  endMs
  durationMs
  type
  easing
}
```

Use names consistent with canonical docs/repository style.

These are compile-time renderer-neutral metadata.

---

# 33. Compiled Selection Metadata

Task 3 may define an INTERNAL structure conceptually containing:

```text
resolvedCanvas
selectedAspectVariantId
selectedDurationVariantId
aspectLayerOverrides
sceneTimings
transitionTimings
totalDurationMs
```

It is not yet the final public:

```text
CompiledTemplateV1
```

unless canonical Phase 2 docs explicitly define the current stage as that type.

Do not prematurely expose a public compiled-template API.

---

# 34. Selected Variant IDs

In internal compiled metadata:

- preserve selected aspect variant ID or `null`
- preserve selected duration variant ID or `null`

Use explicit `null` internally if useful for deterministic snapshots.

Do not invent `"base"` as a fake variant ID.

---

# 35. Determinism

Given identical:

```text
TemplateV1
TemplateRuntimeContextV1
```

Task 3 compilation metadata MUST be deeply deterministic.

No:

- current time
- randomness
- object identity dependence
- environment dependence

---

# 36. No `timeMs` Evaluation

Task 3 compiles timeline metadata but does NOT accept a logical evaluation `timeMs`.

Public/per-time `timeMs` validation is intentionally deferred to Task 7 and later exposed by Task
9.

Do not determine currently active scene.

Do not emit `invalid_time` or calculate `sceneLocalTimeMs`.

Do not calculate transition progress.

That belongs to later tasks.

---

# 37. No Active Scene Set

Do NOT generate:

```text
ResolvedActiveSceneV1[]
```

Task 7/final integration owns active scene selection.

Task 3 only creates timeline boundaries.

---

# 38. No Final Scene Graph

Do NOT generate:

```text
ResolvedSceneGraphV1
```

No final node resolution.

No root `timeMs`.

---

# 39. No Animation Time Remapping

Duration variant selection does NOT authorize Task 3 to:

- stretch keyframe times
- scale activeRange
- scale typewriter timing
- scale media offsets

Use exactly the canonical semantics in `SCENE_ENGINE.md`.

If docs specify no normalization/repair, preserve raw local markers.

---

# 40. No Transition Easing Evaluation

Task 3 may carry:

```text
transition.easing
```

as compiled metadata.

Do NOT calculate eased progress.

Task 7 owns evaluation.

---

# 41. No Group Work

Do not:

- traverse group parents
- compose matrices
- propagate opacity
- propagate blur
- flatten groups

Task 6 owns group behavior.

---

# 42. No Runtime Binding Work Beyond Task 2

Reuse Task 2 runtime validation/normalization.

Do not redesign:

- input resolution
- theme resolution
- font resolution
- binding primitives

Task 3 adds selection/timeline only.

---

# 43. Public vs Internal API

Prefer internal exports/modules for:

- aspect-selection compilation
- duration-selection compilation
- timeline metadata

Only export from package root if canonical Phase 2 documentation says the contract is public.

Do not leak implementation helpers unnecessarily.

---

# 44. Unknown Aspect Variant Error

Test:

```text
aspectVariantId = unknown
```

Expected:

```text
unknown_aspect_variant
```

Canonical path must use Task 1 array path contract.

No fallback.

---

# 45. Unknown Duration Variant Error

Test:

```text
durationVariantId = unknown
```

Expected:

```text
unknown_duration_variant
```

No fallback.

---

# 46. No-Selection Test

With both selection IDs absent:

verify:

- base canvas
- no aspect override lookup applied
- base scene durations
- correct base timeline

---

# 47. Aspect Selection Test

Use a valid aspect fixture with:

- alternate canvas
- at least one transform override
- visibility override
- text layout override where canonical fixture/schema supports it

Verify exact selected values.

---

# 48. Partial Transform Override Test

Base transform with multiple fields.

Override exactly one or a subset.

Verify non-overridden fields remain from base.

Do not replace whole transform.

---

# 49. Aspect Non-Mutation Test

After compiling selected aspect state:

deep-compare original TemplateV1.

No mutation.

---

# 50. Duration Selection Test

Use a valid duration variant with scene durations different from base.

Verify selected values are exact map values.

No scaling/normalization.

---

# 51. Duration Non-Mutation Test

Original scene durations and duration variant map remain unchanged.

---

# 52. Timeline Formula Tests

At minimum test:

- one scene
- two scenes one transition
- three scenes two transitions
- zero-duration transition only if canonical schema allows it
- maximum legal transition boundary examples
- selected duration variant timeline

Use exact schema limits.

---

# 53. Total Duration Equivalence Test

For representative timelines assert:

```text
sum(scene durations) - sum(transitions)
==
last.globalStartMs + last.durationMs
```

---

# 54. Transition Window Equality Test

For every compiled transition:

```text
endMs - startMs == durationMs
```

and:

```text
startMs == globalStart(toScene)
endMs == globalEnd(fromScene)
```

---

# 55. Scene Timing Ordering Tests

Verify:

```text
sceneIndex
```

matches template array order.

Starts may overlap due to transitions, but order is deterministic.

Do not sort timings by IDs.

---

# 56. Duration Variant Completeness Invariant Test

Do not weaken Phase 1 validation.

Where practical, create a narrow internal test that bypasses normal validation to prove an impossible missing selected scene duration becomes:

```text
engine_invariant_violation
```

Do not expose a public repair path.

---

# 57. Transition Adjacency Invariant Test

Where practical, prove impossible non-adjacent transition metadata is not silently normalized.

Do not duplicate all Phase 1 semantic validation.

---

# 58. Error Accumulation

If BOTH selected IDs are unknown:

return deterministic errors for both when the Task 3 validation architecture can discover both independently.

Expected order should follow canonical runtime-context field order or existing deterministic engine ordering.

Do not return nondeterministic map order.

---

# 59. Error Paths

Use:

```text
["aspectVariantId"]
["durationVariantId"]
```

unless canonical docs explicitly require another path.

Never string paths.

---

# 60. Numeric Safety

All calculated timeline fields MUST remain:

```text
finite
safe integer
>= 0
```

because inputs are integer milliseconds.

If arithmetic somehow exceeds safe integer range:

treat as invariant/internal failure according to canonical policy.

Do not silently lose precision.

Use existing schema limits to prevent unrealistic overflow where already guaranteed.

---

# 61. Maximum Limit Tests

Use canonical Phase 1 limits to test representative legal maxima:

- maximum scenes
- maximum duration variants where practical
- maximum aspect variants
- maximum scene duration

Do not write unnecessarily expensive combinatorial tests.

Test boundary semantics efficiently.

---

# 62. JSON Compatibility

Any Task 3 metadata intended to survive future compiled-template serialization/debugging must remain plain data.

No:

- Map in public contracts
- Set
- Date
- class instances
- functions

Internal Maps may be used for indexes if `CompiledTemplateV1` is explicitly opaque and docs permit it.

Do not expose them as Scene Graph output.

---

# 63. Package Boundary

Do not add dependencies on:

```text
scene-renderer
React
Next
Fastify
database
storage
queue
worker
billing
FFmpeg
filesystem/network libraries
```

Expected dependency changes:

```text
none
```

---

# 64. No IO

No:

- filesystem access
- HTTP
- asset loading
- media probing
- font loading

Pure deterministic compile metadata.

---

# 65. Existing Task 1 Regression

All 82 original Task 1 tests must remain green.

Do not loosen Scene Graph contracts.

---

# 66. Existing Task 2 Regression

All Task 2 runtime/theme/font tests must remain green.

Do not change canonical input/font behavior.

---

# 67. Template Schema Regression

All Phase 1 Template Schema tests must remain green.

Do not modify Template Schema implementation unless preflight finds a genuine canonical bug.

If so:

STOP and report before coding.

---

# 68. Test Organization

Add focused Task 3 test files.

Suggested conceptual coverage:

```text
aspect-selection.test.ts
duration-selection.test.ts
timeline-compilation.test.ts
timeline-invariants.test.ts
```

Follow repository conventions.

Avoid one oversized test file if practical.

---

# 69. Quality Gates

Run at minimum:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Also run direct Template Engine package:

- lint
- typecheck
- test
- build

Report exact counts.

---

# 70. Dependency Audit

Report dependency changes.

Expected:

```text
none
```

Do not add date/time or math utility libraries.

Native deterministic arithmetic is sufficient.

---

# 71. CURRENT_STATE Update

After all Task 3 checks pass, update:

```text
docs/plans/CURRENT_STATE.md
```

to record:

```text
Phase 2 — In Progress
Task 1 — Complete
Task 2 — Complete
Task 3 — Complete
Next: Task 4 — Easing & Animation Evaluation
```

Also record:

- aspect selection implemented
- duration selection implemented
- resolved canvas
- layer override compilation
- global scene starts
- transition windows
- total duration
- exact test counts
- quality gates

Do not mark Phase 2 complete.

---

# 72. docs/index.md

No status change expected.

Do not modify unless a genuine documentation-index error exists.

---

# 73. Canonical Documentation Drift

Do NOT change canonical:

```text
ARCHITECTURE.md
TEMPLATE_SCHEMA_V1.md
SCENE_ENGINE.md
PHASE_2_SCENE_ENGINE.md
```

to fit implementation convenience.

If preflight finds a genuine contradiction:

STOP and report.

---

# 74. Completion Gate

Task 3 is complete only if:

```text
[ ] preflight passes
[ ] base aspect selection defined
[ ] explicit aspect selection implemented
[ ] unknown aspect selection rejected
[ ] base duration selection defined
[ ] explicit duration selection implemented
[ ] unknown duration selection rejected
[ ] resolved canvas compiled
[ ] layer override lookup compiled
[ ] partial transform override merge correct
[ ] visibility override correct
[ ] canonical text layout overrides correct
[ ] no unsupported aspect override fields added
[ ] base scene durations compiled
[ ] duration-variant scene durations compiled exactly
[ ] scene order preserved
[ ] scene global starts calculated
[ ] scene global ends calculated
[ ] transition windows compiled
[ ] total duration formula correct
[ ] total duration equivalent formulas tested
[ ] transition duration not silently rescaled
[ ] no timeline repair/clamp
[ ] deterministic error paths/order
[ ] no mutation
[ ] no timeMs parameter introduced
[ ] no invalid_time produced by Task 3
[ ] no timeMs evaluation
[ ] no active scene resolution
[ ] no sceneLocalTimeMs calculated
[ ] no transition progress/easing evaluation
[ ] static scene boundaries compiled
[ ] static transition windows compiled
[ ] totalDurationMs compiled
[ ] no animation sampling
[ ] no typewriter
[ ] no group flattening
[ ] no audio logical-state evaluation
[ ] no final Scene Graph generation
[ ] no public compileTemplateV1 behavior
[ ] no public resolveSceneGraphAtTime behavior
[ ] no renderer
[ ] no IO
[ ] no new dependencies
[ ] Task 1 tests remain green
[ ] Task 2 tests remain green
[ ] Template Schema tests remain green
[ ] package tests pass
[ ] format passes
[ ] lint passes
[ ] typecheck passes
[ ] full repository tests pass
[ ] build passes
[ ] CURRENT_STATE updated
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

List important changed files.

## Preflight

Confirm canonical aspect/duration/timeline contract preflight passed.

If it failed, stop there and report exact contradiction.

## Aspect Selection

Report:

- base behavior
- explicit variant behavior
- unknown variant behavior
- resolved canvas
- override fields compiled

## Duration Selection

Report:

- base behavior
- explicit variant behavior
- unknown variant behavior
- selected scene duration behavior

## Layer Overrides

Report:

- transform merge
- visibility
- text layout overrides
- non-mutation

## Timeline

Report exact formulas for:

```text
scene globalStart
scene globalEnd
transition start/end
totalDurationMs
```

## Compiled Metadata

List internal metadata added.

Confirm it is not yet final public `CompiledTemplateV1` unless canonical docs explicitly require that name.

## Errors

Report:

- unknown aspect
- unknown duration
- invariant behavior
- segment-array paths
- deterministic ordering

## Tests

Report:

- Template Engine test file count
- Template Engine test count
- repository total test count
- Template Schema test count
- prior Task 1/2 regressions

## Quality Gates

Report:

- format
- lint
- typecheck
- test
- build

## Dependencies

List dependency changes.

Expected none.

## Scope Check

Confirm these were NOT implemented:

- animation interpolation/easing evaluation
- typewriter
- group transform/flattening
- active-scene resolution at timeMs
- transition progress evaluation
- audio logical-state calculation
- final Scene Graph generation
- public compileTemplateV1 behavior
- public resolveSceneGraphAtTime behavior
- renderer
- database/storage/queue integration

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List only real Task 3 limitations.

## Final Decision

Use exactly one:

**Phase 2 Task 3 complete. Task 4 may begin.**

or:

**Phase 2 Task 3 incomplete. Do not begin Task 4.**

Do not begin Task 4 automatically.

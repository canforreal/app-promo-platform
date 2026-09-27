# Codex Task — Phase 2 / Task 4
## Easing & Animation Evaluation

Phase 2 Task 3 is complete.

Verified current state:

```text
Template Engine tests: 156 passed
Repository tests: 721 passed
Template Schema tests: 470 passed
Typecheck: 17/17
Build: 17/17
```

Implement only:

**Phase 2 — Task 4: Easing & Animation Evaluation**

Do not begin Task 5.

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
   - animations
   - keyframes
   - easing
   - animatable property names
   - layer transform/opacity
   - group layer
10. current `packages/template-engine/src/index.ts`
11. current `packages/template-engine/src/compilation/*`
12. current `packages/template-engine/src/runtime/*`
13. existing Template Engine tests

Do not load unrelated renderer, media, billing, database, queue, admin or deployment documentation.

---

# 0. Mandatory Preflight Contract Gate

BEFORE writing code, verify CURRENT canonical documentation against CURRENT Phase 1 public schema.

Check exact field names/shapes for:

```text
AnimationTrackV1
AnimationKeyframeV1
animation property enum
keyframe time field
keyframe value field
keyframe easing field
layer animations field
layer opacity
transform fields
BlurAmountV1
```

Verify canonical behavior for:

```text
scene-local animation timing
before-first behavior
exact-keyframe behavior
between-keyframe behavior
destination-keyframe easing
after-last behavior
one-keyframe behavior
base blur = 0
fractional local time
duplicate-property guarantee
```

If a genuine contradiction exists that requires choosing one behavior:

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

Implement deterministic renderer-neutral animation evaluation primitives for the seven canonical animatable properties:

```text
x
y
scaleX
scaleY
rotationDeg
opacity
blur
```

Task 4 must provide reusable internal primitives for later layer/group resolution.

Task 4 DOES NOT:

- derive scene-local time from global time
- decide active scenes
- apply activeRange visibility
- run typewriter
- compose parent/group transforms
- propagate group opacity
- propagate group blur
- flatten groups
- calculate transition progress
- calculate audio state
- create final resolved Scene Graph
- implement public compile/resolve APIs
- render pixels

---

# 1. Canonical Time Coordinate

Animation evaluation accepts an already-derived:

```text
localTimeMs
```

which is scene-local logical time.

Task 4 MUST NOT accept global:

```text
timeMs
```

as a replacement for scene-local time.

Task 7 owns:

```text
global timeMs → sceneLocalTimeMs
```

conversion.

---

# 2. Fractional Local Time

`localTimeMs` MAY be fractional.

Do NOT:

- round
- floor
- ceil
- truncate

before animation sampling.

Example:

```text
localTimeMs = 416.666666...
```

must interpolate normally.

---

# 3. Persisted Keyframe Time

Keyframe timestamps remain canonical persisted integer milliseconds from Template Schema V1.

Evaluation time may be fractional between them.

No schema migration or keyframe time normalization.

---

# 4. Animatable Property Set

Task 4 supports exactly:

```text
"x"
"y"
"scaleX"
"scaleY"
"rotationDeg"
"opacity"
"blur"
```

No:

```text
width
height
anchorX
anchorY
visible
zIndex
fontSize
color
```

animation in Phase 2 V1.

Do not add future properties.

---

# 5. One Track Per Property

Canonical valid TemplateV1 already guarantees at most one animation track per property per layer.

Task 4 should NOT merge competing tracks.

If an impossible duplicate-property state reaches internal evaluator after canonical validation assumptions are bypassed:

```text
engine_invariant_violation
```

or the existing internal invariant mechanism.

Do not invent priority/last-wins behavior.

---

# 6. Evaluation Ordering Relative to Aspect Overrides

Canonical layer-state order:

```text
base layer state
→ selected aspect override
→ animation sampling
→ later group/world composition
```

Task 4 MUST animate the aspect-adjusted base value supplied by Task 3/base-state logic.

Do NOT animate original pre-aspect values when an aspect override changed the property.

---

# 7. Canonical Base Values

For animation evaluation, base values come from the selected-aspect local state:

```text
x            = resolved local transform x
y            = resolved local transform y
scaleX       = resolved local transform scaleX
scaleY       = resolved local transform scaleY
rotationDeg  = resolved local transform rotationDeg
opacity      = resolved local layer opacity
blur         = 0
```

`blur` base is ALWAYS:

```text
0
```

unless canonical docs explicitly define a persisted base blur field, which current Phase 2 docs do not.

---

# 8. Animation Does Not Mutate Base State

Do not mutate:

- TemplateV1
- SceneV1
- LayerV1
- aspect-adjusted base state
- animation tracks
- keyframes

Evaluation returns new plain data.

Add regression tests.

---

# 9. Easing Input Domain

Canonical easing evaluator receives normalized:

```text
t ∈ [0,1]
```

It must return finite:

```text
[0,1]
```

for the canonical easing functions.

Task 4 may defensively clamp normalized segment progress to `[0,1]` only if canonical docs specify/permit it.

Do NOT use clamping as a repair for incorrect segment selection.

Prefer selecting segment correctly first.

---

# 10. `linear`

Canonical:

```text
linear(t) = t
```

Test:

```text
0
0.25
0.5
0.75
1
```

---

# 11. `easeIn`

Canonical:

```text
easeIn(t) = t²
```

Examples:

```text
0 → 0
0.5 → 0.25
1 → 1
```

---

# 12. `easeOut`

Canonical:

```text
easeOut(t) =
1 - (1 - t)²
```

Equivalent algebra is allowed only if numerically deterministic.

Examples:

```text
0 → 0
0.5 → 0.75
1 → 1
```

---

# 13. `easeInOut`

Canonical quadratic piecewise easing:

```text
if t < 0.5:
  2 * t²
else:
  1 - ((-2 * t + 2)² / 2)
```

Examples:

```text
0 → 0
0.25 → 0.125
0.5 → 0.5
0.75 → 0.875
1 → 1
```

No CSS timing functions.

No cubic-bezier approximation.

---

# 14. Easing Determinism

Do not depend on:

- DOM
- browser animation APIs
- CSS easing
- requestAnimationFrame
- Date/time
- frame rate

Pure numeric function only.

---

# 15. Segment Ownership of Easing

For interpolation between:

```text
keyframe A
keyframe B
```

the segment easing is owned by the DESTINATION keyframe:

```text
B.easing
```

Do NOT use A's easing.

Do NOT average/merge easing values.

This is mandatory.

---

# 16. Before-First Behavior

For a track whose first keyframe is at:

```text
first.timeMs
```

if:

```text
localTimeMs < first.timeMs
```

return the property's supplied BASE value.

Do not extrapolate backward.

Do not use first keyframe value early.

---

# 17. Exact-Keyframe Behavior

If:

```text
localTimeMs === keyframe.timeMs
```

numerically,

return that keyframe's exact value.

No easing/interpolation.

Fractional evaluation time may equal an integer keyframe exactly.

---

# 18. Between-Keyframes Behavior

For:

```text
A.timeMs < localTimeMs < B.timeMs
```

compute:

```text
rawT =
(localTimeMs - A.timeMs)
/
(B.timeMs - A.timeMs)
```

then:

```text
easedT = easing(B.easing, rawT)
```

then numeric interpolation:

```text
value =
A.value
+
(B.value - A.value) * easedT
```

No rounding.

---

# 19. After-Last Behavior

If:

```text
localTimeMs > last.timeMs
```

return:

```text
last.value
```

Hold last value.

No forward extrapolation.

---

# 20. One-Keyframe Behavior

For exactly one keyframe:

```text
localTimeMs < keyframe.timeMs
→ base value

localTimeMs >= keyframe.timeMs
→ keyframe.value
```

No interpolation.

---

# 21. First Keyframe at Zero

If first keyframe occurs at:

```text
0
```

then at:

```text
localTimeMs = 0
```

use keyframe value, not base.

For negative local time, follow canonical local-time assumptions from docs/preflight.

Do not silently invent negative-time behavior.

---

# 22. Track with No Keyframes

Canonical schema should not permit an empty animation track.

If impossible empty track reaches internal evaluator:

```text
engine_invariant_violation
```

Do not use base as silent repair unless canonical docs explicitly say so.

---

# 23. Keyframe Ordering

Canonical Template Schema validates keyframes as strictly ascending/unique.

Task 4 MUST NOT sort keyframes to repair invalid input.

If impossible unordered/duplicate times reach internal evaluator:

```text
engine_invariant_violation
```

Do not normalize.

---

# 24. Numeric Interpolation Only

All seven Phase 2 animation properties are numeric.

Use standard numeric interpolation.

Do NOT introduce:

- color interpolation
- text interpolation
- enum interpolation
- transform matrix interpolation

---

# 25. Property Base-Type Safety

Each track property must evaluate against the matching numeric base field.

Do not route:

```text
x track → y base
opacity track → blur base
```

Use strongly typed property dispatch where practical.

---

# 26. Opacity

Canonical opacity domain:

```text
[0,1]
```

Template Schema keyframe validation should already enforce valid property values if canonical schema does so.

Task 4 must preserve exact valid interpolation.

If impossible final opacity becomes non-finite or outside canonical domain after bypassed validation:

treat as invariant failure.

Do NOT silently clamp unless canonical docs explicitly require clamping.

---

# 27. Blur

Canonical blur domain:

```text
[0,500]
```

Base:

```text
0
```

Task 4 evaluates each layer/group's LOCAL blur only.

Ancestor group blur addition happens in Task 6.

Do NOT perform group blur propagation here.

---

# 28. Scale

Use exact Template Schema scale constraints.

Do NOT invent:

- scale clamping
- absolute value
- epsilon replacement

If schema allows only positive scale, rely on validated keyframes/base values.

If schema permits other finite values, preserve them exactly.

Preflight must verify.

---

# 29. Rotation

`rotationDeg` interpolates numerically as stored.

Do NOT:

- normalize to 0..360
- choose shortest angular path
- wrap values

Example:

```text
350 → 10
```

must interpolate numerically according to stored values unless canonical docs explicitly specify angular wrapping.

Current canonical Phase 2 behavior is numeric interpolation.

---

# 30. x / y

`x` and `y` interpolate numerically in layer-local parent coordinate units.

No pixel snapping.

No rounding.

No viewport scaling.

---

# 31. Evaluated Local Animation State

Implement a focused internal contract for animation output.

Conceptually:

```text
EvaluatedAnimationStateV1 {
  x
  y
  scaleX
  scaleY
  rotationDeg
  opacity
  blur
}
```

All values finite and canonical.

Use repository naming conventions.

This is NOT final resolved visual node state.

---

# 32. Input Base-State Contract

Implement/use a narrow internal base-state input conceptually containing:

```text
x
y
scaleX
scaleY
rotationDeg
opacity
```

Blur base need not be supplied if canonical engine base is always zero.

Or include:

```text
blur: 0
```

if a uniform numeric state makes implementation cleaner.

Do not expose a second public Scene Graph contract.

---

# 33. Evaluate Whole Layer Animation Set

Provide an internal primitive conceptually:

```text
evaluateLayerAnimationsAtLocalTime(
  baseState,
  animationTracks,
  localTimeMs
)
```

Exact name is implementation choice.

It should:

1. begin from base state
2. set local blur base to 0
3. evaluate each present property track
4. preserve base value for properties without a track
5. return one evaluated local animation state

No group/world composition.

---

# 34. Evaluate Single Track Primitive

A focused reusable internal helper is encouraged conceptually:

```text
evaluateAnimationTrackAtLocalTime(
  track,
  baseValue,
  localTimeMs
)
```

Do not expose it from package root unless canonical docs require it.

---

# 35. Easing Primitive Reuse

Implement a single canonical internal easing evaluator.

Task 7 later MUST reuse this evaluator for transition eased progress.

Therefore:

- keep easing math centralized
- do not duplicate formulas later
- internal module export is acceptable
- package-root public export is unnecessary unless docs require it

---

# 36. GroupLayer Local Animation

Task 4 DOES evaluate a GroupLayer's LOCAL animation tracks because GroupLayer may animate canonical properties including:

```text
x
y
scaleX
scaleY
rotationDeg
opacity
blur
```

However Task 4 does NOT propagate those values to children.

Task 6 will consume Task 4's evaluated group local state and compose it.

---

# 37. Non-Group Visual Layer Animation

Task 4 evaluates the same seven local properties for renderable layer types.

It does not create final `worldTransform`.

Task 6 constructs/composes transforms.

---

# 38. Width / Height Are Not Animated

Task 4 must preserve selected-aspect width/height separately.

Do not add width/height animation.

They remain from Task 3/base state.

---

# 39. Anchor Is Not Animated

Do not animate:

```text
anchorX
anchorY
```

They remain selected-aspect/base values.

---

# 40. Visibility Is Not Animated

Task 4 does not change:

```text
visible
```

Task 3 supplies base/aspect visibility.

Task 5 evaluates active-range and visibility gating.

---

# 41. zIndex Is Not Animated

No zIndex animation.

Ordering remains later deterministic scene/group behavior.

---

# 42. Animation Track Count Limit

Template Schema's safety limit remains canonical.

Task 4 does not introduce a different max-track count.

Do not revalidate generic limits redundantly unless needed for invariant safety.

---

# 43. Keyframe Count Limit

Template Schema max keyframes remains canonical.

Do not invent another Task 4 limit.

---

# 44. No Animation Repair

Do NOT:

- sort keyframes
- deduplicate timestamps
- merge duplicate property tracks
- clamp invalid stored keyframe values
- replace unknown easing
- drop bad tracks

Validated TemplateV1 is authoritative.

Impossible states are invariant failures.

---

# 45. Error Boundary

Ordinary animation data errors should already be rejected by Template Schema V1 before Task 4.

Therefore Task 4 should primarily encounter:

```text
valid animation data
```

Internal impossible states use:

```text
engine_invariant_violation
```

Do not add speculative public animation error codes.

---

# 46. Invalid Easing Internal State

If an impossible easing value reaches the evaluator after validation is bypassed:

return/report an invariant failure.

Do not default unknown easing to linear.

---

# 47. Non-Finite Local Time

Preflight must determine canonical internal behavior.

Public global time validation is Task 7.

For Task 4 internal primitive:

- if canonical docs require finite localTime validation here, implement it
- otherwise treat non-finite internal local time as invariant misuse

Do NOT add public `invalid_time` responsibility to Task 4.

---

# 48. Negative Local Time

Do not invent behavior.

Preflight must inspect canonical docs and Task 7 intended active-scene semantics.

Expected normal Task 4 caller behavior is scene-local time relevant to the scene being evaluated.

If negative local time can validly occur for an active incoming/outgoing scene due to overlap, preserve the documented semantics.

If it cannot occur for active scenes, treat negative input as internal misuse.

Do not guess.

---

# 49. Transition Easing Not Evaluated Yet

Task 4 implements reusable easing math.

It does NOT itself resolve:

```text
ResolvedTransitionV1
```

Task 7 will reuse Task 4 easing primitive for transition progress.

---

# 50. No ActiveRange

Do not use layer:

```text
activeRange
```

to suppress animation evaluation in Task 4.

Task 5 owns active-range gating.

Task 4 is pure numeric sampling.

---

# 51. No Typewriter

Do not inspect or calculate:

```text
textReveal
typewriter
cursor
graphemes
```

Task 5 owns it.

---

# 52. No Media Playback

Do not compute:

```text
requestedPlaybackMs
```

for video/audio.

Video local playback belongs to the later visibility/media resolution path per Phase 2 plan.

Audio logical state belongs to Task 8.

---

# 53. No Binding Re-resolution

Reuse Task 2 resolved primitive/base values.

Do not redo input/theme/font resolution in Task 4.

---

# 54. No Aspect Re-selection

Reuse Task 3 selected-aspect/base-state metadata.

Do not look up aspect variants independently inside each animation helper.

---

# 55. No Duration Selection

Animation evaluator does not choose duration variant.

Task 3 already compiled selected scene durations.

Local animation timestamps are sampled against the supplied local time without rescaling keyframes.

---

# 56. Duration Variant Does Not Scale Keyframes

Explicitly test/confirm:

Changing selected scene duration does NOT alter persisted animation keyframe times.

Task 4 samples original local keyframe timestamps.

No normalization to percentage.

---

# 57. Determinism

Same:

```text
base state
animation tracks
localTimeMs
```

must always produce exactly the same evaluated numeric state.

No dependency on:

- FPS
- frame index
- browser
- current time
- locale
- randomness

---

# 58. Floating-Point Expectations

Use ordinary JavaScript number arithmetic.

Tests should use exact equality where mathematically exact/simple.

For non-exact floating point results, use repository-standard numeric closeness assertions.

Do not introduce decimal libraries.

---

# 59. Suggested Module Organization

Follow repository conventions.

Conceptually:

```text
packages/template-engine/src/
  animation/
    easing.ts
    evaluate-track.ts
    evaluate-layer.ts
    contracts.ts
    index.ts
```

Do not force this exact layout.

Keep modules focused.

---

# 60. Public API Boundary

Task 4 animation evaluators should remain internal unless canonical docs explicitly require public export.

Do not expand package-root API unnecessarily.

Future Task 9 integrated API will consume them internally.

---

# 61. Easing Tests

Test exact canonical points for every easing:

```text
t = 0
t = 0.25
t = 0.5
t = 0.75
t = 1
```

Include expected values.

---

# 62. Easing Monotonicity Tests

For canonical sample points, verify each easing stays:

```text
[0,1]
```

and non-decreasing.

Do not overengineer property-based testing.

---

# 63. Before-First Tests

For each representative property:

```text
localTime < firstKeyframe
```

returns base.

At least test:

- x
- opacity
- blur

---

# 64. Exact-Keyframe Tests

Test exact first/middle/last keyframe timestamps.

Return exact stored keyframe values.

---

# 65. Between-Keyframe Linear Test

Example:

```text
A: time=0, value=0
B: time=1000, value=100, easing=linear
local=250
```

Expected:

```text
25
```

---

# 66. Destination-Easing Test

Use keyframes where source and destination easing differ.

Prove destination keyframe's easing controls the segment.

This regression is REQUIRED.

---

# 67. easeIn Segment Test

Test a between-keyframe sample with:

```text
destination.easing = easeIn
```

Expected interpolation uses `t²`.

---

# 68. easeOut Segment Test

Same for `easeOut`.

---

# 69. easeInOut Segment Test

Test both:

```text
rawT < 0.5
rawT >= 0.5
```

branches.

---

# 70. After-Last Test

Verify values hold after final keyframe.

No extrapolation.

---

# 71. One-Keyframe Test

Verify:

```text
before → base
at → keyframe
after → keyframe
```

---

# 72. Fractional-Time Test

Use non-integer local time and verify interpolation without rounding.

Example concept:

```text
localTimeMs = 16.6666667
```

---

# 73. Blur Base Test

Layer with no blur track:

```text
blur = 0
```

Layer with blur track before first keyframe:

```text
blur = 0
```

At/after keyframe follows track.

---

# 74. Group Local Blur Test

Evaluate a GroupLayer's local blur track.

Confirm Task 4 returns only LOCAL group blur.

Do NOT add child blur.

No propagation.

---

# 75. Whole-State Test

Use one layer with tracks for all seven properties.

Verify:

- tracked properties evaluated
- untracked properties preserve base
- blur base/track correct
- width/height not modified
- anchor not modified if part of base-state wrapper

---

# 76. Aspect-Adjusted Base Test

Use a base state produced after a Task 3 override, such as:

```text
base x = overridden x
```

Then sample animation before first keyframe.

Expected:

```text
overridden x
```

not original template x.

This regression is REQUIRED.

---

# 77. Aspect Base + Animation Test

Aspect override changes base x.

Animation first keyframe later.

Verify:

```text
before first → aspect-adjusted base
at first → keyframe
between → interpolation between keyframes
```

No interpolation from original template x.

---

# 78. Rotation Numeric Test

Test:

```text
350 → 10
```

midpoint with linear easing.

Expected numeric midpoint:

```text
180
```

not shortest-path wrap.

---

# 79. Opacity Boundary Test

Test valid:

```text
0
1
fractional values
```

No clamping if inputs already valid.

---

# 80. Blur Boundary Test

Test valid:

```text
0
500
```

No group addition yet.

---

# 81. Scale Test

Use canonical legal scale values from Template Schema.

Prove direct numeric interpolation.

No special transform matrix interpolation.

---

# 82. Duplicate Track Invariant Test

Where practical, bypass normal Template Schema validation internally and provide duplicate tracks for one property.

Expected:

```text
engine_invariant_violation
```

Do not weaken Phase 1 validation or expose invalid public template path.

---

# 83. Unordered Keyframe Invariant Test

Where practical, bypass canonical validation.

Expected invariant failure.

Do NOT sort.

---

# 84. Empty Track Invariant Test

Where practical, bypass canonical validation.

Expected invariant failure.

Do NOT silently use base.

---

# 85. Unknown Easing Invariant Test

Where practical, bypass TypeScript/schema validation.

Expected invariant failure.

Do NOT use linear fallback.

---

# 86. No Mutation Test

Freeze/copy:

- base state
- track array
- keyframe arrays

Evaluate repeatedly.

Inputs must remain unchanged.

Do not add a deep-freeze dependency.

---

# 87. Determinism Test

Run same evaluation repeatedly.

Deep-equal outputs.

---

# 88. Task 1 Regression

All Task 1 Scene Graph contract tests remain green.

---

# 89. Task 2 Regression

All runtime/theme/font/binding tests remain green.

---

# 90. Task 3 Regression

All aspect/duration/static timeline tests remain green.

Do not change static timeline ownership.

---

# 91. Template Schema Regression

All Phase 1 Template Schema tests remain green.

Do not modify Template Schema implementation unless preflight finds a genuine canonical bug.

If so:

STOP before coding.

---

# 92. Package Boundary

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
math/easing libraries
animation libraries
```

Expected dependency changes:

```text
none
```

---

# 93. No IO

No:

- fs
- HTTP
- media load
- font load
- browser APIs

Pure deterministic numeric evaluation only.

---

# 94. Quality Gates

Run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Also direct Template Engine package:

- lint
- typecheck
- test
- build

Report exact counts.

---

# 95. CURRENT_STATE Update

After all Task 4 checks pass, update:

```text
docs/plans/CURRENT_STATE.md
```

to:

```text
Phase 2 — In Progress
Task 1 — Complete
Task 2 — Complete
Task 3 — Complete
Task 4 — Complete
Next: Task 5 — Typewriter, Visibility & Active Range
```

Record:

- easing evaluator
- seven-property animation sampling
- destination-keyframe easing
- fractional local time
- blur base 0
- aspect-adjusted base ordering
- tests/gates

Do not mark Phase 2 complete.

---

# 96. docs/index.md

No status change expected.

Do not modify unless a real index issue is found.

---

# 97. Canonical Documentation Drift

Do NOT alter:

```text
ARCHITECTURE.md
TEMPLATE_SCHEMA_V1.md
SCENE_ENGINE.md
PHASE_2_SCENE_ENGINE.md
```

to fit code convenience.

If preflight finds a genuine contradiction:

STOP and report.

---

# 98. Completion Gate

Task 4 is complete only if:

```text
[ ] preflight passes
[ ] exact seven animation properties supported
[ ] canonical easing formulas implemented once
[ ] destination keyframe easing implemented
[ ] before-first returns base
[ ] exact keyframe returns exact value
[ ] between-keyframe interpolation correct
[ ] after-last holds last
[ ] one-keyframe behavior correct
[ ] fractional local time supported
[ ] no local-time rounding
[ ] blur base = 0
[ ] aspect-adjusted base used
[ ] rotation is raw numeric interpolation
[ ] group local animation can be evaluated
[ ] group propagation NOT implemented
[ ] width/height NOT animated
[ ] anchors NOT animated
[ ] visibility NOT animated
[ ] zIndex NOT animated
[ ] duplicate tracks not merged
[ ] invalid keyframe order not repaired
[ ] no unknown-easing fallback
[ ] no mutation
[ ] deterministic output
[ ] no global timeMs conversion
[ ] no activeRange
[ ] no typewriter
[ ] no group composition/flattening
[ ] no transition progress resolution
[ ] no audio logical-state calculation
[ ] no final Scene Graph generation
[ ] no public compile/resolve behavior
[ ] no renderer
[ ] no new dependencies
[ ] Task 1 regressions pass
[ ] Task 2 regressions pass
[ ] Task 3 regressions pass
[ ] Template Schema regressions pass
[ ] package tests pass
[ ] format passes
[ ] lint passes
[ ] typecheck passes
[ ] repository tests pass
[ ] build passes
[ ] CURRENT_STATE updated
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

List important changed files.

## Preflight

Confirm animation/easing canonical preflight passed.

If it failed, stop there and report exact contradiction.

## Easing

Report exact formulas implemented for:

```text
linear
easeIn
easeOut
easeInOut
```

## Animation Properties

List the exact seven properties.

## Sampling Semantics

Report:

- before first
- exact keyframe
- between keyframes
- destination easing
- after last
- one keyframe
- fractional local time

## Base State

Confirm:

```text
base layer
→ aspect override
→ animation
```

and:

```text
blur base = 0
```

## Group Boundary

Confirm group LOCAL animation is evaluated but no propagation/composition is implemented.

## Internal API

List internal animation/easing primitives added.

Confirm they are not unnecessarily exported from package root.

## Invariants

Report behavior for:

- duplicate property track
- unordered keyframes
- empty track
- unknown easing

## Tests

Report:

- Template Engine test file count
- Template Engine test count
- repository test count
- Template Schema test count
- prior Task 1/2/3 regressions

## Quality Gates

Report:

- format
- lint
- typecheck
- test
- build

## Dependencies

List dependency changes.

Expected:

```text
none
```

## Scope Check

Confirm these were NOT implemented:

- global timeMs → sceneLocalTime conversion
- active scene resolution
- activeRange gating
- typewriter
- group transform composition
- group opacity/blur propagation
- group flattening
- transition state/progress
- audio logical-state calculation
- final Scene Graph generation
- public compileTemplateV1 behavior
- public resolveSceneGraphAtTime behavior
- renderer
- database/storage/queue integration

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List only real Task 4 limitations.

## Final Decision

Use exactly one:

**Phase 2 Task 4 complete. Task 5 may begin.**

or:

**Phase 2 Task 4 incomplete. Do not begin Task 5.**

Do not begin Task 5 automatically.

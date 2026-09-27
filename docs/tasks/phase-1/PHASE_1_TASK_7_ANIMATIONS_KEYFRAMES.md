# Codex Task — Phase 1 / Task 7
## Animations, Keyframes, Easing & Final Layer/Scene Composition

Phase 1 Tasks 1–6 are complete.

Implement only:

**Phase 1 — Task 7: Animations and Keyframes**

Do not begin Task 8.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `ARCHITECTURE.md`
5. `docs/architecture/TEMPLATE_SCHEMA_V1.md`
6. `docs/plans/PHASE_1_TEMPLATE_SCHEMA.md`
7. current `packages/template-schema` implementation and tests

Do not load unrelated documentation.

---

# Current State

Completed:

```text
Task 1 — Package and Root Schema Foundation
Task 2 — Dependency Identity and Core Runtime Dependency Union
Task 3 — Inputs, Bindings and Theme Tokens
Task 4 — Scene and Common Layer Foundation
Task 5 — Text/Image/Video/Shape Layers
Task 6 — Device/Card/Effect/Group Layers
```

All eight pre-animation layer foundations now exist:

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

Current union:

```text
preAnimationLayerFoundationV1Schema
```

is intentionally NOT final `LayerV1`.

Task 7 adds the canonical animation model and completes animation-aware layer/scene composition.

---

# Goal

Implement:

- `EasingV1`
- canonical animatable property model
- typed animation tracks
- typed keyframes
- strict keyframe ordering
- unique keyframe timestamps
- per-property value validation
- animation collection limits
- canonical `animations: []` default
- final animation-aware `LayerV1`
- final `SceneV1`
- scene-local timing validation available with full scene context
- activeRange/keyframe/textReveal scene timing checks that are locally decidable

Do NOT implement:

- transitions
- aspect variants
- duration variants
- root audio timeline
- document-wide dependency/input/theme/group cross-reference validation
- Scene Engine interpolation

---

# 1. Canonical Documentation Is Authoritative

Follow:

```text
docs/architecture/TEMPLATE_SCHEMA_V1.md
```

exactly.

Do not invent animation semantics.

Before implementation, verify that the canonical document unambiguously defines:

- allowed animation properties
- keyframe fields
- easing values
- value bounds/types
- ordering rule
- duplicate-time behavior
- timing coordinate system

If any required animation rule is genuinely ambiguous:

- STOP
- report the contradiction
- do not silently choose behavior in code

---

# 2. Canonical Timing Coordinate

Animation keyframes use:

> scene-local absolute integer milliseconds measured from the beginning of the scene.

Example:

```text
timeMs = 500
```

means:

```text
500 ms after scene start
```

It is NOT relative to:

- layer `activeRange.startMs`
- previous keyframe
- FPS
- render frame index

Do not add frame-based persisted timing.

---

# 3. EasingV1

Implement only:

```text
linear
easeIn
easeOut
easeInOut
```

No:

- cubic-bezier string
- spring
- bounce
- elastic
- JavaScript easing function
- renderer-specific easing

Unknown easing values fail strict validation.

---

# 4. Animatable Properties

Canonical V1 animatable properties are:

```text
x
y
scaleX
scaleY
rotationDeg
opacity
blur
```

Do not add:

```text
width
height
zIndex
color
fontSize
borderRadius
```

unless canonical documentation explicitly includes them.

---

# 5. Typed Animation Tracks

Do NOT implement one unsafe generic track such as:

```text
property: string
keyframes: { value: number }[]
```

without property-specific constraints.

The schema must preserve type/bound semantics per animatable property.

Use a discriminated union keyed by:

```text
property
```

or an equivalent type-safe architecture.

---

# 6. X Track

Property:

```text
x
```

Keyframe values:

- finite numeric logical coordinate
- negative values allowed
- no NaN/Infinity

Use exact canonical numeric constraints.

---

# 7. Y Track

Property:

```text
y
```

Keyframe values:

- finite numeric logical coordinate
- negative values allowed
- no NaN/Infinity

---

# 8. scaleX Track

Property:

```text
scaleX
```

Use the same canonical scale bounds as TransformV1:

```text
> 0
<= 100
```

Reject zero, negative, NaN and Infinity.

---

# 9. scaleY Track

Same rules as `scaleX`.

---

# 10. rotationDeg Track

Property:

```text
rotationDeg
```

Value:

- finite number
- no arbitrary string unit
- no NaN/Infinity

Do not normalize angles automatically unless canonical docs explicitly require it.

---

# 11. opacity Track

Property:

```text
opacity
```

Value:

```text
finite [0,1]
```

Do not accept percentage-style `100`.

---

# 12. blur Track

Property:

```text
blur
```

Use exactly the canonical renderer-neutral blur unit and bounds defined in `TEMPLATE_SCHEMA_V1.md`.

Do not assume CSS pixels.

Do not copy EffectLayer glow blur constraints unless the canonical animation blur contract explicitly uses the same bounds.

If the canonical documentation does not define the required blur value bounds clearly:

- STOP
- report the documentation gap
- do not invent them.

---

# 13. KeyframeV1

Every keyframe must contain exactly:

```text
timeMs
value
easing
```

unless the canonical schema explicitly marks `easing` optional.

Follow the exact canonical requirement.

Strict object.

No unknown fields.

---

# 14. keyframe timeMs

Rules:

```text
integer
>= 0
scene-local
```

Final upper-bound validation depends on owning scene/layer context.

No floating timestamps.

No negative timestamps.

---

# 15. Keyframe Ordering

Persisted keyframes MUST already be in strictly ascending `timeMs` order.

Reject unsorted input.

Do NOT:

- sort automatically
- normalize automatically
- reorder during parse

Template Studio must save canonical sorted data.

---

# 16. Duplicate Keyframe Times

Within one animation track:

```text
timeMs
```

must be unique.

Reject duplicates.

Do not use first/last-wins behavior.

---

# 17. Keyframe Collection Limit

Use canonical:

```text
TEMPLATE_SCHEMA_LIMITS.keyframesPerTrack
```

Expected documented maximum:

```text
500
```

Use the actual canonical constant already established.

Do not create a second magic number.

---

# 18. Animation Track Collection Limit

Per final layer:

```text
animations
```

uses canonical maximum:

```text
TEMPLATE_SCHEMA_LIMITS.animationTracksPerLayer
```

Expected value:

```text
32
```

Do not exceed canonical docs.

---

# 19. Duplicate Property Tracks

Follow the exact canonical documentation.

If it states only one animation track per property:

- enforce uniqueness
- add a stable validation code

If the canonical document does NOT define whether duplicate tracks for the same property are allowed:

- STOP
- report this as an ambiguity because two tracks targeting one property would create nondeterministic ownership for the future Template Engine.

Do not invent a merge/precedence rule.

---

# 20. Minimum Keyframes Per Track

Follow canonical docs exactly.

If minimum count is explicitly defined, enforce it.

If not, do not invent a two-keyframe minimum merely because animation usually interpolates between two values.

A one-keyframe track may be structurally valid if the canonical specification permits it.

---

# 21. Layer Active Range Timing

For a layer with:

```text
activeRange
```

every keyframe MUST satisfy:

```text
activeRange.startMs <= timeMs <= activeRange.endMs
```

For a layer without activeRange:

```text
0 <= timeMs <= scene.durationMs
```

No clipping.

No shifting.

No normalization.

Invalid timing is rejected.

---

# 22. Scene-Level Timing Context

Now that Task 7 can compose final layers and scenes, implement pure scene-context validation for locally decidable timing rules.

At minimum validate:

- layer activeRange end <= scene duration
- animation keyframes fit layer/scene timing bounds
- textReveal.startMs fits scene timing rules from canonical docs
- any other existing layer-local timing requiring actual scene duration

Do NOT perform document-wide dependency/input/group graph validation here.

---

# 23. Typewriter Timing Closure

Task 5 deferred some typewriter checks because owning scene duration was unavailable.

Task 7 should now close those local timing checks where possible.

Follow canonical rules for:

```text
textReveal.startMs
```

relative to:

- scene duration
- activeRange, if present

Do not invent typewriter duration based on text length unless the canonical schema explicitly requires such validation.

Template Engine later evaluates actual reveal progression.

---

# 24. No Interpolation Engine

Do NOT implement:

- linear interpolation
- easing functions
- tweening
- frame evaluation
- property sampling
- animation playback
- current-frame calculation

Task 7 defines/validates persisted animation data only.

Interpolation belongs to Scene Engine later.

---

# 25. Final `animations` Field

Now add the canonical final layer field:

```text
animations
```

Input behavior:

```text
optional
```

Normalized parsed output:

```text
[]
```

when omitted.

The value must be fully validated `AnimationTrackV1[]`.

No placeholder remains.

---

# 26. Final LayerV1 Composition

After real animations exist, compose the canonical final:

```text
LayerV1
```

strict discriminated union covering exactly:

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

Every final layer must include:

```text
id
type
transform
visible
locked
zIndex
opacity
animations
```

with documented optional fields/defaults.

---

# 27. Preserve Concrete Layer Contracts

Final `LayerV1` must reuse the existing Task 5–6 layer contracts.

Do not reimplement or weaken:

- TextLayer typography
- typewriter
- media source safety
- ImageLayer masks
- VideoLayer defaults
- ShapeLayer rules
- DeviceLayer
- CardLayer
- EffectLayer
- GroupLayer

---

# 28. LayerV1 Strictness

Final LayerV1:

- exact eight-type union
- unknown layer type rejected
- unknown layer fields rejected
- no component layer
- no audio layer
- no custom layer

---

# 29. Final SceneV1

Now compose canonical final:

```text
SceneV1
```

Required:

```text
id
durationMs
layers
```

Optional:

```text
name
```

Use Task 4 scene foundation.

`layers` MUST be:

```text
LayerV1[]
```

No unknown/permissive child schema.

---

# 30. Scene Layer Count

Final `SceneV1` and/or template-level later validation must respect:

```text
TEMPLATE_SCHEMA_LIMITS.totalLayers
```

But the limit is template-global.

Do not incorrectly enforce 500 layers PER scene if the canonical rule says 500 total across the template.

Task 7 may enforce only safe local constraints now.

Task 9 will enforce template-global total layer count.

---

# 31. Empty Scene Layers

Follow canonical docs:

Scene `layers[]` may be structurally empty if documented.

Do not reject empty scenes solely for product-quality reasons if schema permits them.

Later QA may reject useless templates.

---

# 32. Duplicate Layer IDs Within One Scene

This is locally decidable.

Reject duplicate layer IDs within the same scene.

Use the existing layer-ID helper from Task 4/6 if possible.

Do not create a competing implementation.

---

# 33. Global Layer IDs Across Scenes

Canonical final rule:

> layer IDs are globally unique across the entire template.

Cross-scene duplicate detection requires complete template context.

Leave cross-scene/global enforcement to Task 9.

Do not falsely claim SceneV1 alone guarantees template-global uniqueness.

---

# 34. Group Graph Rules

Do NOT implement complete group graph semantics here.

Task 9 still owns:

- child exists
- same scene
- one parent only
- cycle detection

Task 7 may preserve GroupLayer local self-reference checks from Task 6.

---

# 35. Final Scene Collection Schema

Now that SceneV1 is real, create canonical scene collection validation:

- minimum 1
- maximum canonical scene count
- duplicate scene IDs rejected
- array order preserved

Do not reorder scenes.

Do not perform transitions yet.

---

# 36. Root Composition — `scenes`

Task 7 may now integrate real:

```text
scenes
```

into the incremental root composition.

Canonical root behavior:

```text
scenes is REQUIRED
```

No default.

Do not allow missing scenes.

Do not default to `[]`.

---

# 37. Root Is Still Not Complete TemplateV1

Even after real scenes are integrated, Task 8 still has unimplemented canonical root fields:

```text
aspectVariants
durationVariants
transitions
audioTracks
```

Therefore:

- do NOT expose final `TemplateV1`
- do NOT expose final `parseTemplateV1()`
- do NOT create permissive placeholders for Task 8 fields

Continue safe incremental root composition.

---

# 38. Root Existing Fields

Preserve all previous behavior:

```text
tags default []
dependencies default []
inputs default []
themeTokens required
scenes required now
```

Do not alter prior semantics.

---

# 39. Animation Validation Codes

Add stable machine-readable codes where needed.

Examples conceptually:

```text
unsupported_animation_property
invalid_animation_track
invalid_keyframe
unsorted_keyframes
duplicate_keyframe_time
duplicate_animation_property
keyframe_out_of_range
animation_limit_exceeded
```

Use existing repository naming conventions.

---

# 40. Scene Timing Validation Codes

Add/reuse stable codes for:

```text
active_range_out_of_scene
keyframe_out_of_scene
keyframe_out_of_active_range
text_reveal_out_of_scene
```

Do not expose stack traces.

---

# 41. Strict Validation

All Task 7 structures must be strict:

- keyframes
- tracks
- final layers
- final scenes

No passthrough.

---

# 42. Plain JSON Only

No:

- function easing callbacks
- Date
- class
- Map/Set
- cyclic persisted structures

Animations remain declarative JSON.

---

# 43. Determinism

Parser/validator MUST NOT mutate timing order.

Do not:

- sort keyframes
- merge tracks
- clamp values
- clip time ranges

Invalid data is rejected.

---

# 44. Required Tests — Easing

Test:

- linear
- easeIn
- easeOut
- easeInOut
- unknown easing rejected
- CSS cubic-bezier rejected
- spring object/string rejected

---

# 45. Required Tests — Property Union

Test each canonical property:

```text
x
y
scaleX
scaleY
rotationDeg
opacity
blur
```

Unknown property rejected.

---

# 46. Required Tests — Property Values

Test at minimum:

## x/y

- negative finite accepted
- positive finite accepted
- NaN/Infinity rejected

## scaleX/scaleY

- >0 accepted
- 100 accepted
- 0 rejected
- negative rejected
- >100 rejected

## rotationDeg

- finite accepted
- NaN/Infinity rejected

## opacity

- 0 accepted
- 1 accepted
- below 0 rejected
- above 1 rejected

## blur

Test exact canonical boundaries from the schema document.

---

# 47. Required Tests — Keyframes

Test:

- valid track
- ascending time
- unsorted rejected
- duplicate time rejected
- negative time rejected
- floating time rejected
- max keyframes accepted
- over max rejected
- unknown field rejected

---

# 48. Required Tests — Animation Collection

Test:

- omitted animations normalize to []
- empty accepted
- one track accepted
- canonical max tracks accepted
- over max rejected
- duplicate property behavior according to canonical rule
- unknown fields rejected

---

# 49. Required Tests — Scene Timing

Test:

- keyframe at scene start accepted
- keyframe at scene end accepted when canonical inclusive rule allows
- keyframe after scene end rejected
- activeRange keyframe at range start accepted
- keyframe before activeRange rejected
- keyframe at range end accepted
- keyframe after activeRange rejected
- activeRange itself beyond scene rejected

---

# 50. Required Tests — Typewriter Scene Context

Test locally decidable canonical rules:

- valid startMs
- start beyond scene rejected
- interaction with activeRange exactly as canonical docs specify

Do not test renderer character progression.

---

# 51. Required Tests — Final LayerV1

Test all eight branches:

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

For each:

- animations default []
- valid animation accepted where generic animations apply
- common defaults preserved

Also test:

```text
component rejected
audio rejected
unknown type rejected
```

---

# 52. Required Tests — Final SceneV1

Test:

- valid scene with zero layers if schema permits
- valid scene with multiple different layers
- duplicate layer ID in same scene rejected
- scene timing helper/refinement applied
- unknown scene field rejected
- layer order preserved

---

# 53. Required Tests — Scene Collection

Test:

- 1 scene accepted
- max scenes accepted
- 0 rejected
- above max rejected
- duplicate scene IDs rejected
- scene order preserved

---

# 54. Required Tests — Incremental Root

Test:

- scenes now required
- valid SceneV1[] accepted
- missing scenes rejected
- invalid scene/layer rejected
- prior defaults remain
- future Task 8 root fields are NOT accepted through permissive placeholders

---

# 55. Regression Tests

All Tasks 1–6 tests must remain green.

Do not weaken any previous validation to make final composition easier.

---

# 56. File Organization

Prefer focused modules, e.g.:

```text
src/
  animation.ts
  keyframes.ts
  layer.ts
  scene.ts
```

or equivalent.

Refactor existing foundation files only when necessary and without changing established semantics.

Keep `index.ts` deliberate.

---

# 57. Public API

Task 7 may now expose canonical:

```text
EasingV1
AnimationTrackV1
LayerV1
SceneV1
```

and their schemas/types.

Do NOT expose final:

```text
TemplateV1
parseTemplateV1
validateTemplateV1
```

yet.

Those require Task 8 root completion and Task 9 semantic validation.

---

# 58. Existing Foundation Aliases

If old Task 5/6 pre-animation union exports remain public:

- decide whether they are still needed internally/tests
- avoid confusing downstream public API

You may deprecate/internalize them if safe.

Do not break tests/packages unnecessarily.

Report any public-export cleanup.

---

# 59. No New Third-Party Dependencies

Use existing Zod and utilities.

Do not add:

- animation libraries
- easing libraries
- timeline engines

---

# 60. No Database / Storage / Queue Changes

Do not modify infrastructure packages.

No migrations.

No file IO.

---

# 61. Task 8 Boundary

Do NOT implement:

- SceneTransitionV1
- AspectVariantV1
- DurationVariantV1
- AudioTrackV1
- total template duration
- transition overlap formula execution

Task 8 owns them.

---

# 62. Task 9 Boundary

Do NOT implement full document-wide checks:

- input references exist/type compatible
- dependency references exist/type compatible
- theme token references across layers
- global layer ID uniqueness across scenes
- group child existence/same scene/single parent/cycles
- duration variant revalidation
- asset media compatibility

Task 9 owns final document semantics.

---

# 63. Scene Engine Boundary

Do NOT implement:

- animation interpolation
- frame evaluation
- easing math
- current value calculation
- transform composition
- rendering

---

# 64. Quality Gates

Run at minimum:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Also run template-schema package tests directly.

Report exact counts.

---

# 65. CURRENT_STATE

After successful verification update:

```text
docs/plans/CURRENT_STATE.md
```

Record:

```text
Current Phase:
Phase 1 — In Progress

Completed:
Task 1 — Package and Root Schema Foundation
Task 2 — Dependency Identity and Core Runtime Dependency Union
Task 3 — Inputs, Bindings and Theme Tokens
Task 4 — Scene and Common Layer Foundation
Task 5 — Text/Image/Video/Shape Layers
Task 6 — Device/Card/Effect/Group Layers
Task 7 — Animations and Keyframes

Next:
Task 8 — Transitions, Aspect/Duration Variants and Audio Timeline
```

Also record:

- easing enum
- animatable property set
- track/keyframe limits
- final LayerV1
- final SceneV1
- local scene timing validation
- incremental root now requires scenes
- full TemplateV1 still not available

Do not mark Phase 1 complete.

---

# 66. Canonical Documentation

Do not alter canonical semantics.

If a real contradiction is found:

- stop
- report it
- do not silently choose new behavior

---

# 67. Git Safety

Do not commit generated artifacts or secrets.

Do not push.

---

# 68. Completion Gate

Task 7 is complete only if:

```text
[ ] EasingV1 implemented
[ ] exact animatable property allowlist implemented
[ ] property-specific track validation implemented
[ ] KeyframeV1 implemented
[ ] scene-local integer time enforced
[ ] strict ascending keyframe order enforced
[ ] duplicate keyframe times rejected
[ ] track/keyframe limits enforced
[ ] duplicate-property rule follows canonical docs
[ ] animations default [] implemented
[ ] keyframes validated against scene/activeRange context
[ ] deferred local typewriter scene timing closed
[ ] no interpolation engine implemented
[ ] final LayerV1 composed from eight real layer variants + animations
[ ] final SceneV1 composed from LayerV1
[ ] duplicate same-scene layer IDs rejected
[ ] scenes integrated into incremental root as required
[ ] no final TemplateV1 exposed
[ ] no Task 8 placeholders added
[ ] Tasks 1–6 regressions pass
[ ] Task 7 tests pass
[ ] format passes
[ ] lint passes
[ ] typecheck passes
[ ] full tests pass
[ ] build passes
[ ] CURRENT_STATE updated
```

---

# 69. Completion Report

Report exactly:

## Changed

List important files.

## Animation Model

Report:

- easing values
- animatable properties
- track structure
- keyframe structure
- ordering/duplicate rules
- limits

## Property Validation

Report bounds/type behavior for all seven properties.

## Timing

Report:

- scene-local keyframe model
- activeRange handling
- scene-duration handling
- typewriter timing closure

## Final LayerV1

Confirm:

- exact eight variants
- animations default
- no component/audio/custom layer

## Final SceneV1

Confirm:

- fields
- LayerV1[] integration
- duplicate same-scene IDs
- timing validation
- ordering

## Root Composition

Confirm:

- scenes now required
- previous defaults preserved
- final TemplateV1 still NOT exposed
- no Task 8 placeholders

## Tests

Report template-schema test count and full repository test count.

## Quality Gates

Report:

- format
- lint
- typecheck
- test
- build

## Dependencies

List dependency changes; ideally none.

## Scope Check

Confirm these were NOT implemented:

- interpolation/easing math
- transitions
- aspect variants
- duration variants
- audioTracks
- total-template timeline calculation
- document-wide cross-reference validation
- Scene Engine

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List only real Task 7 limitations.

## Final Decision

Use exactly one:

**Phase 1 Task 7 complete. Task 8 may begin.**

or:

**Phase 1 Task 7 incomplete. Do not begin Task 8.**

Do not begin Task 8 automatically.

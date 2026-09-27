# Codex Task — Phase 1 / Task 8
## Transitions, Aspect Variants, Duration Variants & Audio Timeline

Phase 1 Tasks 1–7 are complete.

Implement only:

**Phase 1 — Task 8: Transitions, Aspect/Duration Variants and Audio Timeline**

Do not begin Task 9.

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
Task 7 — Animations and Keyframes
```

Canonical final:

```text
LayerV1
SceneV1
```

now exist.

The incremental root currently includes:

- schema/template identity
- metadata/category/tags/access tier/canvas
- dependencies
- inputs
- themeTokens
- scenes

Task 8 must add the remaining canonical root-level models:

```text
transitions
aspectVariants
durationVariants
audioTracks
```

Do not expose final `TemplateV1` yet if document-wide semantic validation still belongs to Task 9.

---

# Goal

Implement:

- `SceneTransitionV1`
- transition type/easing rules
- adjacent-scene transition structure
- canonical transition overlap duration helpers
- `AspectVariantV1`
- strict layer override allowlist
- text-only aspect overrides
- `DurationVariantV1`
- complete scene-duration maps
- variant-local timing validation foundation
- `AudioTrackV1`
- template-global audio timing fields
- canonical template total-duration helper
- safe root composition for all remaining root fields
- defaults for optional root arrays

Do NOT implement final document-wide cross-reference validation that belongs to Task 9.

---

# 1. Canonical Documentation Is Authoritative

Follow:

```text
docs/architecture/TEMPLATE_SCHEMA_V1.md
```

exactly.

Before implementation, verify that the document unambiguously defines:

- transition fields/types/easing
- adjacency requirement
- overlap semantics
- total-duration formula
- aspect IDs
- allowed aspect override fields
- duration-variant complete-map rule
- audio-track fields/defaults
- audio timing boundaries

If a required canonical rule is ambiguous:

- STOP
- report the contradiction
- do not silently invent it

---

# 2. SceneTransitionV1

Implement exact required fields:

```text
fromSceneId
toSceneId
type
durationMs
easing
```

Strict object.

No unknown fields.

---

# 3. Transition Type Enum

Allowed only:

```text
fade
slide
wipe
zoom
blur
push
```

Reject unknown/custom transition types.

---

# 4. Transition Easing

Reuse canonical `EasingV1` from Task 7:

```text
linear
easeIn
easeOut
easeInOut
```

Do not create a second easing model.

---

# 5. Transition Duration

Rules:

- integer milliseconds
- greater than 0
- finite
- bounded by canonical timing rules

Document-wide validation later must ensure:

```text
durationMs <= fromScene.durationMs
durationMs <= toScene.durationMs
```

Task 8 may provide a pure context helper for this now.

---

# 6. Adjacent-Scene Rule

A transition may connect only adjacent scenes.

For canonical scene array:

```text
scenes[i]
scenes[i+1]
```

valid transition:

```text
from = scenes[i].id
to   = scenes[i+1].id
```

Invalid:

- self transition
- backward transition
- skipping a scene
- referencing unknown scene

Full document enforcement may remain Task 9 if it requires complete root context.

---

# 7. One Transition Per Adjacent Pair

At most one transition may exist for a given adjacent scene pair.

Reject duplicate `(fromSceneId,toSceneId)` pairs.

Do not merge.

Do not use first/last-wins behavior.

---

# 8. Transition Order

Preserve input array order.

Do not sort transitions during parsing.

---

# 9. Transition Overlap Semantics

A transition of duration `T` overlaps:

- the last `T` ms of Scene A
- with the first `T` ms of Scene B

Transitions do NOT add extra template time.

Canonical total duration:

```text
sum(scene.durationMs) - sum(transition.durationMs)
```

Do not implement visual interpolation.

---

# 10. Template Total Duration Helper

Implement a pure deterministic helper for a valid scene+transition set.

It computes:

```text
totalDurationMs
```

using the overlap formula.

It must not:

- mutate scenes
- reorder transitions
- auto-fix invalid transitions

---

# 11. Scene Global Start Helper

Implement, if useful for audio validation:

```text
scene0Start = 0

sceneNStart =
  previousSceneStart
  + previousSceneDuration
  - transition(previous → current).duration
```

Use zero overlap when no transition exists.

Keep it pure.

---

# 12. AspectVariantV1

Implement exact required fields:

```text
id
canvas
layerOverrides
```

Strict object.

---

# 13. Aspect Variant IDs

Allowed only:

```text
portrait
square
landscape
```

Duplicate aspect IDs are invalid.

A template may support a subset.

---

# 14. Aspect Canvas

Reuse canonical `CanvasV1`.

No export-resolution/store-platform rules here.

---

# 15. Layer Overrides Representation

Follow exact persisted representation from `TEMPLATE_SCHEMA_V1.md`.

`layerOverrides` is keyed by existing `LayerId`.

Task 8 validates:

- key syntax
- override object strictness

Task 9 later verifies:

- layer exists
- layer type compatibility

---

# 16. Aspect Override Allowlist

Allowed for all layers:

```text
transform
visible
```

Additionally for text layers only:

```text
fontSize
maxLines
minFontSize
```

Reject attempts to override:

```text
type
content
source
animations
zIndex
activeRange
dependency references
bindings
```

---

# 17. Transform Aspect Override

Follow the exact canonical override semantics.

If the canonical document defines complete `TransformV1`, use complete transform.

If it defines partial transform override, use that.

If ambiguous:

- STOP
- report it

---

# 18. Text-Only Aspect Overrides

Structurally model:

```text
fontSize
maxLines
minFontSize
```

Task 9 verifies these are used only on TextLayer targets.

---

# 19. Missing Aspect Override

Missing override means use the base layer value.

Do not copy base layer values into persisted variants.

---

# 20. Aspect Variant Collection

Use:

```text
TEMPLATE_SCHEMA_LIMITS.aspectVariants
```

Expected canonical maximum:

```text
3
```

Rules:

- optional root array
- default `[]`
- duplicate IDs rejected
- order preserved

---

# 21. DurationVariantV1

Implement exact required fields:

```text
id
sceneDurationsMs
```

Strict object.

---

# 22. Duration Variant ID

Use canonical identifier rules.

Do not hardcode display formats such as `"15s"` unless the spec explicitly requires them.

---

# 23. Complete Scene Duration Map

A duration variant must provide a COMPLETE duration map for every scene.

No missing scenes.

No unknown scenes.

No fallback to base duration.

Task 8 should implement the strict map structure and a pure context validator/helper.

Task 9 performs final root-context validation.

---

# 24. Variant Scene Duration Values

Each value:

- integer
- > 0
- finite
- bounded by canonical scene-duration safety ceiling

No floats.

No zero.

---

# 25. No Automatic Timing Repair

If a duration variant causes:

- activeRange overflow
- keyframe overflow
- typewriter timing invalidity
- transition duration > adjacent scene duration

the variant is invalid.

Do NOT:

- clip
- scale
- move
- normalize
- auto-shorten

---

# 26. Duration Variant Total Duration

Compute variant total duration using:

```text
sum(variant scene durations) - sum(transition durations)
```

Transitions are NOT automatically scaled.

If shorter variant scenes invalidate a transition:

- reject variant

---

# 27. Duration Variant Collection

Use:

```text
TEMPLATE_SCHEMA_LIMITS.durationVariants
```

Expected:

```text
20
```

Rules:

- optional root array
- default `[]`
- unique IDs
- order preserved

---

# 28. AudioTrackV1

Implement root-level audio tracks.

Required:

```text
id
source
startMs
volume
loop
```

Optional:

```text
endMs
sourceOffsetMs
fadeInMs
fadeOutMs
```

Strict object.

Audio is NOT a visual layer type.

---

# 29. AudioTrack ID

Use canonical identifier.

IDs are unique inside `audioTracks`.

---

# 30. Audio Source

Use canonical safe managed source representation:

```text
input reference
asset dependency reference
```

Reject:

- URL
- filesystem path
- base64
- data URI
- arbitrary source string

Task 9 later verifies audio input / audio asset compatibility.

---

# 31. Audio startMs

Template-global absolute integer milliseconds.

Rules:

```text
integer
>= 0
```

Not scene-local.

Not frames.

---

# 32. Audio endMs

Optional.

If present:

```text
integer
endMs > startMs
```

Final total-duration validation needs full context.

---

# 33. Audio sourceOffsetMs

Canonical default:

```text
0
```

Rules:

```text
integer
>= 0
```

It is source-media offset, not template timing.

---

# 34. Audio volume

Required.

Rules:

```text
finite
0 <= volume <= 1
```

No percentage interpretation.

---

# 35. Audio loop

Required explicit boolean.

No implicit default if canonical docs require explicit persistence.

---

# 36. fadeInMs

Optional input with normalized default:

```text
0
```

Rules:

```text
integer
>= 0
```

---

# 37. fadeOutMs

Optional input with normalized default:

```text
0
```

Rules:

```text
integer
>= 0
```

---

# 38. Audio Effective Duration

Where context is available:

```text
startMs < template total duration
```

If `endMs` exists:

```text
endMs <= template total duration
```

and:

```text
fadeInMs <= effective track duration
fadeOutMs <= effective track duration
```

Do not inspect source media duration.

---

# 39. Audio Without endMs

If `endMs` is absent:

- playback may continue until template end
- renderer later truncates at template end

Do not auto-persist an `endMs`.

---

# 40. Audio + Duration Variants

For every duration variant:

If explicit `endMs` exceeds the variant template duration:

```text
variant invalid
```

If `endMs` is absent:

- audio may continue until variant end

No auto-move or auto-trim in persisted data.

---

# 41. Audio Track Collection

Use:

```text
TEMPLATE_SCHEMA_LIMITS.audioTracks
```

Expected:

```text
16
```

Rules:

- optional root array
- default `[]`
- unique IDs
- order preserved

---

# 42. Root Composition

Integrate:

```text
aspectVariants
durationVariants
transitions
audioTracks
```

Canonical defaults:

```text
aspectVariants   → []
durationVariants → []
transitions      → []
audioTracks      → []
```

Preserve all previous root behavior.

---

# 43. Root Required Fields

Continue requiring:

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

Preserve defaults:

```text
tags         → []
inputs       → []
dependencies → []
```

---

# 44. No Final Production-Safe Template Parser Yet

Task 9 still owns document-wide semantic validation.

Do NOT expose a final production-safe:

```text
parseTemplateV1()
validateTemplateV1()
```

unless the architecture clearly distinguishes structural parse from semantic validity.

Do not claim complete template validity yet.

---

# 45. Structural Complete Root Type

Task 8 may create a clearly named structural root type/schema, e.g.:

```text
TemplateStructureV1
TemplateDocumentStructureV1
```

only if it is clearly documented that:

> semantic/cross-reference validity is not yet guaranteed.

Do not call it the final valid TemplateV1 contract.

---

# 46. Transition Collection Validation

Implement:

- root default []
- strict objects
- allowed type/easing
- positive duration
- duplicate pair rejection
- order preservation

Unknown scene/adjacency checks may be finalized in Task 9.

---

# 47. Aspect Collection Validation

Implement:

- root default []
- max 3
- duplicate aspect IDs rejected
- strict override objects
- allowed aspect IDs only

Layer existence/type checks remain Task 9.

---

# 48. Duration Collection Validation

Implement:

- root default []
- max 20
- unique IDs
- positive integer duration-map values
- strict structure

Exact scene-key completeness finalized with scene context.

---

# 49. Audio Collection Validation

Implement:

- root default []
- max 16
- unique IDs
- safe source structure
- defaults
- local field relationships

Full source compatibility and template-duration checks use later/full context.

---

# 50. Validation Codes

Add stable codes where appropriate, e.g.:

```text
invalid_transition
unsupported_transition_type
duplicate_transition_pair
transition_duration_invalid

invalid_aspect_variant
duplicate_aspect_variant
invalid_aspect_override

invalid_duration_variant
duplicate_duration_variant
incomplete_duration_map
unknown_duration_scene

invalid_audio_track
duplicate_audio_track
audio_time_out_of_range
audio_fade_out_of_range
```

Use repository conventions.

---

# 51. Strict Validation

All Task 8 objects must be strict.

No passthrough.

Unknown fields rejected.

---

# 52. Plain JSON Only

No:

- Date
- Map
- Set
- functions
- URL objects
- cyclic persisted data

---

# 53. No Renderer Logic

Do not implement:

- transition visuals
- responsive layout resolution
- audio playback
- frame generation
- media mixing

Only schema and pure helpers.

---

# 54. No Store Validator Logic

Aspect variants are not Store Validator rules.

Do not add App Store / Google Play constraints here.

---

# 55. Required Tests — Transitions

Test:

- all allowed transition types
- all easing values
- invalid type
- invalid easing
- zero/negative/floating duration rejected
- unknown field rejected
- duplicate pair rejected
- order preserved

Context helper tests:

- valid adjacent transition
- self transition rejected
- non-adjacent rejected
- duration too long for source scene rejected
- duration too long for destination scene rejected

---

# 56. Required Tests — Total Duration

Test:

- one scene/no transition
- two scenes/no transition
- two scenes/one overlap
- three scenes/multiple overlaps
- exact total ms
- no mutation/reordering

Also test scene-global starts if helper exists.

---

# 57. Required Tests — Aspect Variants

Test:

- portrait
- square
- landscape
- duplicate IDs rejected
- >3 rejected
- valid/invalid canvas
- valid transform override
- visible override
- valid text override structure
- forbidden override field rejected
- unknown field rejected
- order preserved

Task 9 tests target-layer type compatibility.

---

# 58. Required Tests — Duration Variants

Test:

- valid structural map
- positive integer values
- zero rejected
- negative rejected
- float rejected
- unique IDs
- max 20 accepted
- 21 rejected
- order preserved

Context helper tests:

- complete scene map accepted
- missing scene rejected
- unknown scene rejected
- invalid transition after shorter variant detected

---

# 59. Required Tests — Audio Tracks

Test:

- valid input source
- valid asset source
- startMs 0
- negative start rejected
- endMs > start accepted
- endMs <= start rejected
- sourceOffset default 0
- volume 0 and 1 accepted
- volume outside range rejected
- loop boolean required
- fade defaults 0
- negative fade rejected
- duplicate audio IDs rejected
- 16 accepted
- 17 rejected
- unknown field rejected
- remote/file/base64 source rejected

---

# 60. Required Tests — Audio Context

Test:

- start before template end accepted
- start == template end rejected
- explicit end <= template duration accepted
- explicit end > duration rejected
- fadeIn <= effective duration
- fadeOut <= effective duration
- invalid fade rejected

No source media probing.

---

# 61. Required Tests — Root Composition

Test:

- omitted transitions → []
- omitted aspectVariants → []
- omitted durationVariants → []
- omitted audioTracks → []
- prior defaults preserved
- scenes still required
- valid Task 8 structures parse
- invalid Task 8 structures fail
- unknown root field rejected
- no permissive placeholders

---

# 62. Regression Tests

All Tasks 1–7 tests must remain green.

Do not weaken LayerV1, SceneV1, animation timing, source safety, dependency/input/theme behavior.

---

# 63. File Organization

Prefer focused modules, conceptually:

```text
src/
  transitions.ts
  aspect-variants.ts
  duration-variants.ts
  audio-track.ts
  timeline.ts
```

or repository-equivalent organization.

Keep `index.ts` deliberate.

---

# 64. Public API

Expose stable Task 8 building blocks:

```text
SceneTransitionV1
AspectVariantV1
DurationVariantV1
AudioTrackV1
transition type enum
total-duration helper
scene-global-start helper if useful
```

Do NOT expose the final production-safe TemplateV1 parser yet.

---

# 65. No New Third-Party Dependencies

Use existing Zod and package utilities.

No timeline/audio libraries.

---

# 66. No Infrastructure Changes

Do not modify database/storage/queue/worker packages.

No migrations.

No file IO.

---

# 67. Task 9 Boundary

Task 9 owns full document-wide semantic validation, including:

- global layer ID uniqueness
- input reference existence/type compatibility
- dependency existence/type compatibility
- theme token references
- aspect override target layer existence/type
- complete duration-map validation against actual scenes
- variant timing revalidation
- group graph validity
- transition scene existence/adjacency
- audio source type compatibility
- asset media-type compatibility
- font fallback/input references

Do not absorb Task 9 into Task 8.

---

# 68. Quality Gates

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

# 69. CURRENT_STATE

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
Task 8 — Transitions, Aspect/Duration Variants and Audio Timeline

Next:
Task 9 — Dependency Cross-Reference and Semantic Validation
```

Also record:

- transitions
- total-duration helper
- aspect variants
- duration variants
- audio tracks
- new root defaults
- semantic TemplateV1 validation still deferred

Do not mark Phase 1 complete.

---

# 70. Canonical Documentation

Do not change canonical semantics merely to make implementation easier.

If a real contradiction appears:

- stop
- report it
- do not silently decide new schema behavior

---

# 71. Git Safety

Do not commit generated artifacts or secrets.

Do not push.

---

# 72. Completion Gate

Task 8 is complete only if:

```text
[ ] SceneTransitionV1 implemented
[ ] allowed transition types implemented
[ ] EasingV1 reused
[ ] transition duration validated
[ ] duplicate transition pairs rejected
[ ] overlap semantics represented by pure helpers
[ ] template total-duration helper implemented
[ ] AspectVariantV1 implemented
[ ] aspect ID enum enforced
[ ] aspect override allowlist implemented
[ ] text-only override structure modeled for later semantic validation
[ ] DurationVariantV1 implemented
[ ] complete-map validation helper exists
[ ] no partial fallback semantics introduced
[ ] invalid variant timing is reject-only
[ ] AudioTrackV1 implemented
[ ] audio source safe
[ ] template-global audio timing implemented
[ ] audio defaults implemented
[ ] audio collection limits/IDs enforced
[ ] root arrays default correctly
[ ] scenes remain required
[ ] no production-safe final TemplateV1 semantic parser exposed
[ ] Tasks 1–7 regressions pass
[ ] Task 8 tests pass
[ ] format passes
[ ] lint passes
[ ] typecheck passes
[ ] full tests pass
[ ] build passes
[ ] CURRENT_STATE updated
```

---

# 73. Completion Report

Report exactly:

## Changed

List important files.

## Transitions

Report fields, allowed types, easing, duplicate-pair behavior and overlap rule.

## Timeline Helpers

Report total-duration formula and scene-global start calculation if implemented.

## Aspect Variants

Report IDs, canvas, override allowlist and deferred target-layer checks.

## Duration Variants

Report complete-map rule, duration constraints, no-fallback/no-repair behavior and deferred semantic checks.

## Audio Tracks

Report source model, global timing, volume/loop, defaults, fade rules and collection limit.

## Root Composition

Confirm:

- transitions default []
- aspectVariants default []
- durationVariants default []
- audioTracks default []
- scenes remain required
- final semantic TemplateV1 parser still deferred to Task 9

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

- final document-wide cross-reference validation
- group graph validation
- dependency/input/theme compatibility traversal
- Store Validator
- Scene Engine
- renderer
- audio playback

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List only real Task 8 limitations.

## Final Decision

Use exactly one:

**Phase 1 Task 8 complete. Task 9 may begin.**

or:

**Phase 1 Task 8 incomplete. Do not begin Task 9.**

Do not begin Task 9 automatically.

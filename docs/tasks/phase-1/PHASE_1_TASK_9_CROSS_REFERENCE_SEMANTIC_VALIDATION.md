# Codex Task — Phase 1 / Task 9
## Dependency Cross-Reference, Semantic Validation & Canonical TemplateV1 API

Phase 1 Tasks 1–8 are complete.

Implement only:

**Phase 1 — Task 9: Dependency Cross-Reference and Semantic Validation**

Do not begin Task 10.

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
Task 8 — Transitions, Aspect/Duration Variants and Audio Timeline
```

The package now has all canonical V1 structural pieces.

What remains missing is document-wide semantic validation.

Task 9 must connect all structural pieces into one safe, canonical Template Schema V1 validation pipeline.

---

# Goal

Implement:

- canonical complete structural template schema
- canonical `TemplateV1` type
- `parseTemplateV1()`
- `validateTemplateV1()`
- document-wide cross-reference validation
- document-wide semantic validation
- global LayerId uniqueness
- input binding existence/type compatibility
- dependency existence/type/media compatibility
- theme token reference validation across all relevant fields
- font fallback/input semantics
- group graph validation
- transition semantic validation in final template context
- aspect override target/type validation
- duration variant complete-map and timing revalidation
- audio source/timing validation
- base-template total-duration validation
- final strict root validation

Do NOT begin Task 10 security/compatibility fixture expansion or Phase 1 final audit.

---

# 1. Canonical Documentation Is Authoritative

Follow:

```text
docs/architecture/TEMPLATE_SCHEMA_V1.md
```

exactly.

Do not reinterpret previous tasks.

If a required compatibility relationship is ambiguous:

- STOP
- report it
- do not silently invent a semantic rule

Task 9 is the last place where schema semantics are assembled.

Do not create undocumented behavior merely to make tests pass.

---

# 2. Canonical Complete Structural Root

Compose the complete strict structural V1 root from the real schemas already implemented.

Required root fields:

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

Optional input fields with canonical normalization:

```text
tags              → []
inputs            → []
aspectVariants    → []
durationVariants  → []
transitions       → []
dependencies      → []
audioTracks       → []
```

Unknown root fields MUST fail.

No placeholders remain.

No:

```text
unknown[]
any
passthrough
```

for canonical child fields.

---

# 3. Canonical TemplateV1 Type

After structural composition and semantic validation are complete, expose the canonical:

```text
TemplateV1
```

type.

`TemplateV1` must represent:

> a structurally valid and semantically valid normalized Template Schema V1 document.

Do not use the name `TemplateV1` for a merely structural-but-semantically-unchecked document.

If a structural intermediate type remains useful, name it clearly, e.g.:

```text
TemplateStructureV1
```

or repository-equivalent.

---

# 4. parseTemplateV1()

Implement canonical:

```text
parseTemplateV1(input)
```

according to `TEMPLATE_SCHEMA_V1.md`.

Required behavior:

- input type is `unknown`
- reject unsupported schema version
- enforce strict structural validation
- enforce canonical normalization/defaults
- enforce document-wide semantic validation
- return safe normalized `TemplateV1` on success
- return/throw the documented structured validation failure form on failure
- never return a partially unsafe template

Follow the exact error-handling API already documented.

Do not invent an incompatible throw/result convention.

---

# 5. validateTemplateV1()

Implement canonical:

```text
validateTemplateV1(input)
```

Required result semantics:

```text
valid
errors
warnings
normalized template when valid
```

Canonical severity:

```text
error
warning
```

Rules:

- one or more errors => invalid
- warnings alone do not invalidate
- no stack traces in returned validation issues
- stable machine-readable codes
- useful path information

Do not create a second unrelated validation result type.

Reuse Task 1 foundation.

---

# 6. Validation Pipeline

Use the documented phases:

```text
1. serialized-input safety/size precheck where applicable
2. structural validation
3. field constraints
4. document-wide cross-reference validation
5. semantic/timing validation
6. dependency declaration compatibility validation
```

Avoid running expensive semantic traversal if structural parsing already failed.

Do not silently skip later semantic stages on structurally valid input.

---

# 7. Serialized Template Size

Canonical maximum:

```text
1 MiB UTF-8
```

Use the existing UTF-8 byte-size utility.

For string/JSON ingestion paths where serialized representation is available, enforce the canonical size limit before or at canonical parsing.

If `parseTemplateV1()` accepts already-materialized objects, enforce the canonical documented approach for object inputs as well.

Do not use JavaScript character count.

Do not change the 1 MiB limit.

Task 10 will stress-test this boundary further.

---

# 8. Global Layer ID Uniqueness

Canonical rule:

> Layer IDs are globally unique across the entire template, not merely inside a scene.

Task 9 MUST validate across all scenes.

Reject:

```text
scene A -> layer "headline"
scene B -> layer "headline"
```

even if layer types differ.

Use stable issue code/path.

Do not auto-rename.

---

# 9. Build Semantic Lookup Indexes

For validation efficiency and clarity, build pure internal lookup maps where useful:

```text
sceneId → scene
layerId → { scene, layer }
inputId → input
dependencyId → dependency
themeTokenName → value
audioTrackId → track
```

These are validation internals only.

Do not persist them into TemplateV1.

Do not mutate input arrays.

---

# 10. Input Reference Compatibility

Every binding/reference to an input MUST reference:

- an existing input
- a compatible input type

Do not merely validate identifier syntax anymore.

Implement exact compatibility from canonical docs.

---

# 11. Text Content Input Compatibility

Where TextLayer `content` uses:

```text
kind="input"
```

the referenced input MUST have the compatible canonical input type.

Expected canonical type is normally:

```text
text
```

Follow the document exactly.

Do not allow image/video/audio/font input to supply text content.

---

# 12. Color Input Compatibility

Every color-value source using:

```text
kind="input"
```

MUST reference:

```text
ColorInputV1
```

This applies wherever ColorValueSourceV1 is used, including relevant:

- text color
- shape fill
- shape stroke
- card background
- card border color
- effect colors

according to actual canonical fields.

Do not duplicate validation logic per layer if one traversal/helper can enforce it consistently.

---

# 13. Font Input Compatibility

For TextLayer:

```text
fontInputId
```

when present MUST reference an existing:

```text
FontInputV1
```

Do not attempt project custom-font ownership or entitlement validation.

That remains application-level.

---

# 14. FontInput Default Dependency

For every FontInput with:

```text
defaultValue
```

the referenced dependency MUST:

- exist
- have `type="font"`

Reject:

- missing dependency
- device dependency
- asset dependency

Use stable errors.

---

# 15. TextLayer Fallback Font Dependency

Every TextLayer:

```text
fontDependencyId
```

MUST reference:

```text
DependencyV1 where type="font"
```

Reject missing/wrong-type dependencies.

This fallback remains mandatory even when `fontInputId` exists.

---

# 16. Theme Token References

Every value source using:

```text
kind="theme"
```

MUST reference an existing token in:

```text
ThemeTokenMapV1
```

Validate both:

- five core tokens
- custom tokens

Unknown theme token is an error.

Reuse Task 3 theme-reference helper where appropriate.

---

# 17. ImageLayer Source Compatibility

If source is:

```text
kind="input"
```

it MUST reference:

```text
ImageInputV1
```

If source is:

```text
kind="asset"
```

it MUST reference:

```text
DependencyV1 type="asset" mediaType="image"
```

Reject missing/wrong-type/wrong-media references.

---

# 18. VideoLayer Source Compatibility

Input source MUST reference:

```text
VideoInputV1
```

Asset source MUST reference:

```text
asset dependency with mediaType="video"
```

Reject mismatch.

---

# 19. DeviceLayer screenSource Compatibility

Canonical DeviceLayer screen source may accept the input/media types defined by the schema.

Validate exactly.

Expected V1 compatibility:

```text
input:
  image OR video

asset:
  mediaType image OR video
```

Follow canonical docs if they differ.

Reject audio/color/font/text sources.

---

# 20. AudioTrack Source Compatibility

Input source MUST reference:

```text
AudioInputV1
```

Asset source MUST reference:

```text
asset dependency with mediaType="audio"
```

Reject incompatible source types.

---

# 21. No Remote Resource Lookup

Task 9 validates internal template declarations/references only.

Do NOT check whether:

- resourceId exists in actual font catalog
- Device Library resource exists in database
- asset bytes exist in storage
- project custom font exists

Those are higher-level application checks.

---

# 22. Dependency Declaration Compatibility

Validate every dependency reference used inside the template against its declared dependency type.

At minimum:

```text
TextLayer.fontDependencyId → font
FontInput.defaultValue → font
DeviceLayer.deviceDependencyId → device
image asset source → asset/image
video asset source → asset/video
audio asset source → asset/audio
```

Follow every canonical dependency reference field currently implemented.

---

# 23. Unused Dependencies

Do NOT reject unused declared dependencies unless the canonical document explicitly says they are invalid.

An unused dependency may later be a quality warning, but do not invent a blocking rule.

If warning behavior is explicitly canonical, implement it accordingly.

---

# 24. Group Child Existence

For every GroupLayer:

each `childLayerId` MUST reference an existing layer.

Reject missing child IDs.

---

# 25. Group Same-Scene Rule

A GroupLayer may only reference children in the SAME scene.

Reject cross-scene child references.

---

# 26. Group Single-Parent Rule

A layer may be:

- ungrouped
- child of exactly one group

Reject a layer that appears in child lists of multiple groups.

This includes nested groups.

---

# 27. Group Self Reference

Task 6 already rejects direct self-reference.

Keep this behavior.

Task 9 must not weaken it.

---

# 28. Group Cycle Detection

Nested groups are allowed.

Cycles are not.

Detect arbitrary-length cycles, e.g.:

```text
A → B
B → C
C → A
```

Reject cycles deterministically.

Do not use recursion without safe bounds if iterative graph traversal is cleaner.

No graph dependency/library should be required.

---

# 29. Group Child Ordering

Do not sort or deduplicate group children.

Validation must preserve persisted order.

---

# 30. Transition Scene References

Every transition MUST reference existing scenes.

Reject unknown `fromSceneId` / `toSceneId`.

---

# 31. Transition Adjacency

Final template semantics MUST enforce:

- adjacent scenes only
- forward direction only
- no skipped scene
- no self transition
- max one transition per adjacent pair

Reuse Task 8 pure helpers.

Do not duplicate timeline logic.

---

# 32. Transition Duration

For every transition:

```text
durationMs <= fromScene.durationMs
durationMs <= toScene.durationMs
```

Also preserve any canonical middle-scene overlap consistency rule already implemented in Task 8.

Do not silently shorten transitions.

---

# 33. Base Template Total Duration

Compute canonical base total duration:

```text
sum(scene durations) - sum(transition durations)
```

Validate:

```text
totalDurationMs > 0
totalDurationMs <= TEMPLATE_SCHEMA_LIMITS.totalComputedDuration
```

Canonical expected upper bound:

```text
120000 ms
```

Use existing constant.

No clamping.

---

# 34. Base Scene Timing Revalidation

Task 7 already validates scene-local timing.

Task 9 should rely on/reuse those rules and verify the full template remains internally valid.

At minimum ensure no semantic composition bypass allows invalid:

- activeRange
- keyframes
- textReveal timing

Do not duplicate logic if SceneV1 already guarantees local validity.

---

# 35. Aspect Override Target Existence

Every:

```text
aspectVariant.layerOverrides[layerId]
```

MUST reference an existing global layer ID.

Reject unknown layer IDs.

---

# 36. Aspect Override Text-Only Fields

If an override contains:

```text
fontSize
maxLines
minFontSize
```

the target layer MUST be:

```text
type="text"
```

Reject these fields for:

- image
- video
- shape
- device
- card
- effect
- group

---

# 37. Aspect Override Effective Text Rules

Apply canonical local relationships to the effective text override where documented.

Examples:

- `minFontSize <= effective fontSize`
- shrink-related rules if aspect override may affect them

Follow `TEMPLATE_SCHEMA_V1.md` exactly.

Do not invent an aspect-specific overflow mode.

If the spec does not require a relationship, do not add one.

---

# 38. Duration Variant Complete Map

For each DurationVariant:

`sceneDurationsMs` MUST contain:

- every base scene ID exactly once
- no unknown scene ID

Reject:

- missing scene
- extra scene

Reuse Task 8 helper.

---

# 39. Duration Variant Scene Durations

Every variant scene duration must already satisfy structural bounds.

Task 9 must use these values to revalidate all timing that depends on scene duration.

---

# 40. Duration Variant Transition Validation

Transitions are NOT scaled.

For every duration variant:

revalidate every transition against variant scene durations.

Reject the variant if any transition becomes invalid.

---

# 41. Duration Variant Layer ActiveRange

For every scene under every duration variant:

validate each layer activeRange against the variant scene duration.

If:

```text
activeRange.endMs > variant duration
```

variant is invalid.

No clipping.

---

# 42. Duration Variant Keyframes

For every layer animation track:

revalidate each keyframe against:

- variant scene duration
- activeRange where present

Reject invalid variants.

Do not move or scale keyframes.

---

# 43. Duration Variant Typewriter Timing

Revalidate canonical TextLayer `textReveal.startMs` against:

- variant scene duration
- activeRange rules where canonical docs require them

Reject invalid variants.

No automatic timing repair.

---

# 44. Duration Variant Total Duration

Compute every variant total duration with:

```text
sum(variant scene durations) - sum(base transition durations)
```

Validate:

```text
> 0
<= TEMPLATE_SCHEMA_LIMITS.totalComputedDuration
```

Reject invalid variant.

---

# 45. Base Audio Timing

For every AudioTrack against base total duration:

validate canonical rules:

```text
startMs < base total duration
```

If `endMs` exists:

```text
endMs <= base total duration
endMs > startMs
```

Validate fade/effective-duration rules with existing helpers.

---

# 46. Audio Timing Across Duration Variants

Apply the canonical variant rules exactly.

At minimum:

If explicit `endMs` exists and exceeds variant total duration:

```text
variant/template invalid
```

If `endMs` is absent:

- playback may truncate at variant end

Also enforce any canonical `startMs` relation to variant total duration documented by the schema.

Do not invent automatic movement or trimming.

---

# 47. Audio Source Compatibility

Validate source input/dependency type exactly once using reusable source semantic helpers.

Do not repeat inconsistent logic for base vs variants.

---

# 48. Theme Reference Traversal

Traverse all current fields that can contain ThemeValueSourceV1.

Ensure no theme reference escapes validation.

Create a centralized helper/traversal strategy rather than manually forgetting one layer field.

At minimum include all canonical color-bearing fields implemented in Tasks 5–6.

---

# 49. Input Reference Traversal

Similarly ensure every current `kind="input"` value source/reference is validated.

At minimum:

- text content
- color sources
- image source
- video source
- device screen source
- audio source
- fontInputId

Use exact compatibility matrix.

---

# 50. Stable Validation Paths

Validation issues should include useful paths such as conceptually:

```text
scenes[0].layers[2].fontDependencyId
scenes[1].layers[0].source.inputId
durationVariants[0].sceneDurationsMs.sceneA
audioTracks[0].source.dependencyId
aspectVariants[0].layerOverrides.hero.fontSize
```

Follow existing path representation.

Do not expose internal map implementation details.

---

# 51. Stable Validation Codes

Add semantic codes where necessary.

Examples conceptually:

```text
duplicate_global_layer_id

missing_input_reference
incompatible_input_type

missing_dependency_reference
incompatible_dependency_type
incompatible_asset_media_type

missing_theme_token

group_child_not_found
group_cross_scene_child
group_multiple_parents
group_cycle

transition_scene_not_found
transition_not_adjacent

aspect_layer_not_found
aspect_override_incompatible_layer

duration_variant_missing_scene
duration_variant_unknown_scene
duration_variant_timing_invalid

audio_source_incompatible
audio_timing_invalid

template_duration_exceeded
```

Use repository conventions.

Do not require message parsing.

---

# 52. Error Aggregation

Prefer collecting multiple semantic issues in one validation pass where practical.

Do not stop after the first semantic error unless architecture already requires fail-fast behavior.

Structural parsing may fail early.

Semantic validation should provide actionable feedback for Template Studio/admin tooling.

Avoid duplicate cascading issues when one root cause can explain them clearly.

---

# 53. Warnings

Do not invent warning-only quality rules.

Warnings should exist only where canonical documentation defines a non-blocking condition.

Product QA scoring belongs later.

---

# 54. parseTemplateV1 Structural + Semantic Guarantee

On success, `parseTemplateV1()` MUST guarantee:

```text
- structural schema valid
- strict fields valid
- normalized defaults applied
- cross references valid
- internal dependency/input/theme types compatible
- group graph valid
- base timeline valid
- duration variants semantically valid
- aspect overrides semantically valid
- audio timing/source semantics valid
```

It does NOT guarantee:

- external catalog resource exists
- user entitlement
- project-owned custom font authorization
- media file bytes are valid
- Store Validator compliance

Document this boundary.

---

# 55. validateTemplateV1 Result

On valid input:

```text
valid = true
errors = []
template = normalized TemplateV1
warnings = [...]
```

according to canonical result shape.

On invalid input:

```text
valid = false
errors = one or more issues
```

Do not return an unsafe TemplateV1 value on failure.

Follow exact documented result contract.

---

# 56. No Mutation

Semantic validation must not:

- sort scenes
- sort layers
- sort keyframes
- sort transitions
- sort group children
- rename IDs
- repair variants
- change references

Normalization is limited to already documented defaults/canonical transforms such as color normalization.

---

# 57. Deterministic Validation

Given the same valid or invalid input, issue generation/order should be deterministic where feasible.

This makes:

- Studio errors
- tests
- admin review

stable.

Do not use randomized traversal.

---

# 58. Performance

Use lookup maps to avoid obvious O(N²) scans where easy.

Templates are bounded:

- 50 scenes
- 500 layers
- 100 inputs
- etc.

Do not over-engineer.

No external cache is needed.

---

# 59. No External Side Effects

Validation remains pure.

Do not:

- hit database
- access storage
- call network
- load fonts
- inspect media files
- enqueue jobs

---

# 60. Required Tests — Global Layer IDs

Test:

- unique IDs across scenes accepted
- duplicate layer ID across two scenes rejected
- stable path/code
- no automatic rename

---

# 61. Required Tests — Input References

Test compatible/incompatible cases for every relevant input reference.

At minimum:

- text content → text input
- color source → color input
- image source → image input
- video source → video input
- audio source → audio input
- device screen → image/video input
- fontInputId → font input

Test missing references.

---

# 62. Required Tests — Dependency References

Test:

- TextLayer fallback → font dependency
- FontInput default → font dependency
- DeviceLayer → device dependency
- ImageLayer asset → image asset
- VideoLayer asset → video asset
- AudioTrack asset → audio asset
- Device screen asset → image/video asset

Test missing/wrong-type/wrong-media cases.

---

# 63. Required Tests — Theme References

Test all color-bearing layer categories with:

- core token
- custom token
- unknown token

Ensure unknown references fail.

---

# 64. Required Tests — Group Graph

Test:

- child exists
- missing child rejected
- same-scene child accepted
- cross-scene child rejected
- one parent accepted
- multiple parents rejected
- nested groups accepted
- direct self-reference remains rejected
- 2-node cycle rejected
- 3+ node cycle rejected
- acyclic nested graph accepted

---

# 65. Required Tests — Transitions

Test final-template context:

- valid adjacent transition
- unknown scene rejected
- self rejected
- backward rejected
- skipped scene rejected
- duplicate pair rejected
- duration too long rejected
- middle overlap conflict rule preserved
- total duration exact

---

# 66. Required Tests — Aspect Overrides

Test:

- existing target accepted
- missing target rejected
- transform/visible on any layer accepted
- fontSize/maxLines/minFontSize on text accepted
- text-only fields on non-text rejected
- effective text sizing rule where canonical
- unknown override fields remain structurally rejected

---

# 67. Required Tests — Duration Variants

Test:

- complete map accepted
- missing scene rejected
- extra scene rejected
- variant transition invalidation
- activeRange invalidation
- animation keyframe invalidation
- textReveal invalidation
- variant total duration overflow
- valid shorter/longer variant accepted
- no timing mutation

---

# 68. Required Tests — Audio

Test:

- compatible audio input
- incompatible image/video input rejected
- compatible audio asset
- incompatible image/video asset rejected
- base start/end timing
- base fade timing
- explicit end invalidated by shorter duration variant
- no-end track valid according to canonical truncation rule
- start timing across variants according to canonical docs

---

# 69. Required Tests — Validation API

Test:

```text
parseTemplateV1(valid)
validateTemplateV1(valid)
parseTemplateV1(invalid)
validateTemplateV1(invalid)
```

Verify:

- normalized defaults
- errors
- warnings field behavior
- no unsafe template on failure
- structured paths/codes
- unsupported schema version
- unknown root field

---

# 70. Required Tests — Size Limit

Test canonical 1 MiB UTF-8 boundary behavior through the final validation API.

Include multibyte Unicode.

Do not allocate pathological memory unnecessarily.

Task 10 will expand security/limit coverage.

---

# 71. Representative Valid Template

Create at least one internal test fixture/template exercising:

- multiple scenes
- multiple layer types
- dependency refs
- input refs
- theme refs
- transition
- aspect variant
- duration variant
- audio track
- animation

This may be a Task 9 integration fixture.

Task 10 will formalize the full compatibility fixture suite.

Do not use copyrighted production assets.

---

# 72. Regression Tests

All Tasks 1–8 tests must remain green.

Do not weaken earlier structural validators to satisfy semantic tests.

---

# 73. File Organization

Prefer focused semantic modules, e.g. conceptually:

```text
src/
  template.ts
  semantic-validation.ts
  reference-validation.ts
  group-validation.ts
  variant-validation.ts
```

or equivalent.

Avoid one enormous function.

Keep `index.ts` deliberate.

---

# 74. Public API

At Task 9 completion, public API may now include canonical:

```text
TemplateV1
parseTemplateV1
validateTemplateV1
```

plus existing structural types.

Do not export internal lookup maps/traversal implementation unless required.

---

# 75. Structural Intermediate API

If `TemplateStructureV1` remains public, clearly document:

> structural validity alone is not canonical TemplateV1 validity.

Prefer callers use canonical parse/validate APIs.

---

# 76. No New Third-Party Dependencies

Prefer zero new dependencies.

Current bounded graph/reference validation can be implemented with built-ins.

Do not add graph libraries.

---

# 77. No Database / Storage / Queue Changes

No migrations.

No infra changes.

No file IO.

---

# 78. Task 10 Boundary

Do NOT yet perform the full Task 10 scope:

- exhaustive security fixture suite
- all invalid fixture files
- all compatibility fixtures
- round-trip compatibility matrix
- near-limit stress suite
- package dependency audit closure

Task 9 should have strong semantic tests, but Task 10 remains a dedicated hardening/fixture task.

---

# 79. Task 11 Boundary

Do not mark Phase 1 complete.

Final schema audit is Task 11.

---

# 80. Scene Engine Boundary

Do not implement:

- interpolation
- frame evaluation
- Scene Graph
- render-time dependency loading
- layout resolution
- audio playback
- transition rendering

Template Schema remains declarative validation only.

---

# 81. Quality Gates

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

# 82. CURRENT_STATE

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
Task 9 — Dependency Cross-Reference and Semantic Validation

Next:
Task 10 — Limits, Security/Compatibility Fixtures and Round-Trip Tests
```

Also record:

- TemplateV1 now available
- parse/validate APIs
- semantic validation categories
- external validation boundaries
- test results

Do not mark Phase 1 complete.

---

# 83. Canonical Documentation

Do not change schema semantics merely to fit code.

If a contradiction is found:

- stop
- report it
- do not silently invent a rule

---

# 84. Git Safety

Do not commit generated artifacts or secrets.

Do not push.

---

# 85. Completion Gate

Task 9 is complete only if:

```text
[ ] complete strict structural root composed
[ ] canonical TemplateV1 type exists
[ ] parseTemplateV1 implemented
[ ] validateTemplateV1 implemented
[ ] 1 MiB UTF-8 boundary integrated into canonical API
[ ] global layer IDs unique across scenes
[ ] all input references checked for existence/type compatibility
[ ] all dependency references checked for existence/type/media compatibility
[ ] all theme token references validated
[ ] TextLayer fallback font validated
[ ] FontInput default dependency validated
[ ] fontInputId validated as FontInput
[ ] group children exist
[ ] group same-scene rule enforced
[ ] group single-parent rule enforced
[ ] group cycle detection implemented
[ ] transition scene/adjacency/duration semantics enforced
[ ] base total duration validated
[ ] aspect override targets validated
[ ] text-only aspect fields enforced
[ ] duration variant complete maps enforced
[ ] variant layer/keyframe/typewriter timing revalidated
[ ] variant transitions revalidated
[ ] variant total duration validated
[ ] audio source compatibility validated
[ ] base audio timing validated
[ ] audio duration-variant rules validated
[ ] validator remains pure/no external IO
[ ] Tasks 1–8 regressions pass
[ ] Task 9 tests pass
[ ] format passes
[ ] lint passes
[ ] typecheck passes
[ ] full tests pass
[ ] build passes
[ ] CURRENT_STATE updated
```

---

# 86. Completion Report

Report exactly:

## Changed

List important files.

## Canonical TemplateV1

Report:

- structural root
- semantic guarantee
- normalized defaults
- public API

## Reference Validation

Summarize:

- inputs
- dependencies
- theme tokens
- fonts/media compatibility

## Group Validation

Report:

- existence
- same scene
- single parent
- cycle detection

## Timeline / Variant Validation

Report:

- transitions
- base duration
- aspect overrides
- duration variants
- timing revalidation

## Audio Validation

Report:

- source compatibility
- base timing
- variant timing

## Validation API

Report exact behavior of:

```text
parseTemplateV1
validateTemplateV1
```

## External Boundaries

Explicitly confirm TemplateV1 validation does NOT prove:

- external resource existence
- media-byte validity
- project custom-font authorization
- entitlements
- Store Validator compliance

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

- Scene Engine
- interpolation
- renderer
- external catalog lookup
- media probing
- Task 10 exhaustive fixture suite
- Phase 1 final audit

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List only real Task 9 limitations.

## Final Decision

Use exactly one:

**Phase 1 Task 9 complete. Task 10 may begin.**

or:

**Phase 1 Task 9 incomplete. Do not begin Task 10.**

Do not begin Task 10 automatically.

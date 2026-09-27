# Codex Task — Phase 2 Documentation Fixes
## Scene Engine Canonical Contract Hardening

This is a documentation-only correction task.

Do NOT:

- write application code
- modify TypeScript source
- install dependencies
- modify package manifests
- modify tests
- modify migrations
- begin Phase 2 implementation
- begin Scene Renderer

The goal is to close every finding from the Phase 2 pre-implementation documentation review.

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
8. `docs/tasks/phase-2/PHASE_2_DOCUMENTATION_REVIEW.md`

Do not load unrelated documentation unless a direct contradiction requires it.

---

# Current Review Status

The Phase 2 documentation review found:

## Blocker

1. Transform/group composition semantics are not normative.

## High

2. Runtime input/media/font contracts are conceptual.
3. Scene Graph root/resolved-node contract is not exact.
4. Transition/time-boundary semantics are ambiguous.
5. Unicode typewriter and cursor behavior are ambiguous.
6. Audio logical-state semantics are ambiguous.

## Medium

7. Compile/recompile/public API model is not fixed.
8. Engine error contract is not fixed.
9. `docs/index.md` / `CURRENT_STATE.md` Phase 2 document status is inconsistent.

All Blocker/High findings and the semantic Medium findings must be closed before Phase 2 implementation begins.

---

# 1. Coordinate Meaning — Canonical Decision

Update:

```text
docs/architecture/SCENE_ENGINE.md
```

Define canonical transform coordinate semantics.

V1 Scene Engine rule:

```text
transform.x
transform.y
```

represent the world/local position of the layer's ANCHOR point in the current parent coordinate space.

They do NOT represent top-left.

For an ungrouped layer:

```text
parent coordinate space = resolved scene canvas space
```

For a grouped layer:

```text
parent coordinate space = resolved parent group local space
```

This must be normative.

---

# 2. Local Geometry

Every layer local rectangle is:

```text
width
height
```

with normalized anchor:

```text
anchorX ∈ [0,1]
anchorY ∈ [0,1]
```

Local anchor offset:

```text
anchorPxX = width  * anchorX
anchorPxY = height * anchorY
```

Local geometry before transform is expressed relative to the layer's own top-left.

The anchor is the pivot for rotation and scale.

---

# 3. Canonical 2D Matrix Convention

Use a renderer-neutral 3×3 homogeneous 2D affine matrix.

Canonical vector convention:

```text
column vectors
```

Point:

```text
p' = M * p
```

Matrix multiplication order is therefore semantically significant.

Document the exact matrix field layout or helper notation used conceptually.

Do not use browser/CSS transform behavior as implicit authority.

---

# 4. Local Layer Matrix

Canonical local layer transform matrix:

```text
M_local =
T(x, y)
*
R(rotationDeg)
*
S(scaleX, scaleY)
*
T(-anchorPxX, -anchorPxY)
```

This means:

- local top-left geometry is translated so anchor becomes origin
- scale/rotation occur around the anchor
- final anchor is placed at `(x,y)` in parent space

Do NOT add an extra positive anchor translation.

This formula is normative.

---

# 5. Rotation Convention

Canonical rotation:

```text
rotationDeg > 0
```

means clockwise rotation in the product's screen-style coordinate system where:

```text
+X = right
+Y = down
```

Define matrix formula consistently for this coordinate system.

Do not leave clockwise/counter-clockwise to renderer choice.

---

# 6. Parent / Child Group Composition

For a child inside nested groups:

```text
M_world(child) =
M_world(parentGroup)
*
M_local(child)
```

For top-level layer:

```text
M_world(layer) = M_local(layer)
```

For nested groups:

```text
M_world(groupN) =
M_world(parentGroup)
*
M_local(groupN)
```

Composition order is ancestor → descendant.

This is normative.

---

# 7. Animated Transform Before Parent Composition

Animation sampling resolves the layer's local transform first.

Canonical order:

```text
base local transform
→ apply aspect override
→ sample animation properties
→ produce resolved local transform
→ construct M_local
→ compose with parent group matrix
```

Parent transform is composed AFTER child local animation resolution.

Do not animate already-world-space values.

---

# 8. Group Visual Semantics

Canonical V1 GroupLayer behavior:

- GroupLayer is NOT directly rendered as a visual node.
- GroupLayer contributes transform, visibility, active-range and opacity to descendants.
- GroupLayer does not have its own paint primitive.
- GroupLayer does NOT create a stacking context.

This must be explicit.

---

# 9. Group Visibility

If any ancestor group is:

```text
visible=false
```

all descendants are omitted from render-active resolved nodes.

If any ancestor group is inactive due to `activeRange`:

all descendants are omitted.

No child may override hidden/inactive ancestor state.

---

# 10. Group Opacity Composition

Canonical descendant opacity:

```text
resolvedOpacity =
childResolvedOpacity
*
product(all ancestor group resolved opacity values)
```

Clamp is unnecessary because schema values are already `[0,1]`.

Do not treat group opacity as separate compositor layer.

---

# 11. Group Transform + Opacity + Visibility Order

Canonical group propagation:

```text
ancestor active/visible check
→ ancestor transform composition
→ ancestor opacity multiplication
→ child resolved node
```

No renderer-specific behavior.

---

# 12. Group zIndex — Canonical Decision

GroupLayer `zIndex` does NOT create an isolated stacking context and does NOT override child zIndex.

Final flattened scene order is determined by ORIGINAL SCENE LAYER RECORDS:

1. lower child/renderable layer `zIndex` draws first
2. higher draws later
3. equal `zIndex` uses that renderable layer's original index in `scene.layers[]`

GroupLayer itself is not emitted as a renderable node.

Group membership does not move children to the group's scene-array position.

This decision is normative.

---

# 13. Flattening Rule

Each non-group visual layer is emitted at most once.

Flattening algorithm conceptually:

1. build validated group-parent mapping
2. iterate scene `layers[]` in original array order
3. skip GroupLayer entries as renderable outputs
4. for each non-group layer:
   - resolve ancestor chain
   - apply visibility/active/opacity/transform composition
   - emit at most one resolved node
5. sort emitted visual nodes by:
   - `zIndex`
   - original scene array index

No duplicate emission through group traversal.

---

# 14. Runtime Context — Canonical Root

Define exact public runtime context:

```text
TemplateRuntimeContextV1 {
  inputValues
  themeOverrides
  fontSelections
  aspectVariantId?
  durationVariantId?
}
```

Logical evaluation time is passed to resolve API separately.

Do not place `timeMs` inside the compiled runtime selection context if compile/resolve split is used.

---

# 15. Runtime Input Value Union

Define exact JSON-safe union.

Canonical:

```text
RuntimeInputValueV1 =
  | RuntimeTextValueV1
  | RuntimeImageValueV1
  | RuntimeVideoValueV1
  | RuntimeAudioValueV1
  | RuntimeColorValueV1
  | RuntimeFontSelectionV1
```

Use explicit discriminants.

---

# 16. Runtime Text Value

Canonical:

```json
{
  "type": "text",
  "value": "..."
}
```

Plain string.

Must satisfy Template Schema TextInput constraints.

---

# 17. Runtime Color Value

Canonical:

```json
{
  "type": "color",
  "value": "#RRGGBB"
}
```

Normalize using Template Schema canonical color rules.

---

# 18. Runtime Managed Media Ref

Define exact renderer-neutral media identity:

```text
RuntimeMediaRefV1 {
  mediaId: CanonicalIdentifier
  mediaType: "image" | "video" | "audio"
}
```

Runtime image/video/audio values wrap this managed reference.

No URL.

No file path.

No storage path.

No MIME field is required for Scene Engine identity.

---

# 19. Runtime Image Value

```json
{
  "type": "image",
  "media": {
    "mediaId": "media-123",
    "mediaType": "image"
  }
}
```

---

# 20. Runtime Video Value

Same form with:

```text
mediaType="video"
```

---

# 21. Runtime Audio Value

Same form with:

```text
mediaType="audio"
```

---

# 22. Runtime Font Selection

Define exact union:

```text
RuntimeFontSelectionV1 =
  | {
      type: "font",
      source: "catalog",
      fontId: CanonicalIdentifier,
      version: ExactSemVer
    }
  | {
      type: "font",
      source: "projectCustom",
      fontId: CanonicalIdentifier,
      assetId: CanonicalIdentifier
    }
```

This is renderer-neutral identity only.

Do not include:

- URL
- filesystem path
- CSS family
- raw bytes

Authorization/ownership already occurred before Template Engine.

---

# 23. inputValues Representation

Canonical:

```text
inputValues: Record<InputId, RuntimeInputValueV1>
```

Rules:

- only declared template input IDs allowed
- unknown runtime input ID = error
- duplicate keys impossible by object semantics
- wrong runtime value type for declared input = error

Unknown inputs are NOT ignored.

---

# 24. Missing Runtime Inputs

Resolution order:

```text
1. supplied runtime input value
2. template input default, when defined
3. if required=true and unresolved → error
4. if required=false and unresolved:
   - binding to that unresolved input is an engine error if a layer actually requires its value
```

Do not invent empty text/media values.

For optional unreferenced inputs, absence is fine.

---

# 25. Empty Text Value

An explicitly supplied:

```text
value: ""
```

is still a supplied value.

It must be validated against input constraints and `required`.

If required input disallows empty due to canonical project-value rule:

reject.

Do not confuse empty with absent.

---

# 26. Theme Overrides

Canonical:

```text
themeOverrides: Record<DeclaredThemeTokenName, "#RRGGBB">
```

Rules:

- only tokens declared in template may be present
- unknown override token = error
- omitted token → use template token
- canonical color normalization applies

No Brand Kit object enters Template Engine directly.

---

# 27. Brand Kit Ownership Boundary

Canonical responsibility:

```text
Brand Kit / project settings
        ↓  application layer resolves
TemplateRuntimeContextV1.themeOverrides / fontSelections / inputValues
        ↓
Template Engine
```

Template Engine does NOT know Brand Kit persistence/business rules.

This resolves the architecture boundary.

---

# 28. fontSelections Representation

Canonical:

```text
fontSelections: Record<InputId, RuntimeFontSelectionV1>
```

Only FontInput IDs allowed.

Unknown/non-font input ID = error.

If FontInput has no runtime selection:

use its template default dependency when present.

If required and no runtime/default selection:

error.

---

# 29. Scene Graph Root — Exact Contract

Define normative:

```text
ResolvedSceneGraphV1 {
  sceneGraphVersion: "1.0"
  templateId
  templateVersion
  timeMs
  totalDurationMs
  canvas
  activeScenes
  transition
  audio
}
```

There is NO separate ambiguous root-level `layers` array.

Resolved visual layers live under each active scene.

This avoids conflict between `activeScenes` and root `layers`.

---

# 30. Resolved Active Scene

Canonical:

```text
ResolvedActiveSceneV1 {
  sceneId
  localTimeMs
  globalStartMs
  durationMs
  layers
}
```

`layers` contains only renderer-active visible non-group nodes in final deterministic draw order.

---

# 31. Resolved Node Base

Every renderable resolved node contains:

```text
sceneId
layerId
type
worldTransform
opacity
```

plus type-specific resolved fields.

Optional debugging/editor metadata may be added only if renderer-neutral and documented.

Do not include unresolved Template Schema bindings.

---

# 32. Invisible / Inactive Node Policy

Canonical:

> `ResolvedActiveSceneV1.layers` contains ONLY nodes that are active and visible after ancestor-group propagation.

Therefore omit:

- `visible=false` layer
- layer outside activeRange
- layer hidden by invisible/inactive ancestor group
- GroupLayer itself

No explicit `visible=false` render node is emitted.

---

# 33. Scene-Origin Preservation

Every node MUST preserve:

```text
sceneId
layerId
type
```

This is required for later preview/debug/selection.

---

# 34. Transition Field — Exact Contract

Canonical root transition field:

```text
transition: ResolvedTransitionV1 | null
```

When no active overlap:

```text
null
```

---

# 35. ResolvedTransitionV1

Exact fields:

```text
type
fromSceneId
toSceneId
rawProgress
easedProgress
```

Both progress values are included.

Reason:

- `rawProgress` supports deterministic diagnostics/timing
- `easedProgress` is renderer-consumable
- renderer MUST NOT re-run easing

Both are finite `[0,1]`.

---

# 36. Valid Engine Time Range

Canonical API accepts:

```text
0 <= timeMs <= totalDurationMs
```

Rules:

- `< totalDurationMs` resolves normal active state
- `== totalDurationMs` resolves deterministic FINAL state of the last scene
- `> totalDurationMs` = error
- `< 0` = error

At final timestamp:

```text
last scene localTimeMs = last scene resolved duration
transition = null
```

No two-scene transition at exact final timestamp.

---

# 37. Scene Active Interval

For every scene except the final endpoint rule, use half-open global activity intervals.

Base active interval:

```text
[startMs, endMs)
```

During transition overlap, both adjacent scenes are active.

The final scene additionally supports the exact template endpoint:

```text
timeMs == totalDurationMs
```

to expose deterministic final state.

---

# 38. Transition Window

For transition A→B:

```text
transitionStart =
globalStart(B)

transitionEnd =
globalStart(A) + duration(A)
```

Equivalent length:

```text
transition.durationMs
```

Transition is active on:

```text
[transitionStart, transitionEnd)
```

At:

```text
timeMs == transitionStart
```

both scenes are active and:

```text
rawProgress = 0
```

At:

```text
timeMs == transitionEnd
```

transition is no longer active.

Only B remains active, except final endpoint special rule.

---

# 39. Transition Progress

Canonical:

```text
rawProgress =
(timeMs - transitionStart)
/
transition.durationMs
```

within active transition interval.

Then:

```text
easedProgress = easing(rawProgress)
```

Renderer receives both.

No renderer timing recomputation.

---

# 40. Active Scene Ordering

During transition overlap:

```text
activeScenes[0] = from scene
activeScenes[1] = to scene
```

Outside transition:

one active scene.

At final timestamp:

last scene only.

Array order is canonical and meaningful.

---

# 41. Typewriter Segmentation — Canonical Decision

Canonical grapheme segmentation MUST use Unicode extended grapheme clusters.

Implementation strategy:

```text
Intl.Segmenter(locale="und", { granularity: "grapheme" })
```

when available.

If `Intl.Segmenter` is unavailable:

Phase 2 engine initialization MUST fail with:

```text
unsupported_grapheme_segmenter
```

Do NOT use a lower-fidelity code-point/code-unit fallback in V1.

This preserves browser/worker determinism.

The supported runtime baseline must therefore guarantee `Intl.Segmenter`.

---

# 42. Typewriter Grapheme Count

Typewriter count operates on grapheme clusters, not code units or code points.

Canonical:

```text
visibleCount =
floor(
  ((localTimeMs - startMs) / 1000)
  * charactersPerSecond
)
```

for:

```text
localTimeMs >= startMs
```

Clamp to:

```text
[0, graphemeCount]
```

---

# 43. Cursor Before Start

Before:

```text
localTimeMs < startMs
```

canonical:

```text
cursorVisible = false
visibleText = ""
```

---

# 44. Cursor During / After Reveal

If cursor disabled:

```text
cursorVisible = false
```

If enabled and:

```text
localTimeMs >= startMs
```

then:

```text
phase =
floor(
  (localTimeMs - startMs)
  / blinkIntervalMs
)

cursorVisible =
phase % 2 == 0
```

Cursor continues blinking after full text reveal while the layer remains active.

This is normative.

---

# 45. Audio Active Interval

For audio track:

```text
effectiveEndMs =
endMs ?? resolvedTemplateTotalDurationMs
```

Track is active on:

```text
[startMs, effectiveEndMs)
```

At `effectiveEndMs` it is inactive.

At final template endpoint, no root audio track is active if its effective end equals total duration.

---

# 46. Audio Requested Playback Position

Canonical logical source position:

```text
requestedPlaybackMs =
sourceOffsetMs
+
(timeMs - startMs)
```

for active track.

No modulo is applied by Template Engine.

---

# 47. Audio Loop Unknown-Duration Rule

Scene Engine does not know source media duration.

Therefore Scene Graph outputs:

```text
requestedPlaybackMs
loop
```

Renderer/media subsystem later maps this to actual source playback using known source duration.

Template Engine does NOT perform modulo looping.

---

# 48. Audio Fade Curves

Canonical V1 fade curve:

```text
linear
```

No easing enum.

---

# 49. Audio Fade-In Multiplier

If:

```text
fadeInMs == 0
```

then:

```text
fadeInMultiplier = 1
```

else:

```text
fadeInMultiplier =
clamp(
  (timeMs - startMs) / fadeInMs,
  0,
  1
)
```

---

# 50. Audio Fade-Out Multiplier

If:

```text
fadeOutMs == 0
```

then:

```text
fadeOutMultiplier = 1
```

else:

```text
fadeOutStart =
effectiveEndMs - fadeOutMs

fadeOutMultiplier =
clamp(
  (effectiveEndMs - timeMs) / fadeOutMs,
  0,
  1
)
```

---

# 51. Fade Overlap Combination

If fade-in and fade-out overlap:

canonical multiplier:

```text
fadeMultiplier =
min(
  fadeInMultiplier,
  fadeOutMultiplier
)
```

Final resolved gain:

```text
gain =
volume * fadeMultiplier
```

Do NOT multiply fade-in and fade-out multipliers together.

This is normative.

---

# 52. Resolved Audio State

Canonical resolved audio state:

```text
ResolvedAudioTrackV1 {
  audioTrackId
  media
  requestedPlaybackMs
  gain
  loop
}
```

Only active audio tracks appear in root:

```text
audio
```

array.

Order follows template `audioTracks[]` order.

---

# 53. Video Requested Playback

For active video layer:

```text
layerStartMs =
activeRange.startMs ?? 0
```

Canonical:

```text
requestedPlaybackMs =
startOffsetMs
+
max(
  0,
  sceneLocalTimeMs - layerStartMs
)
```

No modulo loop in Template Engine because source duration is unknown.

Resolved node carries:

```text
requestedPlaybackMs
loop
muted
```

---

# 54. Compile / Resolve Model — Canonical API

Use one public API family.

Canonical Phase 2 API:

```text
compileTemplateV1({
  template,
  runtimeContext
}) → CompiledTemplateV1
```

then:

```text
resolveSceneGraphAtTime({
  compiled,
  timeMs
}) → ResolvedSceneGraphV1
```

No competing `createTemplateEngine()` public API in V1.

---

# 55. Compilation Inputs

Compilation depends on:

```text
TemplateV1
runtime input values
theme overrides
font selections
selected aspect variant
selected duration variant
```

Therefore ANY change to these requires recompilation.

`timeMs` does NOT require recompilation.

---

# 56. Recompile Rule

Canonical:

Recompile when any of these change:

```text
template identity/version/content
inputValues
themeOverrides
fontSelections
aspectVariantId
durationVariantId
```

Resolve-only when only:

```text
timeMs
```

changes.

This must be explicit.

---

# 57. CompiledTemplateV1 Boundary

`CompiledTemplateV1`:

- internal/public-engine artifact
- not persisted
- renderer-neutral
- may contain precomputed indexes/timeline/group metadata
- must not contain browser/renderer objects

Keep it opaque to callers where practical.

Preferred public type may expose only what resolve needs.

---

# 58. Error Contract — Canonical

Define public result/error contract.

Recommended:

```text
TemplateEngineErrorCode =
  | "missing_required_runtime_input"
  | "unknown_runtime_input"
  | "invalid_runtime_input_type"
  | "invalid_runtime_input_value"
  | "unknown_theme_override"
  | "invalid_theme_override"
  | "unknown_font_selection"
  | "invalid_font_selection"
  | "unknown_aspect_variant"
  | "unknown_duration_variant"
  | "invalid_time"
  | "unsupported_grapheme_segmenter"
  | "engine_invariant_violation"
```

Use exact stable strings.

---

# 59. Caller Errors vs Internal Invariant

Caller/runtime-context errors:

- returned as structured public engine errors
- no stack trace in public shape

Internal impossible state:

```text
engine_invariant_violation
```

May wrap internal diagnostic detail in logs/tests, but public error remains safe.

---

# 60. Public Result Shape

Canonical compile result:

```text
TemplateEngineResult<T> =
  | {
      ok: true
      value: T
    }
  | {
      ok: false
      errors: TemplateEngineError[]
    }
```

Use the same result family for compile and resolve.

Do NOT mix public throw behavior and result behavior for expected caller errors.

Unexpected programmer bugs may still throw internally, but should be converted at application boundary.

---

# 61. TemplateEngineError Shape

Canonical:

```text
TemplateEngineError {
  code
  path?
  message
}
```

No severity is needed for Phase 2 engine errors unless docs intentionally introduce warnings.

Do not expose stack traces.

---

# 62. Runtime Context Unknown Values

Canonical behavior:

```text
unknown inputValues key      → error
unknown themeOverrides key   → error
unknown fontSelections key   → error
unknown aspectVariantId      → error
unknown durationVariantId    → error
```

No silent ignore.

---

# 63. Scene Graph Layers Policy

Remove any conceptual root-level `layers` array from `SCENE_ENGINE.md`.

Canonical visual nodes are nested under:

```text
activeScenes[].layers
```

Root contains only active scenes and audio state.

This is normative.

---

# 64. Scene Graph Transition Policy

Root transition is:

```text
ResolvedTransitionV1 | null
```

Do not make renderer infer transition from two active scenes alone.

---

# 65. Scene Graph Serialization

All public Scene Graph/result values must be plain JSON-compatible data.

`CompiledTemplateV1` may use internal maps privately, but resolved public graph must not.

---

# 66. Update Phase 2 Task Plan

Update:

```text
docs/plans/PHASE_2_SCENE_ENGINE.md
```

Task sequence remains 11 tasks but responsibilities must reflect these exact decisions.

At minimum:

## Task 1
Must define exact Scene Graph contracts and error/result types.

## Task 2
Must implement exact runtime union/context and compile validation.

## Task 3
Must implement compile selections/timeline.

## Task 4
Must implement exact easing + animation sampling rules.

## Task 5
Must implement grapheme/typewriter/visibility.

## Task 6
Must implement the now-normative transform/group flattening rules.

## Task 7
Must implement exact transition boundary/progress contract.

## Task 8
Must implement exact audio state/fade rules.

## Task 9
Must expose only `compileTemplateV1` + `resolveSceneGraphAtTime`.

---

# 67. Task Order Clarification

No Task may postpone foundational transform semantics until Task 6 design time.

The semantics are now canonical in `SCENE_ENGINE.md` before Task 1 begins.

Task 6 implements them; it does not decide them.

---

# 68. Update Phase 2 Acceptance Criteria

Add explicit acceptance items:

```text
[ ] x/y anchor semantics fixed
[ ] affine matrix convention fixed
[ ] parent-child multiplication order fixed
[ ] group visibility/opacity propagation fixed
[ ] group non-stacking-context rule fixed
[ ] flattening emits each visual layer once
[ ] runtime input unions exact
[ ] runtime media/font refs exact
[ ] unknown runtime keys rejected
[ ] Scene Graph root exact
[ ] active scene interval semantics exact
[ ] transition window/progress exact
[ ] raw + eased progress included
[ ] Intl.Segmenter requirement exact
[ ] cursor behavior exact
[ ] audio active interval exact
[ ] audio fade formulas exact
[ ] loop remains unresolved without source duration
[ ] compile/recompile boundary exact
[ ] one public API family defined
[ ] structured engine error union defined
```

---

# 69. docs/index.md — Fix Status Table

Update `docs/index.md`.

Both Phase 2 docs MUST have valid Markdown table rows and status:

```text
AVAILABLE
```

Phase should be:

```text
Phase 2
```

Ensure:

```text
docs/architecture/SCENE_ENGINE.md
docs/plans/PHASE_2_SCENE_ENGINE.md
```

are discoverable and correctly formatted.

Do not leave broken table rows.

---

# 70. Required-Before Field

If `docs/index.md` has a "Required Before" column:

For:

```text
SCENE_ENGINE.md
```

set appropriately to indicate:

```text
Phase 2 implementation
```

For:

```text
PHASE_2_SCENE_ENGINE.md
```

set appropriately to indicate:

```text
Phase 2 implementation
```

Use the repository's existing style.

Do not leave the field blank if the table convention expects a value.

---

# 71. CURRENT_STATE — Documentation Status

Update:

```text
docs/plans/CURRENT_STATE.md
```

Canonical status after this documentation fix:

```text
Current Phase:
Phase 2 — Documentation Preparation

Implementation:
Not started

Documentation:
SCENE_ENGINE.md — AVAILABLE
PHASE_2_SCENE_ENGINE.md — AVAILABLE

Latest Review:
Phase 2 pre-implementation review found Blocker/High/Medium documentation issues.
Canonical documentation has been hardened.

Next:
Re-run Phase 2 documentation review.
```

Remove stale wording that says `SCENE_ENGINE.md` is still `REQUIRED BEFORE PHASE`.

---

# 72. No Code Changes

This task must not modify:

```text
packages/template-engine
packages/template-schema
packages/scene-renderer
apps/*
```

or any `.ts/.tsx/.js` implementation source.

Expected changes are documentation only.

---

# 73. Allowed Files

Expected:

```text
docs/architecture/SCENE_ENGINE.md
docs/plans/PHASE_2_SCENE_ENGINE.md
docs/plans/CURRENT_STATE.md
docs/index.md
```

Possibly review/task docs only if status references require synchronization.

Do not modify implementation.

---

# 74. Final Consistency Audit

Before completion confirm:

## Blocker

Transform/group semantics now have ONE exact meaning.

## High — Runtime

Runtime value/media/font contracts exact.

## High — Scene Graph

Root/active scene/node contracts exact.

## High — Timing

Scene/transition boundary semantics exact.

## High — Typewriter

Segmentation/cursor behavior exact.

## High — Audio

Active/playback/fade/loop-output semantics exact.

## Medium — Compile/API

Recompile rule and single public API exact.

## Medium — Errors

Stable public result/error union exact.

## Medium — Docs Status

`docs/index.md` and `CURRENT_STATE.md` synchronized.

---

# 75. No Phase 2 Implementation

At completion verify:

```text
Phase 2 implementation has not started.
```

No dependencies installed.

No tests/source changed.

---

# Completion Report

Report exactly:

## Documents Changed

List changed documentation.

## Transform / Groups

Summarize:

- x/y meaning
- matrix convention
- local transform order
- parent-child composition
- group visibility
- group opacity
- z-order
- flattening

## Runtime Contract

Summarize:

- runtime input union
- media ref
- font ref
- unknown/missing behavior
- Brand Kit boundary

## Scene Graph

Summarize exact root/active-scene/node/transition policy.

## Timing / Transition

Summarize:

- valid time range
- half-open scene/transition windows
- final endpoint
- raw/eased progress

## Typewriter

Summarize segmentation and cursor rules.

## Audio

Summarize active interval, playback position, loop output and fade formulas.

## Compile / API

Summarize:

- compile inputs
- recompile triggers
- resolve-only time changes
- exact public API family

## Errors

Summarize stable result/error contract.

## Documentation Status

Confirm `docs/index.md` and `CURRENT_STATE.md` are synchronized.

## Previous Findings

Report every previous finding as:

```text
CLOSED
PARTIALLY CLOSED
OPEN
```

## Implementation Status

State exactly:

```text
Phase 2 implementation has not started.
```

## Known Issues

List any remaining canonical ambiguity.

## Final Recommendation

Use exactly one:

**Re-run Phase 2 documentation review.**

or:

**Documentation fixes incomplete. Do not re-run review yet.**

Do not begin Phase 2 implementation.

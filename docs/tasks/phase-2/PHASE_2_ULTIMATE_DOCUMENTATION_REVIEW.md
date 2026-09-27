# Codex Task — Phase 2 Ultimate Documentation Review
## Scene Engine Final Pre-Implementation Gate

This is a DOCUMENTATION-REVIEW-ONLY task.

Do NOT:

- modify any file
- write application code
- modify tests
- install dependencies
- modify package manifests or lockfiles
- modify migrations
- begin Phase 2 implementation
- begin Scene Renderer implementation

This is the final independent gate before Scene Engine implementation.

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
9. `docs/tasks/phase-2/PHASE_2_DOCUMENTATION_FIXES.md`
10. `docs/tasks/phase-2/PHASE_2_DOCUMENTATION_FIXES_ROUND_2.md`
11. `docs/tasks/phase-2/PHASE_2_FINAL_DOCUMENTATION_REVIEW.md`
12. `docs/tasks/phase-2/PHASE_2_DOCUMENTATION_FIXES_ROUND_3.md`

Only inspect Phase 1 implementation/public API when needed to verify a referenced existing contract.

Do not load unrelated product documents.

---

# Goal

Determine whether Phase 2 implementation can begin WITHOUT requiring implementers to invent:

- runtime contracts
- matrix semantics
- layer geometry
- group behavior
- animation timing
- transition behavior
- typewriter behavior
- audio/video timing
- Scene Graph fields
- font fallback behavior
- public API behavior
- error behavior

Approval requires:

```text
Blocker = 0
High = 0
```

AND:

No Medium issue may remain if it affects:

- persisted/engine semantics
- renderer parity
- deterministic output
- runtime input resolution
- time coordinates
- transform/group behavior
- Scene Graph contract
- API/error contract
- security/package boundary

Editorial-only Low findings may remain.

---

# 1. Documentation Status

Verify:

```text
docs/architecture/SCENE_ENGINE.md
docs/plans/PHASE_2_SCENE_ENGINE.md
```

exist.

Verify `docs/index.md` marks both:

```text
AVAILABLE
```

with valid Markdown formatting and correct Phase 2 implementation status.

Verify `CURRENT_STATE.md` says:

```text
Phase 2 — Documentation Preparation
Implementation: Not started
```

or exact equivalent.

---

# 2. Dependency Direction

Canonical direction MUST be:

```text
template-schema
→ template-engine
→ scene-renderer
```

Confirm:

- template-engine may depend on template-schema
- template-engine MUST NOT depend on scene-renderer
- scene-renderer consumes resolved Scene Graph only
- renderer does not resolve bindings, themes, variants, animation tracks, groups or timeline semantics

---

# 3. Canonical Engine Inputs

Verify there is exactly one canonical flow:

```text
compileTemplateV1({
  template: TemplateV1,
  runtimeContext: TemplateRuntimeContextV1
})
→ CompiledTemplateV1
```

then:

```text
resolveSceneGraphAtTime({
  compiled: CompiledTemplateV1,
  timeMs
})
→ TemplateEngineResult<ResolvedSceneGraphV1>
```

or the exact documented result-wrapped equivalent.

There MUST NOT be competing public inputs:

- raw Project/User Inputs
- raw Brand Kit
- FPS
- frameIndex
- runtime random seed
- renderer state

---

# 4. Brand Kit Boundary

`ARCHITECTURE.md` and `SCENE_ENGINE.md` MUST agree:

```text
Brand Kit persistence/inheritance/authorization/entitlement
→ Application / Project Layer
→ TemplateRuntimeContextV1
→ Template Engine
```

Template Engine MUST NOT receive a raw Brand Kit aggregate.

Search for stale contradictory wording.

---

# 5. Runtime Context Root

Verify exact runtime context fields:

```text
inputValues
themeOverrides
fontSelections
aspectVariantId?
durationVariantId?
```

No `timeMs` inside compilation selection state.

No open-ended runtime extension bag.

---

# 6. Runtime Input Union

Verify `RuntimeInputValueV1` includes exactly:

```text
text
image
video
audio
color
```

Font MUST NOT be a member.

FontInput runtime values come ONLY from `fontSelections`.

---

# 7. Runtime Media Contract

Verify exact managed media contract:

```text
RuntimeMediaRefV1 {
  mediaId: EngineIdentifierV1
  mediaType: "image" | "video" | "audio"
}
```

No URL/path/storage path/raw bytes.

---

# 8. Runtime Font Contract

Verify `fontSelections` is the sole FontInput runtime source.

Verify exact union:

```text
catalog
projectCustom
```

using `source` as discriminant.

No redundant conflicting font type discriminator.

---

# 9. Font Resolution Order

Verify BOTH:

```text
TEMPLATE_SCHEMA_V1.md
SCENE_ENGINE.md
```

express the SAME canonical order:

```text
1. runtime fontSelections
2. FontInput default dependency
3. TextLayer fontDependencyId
4. invariant failure only if stable fallback cannot resolve
```

Confirm:

- `fontDependencyId` is ALWAYS stable final rendering fallback
- required FontInput does NOT eliminate that fallback
- unreferenced required FontInput does not independently fail engine compilation
- no conflicting missing-required-font rule remains

Any contradiction is High.

---

# 10. Non-Font Required Inputs

Verify non-font behavior remains deterministic:

```text
runtime value
→ template default where defined
→ error if render-required value unresolved
```

Empty and absent values must not be conflated.

No silent invented content.

---

# 11. Engine-Owned Aliases

Verify these are explicitly defined and owned by Template Engine:

```text
EngineIdentifierV1
EngineExactSemVerV1
DeclaredThemeTokenNameV1
ResolvedVisualNodeTypeV1
```

Verify documentation does not depend on nonexistent Template Schema exports.

---

# 12. DeclaredThemeTokenNameV1

Canonical meaning MUST include BOTH:

- lexical validity
- token actually declared in `TemplateV1.themeTokens`

Verify `themeOverrides` rejects undeclared names.

---

# 13. ResolvedVisualNodeTypeV1

Verify exact union:

```text
"text"
| "image"
| "video"
| "shape"
| "device"
| "card"
| "effect"
```

No group/audio/component/custom.

---

# 14. Matrix2DV1

Verify exact JSON shape:

```text
{
  a,
  b,
  c,
  d,
  tx,
  ty
}
```

All finite.

Verify normative matrix layout:

```text
| a  c  tx |
| b  d  ty |
| 0  0   1 |
```

and:

```text
x' = a*x + c*y + tx
y' = b*x + d*y + ty
```

No competing matrix representation remains.

---

# 15. Coordinate Semantics

Verify:

- +X right
- +Y down
- x/y = anchor location in parent coordinate space
- anchor pixels = width*anchorX, height*anchorY
- positive rotation is clockwise in screen coordinates
- local geometry is defined before world transform

---

# 16. Local Transform Order

Canonical:

```text
M_local =
T(x,y)
*
R(rotationDeg)
*
S(scaleX,scaleY)
*
T(-anchorPxX,-anchorPxY)
```

Verify no contradictory transform order remains.

---

# 17. Parent / Child Composition

Canonical:

```text
M_world(child) =
M_world(parentGroup) * M_local(child)
```

Ancestor → descendant.

Animation/aspect resolution happens before local matrix construction.

No renderer-side group matrix reconstruction.

---

# 18. Common Resolved Geometry

Every renderable resolved node MUST include:

```text
width
height
```

Rules:

```text
finite
> 0
```

Verify these represent local resolved bounds:

```text
[0,width] × [0,height]
```

before `worldTransform`.

Renderer MUST NOT re-read TemplateV1 for local bounds.

---

# 19. Width/Height Source

Verify docs clearly state:

```text
resolved width/height
=
resolved layer transform width/height after aspect-variant selection/override
```

They are NOT embedded into `Matrix2DV1`.

---

# 20. Scene Graph Root

Verify exact closed contract:

```text
ResolvedSceneGraphV1 {
  sceneGraphVersion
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

No root-level visual `layers`.

No public debug metadata bag.

No arbitrary extension object.

---

# 21. Scene Graph Version

Verify:

```text
SCENE_GRAPH_VERSION = "1.0"
```

is normative.

Separate from Template Schema version.

No stale "should version it" language.

---

# 22. ResolvedActiveSceneV1

Verify exact fields:

```text
sceneId
localTimeMs
globalStartMs
durationMs
layers
```

`layers` contains ONLY:

- active
- visible
- non-group

resolved visual nodes in final deterministic draw order.

---

# 23. Common Resolved Visual Node Base

Verify exact common fields:

```text
sceneId
layerId
type
width
height
worldTransform
opacity
blur
```

Constraints:

```text
width,height finite >0
opacity [0,1]
blur [0,500]
```

Blur MUST always be present.

---

# 24. Strict Resolved Node Union

Verify exactly seven public resolved node variants:

```text
text
image
video
shape
device
card
effect
```

No open-ended resolved node type.

No group node.

---

# 25. Exact Node Payloads

Audit exact closed contracts for:

```text
ResolvedTextNodeV1
ResolvedImageNodeV1
ResolvedVideoNodeV1
ResolvedShapeNodeV1
ResolvedDeviceNodeV1
ResolvedCardNodeV1
ResolvedEffectNodeV1
```

No canonical public node section may use unresolved phrases such as:

```text
contains at least
may include
etc.
```

for implementation-significant fields.

---

# 26. Nullable Field Policy

Verify documented nullable node fields are ALWAYS present with:

```text
null
```

when absent.

No mixed optional/null behavior for the same public field.

---

# 27. Public Scene Graph Metadata Boundary

Verify public Scene Graph/node contracts contain NO:

```text
locked
debug
editorMetadata
rawTemplateData
unresolvedBindings
unresolvedThemeTokens
keyframes
group graph
arbitrary diagnostic extension
```

Internal diagnostics may exist internally only and are not public/serialized renderer input.

---

# 28. Resolved Media / Font / Device References

Verify exact renderer-neutral contracts:

```text
ResolvedMediaSourceV1
ResolvedFontRefV1
ResolvedDeviceRefV1
```

No URL/path/CSS family/raw bytes.

---

# 29. Group Rendering Boundary

Verify:

```text
GroupLayer
→ Template Engine flattening
→ seven renderable resolved node types
→ Scene Renderer
```

Renderer MUST NOT traverse groups.

`ARCHITECTURE.md` MUST NOT claim group renderer support.

---

# 30. Group Visibility / Active Range

If any ancestor group:

- invisible
- inactive

descendant is omitted.

Child cannot override ancestor hidden/inactive state.

---

# 31. Group Opacity

Verify:

```text
resolvedOpacity =
childResolvedOpacity
*
product(ancestorGroupResolvedOpacity)
```

No separate group compositor layer.

---

# 32. Group Blur

Verify exact canonical rule:

```text
resolvedBlur =
clamp(
  childLocalResolvedBlur
  + sum(ancestorGroupResolvedBlur),
  0,
  500
)
```

Confirm:

- group base blur 0
- nested groups additive
- child blur additive
- one final clamp
- group not emitted
- EffectLayer glow effect blur remains separate

---

# 33. Group Z-Order

Verify group is NOT stacking context.

Final visual ordering:

```text
1. renderable child/layer zIndex
2. original scene.layers[] index
```

Group's own scene position/zIndex does not relocate child render order.

---

# 34. Flattening

Verify every non-group visual layer is emitted at most once.

No duplication from recursive group traversal.

Canonical algorithm should be deterministic.

---

# 35. Public Time Domain

Verify resolve `timeMs` is:

```text
finite number
```

Fractional milliseconds allowed.

Reject:

- NaN
- ±Infinity
- negative
- > totalDurationMs

---

# 36. Persisted vs Evaluation Time

Verify:

```text
Template Schema timing markers/durations → integer ms
resolved scene boundary markers → integer ms
engine evaluation time → finite number, may be fractional
derived local/playback values → may be fractional
```

No contradictory "all timeline math integer" statement.

---

# 37. Scene Local Time

Canonical:

```text
sceneLocalTimeMs =
timeMs - activeScene.globalStartMs
```

No rounding.

During transition, calculate independently for both active scenes.

---

# 38. Valid Endpoint

Verify:

```text
0 <= timeMs <= totalDurationMs
```

At:

```text
timeMs == totalDurationMs
```

only last scene is active with deterministic final state.

Transition = null.

---

# 39. Scene / Transition Windows

Verify half-open transition semantics:

```text
[transitionStart, transitionEnd)
```

At start:
- from + to active
- rawProgress 0

At end:
- transition inactive
- destination only

---

# 40. Resolved Transition Contract

Verify:

```text
ResolvedTransitionV1 | null
```

with exact:

```text
type
fromSceneId
toSceneId
rawProgress
easedProgress
```

Renderer does NOT run easing.

---

# 41. Animation Properties

Verify exactly:

```text
x
y
scaleX
scaleY
rotationDeg
opacity
blur
```

No additional engine animation semantics.

---

# 42. Animation Sampling

Verify:

- before first → base value
- exact keyframe → exact value
- between → linear numeric interpolation over eased segment progress
- destination keyframe owns segment easing
- after last → hold last
- one keyframe → base before, keyframe at/after
- base blur 0

---

# 43. Fractional Animation Time

Verify fractional local time is sampled directly.

No rounding before keyframe interpolation.

---

# 44. Easing Formulas

Verify exact deterministic formulas for:

```text
linear
easeIn
easeOut
easeInOut
```

No CSS easing dependency.

---

# 45. Typewriter Local Time

Verify ALL typewriter reveal conditions use:

```text
localTimeMs
```

Canonical before-start:

```text
localTimeMs < textReveal.startMs
```

No direct comparison between global `timeMs` and scene-local `startMs`.

---

# 46. Typewriter Segmentation

Verify:

```text
Intl.Segmenter("und", { granularity: "grapheme" })
```

required.

No fallback.

Missing runtime support → `unsupported_grapheme_segmenter`.

---

# 47. Typewriter Cursor

Verify exact before/during/post-reveal cursor rules and blink formula.

Cursor continues after full reveal while layer active.

---

# 48. Video Offset Field

Verify video uses ONLY:

```text
startOffsetMs
```

Canonical playback:

```text
layerStartMs = activeRange.startMs ?? 0

requestedPlaybackMs =
startOffsetMs
+
max(0, sceneLocalTimeMs - layerStartMs)
```

No `sourceOffsetMs` for video.

---

# 49. Audio Offset Field

Verify audio uses ONLY:

```text
sourceOffsetMs
```

Canonical:

```text
requestedPlaybackMs =
sourceOffsetMs + (timeMs - startMs)
```

No accidental video terminology crossover.

---

# 50. Audio Active Interval

Verify:

```text
effectiveEndMs = endMs ?? totalDurationMs
```

Active:

```text
[startMs, effectiveEndMs)
```

Only active tracks emitted.

---

# 51. Audio Fade

Verify V1 fade is linear.

Overlap uses:

```text
min(fadeInMultiplier, fadeOutMultiplier)
```

Final gain:

```text
volume * fadeMultiplier
```

No competing rule.

---

# 52. Media Loop Boundary

Video/audio source duration is unknown to Template Engine.

Engine outputs:

```text
requestedPlaybackMs
loop
```

No modulo.

Renderer/media adapter handles actual looping later.

---

# 53. Compile API

Verify one public family only:

```text
compileTemplateV1({ template, runtimeContext })
resolveSceneGraphAtTime({ compiled, timeMs })
```

No `createTemplateEngine()` alternative.

No `resolveFrame()`.

---

# 54. Recompile Triggers

Recompile on changes to:

```text
template
inputValues
themeOverrides
fontSelections
aspectVariantId
durationVariantId
```

Resolve-only for:

```text
timeMs
```

No ambiguity.

---

# 55. Frame / FPS Boundary

Verify FPS/frame conversion belongs to future renderer/export layer.

Template Engine does NOT accept FPS or frameIndex as public inputs.

---

# 56. Random Seed Boundary

Verify Template Engine does NOT accept runtime random seed.

Persisted `grain.seed` inside TemplateV1 is the deterministic seed source.

No hidden random input.

---

# 57. Determinism Identity

Verify canonical statement:

```text
TemplateV1
+ TemplateRuntimeContextV1
+ timeMs
→ ResolvedSceneGraphV1
```

No hidden state/input.

---

# 58. Error Contract

Verify exact public result family:

```text
TemplateEngineResult<T>
TemplateEngineError
TemplateEngineErrorCode
```

Expected caller errors return structured result.

No stack trace/private resource data.

---

# 59. Required Error Codes

Audit stable codes for at least:

```text
missing_required_runtime_input
unknown_runtime_input
invalid_runtime_input_type
invalid_runtime_input_value
unknown_theme_override
invalid_theme_override
unknown_font_selection
invalid_font_selection
unknown_aspect_variant
unknown_duration_variant
invalid_time
unsupported_grapheme_segmenter
engine_invariant_violation
```

No conflicting renamed duplicates unless docs intentionally define them.

---

# 60. Font Missing/Error Behavior

Re-audit especially:

A TextLayer font resolution MUST attempt:

```text
runtime fontSelections
→ FontInput default dependency
→ TextLayer fontDependencyId
```

before any error.

Required FontInput does NOT eliminate stable layer fallback.

Any remaining contradictory sentence is High.

---

# 61. Unknown Runtime Keys

Verify deterministic errors for:

- unknown inputValues key
- font input incorrectly placed in inputValues
- unknown theme override
- unknown font selection
- font selection targeting non-font input
- unknown aspect variant
- unknown duration variant

No silent ignore.

---

# 62. Locked Boundary

Verify Template Schema `locked` affects editor only.

It does NOT affect visual resolution.

It is NOT included in public Scene Graph/debug metadata.

---

# 63. Package Boundary

Phase 2 implementation package:

```text
packages/template-engine
```

Allowed key dependency:

```text
@app-promo/template-schema
```

Must not depend on:

- scene-renderer
- React
- Next.js
- Fastify
- database
- storage
- queue
- billing
- worker
- FFmpeg

---

# 64. Renderer-Neutral Contract

Scene Graph MUST NOT contain:

- CSS
- DOM objects
- Canvas context
- FFmpeg args
- filesystem paths
- URLs
- browser-only object identity

---

# 65. Task Plan — Task 1

Verify Task 1 explicitly implements:

- Scene Graph version
- Matrix2DV1
- width/height local bounds
- strict seven-node union
- nullable-field policy
- common blur
- exact result/error foundation

It must not be asked to decide these.

---

# 66. Task Plan — Task 2

Verify Task 2 explicitly implements:

- font-free RuntimeInputValueV1
- fontSelections-only FontInput runtime path
- canonical font fallback chain
- RuntimeMediaRef
- engine aliases
- Brand Kit boundary

---

# 67. Task Plan — Task 3

Verify Task 3 implements:

- aspect/duration selections
- timeline
- finite fractional `timeMs` domain assumptions
- scene local-time conversion
- no frame API

---

# 68. Task Plan — Task 4

Verify Task 4 implements:

- exact easing
- fractional animation sampling
- common blur sampling

---

# 69. Task Plan — Task 5

Verify Task 5 uses scene-local time for typewriter and active range.

Planned tests should include nonzero scene global start.

---

# 70. Task Plan — Task 6

Verify Task 6 implements already-decided:

- transform matrices
- group transform
- visibility
- active range
- opacity
- blur propagation
- flattening
- z-order
- no group node

---

# 71. Task Plan — Task 7/8

Verify Task 7 exact transition state.

Verify Task 8 exact audio logical state and fade/playback semantics.

---

# 72. Task Plan — Task 9

Verify Task 9 exposes only canonical compile/resolve API.

No alternate engine object API.

---

# 73. Task Plan — Task 10

Verify hardening includes regression checks for:

- every visual node has width/height
- no Group node
- no locked/debug metadata
- no FPS/frame/runtime seed public input
- video `startOffsetMs`
- audio `sourceOffsetMs`
- typewriter local-time correctness
- group blur composition
- determinism/no mutation

---

# 74. Task Plan — Task 11

Verify final audit closes Phase 2 only after all engine contracts/tests pass.

No renderer implementation starts automatically.

---

# 75. Full Canonical Consistency Sweep

Search:

```text
ARCHITECTURE.md
TEMPLATE_SCHEMA_V1.md
SCENE_ENGINE.md
PHASE_2_SCENE_ENGINE.md
CURRENT_STATE.md
```

for contradictory implementation-significant wording involving:

- Brand Kit
- font fallback
- Group renderer support
- Group blur
- Matrix shape
- width/height
- root layers
- debug metadata
- FPS/frame
- random seed
- timeMs integer-only wording
- video sourceOffsetMs
- typewriter global time
- unresolved aliases
- alternate engine API

Report every remaining contradiction.

---

# 76. Stale Decision Wording

Search for:

```text
recommended
likely
may choose
need to decide
before implementation define
should define
```

Flag only when it leaves implementation-significant behavior unresolved.

Explanatory prose may remain.

---

# 77. Security Boundary

Verify engine executes no template code:

- no eval
- no Function constructor
- no dynamic template-controlled import
- no remote script
- no executable HTML

Runtime refs are managed identities only.

---

# 78. No File Changes

This review MUST NOT modify any file.

No formatting.

No typo fixes.

No code.

No dependencies.

Review only.

---

# 79. Finding Classification

For every NEW issue classify:

```text
Blocker
High
Medium
Low
```

Include:

- file
- section
- issue
- impact
- minimum correction

Do not invent Phase 3 renderer features as Phase 2 requirements.

---

# 80. Approval Rule

Phase 2 implementation may begin ONLY if:

```text
Blocker = 0
High = 0
```

AND there is no semantic Medium involving:

- runtime values/fonts
- Scene Graph
- geometry
- transforms/groups
- time
- animation
- transition
- typewriter
- audio/video
- compile API
- error contract
- package/security boundary

---

# Final Report

Use EXACTLY these sections:

## Document Status

## Previous Findings

Report status for ALL historical findings from all review rounds.

Use:

```text
CLOSED
PARTIALLY CLOSED
OPEN
```

## Architecture Boundary

## Runtime / Font Contract

## Matrix / Resolved Geometry

## Scene Graph Contract

## Animation / Time Domain

## Transform / Groups

## Transition / Typewriter / Media

## Compile / API / Errors

## Task Plan

## New Findings

### Blocker

### High

### Medium

### Low

Use `None.` where appropriate.

## Implementation Status

State exactly:

```text
Phase 2 implementation has not started.
```

## Final Decision

End with exactly one:

**Phase 2 implementation may begin.**

or:

**Phase 2 implementation must not begin.**

Do not write code.

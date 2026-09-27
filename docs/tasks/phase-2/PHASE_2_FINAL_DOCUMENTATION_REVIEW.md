# Codex Task — Phase 2 Final Documentation Review
## Scene Engine Pre-Implementation Final Gate

This is a documentation-review-only task.

Do NOT:

- write application code
- modify TypeScript/JavaScript source
- modify tests
- install dependencies
- modify package manifests or lockfiles
- modify migrations
- change documentation
- begin Phase 2 implementation
- begin Scene Renderer implementation

The purpose of this task is to perform the FINAL independent documentation audit before Phase 2 implementation begins.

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

Read implementation source only when necessary to verify an already-existing Phase 1 public contract referenced by the documents.

Do not load unrelated product documentation.

---

# Goal

Determine whether Phase 2 Scene Engine implementation may begin safely.

Do not assume the latest fixes are correct.

Audit the CURRENT repository documentation itself.

Phase 2 implementation may begin only if:

```text
Blocker = 0
High = 0
```

Any Medium issue affecting:

- transform determinism
- Scene Graph contract
- runtime input/font/media semantics
- timing
- animation sampling
- transition behavior
- typewriter behavior
- audio state
- API/recompile behavior
- security boundary

also blocks implementation.

---

# 1. Document Status

Verify these files exist:

```text
docs/architecture/SCENE_ENGINE.md
docs/plans/PHASE_2_SCENE_ENGINE.md
```

Verify `docs/index.md` marks both:

```text
AVAILABLE
```

with valid Markdown table formatting and the correct:

```text
Phase 2 implementation
```

required-before status/meaning according to repository conventions.

Verify `CURRENT_STATE.md` says:

```text
Phase 2 — Documentation Preparation
Implementation: Not started
```

or an exact equivalent.

---

# 2. Architecture Dependency Direction

Verify one canonical dependency direction:

```text
template-schema
→ template-engine
→ scene-renderer
```

Confirm:

- template-engine may depend on template-schema
- scene-renderer may depend on template-engine Scene Graph contracts
- template-engine MUST NOT depend on scene-renderer
- renderer MUST NOT reimplement bindings, variants, animation timing or Scene Engine semantics
- Phase 2 excludes actual rendering

Any contradiction is High or Blocker.

---

# 3. Brand Kit Boundary

Verify `ARCHITECTURE.md` and `SCENE_ENGINE.md` now agree exactly.

Canonical truth must be:

```text
Brand Kit persistence/inheritance/authorization/entitlement
→ Application / Project Layer
→ validated TemplateRuntimeContextV1
→ Template Engine deterministic resolution
```

Template Engine MUST NOT receive a raw Brand Kit aggregate.

Check the entire relevant architecture text for stale contradictory wording.

Previous finding status must be:

```text
CLOSED
```

---

# 4. Runtime Context Root

Verify exact runtime context is defined and non-conceptual.

Expected canonical fields:

```text
inputValues
themeOverrides
fontSelections
aspectVariantId?
durationVariantId?
```

Evaluation `timeMs` is NOT a compilation-selection field.

It is passed separately to the resolve API.

No competing runtime-context shape may remain.

---

# 5. Runtime Input Union

Verify `RuntimeInputValueV1` contains exactly:

```text
text
image
video
audio
color
```

It MUST NOT contain font.

FontInput runtime values must come only from:

```text
fontSelections
```

Any documentation example placing font values into `inputValues` is a High finding.

---

# 6. Font Runtime Contract

Verify one canonical font source.

Expected:

```text
fontSelections: Record<InputId, RuntimeFontSelectionV1>
```

Expected `RuntimeFontSelectionV1` discriminant:

```text
source
```

with variants:

```text
catalog
projectCustom
```

Verify no redundant or conflicting `type:"font"` requirement remains unless the canonical docs intentionally and consistently specify it everywhere.

Verify runtime selection order:

```text
fontSelections runtime value
→ FontInput default dependency
→ required/reference failure
```

No second font runtime source.

---

# 7. Engine-Owned Identifier Types

Verify docs explicitly define:

```text
EngineIdentifierV1
EngineExactSemVerV1
```

as Template Engine-owned validated string aliases.

Confirm documentation does NOT require nonexistent Template Schema public exports named:

```text
CanonicalIdentifier
ExactSemVer
```

unless the current Template Schema package actually exports those exact names.

Previous Medium finding must be fully closed.

---

# 8. Runtime Media Ref

Verify exact JSON-safe contract exists.

Expected:

```text
RuntimeMediaRefV1 {
  mediaId
  mediaType: "image" | "video" | "audio"
}
```

No:

- URL
- filesystem path
- storage path
- binary data
- browser object

---

# 9. Matrix2DV1 Exact Contract

Verify exact public JSON layout:

```text
Matrix2DV1 {
  a
  b
  c
  d
  tx
  ty
}
```

All fields finite.

Verify mathematical meaning is normative:

```text
| a  c  tx |
| b  d  ty |
| 0  0   1 |
```

with column vectors:

```text
x' = a*x + c*y + tx
y' = b*x + d*y + ty
```

No competing matrix representation may remain.

---

# 10. Transform Semantics

Re-audit the original blocker.

Confirm normatively:

- `x/y` is anchor position in parent coordinate space
- width/height define local geometry
- anchor pixel formula is defined
- local matrix order is fixed
- positive rotation direction is fixed
- ancestor→descendant multiplication order is fixed
- animation is applied to local transform before parent composition
- no CSS/browser transform semantics are implicit

Previous transform/group Blocker must remain CLOSED.

---

# 11. Group Semantics

Verify exact behavior:

- GroupLayer is non-renderable
- group visibility propagates to descendants
- group activeRange propagates
- group opacity multiplies descendant opacity
- group does not create stacking context
- each visual layer emitted at most once
- group position in scene array does not relocate children in z-order
- child/renderable layer `zIndex` then original scene-array index determines draw order

No alternative flattening algorithm may remain.

---

# 12. Group Blur

Verify canonical rule exists and is unique:

```text
resolvedBlur =
clamp(
  childLocalResolvedBlur
  + sum(all ancestor group resolved blur values),
  0,
  500
)
```

Confirm:

- group base blur = 0
- nested group blur additive
- child blur additive
- group not emitted
- no stacking/post-process semantics
- EffectLayer glow blur remains separate from common node blur

Any ambiguity here is High.

---

# 13. Scene Graph Root Contract

Verify exact root, not conceptual prose.

Expected:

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

There MUST NOT be a competing root-level visual `layers` array.

Visual nodes belong under:

```text
activeScenes[].layers
```

---

# 14. Scene Graph Version

Verify:

```text
SCENE_GRAPH_VERSION = "1.0"
```

is normative and separate from Template Schema version.

Remove/flag stale wording like:

```text
should version it later
```

if any remains.

---

# 15. ResolvedActiveSceneV1

Verify exact fields are defined.

Expected:

```text
sceneId
localTimeMs
globalStartMs
durationMs
layers
```

Confirm `layers` contains only:

- active
- visible
- non-group

render nodes after ancestor propagation.

---

# 16. Common Resolved Visual Node Base

Verify exact common fields include:

```text
sceneId
layerId
type
worldTransform
opacity
blur
```

Confirm:

```text
opacity ∈ [0,1]
blur ∈ [0,500]
```

and blur is ALWAYS present.

No renderer should need to re-sample blur animation.

---

# 17. Resolved Visual Node Union

Verify strict discriminated union contains exactly SEVEN renderable types:

```text
text
image
video
shape
device
card
effect
```

No:

```text
group
component
audio
custom
```

node variant.

---

# 18. Exact Node Payloads

Verify exact required fields are normatively defined for all seven node variants.

No phrase like:

```text
contains at least
may contain
conceptually
```

may leave public node payload open-ended.

Audit:

```text
ResolvedTextNodeV1
ResolvedImageNodeV1
ResolvedVideoNodeV1
ResolvedShapeNodeV1
ResolvedDeviceNodeV1
ResolvedCardNodeV1
ResolvedEffectNodeV1
```

---

# 19. Nullable Field Policy

Verify public Scene Graph uses one canonical nullable-field policy.

Expected:

Fields documented as nullable are emitted with:

```text
null
```

when absent.

Check text/image/shape/card nullable fields.

No mix of "sometimes omitted, sometimes null" for the same contract.

---

# 20. Resolved Media / Font / Device Refs

Verify exact renderer-neutral refs exist:

```text
ResolvedMediaSourceV1
ResolvedFontRefV1
ResolvedDeviceRefV1
```

Confirm:

- managed identity only
- no URL
- no file path
- no CSS font family
- no raw asset bytes

---

# 21. Public `timeMs` Numeric Domain

Verify one canonical rule:

```text
timeMs is a finite number
```

Fractional milliseconds ARE allowed.

Reject:

```text
NaN
Infinity
-Infinity
negative
> totalDurationMs
```

No contradictory integer-only public evaluation requirement may remain.

---

# 22. Persisted vs Evaluation Time

Verify exact distinction:

```text
Template Schema persisted markers/durations → integer ms
resolved scene boundaries → integer ms
engine evaluation timeMs → finite number, may be fractional
derived local/playback times → may be fractional
```

This must be explicit.

---

# 23. Global-to-Local Time

Verify normative formula:

```text
sceneLocalTimeMs =
timeMs - activeScene.globalStartMs
```

No rounding.

No floor/ceil.

During transitions calculate independently for both active scenes.

---

# 24. ActiveRange With Fractional Time

Verify:

```text
startMs <= sceneLocalTimeMs <= endMs
```

for layer active-range evaluation.

Check this does not conflict with half-open global scene/transition intervals.

---

# 25. Valid Engine Time Range

Verify:

```text
0 <= timeMs <= totalDurationMs
```

Rules:

- `< totalDurationMs` normal state
- `== totalDurationMs` deterministic final state of final scene
- final transition = null
- `> totalDurationMs` error

No ambiguity.

---

# 26. Scene / Transition Intervals

Verify:

Scene/global transition calculations use exact half-open semantics.

Transition window:

```text
[transitionStart, transitionEnd)
```

At transition start:
- two scenes active
- rawProgress = 0

At transition end:
- transition inactive
- destination scene only

At final endpoint:
- last scene only

---

# 27. Transition Scene Graph Contract

Verify:

```text
transition: ResolvedTransitionV1 | null
```

and exact fields:

```text
type
fromSceneId
toSceneId
rawProgress
easedProgress
```

Both progress values `[0,1]`.

Renderer MUST NOT run easing again.

---

# 28. Animation Semantics

Verify exact:

- seven properties
- before-first uses base
- exact keyframe uses keyframe value
- between-keyframe interpolation
- destination keyframe owns easing
- after-last holds
- one-keyframe behavior
- base blur = 0
- fractional evaluation supported
- no time rounding

---

# 29. Easing Math

Verify exact formulas remain normative for:

```text
linear
easeIn
easeOut
easeInOut
```

No CSS/browser easing dependency.

---

# 30. No Public Frame API

Verify Phase 2 public API contains NO:

```text
resolveFrame()
```

Canonical public API:

```text
compileTemplateV1(...)
resolveSceneGraphAtTime(...)
```

Future render/export layer converts frame/FPS into `timeMs`.

No alternate API should remain in the plan.

---

# 31. Typewriter Segmentation

Verify canonical:

```text
Intl.Segmenter("und", { granularity: "grapheme" })
```

is REQUIRED.

No code-unit/code-point fallback.

If unavailable:

```text
unsupported_grapheme_segmenter
```

structured failure.

---

# 32. Typewriter Cursor

Verify exact rules:

Before start:
```text
visibleText = ""
cursorVisible = false
```

During/after reveal:
- grapheme count formula
- blink phase formula
- cursor continues blinking after full reveal while layer active

No "recommended" alternative remains.

---

# 33. Audio Active Interval

Verify:

```text
effectiveEndMs = endMs ?? totalDurationMs
```

Active on:

```text
[startMs, effectiveEndMs)
```

At `effectiveEndMs` inactive.

---

# 34. Audio Playback Position

Verify exact:

```text
requestedPlaybackMs =
sourceOffsetMs + (timeMs - startMs)
```

for active tracks.

Fractional values allowed.

No modulo in Template Engine.

---

# 35. Audio Loop Boundary

Verify Scene Engine outputs:

```text
requestedPlaybackMs
loop
```

and renderer/media adapter later applies modulo using known media duration.

No source-duration probing in engine.

---

# 36. Audio Fade

Verify V1 fade is linear.

Exact formulas must remain.

Overlap combination must be:

```text
min(fadeInMultiplier, fadeOutMultiplier)
```

Final gain:

```text
volume * fadeMultiplier
```

No competing multiply/add rule.

---

# 37. Video Requested Playback

Verify exact:

```text
requestedPlaybackMs =
startOffsetMs +
max(0, sceneLocalTimeMs - layerStartMs)
```

No modulo without media duration.

Fractional values allowed.

---

# 38. Compile API

Verify only:

```text
compileTemplateV1({
  template,
  runtimeContext
})
```

and:

```text
resolveSceneGraphAtTime({
  compiled,
  timeMs
})
```

are canonical public Phase 2 API family.

No competing `createTemplateEngine()` model.

---

# 39. Recompile Rules

Verify recompile required when any change occurs to:

```text
template
inputValues
themeOverrides
fontSelections
aspectVariantId
durationVariantId
```

Only `timeMs` changes are resolve-only.

No "likely" language.

---

# 40. Error Contract

Verify stable public union/result model.

Expected concepts:

```text
TemplateEngineResult<T>
TemplateEngineError
TemplateEngineErrorCode
```

Expected caller errors returned as structured result.

No stack trace in public error.

Verify stable codes include the documented runtime/time/segmenter/invariant cases.

---

# 41. Error vs Programmer Failure

Verify expected runtime/context errors are result errors.

Internal impossible state uses:

```text
engine_invariant_violation
```

Public contract must remain safe.

No competing public throw behavior for ordinary caller errors.

---

# 42. Runtime Unknown-Key Policy

Verify exact errors for:

```text
unknown inputValues key
font in inputValues
unknown theme override
unknown font selection
font selection for non-font input
unknown aspect variant
unknown duration variant
```

No silent ignore.

---

# 43. Scene Graph JSON Compatibility

Verify all public Scene Graph/result types are plain JSON-compatible.

No:

- DOMMatrix
- browser object
- class instance requirement
- function
- filesystem handle

---

# 44. Security Boundary

Verify Scene Engine documentation forbids:

- eval
- Function constructor
- dynamic template-provided imports
- remote scripts
- executable HTML
- renderer-specific code inside templates

Engine consumes validated declarative `TemplateV1`.

---

# 45. Package Boundary

Verify canonical implementation package:

```text
packages/template-engine
```

Allowed primary dependency:

```text
@app-promo/template-schema
```

Must not depend on:

```text
scene-renderer
React
Next
Fastify
database
storage
queue
billing
worker
FFmpeg
```

---

# 46. Task Plan Integrity

Verify Tasks 1–11 now implement already-decided semantics.

Specifically:

Task 1:
- exact Scene Graph/matrix/node/error contracts

Task 2:
- exact runtime values/font/media/Brand Kit boundary

Task 3:
- exact aspect/duration/timeline/fractional time

Task 4:
- exact easing/animation/common blur

Task 5:
- exact typewriter/visibility/active range

Task 6:
- exact transform/group/blur/z-order flattening

Task 7:
- exact transition resolution

Task 8:
- exact audio state

Task 9:
- only canonical compile/resolve API

Task 10:
- determinism/security/performance hardening

Task 11:
- final audit

No task should be asked to make foundational semantic decisions.

---

# 47. Stale Wording Sweep

Search canonical sections for stale decision-language such as:

```text
recommended
likely
should define
may choose
before implementation decide
```

Do not flag explanatory non-normative prose unnecessarily.

Flag only wording that reopens a canonical implementation decision.

---

# 48. Previous Findings Status

Explicitly report status of ALL prior findings:

First review:
- Transform/group composition
- Runtime input/media/font
- Scene Graph root/node
- Transition/time boundary
- Unicode typewriter/cursor
- Audio logical state
- Compile/recompile API
- Engine error contract
- docs status

Second review:
- Brand Kit ownership
- Runtime font double source
- Matrix/node/blur contract
- Group blur
- timeMs/local-time domain
- engine alias names
- stale wording

Use:

```text
CLOSED
PARTIALLY CLOSED
OPEN
```

---

# 49. No File Changes

This review MUST NOT modify any file.

Do not:
- format docs
- fix typos
- update CURRENT_STATE
- write code
- install anything

Review only.

---

# 50. Approval Rule

Phase 2 implementation may begin only if:

```text
Blocker = 0
High = 0
```

AND no semantic Medium remains in:

- transform/group
- runtime contract
- Scene Graph
- timing
- animations
- transitions
- typewriter
- audio
- API/errors
- security/package boundary

Editorial Low findings may remain only if they do not alter implementation semantics.

---

# Final Report

Use EXACTLY these sections:

## Document Status

## Previous Findings

List every prior finding and status.

## Architecture Boundary

## Runtime Contract

## Matrix / Scene Graph

## Animation / Time Domain

## Transform / Groups

## Transition / Typewriter / Audio

## Compile / API / Errors

## Task Plan

## New Findings

### Blocker

### High

### Medium

### Low

Use:

```text
None.
```

when a category has no findings.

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

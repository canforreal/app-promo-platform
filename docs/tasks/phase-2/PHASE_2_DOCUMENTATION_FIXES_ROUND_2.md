# Codex Task — Phase 2 Documentation Fixes Round 2
## Close Remaining Scene Engine Pre-Implementation Findings

This is a documentation-only correction task.

Do NOT:
- write application code
- modify TypeScript/JavaScript source
- modify tests
- install dependencies
- modify package manifests or lockfiles
- modify migrations
- begin Phase 2 implementation
- begin Scene Renderer implementation

The goal is to close every remaining finding from the second independent Phase 2 documentation review.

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

Do not load unrelated documentation unless required to resolve a direct contradiction.

---

# Current Review Status

The second Phase 2 documentation review found:

## Blocker
None.

## High
1. Brand Kit ownership contradicts `ARCHITECTURE.md`.
2. Runtime font values appear in both `inputValues` and `fontSelections`.
3. `Matrix2DV1` and the strict resolved visual-node union are undefined; common resolved blur is missing.
4. GroupLayer blur animation semantics are undefined.
5. Global-to-local time conversion and public `timeMs` numeric domain are undefined.

## Medium
6. Runtime docs use `CanonicalIdentifier` / `ExactSemVer` names that are not exported by Template Schema public API.

## Low
7. Stale preparation wording remains in already-normative sections.

All High findings and the semantic Medium finding must be closed before Phase 2 implementation begins.

---

# 1. Brand Kit Ownership — Align ARCHITECTURE.md

Update both:

```text
ARCHITECTURE.md
docs/architecture/SCENE_ENGINE.md
```

to one canonical responsibility boundary.

Final canonical rule:

```text
Brand Kit persistence / inheritance / authorization
        ↓
Application / Project Layer
        ↓
TemplateRuntimeContextV1
  - themeOverrides
  - fontSelections
  - inputValues as applicable
        ↓
Template Engine
        ↓
deterministic resolution
```

The Template Engine MUST NOT receive a raw Brand Kit aggregate.

Application/Project Layer owns:
- loading the user's/project's Brand Kit
- inheritance/override selection
- authorization
- entitlement
- workspace/project ownership
- conversion into validated runtime-context values

Template Engine owns only:
- validation of provided runtime context against TemplateV1
- applying `themeOverrides`
- applying `fontSelections`
- deterministic Scene Graph resolution

Remove contradictory wording from `ARCHITECTURE.md`.

---

# 2. Runtime Font Contract — One Source Only

There MUST be exactly one runtime source for FontInput selections:

```text
fontSelections
```

Therefore `inputValues` MUST NOT contain font values.

Final canonical union:

```text
RuntimeInputValueV1 =
  | RuntimeTextValueV1
  | RuntimeImageValueV1
  | RuntimeVideoValueV1
  | RuntimeAudioValueV1
  | RuntimeColorValueV1
```

There is NO `font` member.

For a `FontInputV1`, runtime selection is looked up ONLY in:

```text
runtimeContext.fontSelections[inputId]
```

Resolution order:

```text
1. runtimeContext.fontSelections[inputId]
2. FontInputV1.defaultValue template font dependency
3. if required and unresolved → missing_required_runtime_input
4. if optional and unresolved but actually referenced by a layer → missing_required_runtime_input
```

If `inputValues` contains a key whose declared Template Schema input type is `font`, return:

```text
invalid_runtime_input_type
```

If `fontSelections` contains:
- unknown input ID → `unknown_font_selection`
- known non-font input ID → `invalid_font_selection`
- malformed selection → `invalid_font_selection`

No silent ignore.

---

# 3. Engine-Owned Identifier / SemVer Aliases

Do NOT imply Template Schema exports types named `CanonicalIdentifier` or `ExactSemVer` if it does not.

Define engine-owned conceptual aliases:

```text
EngineIdentifierV1 = string
```

Validation rule:

> Must satisfy the same canonical identifier lexical constraints documented by Template Schema V1.

Define:

```text
EngineExactSemVerV1 = string
```

validated as exact SemVer 2.0.0:
- no ranges
- no `latest`
- no partial `1.0`

These are Template Engine-owned validated string aliases, not new persisted Template Schema types.

Implementation MAY reuse public Template Schema validators when available, but documentation must not depend on nonexistent exports.

---

# 4. Runtime Managed Media Ref

Canonical exact shape:

```text
RuntimeMediaRefV1 {
  mediaId: EngineIdentifierV1
  mediaType: "image" | "video" | "audio"
}
```

No URL, path, storage location or raw bytes.

Runtime image/video/audio values wrap this reference.

---

# 5. Runtime Font Selection — Exact Shape

Canonical:

```text
RuntimeFontSelectionV1 =
  | {
      source: "catalog"
      fontId: EngineIdentifierV1
      version: EngineExactSemVerV1
    }
  | {
      source: "projectCustom"
      fontId: EngineIdentifierV1
      assetId: EngineIdentifierV1
    }
```

`fontSelections` is already type-scoped by map ownership, so there is NO redundant `type:"font"` field.

Update all examples consistently.

---

# 6. Matrix2DV1 — Exact JSON Contract

Define renderer-neutral public Scene Graph matrix exactly:

```text
Matrix2DV1 {
  a: number
  b: number
  c: number
  d: number
  tx: number
  ty: number
}
```

All fields MUST be finite numbers.

Mathematical meaning with column vectors:

```text
| a  c  tx |
| b  d  ty |
| 0  0   1 |
```

Point:

```text
[x', y', 1]^T = M * [x, y, 1]^T
```

Therefore:

```text
x' = a*x + c*y + tx
y' = b*x + d*y + ty
```

Resolved Scene Graph serializes `worldTransform` exactly as:

```text
{ a, b, c, d, tx, ty }
```

Do NOT expose DOMMatrix, CSS matrix strings, nested matrix arrays or renderer-specific objects.

---

# 7. Common Resolved Visual Node Base

Define exact:

```text
ResolvedVisualNodeBaseV1 {
  sceneId: EngineIdentifierV1
  layerId: EngineIdentifierV1
  type: ResolvedVisualNodeTypeV1
  worldTransform: Matrix2DV1
  opacity: number
  blur: number
}
```

Rules:

```text
opacity finite [0,1]
blur finite [0,500]
```

`blur` is ALWAYS present.

If there is no local or inherited blur:

```text
blur = 0
```

---

# 8. Resolved Visual Node Union — Exactly Seven Renderable Types

GroupLayer is non-renderable.

Canonical union:

```text
ResolvedVisualNodeV1 =
  | ResolvedTextNodeV1
  | ResolvedImageNodeV1
  | ResolvedVideoNodeV1
  | ResolvedShapeNodeV1
  | ResolvedDeviceNodeV1
  | ResolvedCardNodeV1
  | ResolvedEffectNodeV1
```

Discriminated by `type`.

No resolved `group` node.

No open-ended node type.

---

# 9. ResolvedTextNodeV1 — Exact Fields

In addition to common base:

```text
type: "text"
fullText: string
visibleText: string
cursorVisible: boolean
font: ResolvedFontRefV1
fontSize: number
fontWeight: 100|200|300|400|500|600|700|800|900
lineHeight: number
letterSpacing: number
textAlign: "left"|"center"|"right"
verticalAlign: "top"|"middle"|"bottom"
color: "#RRGGBB"
overflow: "shrink"|"clip"|"ellipsis"
maxLines: number | null
minFontSize: number | null
```

Do not leave this as "contains at least".

---

# 10. ResolvedFontRefV1

Define exact union:

```text
ResolvedFontRefV1 =
  | {
      source: "templateDependency"
      dependencyId: EngineIdentifierV1
      resourceId: EngineIdentifierV1
      version: EngineExactSemVerV1
    }
  | {
      source: "catalog"
      fontId: EngineIdentifierV1
      version: EngineExactSemVerV1
    }
  | {
      source: "projectCustom"
      fontId: EngineIdentifierV1
      assetId: EngineIdentifierV1
    }
```

No URL/path/CSS family.

---

# 11. ResolvedMediaSourceV1

Define exact union:

```text
ResolvedMediaSourceV1 =
  | {
      source: "templateAsset"
      dependencyId: EngineIdentifierV1
      resourceId: EngineIdentifierV1
      version: EngineExactSemVerV1
      mediaType: "image"|"video"|"audio"
    }
  | {
      source: "runtimeMedia"
      media: RuntimeMediaRefV1
    }
```

No file path or URL.

---

# 12. ResolvedImageNodeV1

Exact additional fields:

```text
type: "image"
source: ResolvedMediaSourceV1
fit: "cover"|"contain"|"fill"
borderRadius: number | null
mask: ResolvedImageMaskV1 | null
```

Use canonical mask semantics from Template Schema.

---

# 13. ResolvedVideoNodeV1

Exact additional fields:

```text
type: "video"
source: ResolvedMediaSourceV1
fit: "cover"|"contain"|"fill"
requestedPlaybackMs: number
loop: boolean
muted: boolean
```

`requestedPlaybackMs` finite and >= 0.

Renderer must not recompute `startOffsetMs`.

---

# 14. ResolvedShapeNodeV1

Exact additional fields:

```text
type: "shape"
shape: "rectangle"|"ellipse"|"line"
fill: "#RRGGBB"
stroke: "#RRGGBB" | null
strokeWidth: number | null
cornerRadius: number | null
```

All input/theme bindings are resolved.

---

# 15. ResolvedDeviceNodeV1

Exact additional fields:

```text
type: "device"
device: ResolvedDeviceRefV1
screenSource: ResolvedMediaSourceV1
screenFit: "cover"|"contain"|"fill"
```

Define:

```text
ResolvedDeviceRefV1 {
  dependencyId: EngineIdentifierV1
  resourceId: EngineIdentifierV1
  version: EngineExactSemVerV1
}
```

No raw device markup/path.

---

# 16. ResolvedCardNodeV1

Exact additional fields:

```text
type: "card"
background: "#RRGGBB"
borderRadius: number
borderColor: "#RRGGBB" | null
borderWidth: number | null
shadowPreset: "none"|"sm"|"md"|"lg"|"glow" | null
```

No child content.

---

# 17. ResolvedEffectNodeV1

Exact additional fields:

```text
type: "effect"
effect: ResolvedEffectV1
```

`ResolvedEffectV1` is a strict discriminated union matching:

```text
glow
grain
dotPattern
gridPattern
```

All colors are resolved to canonical `#RRGGBB`.

No custom shader.

---

# 18. Nullable Field Policy

For resolved public node fields that may be absent, use explicit `null`.

Canonical nullable fields include:

```text
Text:
  maxLines
  minFontSize

Image:
  borderRadius
  mask

Shape:
  stroke
  strokeWidth
  cornerRadius

Card:
  borderColor
  borderWidth
  shadowPreset
```

Do not omit them conditionally.

This stabilizes the renderer contract.

---

# 19. Group Blur — Canonical Decision

GroupLayer is non-renderable but generic animation allows `blur`.

Canonical behavior:

> Group blur propagates to descendants as additional logical blur.

For one visual descendant:

```text
resolvedBlur =
clamp(
  childLocalResolvedBlur
  + sum(all ancestor group resolved blur values),
  0,
  500
)
```

Rules:
- GroupLayer base blur = `0`
- group blur sampled with normal animation rules
- nested group blur is additive
- visual child blur is additive
- final resolved value clamped to `[0,500]`
- GroupLayer itself is not emitted
- this is NOT a composite post-process/staking context

---

# 20. Effect Blur vs Common Blur

Do not conflate common node blur with EffectLayer payload.

For an EffectLayer:
- common `blur` comes from generic layer animation + ancestor group blur
- `effect.blur` for `glow` remains separate effect data

Renderer receives both independently.

---

# 21. Group Blur Test Plan

Update Phase 2 task plan to require tests for:
- no group blur
- group blur only
- child blur only
- nested group blur addition
- group + child blur addition
- clamp to 500
- no resolved group node

Do not implement tests in this docs-only task.

---

# 22. Public Engine `timeMs` Domain

Canonical `timeMs` accepted by:

```text
resolveSceneGraphAtTime()
```

is:

```text
finite number
```

Fractional milliseconds ARE allowed.

Rules:

```text
0 <= timeMs <= totalDurationMs
```

Reject:
- NaN
- Infinity
- -Infinity
- negative
- greater than totalDurationMs

---

# 23. Persisted vs Evaluation Time

Clarify:

- Template Schema persisted timing markers/durations are integer milliseconds.
- Resolved scene starts/durations derived from them are integer milliseconds.
- Public Scene Engine evaluation `timeMs` may be fractional.
- Derived scene-local and playback times may be fractional.

This is intentional.

---

# 24. Global-to-Local Time Formula

Canonical:

```text
sceneLocalTimeMs =
timeMs - activeScene.globalStartMs
```

No rounding.

No floor/ceil.

During transition overlap, calculate independently for both active scenes.

---

# 25. Animation Sampling With Fractional Time

Keyframes remain integer timestamps.

Fractional local evaluation time interpolates normally.

Do NOT round evaluation time before:
- keyframe sampling
- activeRange checks
- typewriter elapsed calculation
- media playback position

---

# 26. ActiveRange With Fractional Time

Canonical:

```text
startMs <= sceneLocalTimeMs <= endMs
```

for layer-level active-range semantics.

Outer scene activity still uses global half-open scene/transition windows and final endpoint rule.

---

# 27. Typewriter With Fractional Time

Use fractional elapsed milliseconds directly.

Visible grapheme count still uses canonical `floor(...)`.

No time rounding before formula.

---

# 28. Video / Audio Playback Time

Resolved `requestedPlaybackMs` MAY be fractional.

Do not round.

Future renderer/media adapter consumes it.

---

# 29. No Public Frame API in Phase 2

Public API remains ONLY:

```text
compileTemplateV1(...)
resolveSceneGraphAtTime(...)
```

Do NOT add public:

```text
resolveFrame()
```

during Phase 2.

Future render/export layer may convert frameIndex/FPS directly to `timeMs` and call the time API.

This avoids frame-rounding semantics inside Template Engine.

---

# 30. Scene Graph `timeMs`

`ResolvedSceneGraphV1.timeMs` stores the exact validated finite number passed to resolution.

No rounding.

---

# 31. Remove Contradictory Integer-Time Wording

Replace statements such as:

```text
all timeline math uses integer milliseconds
```

with:

```text
Persisted template timeline markers and resolved scene boundary markers use integer milliseconds.
Engine evaluation and derived local/playback time values are finite numbers and may be fractional milliseconds.
```

---

# 32. Update Phase 2 Task 1

Task 1 MUST implement, not decide:
- `SCENE_GRAPH_VERSION`
- exact `Matrix2DV1`
- exact `ResolvedSceneGraphV1`
- exact `ResolvedActiveSceneV1`
- strict seven-variant `ResolvedVisualNodeV1`
- common `blur`
- nullable-field policy
- exact result/error foundation

---

# 33. Update Phase 2 Task 2

Task 2 MUST implement:
- font-free `RuntimeInputValueV1`
- `fontSelections` as sole FontInput runtime source
- runtime media refs
- runtime font refs
- engine-owned identifier/SemVer aliases
- unknown/wrong-type behaviors
- application-layer Brand Kit boundary

---

# 34. Update Phase 2 Task 3

Task 3 MUST implement:
- finite public `timeMs`
- fractional milliseconds
- `sceneLocalTimeMs = timeMs - globalStartMs`
- no rounding
- no public frame API

---

# 35. Update Phase 2 Task 4

Task 4 MUST cover:
- fractional evaluation times
- animation interpolation
- common node blur
- group blur sampling values later consumed by Task 6

---

# 36. Update Phase 2 Task 6

Task 6 MUST implement:
- ancestor blur addition
- `[0,500]` clamp
- ancestor transform
- visibility
- active-range propagation
- opacity multiplication
- one-emission flattening
- z-order
- no resolved Group node

---

# 37. Update Phase 2 Acceptance Criteria

Add explicit checklist items:

```text
[ ] ARCHITECTURE Brand Kit ownership matches SCENE_ENGINE
[ ] RuntimeInputValueV1 excludes font
[ ] fontSelections is sole FontInput runtime source
[ ] EngineIdentifierV1 documented
[ ] EngineExactSemVerV1 documented
[ ] Matrix2DV1 exact JSON shape defined
[ ] strict seven-variant ResolvedVisualNodeV1 defined
[ ] common resolved blur always present
[ ] nullable resolved-node field policy fixed
[ ] group blur propagation defined
[ ] nested group blur composition defined
[ ] finite-number timeMs domain defined
[ ] fractional milliseconds allowed
[ ] sceneLocalTimeMs formula defined
[ ] no public frame API in Phase 2
```

---

# 38. Clean Stale Preparation Wording

Remove or rewrite obsolete wording such as:
- "Phase 2 should version it"
- "docs must define this before implementation"
- "recommended" where the decision is now canonical
- "likely"
- competing API alternatives

Use normative language where appropriate:
- MUST
- MUST NOT
- is
- uses

Do not remove genuinely explanatory prose.

---

# 39. Scene Graph Version Wording

Replace preparation wording with:

```text
SCENE_GRAPH_VERSION MUST be "1.0" for Phase 2.
```

---

# 40. Typewriter Wording Cleanup

Remove stale text saying grapheme/cursor behavior still needs definition.

Keep the already-canonical behavior unchanged.

---

# 41. ARCHITECTURE.md Consistency Sweep

After Brand Kit correction, inspect for any wording implying:
- Template Engine owns Brand Kit persistence/inheritance
- renderer recomputes bindings/animations/timeline
- Scene Renderer resolves variants

Correct genuine contradictions only.

Do not rewrite unrelated architecture.

---

# 42. SCENE_ENGINE.md Consistency Sweep

Search for and remove contradictions involving:
- font inside `RuntimeInputValueV1`
- root-level `layers`
- vague Matrix shape
- vague/open resolved node fields
- missing common blur
- unresolved Group blur
- integer-only engine evaluation time
- frame API alternatives
- stale "recommended" choices that are now canonical

---

# 43. PHASE_2_SCENE_ENGINE.md Consistency Sweep

Ensure Tasks 1–11 do not ask implementers to make architectural decisions already settled here.

Tasks should implement canonical decisions, not invent them.

---

# 44. CURRENT_STATE

Update:

```text
docs/plans/CURRENT_STATE.md
```

to documentation-only status:

```text
Current Phase:
Phase 2 — Documentation Preparation

Implementation:
Not started

Latest Review:
Second Phase 2 documentation review found five High, one Medium and one Low finding.
All remaining findings have been addressed in canonical documentation.

Next:
Re-run Phase 2 documentation review.
```

Do not mark Phase 2 implementation started.

---

# 45. docs/index.md

Verify both Phase 2 docs remain correctly marked:

```text
AVAILABLE
```

and Markdown table formatting is still valid.

No status downgrade.

---

# 46. Files Expected To Change

Expected documentation files:

```text
ARCHITECTURE.md
docs/architecture/SCENE_ENGINE.md
docs/plans/PHASE_2_SCENE_ENGINE.md
docs/plans/CURRENT_STATE.md
```

`docs/index.md` only if an actual status/format correction is needed.

Do NOT modify implementation code.

---

# 47. No Code Changes

At completion verify:
- no `.ts/.tsx/.js` implementation source changed
- no tests changed
- no package manifests changed
- no lockfile changed
- no dependency installed
- no migration changed
- Phase 2 implementation not started

Documentation format checks are allowed.

---

# 48. Final Closure Checklist

Confirm:

## High 1 — Brand Kit
CLOSED.

## High 2 — Runtime Font
CLOSED.

## High 3 — Matrix / Node Contract
CLOSED.

## High 4 — Group Blur
CLOSED.

## High 5 — Time Domain
CLOSED.

## Medium — Alias Names
CLOSED.

## Low — Stale Wording
CLOSED.

---

# 49. Implementation Status

Final status MUST remain:

```text
Phase 2 implementation has not started.
```

---

# Completion Report

Report exactly:

## Documents Changed

## Brand Kit Boundary

## Runtime Font Contract

State:
- `inputValues` excludes font
- `fontSelections` is the sole FontInput runtime source

## Engine Aliases

State:
- `EngineIdentifierV1`
- `EngineExactSemVerV1`

## Matrix / Scene Graph Contract

State:
- exact Matrix2DV1 layout
- seven visual-node union
- common blur
- nullable field policy

## Group Blur

State exact additive/clamped behavior.

## Time Domain

State:
- persisted integer ms
- evaluation finite fractional/integer ms
- exact local-time formula
- no public frame API

## Task Plan

Confirm Tasks 1–11 are synchronized.

## Previous Findings

For every second-review finding report:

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

## Code Changes

Confirm none.

## Known Issues

List any remaining canonical ambiguity.

## Final Recommendation

Use exactly one:

**Re-run Phase 2 documentation review.**

or:

**Documentation fixes incomplete. Do not re-run review yet.**

Do not begin Phase 2 implementation.

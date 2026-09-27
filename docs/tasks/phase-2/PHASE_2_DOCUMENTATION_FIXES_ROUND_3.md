# Codex Task — Phase 2 Documentation Fixes Round 3
## Final Canonical Consistency Hardening Before Implementation

This is a DOCUMENTATION-ONLY correction task.

Do NOT:

- write application code
- modify TypeScript/JavaScript source
- modify tests
- install dependencies
- modify package manifests or lockfiles
- modify migrations
- begin Phase 2 implementation
- begin Scene Renderer implementation

The purpose of this task is to close ALL remaining findings from the latest Phase 2 final documentation review and perform a full consistency sweep so implementation does not need to invent missing semantics.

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

Do not load unrelated documentation unless required to resolve a direct contradiction.

---

# Current Review Status

Latest review:

```text
Blocker: 0
High: 4
Medium: 4
Low: 0
```

Remaining findings:

## High

1. Resolved visual nodes do not expose local width/height geometry.
2. Font fallback order conflicts between Template Schema and Scene Engine.
3. ARCHITECTURE says renderer supports GroupLayer while Scene Graph correctly flattens groups.
4. ARCHITECTURE still implies competing Template Engine inputs such as separate Project/User Inputs, FPS/frame and runtime seed.

## Medium

5. Video section incorrectly uses `sourceOffsetMs` instead of Template Schema `startOffsetMs`.
6. Typewriter before-start condition compares scene-local `startMs` with global `timeMs`.
7. Public Scene Graph still permits vague/debug metadata exceptions.
8. `DeclaredThemeTokenName` and `ResolvedVisualNodeTypeV1` aliases are used but undefined.

Every finding must be closed before Phase 2 implementation.

---

# 1. Resolved Local Geometry — Canonical Decision

Every renderable resolved visual node MUST carry its local layout dimensions.

Add to the common resolved visual-node base:

```text
width: number
height: number
```

Canonical rules:

```text
finite
> 0
```

These values are the resolved layer-local dimensions after applicable aspect-variant override resolution.

They correspond to the canonical layer transform dimensions:

```text
transform.width
transform.height
```

---

# 2. Common Resolved Visual Node Base — Final Exact Contract

The canonical base MUST be:

```text
ResolvedVisualNodeBaseV1 {
  sceneId: EngineIdentifierV1
  layerId: EngineIdentifierV1
  type: ResolvedVisualNodeTypeV1
  width: number
  height: number
  worldTransform: Matrix2DV1
  opacity: number
  blur: number
}
```

Constraints:

```text
width  finite > 0
height finite > 0
opacity finite [0,1]
blur    finite [0,500]
```

No renderable node variant may omit `width` or `height`.

---

# 3. Local Bounds Meaning

Define renderer-neutral local geometry exactly:

Before `worldTransform` is applied, every resolved visual node owns the local rectangle:

```text
x ∈ [0, width]
y ∈ [0, height]
```

The public renderer contract is:

```text
local geometry/bounds
+
worldTransform
```

The renderer MUST NOT re-read Template Schema transform width/height to discover node bounds.

---

# 4. Geometry / Matrix Relationship

Clarify:

- `width` / `height` are NOT encoded into `Matrix2DV1`.
- `Matrix2DV1` maps coordinates from the node's local geometry into scene/canvas world coordinates.
- The anchor translation was already incorporated when the Template Engine constructed `worldTransform`.
- Renderer uses the local rectangle and matrix; it does not reconstruct anchor math.

This must be normative.

---

# 5. Text Geometry

For `ResolvedTextNodeV1`:

```text
width
height
```

define the logical text layout box.

Renderer performs glyph/text measurement and overflow handling INSIDE this resolved logical box.

Template Engine does not measure glyphs.

---

# 6. Image / Video / Device Geometry

For image/video/device nodes:

```text
width
height
```

define the local destination box used by the renderer for fit/crop/frame behavior.

Renderer must not recover these dimensions from Template Schema.

---

# 7. Shape / Card / Effect Geometry

For shape/card/effect nodes:

```text
width
height
```

define the local visual bounds before the world transform.

This resolves the previous renderer-contract gap.

---

# 8. Phase 2 Task 1 Geometry Requirement

Update `PHASE_2_SCENE_ENGINE.md`.

Task 1 MUST explicitly implement:

- `width`
- `height`

in common resolved visual node contracts.

Task 1 acceptance tests must verify:

- finite positive dimensions
- dimensions come from resolved transform/aspect state
- renderer contract does not require Template Schema lookup for bounds

---

# 9. Phase 2 Acceptance Criteria — Geometry

Add:

```text
[ ] every renderable resolved node carries finite positive width/height
[ ] local rectangle semantics are documented
[ ] Matrix2DV1 does not hide/replace local bounds
[ ] renderer can determine visual bounds without re-reading TemplateV1
```

---

# 10. Font Resolution — One Canonical Order

Synchronize:

```text
docs/architecture/TEMPLATE_SCHEMA_V1.md
docs/architecture/SCENE_ENGINE.md
docs/plans/PHASE_2_SCENE_ENGINE.md
```

Use ONE exact final font-resolution order.

For every TextLayer:

```text
1. If layer.fontInputId exists and runtimeContext.fontSelections contains
   a valid selection for that FontInput:
   use the runtime font selection.

2. Else if layer.fontInputId exists and the referenced FontInputV1 has
   defaultValue:
   resolve that declared template font dependency and use it.

3. Else:
   use layer.fontDependencyId.

4. If layer.fontDependencyId cannot resolve to its already-validated
   declared font dependency:
   this is an engine invariant violation because TemplateV1 semantic
   validation should already have guaranteed it.
```

`fontDependencyId` is ALWAYS the stable final fallback.

---

# 11. FontInput `required` — Engine Meaning

To eliminate ambiguity, define:

For Scene Engine rendering:

> `FontInputV1.required` does NOT remove the TextLayer's mandatory `fontDependencyId` fallback.

A TextLayer with `fontInputId` MUST remain renderable through:

```text
runtime selection
→ FontInput default
→ TextLayer fontDependencyId
```

even when that FontInput is marked `required`.

The `required` flag remains useful to project/editor completeness UX, but the Template Engine's deterministic render fallback is `fontDependencyId`.

This rule MUST be reflected consistently in Template Schema documentation and Scene Engine documentation.

---

# 12. Missing Font Runtime Selection

Do NOT return:

```text
missing_required_runtime_input
```

merely because a referenced FontInput has no runtime `fontSelections` value, as long as the above fallback chain resolves.

Only fail if the engine cannot resolve any font identity, which should indicate an invariant violation for a valid `TemplateV1`.

---

# 13. Unreferenced Required FontInput

A required FontInput that is not referenced by any TextLayer MUST NOT independently make Scene Engine compilation fail.

Scene Engine resolves values required by actual template rendering.

Project/editor completeness validation may enforce form-completion policy outside the engine.

This prevents declared-but-unused required FontInput from conflicting with deterministic rendering.

---

# 14. General Required Inputs — Preserve Existing Rules

The font-specific fallback above is a documented special case because every TextLayer already contains a mandatory stable font fallback.

For non-font inputs:

- runtime value
- template default where defined
- unresolved required/render-referenced value → structured engine error

Do not weaken other input semantics.

---

# 15. Font Contract Consistency Sweep

Search both canonical documents and the Phase 2 plan for conflicting statements such as:

```text
required FontInput missing always errors
fontDependencyId used only when fontInputId absent
```

Remove or rewrite them to the canonical order above.

No two font-resolution algorithms may remain.

---

# 16. Architecture Renderer Boundary — Remove Group

Update:

```text
ARCHITECTURE.md
```

Canonical renderer-visible resolved visual node types are exactly:

```text
text
image
video
shape
device
card
effect
```

Renderer does NOT receive or support a `group` render node.

---

# 17. Group Ownership

Canonical architecture wording:

```text
Template Schema GroupLayer
        ↓
Template Engine
        ↓
transform / visibility / active-range / opacity / blur propagation
        ↓
flattened resolved visual nodes
        ↓
Scene Renderer
```

Group traversal/flattening is entirely Template Engine responsibility.

Scene Renderer MUST NOT traverse Template Schema group graphs.

---

# 18. Renderer Package Documentation

Where `ARCHITECTURE.md` lists renderer layer support, replace any eight-layer list containing `group` with:

```text
seven renderable Scene Graph node variants
```

and explicitly state:

```text
GroupLayer is flattened by Template Engine and is not a renderer node.
```

---

# 19. Phase 3 Boundary Preservation

Do not add a GroupNode placeholder "for future use".

Phase 3 renderer must consume the exact seven-node union.

---

# 20. Canonical Template Engine Inputs — Architecture Alignment

Update `ARCHITECTURE.md`.

Canonical compile inputs:

```text
TemplateV1
TemplateRuntimeContextV1
```

Canonical resolution inputs:

```text
CompiledTemplateV1
timeMs
```

There are NO additional competing public Template Engine inputs such as:

```text
raw Project/User Inputs object
raw Brand Kit
FPS
frameIndex
runtime random seed
```

---

# 21. Project/User Inputs Wording

If `ARCHITECTURE.md` says:

```text
Template + Project/User Inputs + Brand Kit + ...
```

replace with the canonical boundary:

```text
TemplateV1 + TemplateRuntimeContextV1
```

Explain that Application/Project Layer already converts project/user state and Brand Kit state into `TemplateRuntimeContextV1`.

---

# 22. FPS / Frame Boundary

Remove FPS/frame as Template Engine public inputs.

Canonical:

```text
Phase 2 Template Engine accepts logical timeMs only.
```

Future renderer/export layer may calculate:

```text
frameIndex + FPS
→ logical timeMs
→ resolveSceneGraphAtTime()
```

No public `resolveFrame()` in Phase 2.

---

# 23. Seed Boundary

Template Engine does NOT accept a runtime random seed.

Determinism comes from:

- canonical TemplateV1
- runtime context
- logical `timeMs`
- persisted effect values such as `grain.seed`

If grain/effect randomness is needed, use the persisted Template Schema seed.

Remove architecture wording implying an independent runtime seed input.

---

# 24. Determinism Inputs — Final Canonical Statement

Canonical deterministic resolution identity:

```text
TemplateV1
+
TemplateRuntimeContextV1
+
timeMs
=
ResolvedSceneGraphV1
```

For compiled flow:

```text
compileTemplateV1(TemplateV1 + TemplateRuntimeContextV1)
→ CompiledTemplateV1

resolveSceneGraphAtTime(CompiledTemplateV1 + timeMs)
→ ResolvedSceneGraphV1
```

No hidden inputs.

---

# 25. Architecture Determinism Section

Update any architecture determinism section listing:

- FPS
- frame
- seed

as engine inputs.

Persisted `grain.seed` is template data, not an extra engine argument.

---

# 26. Video Playback Field Name — Canonical Fix

Template Schema VideoLayer field is:

```text
startOffsetMs
```

Scene Engine documentation MUST use:

```text
startOffsetMs
```

for video.

Do NOT use:

```text
sourceOffsetMs
```

for video.

---

# 27. Video Playback Formula — Final

Canonical video formula:

```text
layerStartMs =
activeRange.startMs ?? 0

requestedPlaybackMs =
startOffsetMs
+
max(
  0,
  sceneLocalTimeMs - layerStartMs
)
```

`requestedPlaybackMs` may be fractional.

No modulo is applied by Template Engine.

---

# 28. Audio Field Name Remains Different

AudioTrack correctly uses:

```text
sourceOffsetMs
```

Do NOT rename audio to `startOffsetMs`.

Perform a terminology sweep so:

```text
VideoLayer → startOffsetMs
AudioTrack → sourceOffsetMs
```

are consistently distinct.

---

# 29. Typewriter Time Coordinate — Canonical Fix

All typewriter timing uses scene-local:

```text
localTimeMs
```

Never compare Template Schema `textReveal.startMs` directly against global engine `timeMs`.

---

# 30. Typewriter Before-Start Rule — Final

Canonical:

```text
if localTimeMs < textReveal.startMs:
  visibleText = ""
  cursorVisible = false
```

After start:

```text
elapsedMs =
localTimeMs - textReveal.startMs
```

All grapheme/cursor formulas use this scene-local elapsed value.

---

# 31. Typewriter Documentation Sweep

Search for all typewriter uses of:

```text
timeMs
```

Where they refer to layer reveal timing, replace with:

```text
localTimeMs
```

unless the passage explicitly means the global engine input before local conversion.

No mixed coordinate formula may remain.

---

# 32. Public Scene Graph Debug Metadata — Canonical Decision

Public:

```text
ResolvedSceneGraphV1
```

and all public resolved node variants contain ONLY the exact documented contract fields.

There is NO:

```text
debug
metadata
editorMetadata
locked
rawTemplateData
unresolvedBindings
```

extension field in the public Scene Graph V1 contract.

---

# 33. `locked` Boundary

Template Schema `locked` is editor-only authoring state.

It does NOT affect resolved visual output and MUST NOT appear in public `ResolvedVisualNodeV1`.

Remove wording such as:

```text
may preserve locked in debug metadata
```

from public Scene Graph documentation.

---

# 34. Internal Diagnostics Boundary

Template Engine implementation MAY internally use diagnostics/logging structures.

However:

- they are not part of `ResolvedSceneGraphV1`
- they are not part of any public resolved-node contract
- they are not serialized as renderer input
- they are not a public Phase 2 API guarantee

Do not define an open-ended public diagnostics object.

---

# 35. Unresolved Data Boundary

Public Scene Graph MUST NOT contain:

- Template Schema `ValueSource`
- unresolved input IDs
- unresolved theme tokens
- animation tracks/keyframes
- group graph
- editor `locked`
- arbitrary debug metadata

This must be explicit.

---

# 36. `DeclaredThemeTokenNameV1` — Exact Alias

Define engine-owned conceptual alias:

```text
DeclaredThemeTokenNameV1 = string
```

Validation rule:

> The string MUST satisfy Template Schema theme-token identifier rules AND MUST be a key present in the active `TemplateV1.themeTokens` map.

This is not merely a lexical identifier.

It represents an actually declared template token.

---

# 37. Theme Override Contract

Use:

```text
themeOverrides:
Record<DeclaredThemeTokenNameV1, "#RRGGBB">
```

Conceptually.

Runtime validation MUST reject:

- lexical invalid token name
- token not declared in template
- invalid color

Do not require a new Template Schema public type export.

---

# 38. `ResolvedVisualNodeTypeV1` — Exact Alias

Define:

```text
ResolvedVisualNodeTypeV1 =
  | "text"
  | "image"
  | "video"
  | "shape"
  | "device"
  | "card"
  | "effect"
```

No `group`.

No `audio`.

No future/custom value.

---

# 39. Alias Ownership

Both:

```text
DeclaredThemeTokenNameV1
ResolvedVisualNodeTypeV1
```

are Template Engine-owned types.

Do not imply they are exported from Template Schema unless they actually are.

---

# 40. Phase 2 Task 1 Update

Task 1 MUST explicitly implement:

```text
ResolvedVisualNodeBaseV1.width
ResolvedVisualNodeBaseV1.height
DeclaredThemeTokenNameV1 if required by public contracts
ResolvedVisualNodeTypeV1
```

plus previously defined matrix/node contracts.

No implementer decision left.

---

# 41. Phase 2 Task 2 Update

Task 2 MUST implement the exact font fallback chain:

```text
runtime fontSelections
→ FontInput default dependency
→ TextLayer fontDependencyId
```

No missing-font error before the stable TextLayer fallback is attempted.

Task 2 must also preserve the font-free `inputValues` rule.

---

# 42. Phase 2 Task 5 Update

Task 5 MUST use:

```text
localTimeMs
```

for all typewriter comparisons.

Add planned test:

```text
scene globalStartMs > 0
global time converted to local time
typewriter start evaluated correctly
```

This catches the exact global/local regression.

---

# 43. Phase 2 Media Test Plan

Add planned tests:

```text
video startOffsetMs is applied
audio sourceOffsetMs is applied
field names are not interchanged
fractional local time produces fractional requestedPlaybackMs
```

---

# 44. Phase 2 Task 10 Hardening Plan

Task 10 MUST include public-contract assertions proving:

- no `group` resolved node
- no public `locked`
- no public debug metadata
- every visual node has width/height
- no FPS/frame/runtime seed input appears in public Template Engine API
- video uses startOffsetMs semantics
- typewriter uses local time

---

# 45. Phase 2 Acceptance Criteria — Add Missing Items

Add:

```text
[ ] every resolved visual node has finite positive width/height
[ ] renderer does not re-read TemplateV1 for local bounds
[ ] font resolution order is runtime selection → FontInput default → TextLayer fallback
[ ] required FontInput does not eliminate stable TextLayer fallback
[ ] renderer receives exactly seven visual node types
[ ] GroupLayer is flattened entirely by Template Engine
[ ] Template Engine public inputs are only TemplateV1 + TemplateRuntimeContextV1 + timeMs through compile/resolve flow
[ ] FPS/frame conversion is outside Phase 2 Template Engine
[ ] no runtime random seed input exists
[ ] VideoLayer uses startOffsetMs
[ ] AudioTrack uses sourceOffsetMs
[ ] typewriter reveal uses scene-local time
[ ] public Scene Graph contains no debug/editor metadata
[ ] DeclaredThemeTokenNameV1 is defined
[ ] ResolvedVisualNodeTypeV1 is defined
```

---

# 46. TEMPLATE_SCHEMA_V1.md Change Scope

Modify `TEMPLATE_SCHEMA_V1.md` ONLY where needed to remove the font fallback contradiction.

Do NOT change unrelated Phase 1 schema semantics.

The expected clarification is:

> `fontDependencyId` is the stable final rendering fallback even when `fontInputId` exists.

FontInput runtime/project selection remains an override opportunity, not a mechanism that invalidates the fallback.

Do not reopen Phase 1 structure.

---

# 47. ARCHITECTURE.md Consistency Sweep

Search all relevant architecture sections for:

```text
group renderer support
raw Brand Kit input
Project/User Inputs as separate engine argument
FPS engine input
frameIndex engine input
runtime seed engine input
renderer animation resolution
renderer variant resolution
```

Correct every genuine contradiction with canonical Scene Engine docs.

Do not rewrite unrelated architecture.

---

# 48. SCENE_ENGINE.md Consistency Sweep

Search for remaining contradictions involving:

```text
missing width/height
font fallback
group renderer node
sourceOffsetMs on video
global timeMs in typewriter layer logic
public debug metadata
undefined aliases
FPS/frame API
runtime seed
```

No contradictory sentence may remain.

---

# 49. PHASE_2_SCENE_ENGINE.md Consistency Sweep

Every task must implement canonical semantics rather than decide them.

Ensure no task text still says:

```text
choose
decide
recommended
may use
```

for one of the fixed items above.

Explanatory flexibility unrelated to canonical behavior is allowed.

---

# 50. docs/index.md

Verify Phase 2 docs remain:

```text
AVAILABLE
```

with valid table formatting.

No change is necessary if already correct.

---

# 51. CURRENT_STATE.md

Update documentation-only status:

```text
Current Phase:
Phase 2 — Documentation Preparation

Implementation:
Not started

Latest Review:
Final Phase 2 documentation review found four High and four Medium findings.
All remaining findings have been addressed in canonical documentation.

Next:
Re-run final Phase 2 documentation review.
```

Do not mark implementation started.

---

# 52. Allowed Files To Change

Expected:

```text
ARCHITECTURE.md
docs/architecture/TEMPLATE_SCHEMA_V1.md
docs/architecture/SCENE_ENGINE.md
docs/plans/PHASE_2_SCENE_ENGINE.md
docs/plans/CURRENT_STATE.md
```

`docs/index.md` only if a genuine correction is necessary.

Do NOT change implementation code.

---

# 53. No Code / Test / Dependency Changes

At completion verify:

```text
no source code changed
no test code changed
no package manifest changed
no lockfile changed
no dependency installed
no migration changed
Phase 2 implementation has not started
```

Documentation formatting checks are allowed.

---

# 54. Final Pre-Review Consistency Matrix

Before completing, explicitly re-check all remaining findings:

## High 1 — Resolved Geometry

Expected final truth:

```text
every resolved visual node has width + height
local rectangle [0,width] × [0,height]
worldTransform maps local geometry to scene space
renderer does not re-read TemplateV1 for bounds
```

## High 2 — Font Fallback

Expected:

```text
runtime font selection
→ FontInput default dependency
→ TextLayer fontDependencyId
```

No conflicting required-font behavior.

## High 3 — Renderer / Group

Expected:

```text
renderer union = 7 visual node types
group flattened by engine
renderer never traverses groups
```

## High 4 — Engine Inputs

Expected:

```text
compile: TemplateV1 + TemplateRuntimeContextV1
resolve: CompiledTemplateV1 + timeMs
```

No FPS/frame/raw Brand Kit/raw Project Input/runtime seed argument.

## Medium 1 — Video Offset

Expected:

```text
VideoLayer.startOffsetMs
AudioTrack.sourceOffsetMs
```

## Medium 2 — Typewriter

Expected:

```text
localTimeMs < startMs
elapsed = localTimeMs - startMs
```

## Medium 3 — Debug Metadata

Expected:

```text
public Scene Graph has no debug/editor metadata extension
```

## Medium 4 — Aliases

Expected:

```text
DeclaredThemeTokenNameV1 defined
ResolvedVisualNodeTypeV1 defined
```

---

# 55. Implementation Status

The final status MUST remain exactly:

```text
Phase 2 implementation has not started.
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

## Resolved Geometry

State exact width/height/local-bounds contract.

## Font Resolution

State exact fallback order.

## Renderer / Group Boundary

Confirm seven renderer node types and engine flattening.

## Engine Inputs

Confirm exact compile/resolve inputs and excluded FPS/frame/seed/raw Brand Kit inputs.

## Video / Audio Offset Names

State exact field names and formulas.

## Typewriter Time

Confirm scene-local formula.

## Public Scene Graph Boundary

Confirm no debug/editor/unresolved metadata.

## Engine Aliases

Define:
- `DeclaredThemeTokenNameV1`
- `ResolvedVisualNodeTypeV1`

## Task Plan

Confirm Tasks 1–11 are synchronized.

## Previous Findings

Report all eight latest findings as:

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

**Re-run final Phase 2 documentation review.**

or:

**Documentation fixes incomplete. Do not re-run review yet.**

Do not begin Phase 2 implementation.

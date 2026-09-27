# Codex Task — Phase 3 Independent Documentation Review
## Scene Renderer V1 Pre-Implementation Gate

Phase 3 implementation has NOT started.

Current renderer documentation exists:

```text
docs/architecture/SCENE_RENDERER.md
docs/plans/PHASE_3_SCENE_RENDERER.md
```

Pre-Phase-3 Scene Graph amendment state:

```text
SCENE_GRAPH_VERSION = "1.1"
```

Previously identified renderer documentation blockers:

```text
B1 — Text lineHeight semantics
B2 — Device prepared geometry
B3 — Device video playback state
```

were reported as CLOSED.

This task performs an INDEPENDENT documentation review.

Do NOT implement Scene Renderer code.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `docs/plans/PHASE_2_COMPLETION_AUDIT.md`
5. `ARCHITECTURE.md`
6. `docs/architecture/TEMPLATE_SCHEMA_V1.md`
7. `docs/architecture/SCENE_ENGINE.md`
8. `docs/architecture/SCENE_RENDERER.md`
9. `docs/plans/PHASE_3_SCENE_RENDERER.md`
10. `packages/template-engine/src/index.ts`
11. only Template Engine public Scene Graph/runtime contracts needed to verify renderer docs
12. current `packages/scene-renderer` workspace marker/package metadata only

Do not load unrelated billing, DB, storage, queue, admin, SEO or deployment documentation.

---

# 1. Review Goal

Determine whether Phase 3 Scene Renderer implementation may begin safely.

Do NOT assume the new renderer documentation is correct.

Audit the CURRENT repository documentation itself.

Approval requires:

```text
Blocker = 0
High = 0
```

AND no semantic Medium affecting:

- renderer API
- Canvas coordinate behavior
- text layout
- image/video/device rendering
- resource provider
- transition compositor
- errors
- determinism
- security
- browser/resource ownership
- testing strategy
- task ownership

Editorial Low findings may remain only if they do not affect implementation semantics.

---

# 2. No File Changes

This review MUST NOT modify any file.

Do NOT:

- fix docs
- format docs
- write source code
- write tests
- add dependencies
- modify package manifests
- modify lockfile
- begin Phase 3 Task 1

Review only.

---

# 3. Document Status

Verify:

```text
docs/architecture/SCENE_RENDERER.md
docs/plans/PHASE_3_SCENE_RENDERER.md
```

exist.

Verify `docs/index.md` marks both:

```text
AVAILABLE
```

and required before:

```text
Phase 3 implementation
```

or repository-equivalent wording.

Verify `CURRENT_STATE.md` says:

```text
Phase 3 — Documentation Preparation
Phase 3 implementation: Not started
```

and Phase 2 remains Complete.

---

# 4. Scene Graph Version

Verify renderer docs consistently require:

```text
SCENE_GRAPH_VERSION = "1.1"
```

Check:

- SCENE_ENGINE.md
- SCENE_RENDERER.md
- Phase 3 plan
- Phase 2 amendment

No active canonical doc may still tell renderer to consume 1.0.

Historical references inside the Phase 2 amendment are allowed only when clearly historical.

---

# 5. Dependency Boundary

Canonical dependency direction MUST be:

```text
template-schema
→ template-engine
→ scene-renderer
```

Verify renderer docs do NOT require direct Template Schema semantic interpretation.

Renderer should consume:

```text
ResolvedSceneGraphV1
```

only.

Any requirement for renderer to read:

```text
TemplateV1
TemplateRuntimeContextV1
CompiledTemplateV1 internals
```

is High or Blocker.

---

# 6. No Engine Semantic Recompute

Verify renderer docs explicitly prohibit recomputing:

- runtime input/default resolution
- theme
- font fallback
- aspect selection
- duration selection
- active scenes
- sceneLocalTime
- animation
- easing
- activeRange
- typewriter
- group traversal
- group transforms
- group opacity
- group blur
- z-order
- transition progress
- video requested playback
- Device screen playback
- audio fade/gain

Renderer consumes resolved state only.

---

# 7. Browser Backend Decision

Verify V1 backend is exactly:

```text
Canvas 2D
```

and not ambiguous between:

- Canvas 2D
- SVG
- DOM
- WebGL
- Pixi
- Three.js

No competing backend choice may remain for Phase 3 V1.

---

# 8. Framework Boundary

Verify `scene-renderer` is framework-agnostic.

No required dependency on:

```text
React
ReactDOM
Next
```

App/UI wrappers belong outside renderer core.

---

# 9. Public Renderer API

Verify ONE canonical public operational API family is defined.

Expected concept:

```text
renderSceneGraphToCanvasV1(...)
```

Audit exact:

- input object fields
- graph type
- render target type
- resource provider type
- surface factory/cancellation if applicable
- async vs sync behavior
- return/result type

No competing alternative such as:

```text
renderFrame()
createRenderer()
drawScene()
renderToCanvas()
```

may remain unresolved.

---

# 10. Async Decision

Verify whether public render API is:

```text
async
```

or synchronous.

It MUST be one exact choice.

If resources are provider-prepared asynchronously, document exact await boundary.

No "may be async".

---

# 11. Cancellation

Verify Phase 3 V1 cancellation decision is exact:

- supported with `AbortSignal`, including error behavior

OR

- explicitly excluded from V1

No unresolved recommendation.

---

# 12. Render Target Ownership

Verify exact target contract:

- caller-provided canvas
- caller-provided CanvasRenderingContext2D
- renderer-created canvas

Only one canonical public model should be selected.

If target canvas and context are both accepted, rules must be exact.

---

# 13. Target Dimension Validation

Verify exact behavior if target backing dimensions differ from:

```text
graph.canvas.width
graph.canvas.height
```

No silent DPR or implicit scaling unless explicitly canonical.

---

# 14. Device Pixel Ratio Boundary

Verify renderer does NOT silently apply:

```text
devicePixelRatio
```

unless docs explicitly define it.

Preview CSS scaling/export scaling belong outside core renderer.

---

# 15. Canvas Clear Behavior

Verify exact pre-frame rule.

Expected canonical decision:

```text
clear full target to transparent
```

No implicit black/white/background color.

---

# 16. Canvas State Isolation

Verify every node/scene/transition draw has deterministic Canvas state isolation.

Documented state must cover:

- transform
- globalAlpha
- filter
- clipping
- compositing
- text settings

No state leakage.

---

# 17. Matrix Mapping

Verify exact mapping:

```text
Matrix2DV1
→ Canvas 2D setTransform(a,b,c,d,tx,ty)
```

or mathematically equivalent.

Renderer MUST NOT reconstruct anchor/group math.

---

# 18. Common Blur Mapping

Verify exact Canvas 2D mapping of:

```text
node.blur
```

Check:

- logical px unit
- zero behavior
- filter string
- interaction with per-node save/restore

No ambiguity.

---

# 19. Opacity Mapping

Verify exact:

```text
node.opacity
→ Canvas global alpha
```

Opacity 0 MUST NOT be treated as structurally absent.

---

# 20. Draw Order

Verify renderer uses:

```text
activeScene.layers[]
```

in array order.

It MUST NOT re-sort by zIndex/ID/type.

Engine already resolved ordering.

---

# 21. Scene Surface Strategy

Verify transition architecture defines isolated scene surfaces exactly.

Expected:

```text
one offscreen/full-size surface per active scene
```

Maximum current active scenes:

```text
2
```

No per-template-scene surface allocation.

---

# 22. Surface Factory

Verify exact abstraction for temporary Canvas 2D surfaces.

Review:

- creation API
- width/height behavior
- context acquisition
- ownership
- disposal/reuse
- failure behavior

No unresolved assumption about OffscreenCanvas availability.

---

# 23. One-Scene Composition

Verify exact final compositing when:

```text
transition = null
activeScenes.length = 1
```

No implicit transform/alpha.

---

# 24. Two-Scene Composition

Verify exact use of canonical active scene order:

```text
[from, to]
```

Do not infer by IDs.

---

# 25. Transition Progress Source

Verify visual compositor uses documented:

```text
easedProgress
```

or exact raw/eased combination per transition.

Renderer MUST NOT run easing.

---

# 26. Fade Transition

Verify exact formulas:

```text
fromAlpha
toAlpha
```

and draw order.

No implementation-defined blend.

---

# 27. Slide Transition

Verify exact:

- direction
- stationary/moving scene
- translation formula
- alpha behavior

Must differ clearly from push.

---

# 28. Push Transition

Verify exact from/to translation formulas and direction.

---

# 29. Wipe Transition

Verify exact:

- reveal direction
- clip origin
- clip width
- alpha behavior
- compositing order

---

# 30. Zoom Transition

Verify exact numeric constants and formulas.

No wording such as:

```text
slightly zoom
small zoom
```

without a number.

---

# 31. Blur Transition

Verify exact maximum blur constant and formulas.

No implementation-defined blur amount.

---

# 32. Transition Endpoint Semantics

Renderer docs must understand engine transition is half-open.

Renderer cannot depend on receiving progress 1.

At exact transition end:

```text
transition = null
destination scene only
```

---

# 33. Text `lineHeight`

Re-check B1 closure.

Verify exact canonical:

```text
lineHeight is dimensionless multiplier
lineAdvancePx = fontSize * lineHeight
```

and exact text-block vertical geometry.

No competing px interpretation.

---

# 34. Font Metrics

Verify exact Canvas metric requirements:

```text
actualBoundingBoxAscent
actualBoundingBoxDescent
```

or other canonical values.

Define exact behavior when unavailable.

No silent magic ratio.

---

# 35. Text Hard Breaks

Verify exact handling of:

```text
\n
```

including empty lines/consecutive newlines.

No browser DOM behavior dependency.

---

# 36. Text Soft Wrapping

Verify exact tokenization/wrapping algorithm.

Check:

- whitespace handling
- leading/trailing spaces
- multiple spaces
- tabs if allowed
- word fit decisions

No vague "wrap naturally".

---

# 37. Long Token Fallback

Verify exact fallback:

```text
grapheme-cluster breaking
```

using canonical segmentation.

No code-unit splitting.

---

# 38. Grapheme Segmentation

Verify exact:

```text
Intl.Segmenter("und", { granularity: "grapheme" })
```

for renderer-managed layout decisions.

No locale-based variation.

---

# 39. Letter Spacing

Verify exact manual letter-spacing algorithm.

Do not rely on browser `ctx.letterSpacing` unless browser baseline explicitly guarantees it.

Audit:

- measurement
- draw positioning
- last grapheme spacing behavior

---

# 40. Text Measurement

Verify exact width computation from:

```text
measureText
+
letter spacing
```

No DOM measurement.

---

# 41. Horizontal Alignment

Verify exact line X position for:

```text
left
center
right
```

---

# 42. Vertical Alignment

Verify exact:

```text
top
middle
bottom
```

using canonical text block height.

---

# 43. `maxLines`

Verify exact behavior:

- null
- positive count
- interaction with wrap
- interaction with overflow modes

No ambiguous "limit lines".

---

# 44. Clip Overflow

Verify exact clip rectangle and drawing behavior.

Does clipping occur at node local rectangle?

Must be explicit.

---

# 45. Ellipsis

Verify exact canonical ellipsis:

```text
…
```

and truncation algorithm.

Audit edge case:

```text
ellipsis itself does not fit
```

Must have exact behavior.

---

# 46. Shrink

Verify exact algorithm.

Review:

- starting font size
- minimum when `minFontSize` is null
- search precision
- width/height/maxLines fitting
- fallback if minimum still does not fit

No unresolved recommendation.

---

# 47. Text Cursor Visual

Verify exact Phase 3 V1 decision.

If renderer draws caret:

audit exact:

- width
- height
- color
- x/y placement
- multiline placement
- line-height interaction
- clipping

If renderer intentionally does not draw cursor despite `cursorVisible`, verify docs justify and contract remains useful.

No ambiguity.

---

# 48. Image Fit

Verify exact formulas for:

```text
cover
contain
fill
```

using source intrinsic dimensions and node local box.

No CSS dependency.

---

# 49. Image Mask

Verify every actual `ResolvedImageMaskV1` variant has exact Canvas path semantics.

No undeclared renderer-only mask.

---

# 50. Image borderRadius + mask

Verify exact precedence/composition when both are non-null.

No unresolved order.

---

# 51. Video Fit

Verify exact fit behavior matches image fit where intended.

No separate undocumented algorithm.

---

# 52. Video Frame Provider Boundary

Verify renderer sends already-resolved:

```text
requestedPlaybackMs
loop
muted
```

to provider/media handle logic.

No modulo/timing recomputation.

---

# 53. Video Unavailable Frame

Verify exact renderer error behavior if requested frame is unavailable/not ready.

No stale previous frame silently drawn.

---

# 54. Device Geometry

Re-check B2 closure.

Verify exact:

```text
PreparedDeviceAssetV1
PreparedDeviceScreenGeometryV1
```

fields and validation.

No conceptual fields.

---

# 55. Device Ratio Meaning

Verify geometry ratios are relative to:

```text
Device node local rectangle
```

not frame intrinsic raster dimensions.

---

# 56. Device Screen Rect Formula

Verify exact local formulas for:

```text
x
y
width
height
cornerRadius
```

No ambiguity.

---

# 57. Device Frame Draw

Verify exact:

- screen clip
- content draw
- clip restore
- frame overlay
- frame destination box

---

# 58. Device Video Playback

Re-check B3 closure.

Verify renderer consumes:

```text
screenPlayback
```

and never recomputes:

- activeRange offset
- local time
- loop
- muted
- requested playback

---

# 59. Device Image Rule

Verify:

```text
image screen → screenPlayback = null
```

and renderer treats that as image path only.

---

# 60. Device Video Rule

Verify:

```text
video screen → screenPlayback != null
```

with Scene Graph 1.1.

---

# 61. Device Audio Invalid

Verify renderer docs assume/validate audio screen source as invalid.

No audio rendering inside Device.

---

# 62. Shape Rectangle

Verify exact local geometry, fill, stroke and corner radius.

---

# 63. Shape Ellipse

Verify exact center/radii.

---

# 64. Shape Line

Verify exact endpoint convention within local width/height box.

No ambiguity about orientation.

---

# 65. Card Draw Order

Verify exact:

```text
shadow
background
border
```

or other canonical order.

---

# 66. Shadow Presets

Verify exact numeric Canvas parameters for:

```text
none
sm
md
lg
glow
```

No "subtle/medium/large" qualitative-only values.

---

# 67. Effect Glow

Verify exact draw semantics and relation to common node blur.

No double-counting.

---

# 68. Effect Grain

Verify exact deterministic PRNG algorithm.

Must name/formalize it.

No `Math.random()`.

Review:

- seed input
- output distribution/operation
- pixel density/spacing
- opacity/intensity semantics

No conceptual grain.

---

# 69. Dot Pattern

Verify exact spacing/radius/offset/color semantics from current resolved effect fields.

No hidden constants unless documented.

---

# 70. Grid Pattern

Verify exact line spacing/width/color/origin semantics.

No hidden constants.

---

# 71. Error Contract

Verify exact Scene Renderer public error type and stable codes.

Audit every code against actual failure categories.

No unresolved "examples".

---

# 72. Renderer Result Contract

Verify exact success/failure union.

No competing throw-vs-result behavior for expected failures.

---

# 73. Provider Error Mapping

Verify provider errors cannot escape raw.

Exact mapping to renderer error codes must exist.

No private URLs/tokens/stacks.

---

# 74. Invalid Scene Graph

Verify exact public behavior:

```text
malformed graph → fail before partial rendering
```

No partial draw.

---

# 75. Unsupported Environment

Verify exact capability checks/error for missing:

- Canvas 2D
- required Canvas APIs
- required font metrics
- filter support if mandatory
- any chosen browser feature

No silent degraded rendering unless documented.

---

# 76. Resource Provider API

Verify exact provider interface signatures for:

- image
- video
- font
- device

Review:

- inputs
- outputs
- async
- AbortSignal if used
- result/error contract
- ownership/lifetime

No conceptual placeholder.

---

# 77. Prepared Image Handle

Verify exact handle expectations and Canvas draw compatibility.

No URL-based renderer assumption.

---

# 78. Prepared Video Handle

Verify exact frame acquisition semantics.

Does provider return a frame drawable for requested time, or a persistent video handle with exact API?

One model must be chosen.

---

# 79. Prepared Font Handle

Verify exact renderer-facing prepared font identity.

No automatic `fontId → CSS family`.

Font readiness behavior must be exact.

---

# 80. Prepared Device Handle

Verify exact frame drawable + screen geometry and ownership.

---

# 81. Resource Lifetime

Verify exact caller/provider/renderer ownership for all persistent and temporary resources.

No double-dispose ambiguity.

---

# 82. Surface Lifetime

Verify temporary scene surfaces are:

- allocated per render or bounded pool
- cleared
- not leaked

Exact V1 ownership.

---

# 83. Cancellation Semantics

If AbortSignal is supported, verify:

- when checked
- provider propagation
- renderer error code
- target partial-draw guarantee/behavior

No ambiguity.

---

# 84. Audio Boundary

Verify visual renderer explicitly does NOT play/mix:

```text
graph.audio
```

No hidden Web Audio work.

---

# 85. Preview Controller Boundary

Verify renderer has no clock/scheduler.

Expected conceptual flow:

```text
controller time
→ template-engine resolve
→ scene-renderer render
```

---

# 86. Export Boundary

Verify Phase 3 does not implement:

- frame scheduler
- Headless Chromium orchestration
- FFmpeg
- export queue

Only renderer core.

---

# 87. Preview / Export Parity

Verify future preview and Headless Chromium export use SAME renderer implementation.

No alternate export renderer semantics.

---

# 88. Security — No Executable Content

Verify hard prohibition on:

```text
eval
Function constructor
innerHTML for text
raw SVG DOM injection
template-controlled dynamic import
remote script
```

---

# 89. Device/SVG Safety

Verify prepared device assets cannot require renderer to insert raw untrusted SVG markup.

Prepared drawable/sanitized/rasterized boundary must be exact.

---

# 90. Tainted Canvas

Verify provider ownership of origin-clean/CORS-safe drawables.

Define renderer failure behavior where taint/exportability cannot be guaranteed/detected.

No private URL leakage.

---

# 91. Deterministic Grain / Randomness

Verify no renderer path uses:

```text
Math.random()
```

or current time.

Only persisted deterministic seed.

---

# 92. Device Pixel Ratio Determinism

Verify DPR is outside renderer core.

No environment-dependent raster size.

---

# 93. Locale Determinism

Verify renderer layout does not use ambient locale for segmentation/formatting.

---

# 94. Visual Regression Strategy

Verify exact testing stack is implementation-ready:

1. unit math/layout tests
2. Canvas command/state tests
3. browser integration tests
4. pinned-browser golden/pixel snapshot tests

No "manual screenshot review" as sole gate.

---

# 95. Golden Font Policy

Verify pinned self-hosted/free test font and deterministic browser environment are required for text snapshots.

No system-font dependency.

---

# 96. Golden Resource Fixtures

Verify deterministic image/video/device fixture policy.

No network in golden tests.

---

# 97. Snapshot Update Policy

Verify golden changes require explicit reviewed update.

No auto-update in normal CI.

---

# 98. Performance Scope

Verify no arbitrary hard FPS claim.

Review planned constraints:

- no avoidable per-node state leaks
- bounded scene surfaces
- resource provider caching responsibility
- deterministic loops
- no all-template-scene surface allocation

---

# 99. Scene Surface Count

Verify renderer needs at most:

```text
2 active scene surfaces
```

for current transition contract.

---

# 100. Task Plan Order

Audit Tasks 1–11 order.

Expected dependency flow:

```text
1 contracts/canvas
2 resources
3 common node pipeline
4 text
5 image/shape/card
6 device/video
7 effects
8 transitions
9 integration
10 hardening
11 audit
```

No task should require a later task's unresolved semantics.

---

# 101. Task 1 Readiness

Verify Task 1 has enough exact decisions for:

- package activation
- public renderer API contracts
- error/result contracts
- target/surface foundation

No unresolved provider semantics needed prematurely.

---

# 102. Task 2 Readiness

Verify exact resource-provider/prepared-resource contracts are documented.

No Device geometry blocker remains.

---

# 103. Task 3 Readiness

Verify Canvas common pipeline semantics are exact.

---

# 104. Task 4 Readiness

Verify text algorithm is sufficiently exact that implementation does not choose semantics.

B1 must remain closed.

---

# 105. Task 5 Readiness

Verify image/shape/card exact algorithms/presets.

---

# 106. Task 6 Readiness

Verify Device/video exact provider/playback rules.

B2/B3 must remain closed.

---

# 107. Task 7 Readiness

Verify all effect algorithms/constants/PRNG exact.

---

# 108. Task 8 Readiness

Verify all six transition algorithms/constants exact.

---

# 109. Task 9 Readiness

Verify integrated API has one canonical flow.

---

# 110. Task 10 Readiness

Verify planned hardening includes:

- determinism
- state leakage
- security
- golden regressions
- package boundary
- performance inspection

---

# 111. Task 11 Readiness

Verify final audit does not auto-start Phase 4.

---

# 112. Non-Goals

Verify explicit exclusions:

- React UI
- editor controller
- audio playback
- scheduler
- Headless Chromium orchestration
- FFmpeg
- render queue
- credits/billing
- DB/storage business logic
- 3D
- WebGL V1

---

# 113. Documentation Wording Sweep

Search implementation-significant sections for unresolved words:

```text
recommended
likely
may choose
could
TBD
TODO
implementation-defined
later decide
```

Flag only when they reopen a Phase 3 V1 behavior.

Explanatory prose is fine.

---

# 114. Cross-Document Consistency

Compare:

```text
ARCHITECTURE.md
SCENE_ENGINE.md
SCENE_RENDERER.md
PHASE_3_SCENE_RENDERER.md
CURRENT_STATE.md
```

for contradictory ownership or API statements.

---

# 115. Phase 2 Amendment Consistency

Verify Phase 2 completion audit amendment correctly records:

```text
Scene Graph V1.1
```

without marking Phase 2 reopened/incomplete.

---

# 116. No Source Changes

Confirm:

```text
packages/scene-renderer/src/
```

has not begun implementation.

Workspace marker/package metadata is allowed.

No renderer source feature code.

---

# 117. Finding Classification

For every finding report:

```text
Blocker
High
Medium
Low
```

Each finding must include:

- file
- section
- issue
- impact
- minimum correction

Do not invent renderer requirements beyond documented product/architecture needs.

---

# 118. Approval Rule

Phase 3 implementation may begin ONLY if:

```text
Blocker = 0
High = 0
```

AND no semantic Medium remains in:

- API
- resources
- text
- Device/video
- image/shape/card
- effects
- transitions
- Canvas state
- errors/security
- determinism/testing
- task ownership

---

# Final Report

Use EXACTLY these sections:

## Document Status

## Scene Graph / Engine Boundary

## Public Renderer API

## Canvas / Surface Contract

## Resource Provider

## Text Rendering

## Image / Shape / Card

## Device / Video

## Effects

## Transition Compositor

## Errors / Security

## Determinism / Testing

## Task Plan

## Previous Blockers

Report:

```text
B1 — CLOSED / PARTIALLY CLOSED / OPEN
B2 — CLOSED / PARTIALLY CLOSED / OPEN
B3 — CLOSED / PARTIALLY CLOSED / OPEN
```

## Findings

### Blocker

### High

### Medium

### Low

Use:

```text
None.
```

where empty.

## Implementation Status

State exactly:

```text
Phase 3 implementation has not started.
```

## Final Decision

End with exactly one:

**Phase 3 implementation may begin.**

or:

**Phase 3 implementation must not begin.**

Do not write code.

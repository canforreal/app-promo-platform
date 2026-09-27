# Codex Task — Phase 3 / Task 8
## Scene Surfaces & Transition Compositor

Phase 3 Task 7 is complete.

Verified current state before this task:

```text
Scene Graph:
1.1

Scene Renderer:
17 test files
240 tests passed

Template Engine:
419 tests passed

Template Schema:
470 tests passed

Repository:
1224 tests passed

Typecheck:
17/17 workspaces

Build:
17/17 workspaces
```

Completed:

```text
Task 1 — Package, Public Renderer Contracts & Canvas Foundation
Task 2 — Resource Provider & Prepared Resource Contracts
Task 3 — Canvas State, Matrix, Clipping & Common Node Pipeline
Task 4 — Text Layout & Text Rendering
Task 5 — Image, Shape & Card Rendering
Task 6 — Device & Video Rendering
Task 7 — Effect Rendering
```

Implement only:

**Phase 3 — Task 8: Scene Surfaces & Transition Compositor**

Do NOT begin Task 9.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `ARCHITECTURE.md`
5. `docs/architecture/SCENE_ENGINE.md`
6. `docs/architecture/SCENE_RENDERER.md`
7. `docs/plans/PHASE_3_SCENE_RENDERER.md`
8. current Scene Graph 1.1 transition contract
9. current active-scene contract
10. current Task 1 Canvas/surface contracts
11. current Task 3 supplied-scene/scratch pipeline
12. current Task 4–7 internal node renderers only as needed for integration boundaries
13. current Scene Renderer tests

Do not load unrelated application/business/infrastructure code.

---

# 0. Mandatory Preflight

BEFORE modifying code, verify CURRENT canonical Task 8 ownership.

Confirm Task 8 owns only the internal semantics for:

```text
validation/composition of already-rendered supplied full-size active-scene surfaces
single-scene composition semantics
two-scene transition composition semantics
transition Canvas state
fade
slide
wipe
zoom
blur
push
transition progress consumption
transition draw order
transition transform/clip/filter formulas
scene-surface validation/invariants
```

Confirm Task 8 does NOT own:

```text
resource preparation
node resource pairing
node-specific dispatch integration
surface-factory acquisition orchestration
surface release orchestration
final caller-target commit lifecycle
prepare-then-commit cancellation checkpoints
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
```

Also verify the exact canonical rules in `SCENE_RENDERER.md` for:

- supplied scene-surface ownership,
- whether Task 8 composites to a supplied destination context/surface,
- one active scene,
- two active scenes,
- from/to ordering,
- use of `easedProgress`,
- fade formulas,
- slide formulas,
- wipe clip direction/bounds,
- zoom constants and center pivot,
- blur constants and filters,
- push formulas,
- transition compositing order,
- behavior when transition is null,
- dimension validation,
- state isolation,
- whether the transition helper clears its destination or assumes the caller already cleared it.

If ANY implementation-significant transition/surface rule is still ambiguous or conflicts with Task 9 ownership:

```text
STOP.
Do not modify code.
Report exact blocker.
```

Do not invent transition semantics.

---

# 1. Goal

Implement a deterministic internal compositor that consumes ALREADY-RENDERED active-scene surfaces.

Conceptual input:

```text
destination Canvas 2D context/surface supplied by caller/orchestrator
one or two full-size scene surfaces
resolved transition state (or null)
logical canvas width/height
```

Conceptual output:

```text
composited visual frame on supplied destination context
```

Task 8 does not know TemplateV1.

Task 8 does not evaluate timeline/easing.

---

# 2. Full-Size Scene Surfaces

Every active scene surface used by Task 8 must have backing dimensions exactly:

```text
graph.canvas.width
graph.canvas.height
```

or the exact canonical width/height supplied by the internal compositor input.

No DPR scaling.

No CSS sizing.

---

# 3. Supplied Surface Ownership

Task 8 works with ALREADY-ACQUIRED scene surfaces.

Task 8 MUST NOT call:

```text
SceneRendererSurfaceFactoryV1
```

Canonical ownership:

```text
Task 8:
uses supplied scene surfaces

Task 9:
acquires/releases/orchestrates temporary surfaces
```

Do not silently move lifecycle ownership.

---

# 4. Scene Surface Population

Task 8 does NOT implement node-specific scene rendering.

Task 3 plus Tasks 4–7 produce already-rendered scene surfaces later through Task 9 integration.

Task 8 only consumes completed scene surface bitmaps/canvases.

---

# 5. No Layer Re-rendering

Task 8 MUST NOT:

- inspect individual scene layers,
- sort layers,
- re-run Task 3 node pipeline,
- re-render text/image/video/device/effect nodes.

Scene surfaces are already final per-scene visual results.

---

# 6. Transition Input Ownership

Task 8 consumes resolved transition state from Scene Graph.

It MUST NOT recompute:

```text
transition window
raw progress
eased progress
easing function
active scene membership
from/to scene identity
```

Template Engine already resolved those.

---

# 7. Progress Source

All six Phase 3 V1 visual transitions use:

```text
transition.easedProgress
```

unless `SCENE_RENDERER.md` explicitly says a specific transition uses raw progress.

Do NOT run easing.

Do NOT recalculate progress.

---

# 8. Progress Invariant

Defensively require canonical transition progress to be finite and inside:

```text
0 <= easedProgress <= 1
```

or the exact current resolved range.

Malformed impossible state:

```text
renderer_invariant_violation
```

No clamping.

---

# 9. Half-Open Endpoint Awareness

Template Engine transition intervals are half-open.

During an active transition Task 8 normally receives:

```text
0 <= p < 1
```

At exact transition end:

```text
transition = null
destination scene only
```

Task 8 MUST NOT rely on receiving:

```text
p = 1
```

for correctness.

Tests may still directly exercise mathematical p=1 behavior if the internal helper accepts it, but public integration must not require it.

---

# 10. Active Scene Ordering

When transition is active, the Scene Graph active scene order is canonical:

```text
[from, to]
```

Task 8 MUST preserve this order.

Do NOT infer from scene IDs.

Do NOT sort.

---

# 11. Single-Scene Case

When:

```text
transition == null
```

and exactly one supplied active-scene surface exists:

draw that scene surface exactly once at:

```text
0, 0
```

with:

```text
identity transform
globalAlpha = 1
filter = "none"
globalCompositeOperation = "source-over"
```

No transition transform.

No transition clip.

No extra fade.

---

# 12. Destination Clear Ownership

Task 8 receives an already-cleared destination context from Task 9's synchronous commit path and
MUST NOT clear it. Task 9 owns the final-target transparent clear; Task 8 owns only composition of
the supplied completed scene surfaces into that destination.

Preflight must confirm this point before implementation.

---

# 13. Destination State Isolation

Each transition composition operation must be Canvas-state isolated.

Use balanced:

```text
save
restore
```

or existing Task 1 helper.

No transform/alpha/filter/clip leakage.

---

# 14. Base Composite State

Before every scene-surface draw, set deterministic required state rather than inheriting ambient state.

At minimum where applicable:

```text
globalCompositeOperation = "source-over"
```

and the exact transform/alpha/filter for that transition draw.

---

# 15. No Common Node State

Task 8 does NOT use:

```text
node.opacity
node.blur
node.worldTransform
```

Those were already baked into each scene surface by Task 3.

---

# 16. No Resource Provider

Task 8 has no:

```text
prepareImage
prepareVideoFrame
prepareFont
prepareDevice
```

calls.

---

# FADE

# 17. Fade Formula

Canonical:

```text
p = transition.easedProgress

fromAlpha = 1 - p
toAlpha   = p
```

Both scene surfaces use identity transform.

No blur.

No translation.

---

# 18. Fade Draw Order

Use exact canonical order from `SCENE_RENDERER.md`.

Expected V1:

```text
draw from scene first
draw to scene second
```

with their respective alphas.

Do not swap.

---

# 19. Fade At Start

At:

```text
p = 0
```

mathematically:

```text
fromAlpha = 1
toAlpha = 0
```

Task 8 may still issue the to-scene draw at alpha zero if structural command consistency is canonical.

Do not optimize away zero alpha unless docs explicitly allow it.

---

# SLIDE

# 20. Slide Direction

Canonical Phase 3 V1 direction is leftward progression:

> incoming scene enters from the right.

No locale dependence.

No direction field.

---

# 21. Slide Formula

Canonical:

```text
p = easedProgress

fromX = 0
toX   = (1 - p) * canvasWidth
```

From scene remains stationary.

To scene moves from:

```text
+canvasWidth
```

toward:

```text
0
```

---

# 22. Slide Alpha / Filter

Both scene surfaces use:

```text
globalAlpha = 1
filter = "none"
```

unless docs explicitly define otherwise.

No fade component.

---

# 23. Slide Draw Order

Expected canonical:

```text
draw from scene first
draw incoming to scene second
```

Incoming scene overlays from scene.

Use exact docs.

---

# 24. Slide Transform

Use translation only.

No scale.

No world/node transform.

Conceptually:

```text
setTransform(1,0,0,1,toX,0)
```

for incoming scene.

From scene identity.

---

# PUSH

# 25. Push Formula

Canonical leftward push:

```text
fromX = -p * canvasWidth
toX   = (1 - p) * canvasWidth
```

Both move together.

---

# 26. Push Alpha / Filter

Both:

```text
alpha = 1
filter = "none"
```

No fade.

---

# 27. Push Draw Order

Use exact canonical from/to draw order.

Expected:

```text
from first
to second
```

No sorting.

---

# WIPE

# 28. Wipe Direction

Canonical:

> reveal destination scene from left to right.

No locale direction.

---

# 29. Wipe Formula

Canonical clip width:

```text
clipWidth =
p * canvasWidth
```

From scene is drawn fully.

To scene is revealed only inside:

```text
x = 0
y = 0
width = clipWidth
height = canvasHeight
```

---

# 30. Wipe Alpha

Both scenes use:

```text
alpha = 1
```

No fade.

---

# 31. Wipe Draw Sequence

Canonical expected sequence:

```text
draw from scene identity
save destination context
begin fresh clip path
rect(0,0,clipWidth,canvasHeight)
clip()
draw to scene identity
restore()
```

Use Task 3 generic rectangle clip helper if compatible with this destination-context use and ownership.

Do not duplicate if canonical reusable helper works.

---

# 32. Wipe Zero Width

At:

```text
p = 0
```

clip width is zero.

Preserve canonical structural behavior.

Do not substitute fade.

---

# ZOOM

# 33. Zoom Constants

Canonical V1:

```text
fromScale =
1 - 0.05 * p

fromAlpha =
1 - p

toScale =
1.05 - 0.05 * p

toAlpha =
p
```

Use exact current docs.

Do not change `0.05`.

---

# 34. Zoom Pivot

Both scene surfaces scale around the logical canvas center:

```text
centerX = canvasWidth / 2
centerY = canvasHeight / 2
```

No top-left scaling.

---

# 35. Center-Scale Transform

Use mathematically exact center scaling:

```text
T(centerX, centerY)
*
S(scale, scale)
*
T(-centerX, -centerY)
```

mapped to Canvas.

Do not use CSS transform-origin.

---

# 36. Zoom Draw Order

Use exact canonical order.

Expected:

```text
from scene first
to scene second
```

with independent scale/alpha.

---

# 37. Zoom Filter

No transition-specific blur/filter.

Use:

```text
filter = "none"
```

for both.

---

# BLUR TRANSITION

# 38. Blur Constant

Canonical V1 maximum transition blur:

```text
MAX_TRANSITION_BLUR_PX = 20
```

or exact current canonical name/value.

Do not invent another value.

---

# 39. Blur Formula

Canonical:

```text
fromBlurPx =
20 * p

fromAlpha =
1 - p

toBlurPx =
20 * (1 - p)

toAlpha =
p
```

Use logical canvas pixels.

---

# 40. Blur Transform

Both scenes remain at identity transform.

No translation/scale.

---

# 41. Blur Filter Mapping

For each surface:

```text
blurPx === 0
→ filter = "none"

blurPx > 0
→ filter = `blur(${blurPx}px)`
```

Use deterministic JS number formatting consistent with Task 3 common blur style.

---

# 42. Blur Draw Order

Use exact canonical order.

Expected:

```text
from first
to second
```

---

# 43. Transition Blur vs Node Blur

Node/common blur was already baked into each scene surface.

Transition blur applies to the ENTIRE scene surface during transition composition.

Do NOT attempt to reconstruct or merge per-node blur values.

---

# 44. Transition Dispatcher

Create an exhaustive internal transition compositor/dispatcher covering exactly:

```text
fade
slide
wipe
zoom
blur
push
```

No extra transitions.

Unknown impossible transition type:

```text
renderer_invariant_violation
```

---

# 45. Transition Null Handling

Transition dispatcher should not receive `null` if a separate single-scene helper handles no-transition state.

If one orchestrator accepts nullable transition:

define exact branch:

```text
null → single scene path
non-null → exactly two scene path
```

No ambiguity.

---

# 46. Scene Count Invariants

Canonical:

```text
transition == null
→ exactly one active-scene surface

transition != null
→ exactly two active-scene surfaces
```

Defensively validate.

Impossible mismatch:

```text
renderer_invariant_violation
```

Do NOT guess missing scene.

---

# 47. Scene Surface Dimension Invariants

Every supplied scene surface must match compositor:

```text
canvasWidth
canvasHeight
```

exactly.

Mismatch:

```text
renderer_invariant_violation
```

or exact canonical internal error category if docs specify otherwise.

Do not scale mismatched surfaces.

---

# 48. Destination Dimension Invariant

If Task 8 receives a destination canvas/surface object, validate exact dimensions where canonical.

No DPR scaling.

No implicit resize.

---

# 49. No Surface Acquisition

Do NOT allocate/acquire surfaces in Task 8. Task 9 exclusively owns acquisition.

No:

```text
surfaceFactory(...)
```

calls.

Use supplied scene surfaces.

---

# 50. No Surface Release

Do NOT call:

```text
release()
```

on supplied surfaces. Task 9 exclusively owns the release lifecycle.

---

# 51. No Target Commit Lifecycle

Task 8 compositing helper may draw to a supplied destination context, but it does NOT own:

```text
prepare-then-commit
final cancellation check
caller-target old-frame preservation
commit failure target cleanup
post-commit release policy
```

Task 9 owns those.

---

# 52. No Cancellation

Task 8 is synchronous.

No AbortSignal checkpoints.

Task 9 performs cancellation before calling the final synchronous commit/compositor.

---

# 53. No Async

No Promise.

No await.

All transition math/compositing is synchronous.

---

# 54. Safe Canvas Errors

Any unexpected Canvas operation failure:

```text
renderer_invariant_violation
```

with safe message/path.

No raw browser exception.

---

# 55. Error Path

If compositor receives canonical transition path or root path, preserve/copy it.

Do not derive scene indexes from IDs.

Use exact current renderer internal error-path convention.

---

# 56. Determinism

Task 8 MUST NOT use:

```text
Date.now
performance.now
Math.random
devicePixelRatio
ambient locale
DOM layout
```

Same surfaces + same transition state must produce identical command behavior.

---

# 57. No Global Mutable State

No:

- last transition,
- cached progress,
- global context,
- global surface references.

---

# 58. Internal APIs

Create focused internal synchronous APIs, conceptually:

```text
compositeSceneSurfacesV1(...)
compositeFadeTransitionV1(...)
compositeSlideTransitionV1(...)
compositeWipeTransitionV1(...)
compositeZoomTransitionV1(...)
compositeBlurTransitionV1(...)
compositePushTransitionV1(...)
```

Exact naming may follow repo style.

Keep internal.

---

# 59. Public Package Boundary

Expected new package-root exports:

```text
none
```

Do not expose transition helpers.

---

# 60. No Integrated Render API

Do NOT implement/export:

```text
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
```

Task 9 owns them.

---

# 61. No Node Dispatch

Task 8 does not implement final node-type dispatch.

Task 9 integration later wires Task 3 + Tasks 4–7.

---

# 62. No Resource Pairing

Task 8 does not pair nodes with prepared resources.

No provider calls.

---

# 63. Tests — Single Scene

Supplied one scene surface, no transition.

Verify:

```text
identity transform
alpha=1
filter=none
source-over
draw at 0,0
```

exactly once.

---

# 64. Tests — Invalid Scene Count

Cover:

```text
null transition + 0 scenes
null transition + 2 scenes
transition + 1 scene
transition + 3 scenes
```

Expected safe invariant failures.

---

# 65. Tests — Fade

For representative:

```text
p = 0
p = 0.25
p = 0.5
p = 0.999
```

verify exact alphas and draw order.

If internal helper supports p=1, test mathematical endpoint separately.

No easing call.

---

# 66. Tests — Slide

Verify:

```text
fromX = 0
toX = (1-p)*W
```

for asymmetric width.

Confirm incoming from right.

No from movement.

No fade.

---

# 67. Tests — Push

Verify:

```text
fromX = -p*W
toX = (1-p)*W
```

No fade.

---

# 68. Tests — Wipe

Verify:

```text
clipWidth = p*W
```

left-to-right.

Exact command order:

```text
from draw
save
beginPath
rect
clip
to draw
restore
```

No alpha fade.

---

# 69. Tests — Zoom

Use non-square canvas.

Verify center pivot:

```text
W/2
H/2
```

and exact scales/alphas.

Command/matrix assertions must distinguish top-left scaling from center scaling.

---

# 70. Tests — Blur

Verify:

```text
fromBlur = 20*p
toBlur = 20*(1-p)
fromAlpha = 1-p
toAlpha = p
```

and identity transforms.

---

# 71. Tests — Draw Order

For all two-scene transitions, verify canonical:

```text
from before to
```

unless a specific canonical transition says otherwise.

No ID sorting.

---

# 72. Tests — easedProgress Only

Provide transition where:

```text
rawProgress != easedProgress
```

Verify Canvas commands reflect:

```text
easedProgress
```

only.

No easing recomputation.

---

# 73. Tests — Half-Open Integration Assumption

Add regression ensuring no transition helper logic requires p=1 to render the destination final state.

The no-transition single-scene path must render the destination scene correctly.

---

# 74. Tests — State Isolation

Each scene-surface draw scope must restore:

- transform,
- alpha,
- filter,
- clip,
- composite mode.

Transition A must not leak state into Transition B.

---

# 75. Tests — Wipe Clip Leakage

After wipe composition, a subsequent single-scene draw must not remain clipped.

---

# 76. Tests — Blur Filter Leakage

After blur transition, subsequent composition must begin with deterministic filter state.

---

# 77. Tests — Zoom Transform Leakage

After zoom, subsequent scene composition must not retain scale/translation.

---

# 78. Tests — Canvas Failure

Simulate failure in:

- first scene draw,
- second scene draw,
- clip operation,
- restore if practical.

Expected safe:

```text
renderer_invariant_violation
```

No raw secret/error.

---

# 79. Tests — Dimension Mismatch

Scene surface wrong width/height:

safe invariant error.

No implicit scale.

---

# 80. Tests — No Surface Factory

Task 8 helper signatures/tests use supplied surfaces.

No `SceneRendererSurfaceFactoryV1` invocation; canonical ownership keeps it in Task 9.

---

# 81. Tests — No Resource Provider

No provider operation invoked/imported.

---

# 82. Tests — Public Export Boundary

Package root MUST NOT export:

```text
compositeTransition...
fade...
slide...
wipe...
zoom...
blurTransition...
push...
```

helpers.

---

# 83. Tests — No Task 9 API

Confirm still absent:

```text
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
```

---

# 84. Performance Discipline

No arbitrary timing threshold.

At most two active scene surfaces exist under current Scene Graph contract.

Transition compositor should perform a bounded constant number of scene-surface draw operations.

No per-pixel processing.

No extra scene copies unless canonical.

---

# 85. No New Dependency

Expected:

```text
package.json unchanged
pnpm-lock.yaml unchanged
```

No animation library.

No Canvas library.

---

# 86. Security

Production Task 8 source MUST NOT use:

```text
eval
Function
innerHTML
fetch
XMLHttpRequest
fs
node:fs
Math.random
Date.now
performance.now
```

---

# 87. Dependency Boundary

No imports from:

```text
@app-promo/template-schema
react
react-dom
next
fastify
database
storage
queue
worker
billing
```

---

# 88. Existing Regressions

All current baselines must remain green:

```text
Scene Renderer: 240 tests
Template Engine: 419 tests
Template Schema: 470 tests
Repository: 1224 tests
```

Report final actual counts.

---

# 89. Quality Gates

Run at minimum:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Also direct Scene Renderer:

- lint
- typecheck
- test
- build

---

# 90. Security / Dependency Gates

Run repository-standard:

- secret scan
- dependency audit
- package/import boundary

Report exact results.

---

# 91. CURRENT_STATE Update

After Task 8 passes all gates, update:

```text
docs/plans/CURRENT_STATE.md
```

to record:

```text
Phase 3 — Scene Renderer
Implementation: In Progress

Task 1 — Complete
Task 2 — Complete
Task 3 — Complete
Task 4 — Complete
Task 5 — Complete
Task 6 — Complete
Task 7 — Complete
Task 8 — Complete

Next:
Task 9 — Integrated Public Renderer API & Fixtures
```

Use exact canonical Task 9 title from:

```text
PHASE_3_SCENE_RENDERER.md
```

---

# 92. Canonical Docs

Do NOT modify:

```text
SCENE_RENDERER.md
PHASE_3_SCENE_RENDERER.md
```

unless a genuine transition/surface ownership contradiction is discovered.

If so:

```text
STOP.
Do not silently choose transition semantics.
Report exact issue.
```

---

# 93. Scope Check

Before completion confirm Task 8 did NOT implement:

```text
resource preparation
node resource pairing
surface factory acquisition/release orchestration
final caller-target commit lifecycle
prepare-then-commit cancellation
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
audio playback
React/Next
Headless Chromium
FFmpeg
DB/storage/queue/billing
```

---

# 94. Completion Gate

Task 8 is complete only if:

```text
[ ] preflight passed
[ ] supplied full-size scene-surface contract exact
[ ] no lifecycle ownership drift
[ ] single-scene composition exact
[ ] transition scene-count invariants exact
[ ] easedProgress consumed directly
[ ] no easing recomputation
[ ] fade exact
[ ] slide exact
[ ] wipe exact
[ ] zoom exact
[ ] blur exact
[ ] push exact
[ ] canonical leftward direction preserved
[ ] from/to order preserved
[ ] half-open endpoint semantics respected
[ ] zoom center pivot exact
[ ] blur max 20px exact
[ ] transition blur separate from node blur
[ ] wipe left-to-right clip exact
[ ] state isolation preserved
[ ] safe Canvas failure handling
[ ] dimension mismatches fail safely
[ ] no resource provider calls
[ ] no node re-rendering
[ ] no surface acquisition/release; Task 9 owns both
[ ] no cancellation orchestration
[ ] no public operational renderer API
[ ] internal helpers not exported
[ ] no new dependencies
[ ] Task 1–7 regressions pass
[ ] Scene Renderer tests pass
[ ] Template Engine tests pass
[ ] Template Schema tests pass
[ ] root format passes
[ ] root lint passes
[ ] root typecheck passes
[ ] root tests pass
[ ] root build passes
[ ] secret scan passes
[ ] dependency audit passes
[ ] package/import boundary passes
[ ] CURRENT_STATE updated
[ ] Task 9 not started
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

List important files created/changed.

## Preflight

Confirm canonical Task 8 preflight passed.

## Scene Surfaces

Report:

- supplied-surface ownership,
- dimensions,
- single-scene behavior,
- no acquisition/release ownership drift.

## Fade

Report exact alpha formulas and draw order.

## Slide

Report exact movement, direction and draw order.

## Wipe

Report exact clip geometry, direction and draw sequence.

## Zoom

Report exact scales, alphas and center pivot.

## Blur

Report exact blur/alpha formulas and filter behavior.

## Push

Report exact from/to translations and draw order.

## Engine / Renderer Boundary

Confirm:

- easedProgress consumed directly,
- no easing/timeline recomputation,
- active-scene order preserved,
- no node semantics recomputed.

## Public Package Boundary

Confirm Task 8 helpers remain internal and these remain absent:

```text
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
```

## Tests

Report:

- Scene Renderer test files/count
- Scene Renderer test count
- Template Engine test count
- Template Schema test count
- repository total
- key Task 8 regressions

## Quality / Security Gates

Report:

- format
- lint
- typecheck
- test
- build
- secret scan
- dependency audit
- package/import boundary

## Dependencies

Expected:

```text
none
```

Report manifest/lockfile status.

## Scope Check

Confirm Task 9 functionality was not implemented.

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List real remaining Task 8 issues only.

## Final Decision

Use exactly one:

**Phase 3 Task 8 complete. Task 9 may begin.**

or:

**Phase 3 Task 8 incomplete. Do not begin Task 9.**

Do not begin Task 9 automatically.

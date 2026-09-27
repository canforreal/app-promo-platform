# Codex Task — Phase 3 / Task 3
## Canvas State, Matrix, Clipping & Common Node Pipeline

Phase 3 Task 2 is complete.

Verified current state before this task:

```text
Scene Graph:
1.1

Scene Renderer:
8 test files
81 tests passed

Template Engine:
419 tests passed

Template Schema:
470 tests passed

Repository:
1065 tests passed

Typecheck:
17/17 workspaces

Build:
17/17 workspaces
```

Completed:

```text
Task 1 — Package, Public Renderer Contracts & Canvas Foundation
Task 2 — Resource Provider & Prepared Resource Contracts
```

Implement only:

**Phase 3 — Task 3: Canvas State, Matrix, Clipping & Common Node Pipeline**

Do NOT begin Task 4.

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
8. `packages/template-engine/src/index.ts`
9. current Scene Graph 1.1 node contracts
10. `packages/scene-renderer/src/index.ts`
11. `packages/scene-renderer/src/public-contracts.ts`
12. current Task 1 internal Canvas helpers
13. current Task 2 resource-provider/prepared-resource modules
14. current Scene Renderer tests
15. `packages/scene-renderer/package.json`

Do not load unrelated application, database, storage, queue, billing or deployment code.

---

# 0. Mandatory Preflight

BEFORE modifying code, verify canonical Task 3 ownership.

Confirm Task 3 owns:

```text
rendering over an already-supplied full-size scene surface/context
rendering over an already-supplied reusable full-size node scratch surface/context
activeScene.layers[] iteration in exact array order
per-node full scratch clear
Matrix2DV1 → Canvas transform mapping
node drawing on scratch at alpha 1 with common filter disabled
scratch → scene composition at identity transform
common opacity and blur application during scratch → scene composition
explicit source-over base/composite state
local clipping primitives
common renderable-node pipeline
Canvas save/restore isolation
common finite/invariant guards
internal draw callback contract
```

Confirm Task 3 does NOT own:

```text
text layout/rendering
image fit/rendering
video frame rendering
shape geometry rendering
card rendering
device rendering
effect rendering
transition compositor
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
resource preparation orchestration
surface-factory acquisition
surface release lifecycle
surface pooling policy
target commit orchestration
```

Task 3 renders into caller/orchestrator-supplied full-size scene and reusable node-scratch
surfaces. It does not acquire, release, pool, or commit those surfaces to the final caller target.

If current canonical docs contradict this division:

```text
STOP.
Do not modify code.
Report exact conflicting files/sections.
```

---

# 1. Goal

Create the shared internal Canvas node pipeline used by Tasks 4–7.

Conceptually:

```text
clear supplied scene surface once
→ for each strict resolved visual node in activeScene.layers[] order:
  → clear the complete supplied full-size scratch surface
  → save scratch state
  → apply world matrix on scratch
  → set scratch alpha = 1, filter = none, composite = source-over
  → invoke node-specific scratch draw callback
  → restore scratch state
  → save scene state
  → set identity transform on scene
  → set scene alpha = node.opacity
  → set scene filter from node.blur and composite = source-over
  → draw the complete scratch canvas onto scene at (0, 0) without scaling
  → restore scene state
```

This pipeline must consume already-resolved Scene Graph state.

The supplied scene and scratch surfaces have the same full backing dimensions as the canonical
scene dimensions. `worldTransform` is already expressed in world/canvas coordinates, so Task 3
MUST NOT introduce local-sized per-node scratch canvases. Task 3 does not allocate or release either
surface.

The active-scene routine clears the supplied scene surface to transparent once before rendering its
layers. Before EVERY visual node, it clears the entire reusable scratch surface to transparent at
identity transform using the full backing dimensions. This remains required for opacity zero and
callbacks that produce no visible pixels. Neither clear touches the final caller target.

It MUST NOT reinterpret Template Engine semantics.

---

# 2. No Group Logic

Task 3 MUST NOT implement or inspect:

```text
GroupLayer
group hierarchy
parent transforms
ancestor opacity
ancestor blur
zIndex sorting
```

Those are already resolved by Template Engine.

Renderer receives only visual nodes.

---

# 3. No Matrix Reconstruction

Task 3 MUST NOT reconstruct:

```text
anchor
position
scale
rotation
parent composition
```

It receives exact:

```text
Matrix2DV1 {
  a,
  b,
  c,
  d,
  tx,
  ty
}
```

from Scene Graph.

---

# 4. Canonical Matrix Mapping

Map:

```text
Matrix2DV1
```

to Canvas exactly as:

```text
scratchContext.setTransform(
  node.worldTransform.a,
  node.worldTransform.b,
  node.worldTransform.c,
  node.worldTransform.d,
  node.worldTransform.tx,
  node.worldTransform.ty
)
```

or a mathematically identical API call.

Do not use:

```text
ctx.transform(...)
```

on top of unknown prior transform.

Use absolute resolved transform semantics.

---

# 5. Coordinate Convention

Preserve existing canonical coordinate model:

```text
origin = top-left
+X = right
+Y = down
positive rotation = clockwise
```

Do not add coordinate inversion.

---

# 6. Local Node Rectangle

Each visual node's local geometry basis is:

```text
[0, node.width] × [0, node.height]
```

Task 3 may expose internal helpers operating on this rectangle.

Do NOT reread TemplateV1 dimensions.

---

# 7. Node Dimensions

Task 3 must defensively require:

```text
finite
width > 0
height > 0
```

for internal invariant safety.

Scene Graph runtime schema already guarantees this; violation inside renderer is:

```text
renderer_invariant_violation
```

or exact canonical internal error behavior.

Do not create a second public caller-error semantic if strict graph validation should already have rejected it.

---

# 8. World Matrix Finite Guard

All six matrix fields must be finite.

If impossible non-finite state reaches common node pipeline:

```text
renderer_invariant_violation
```

No Canvas call with NaN/Infinity.

---

# 9. Common Opacity

Apply canonical resolved:

```text
node.opacity
```

only while compositing the completed scratch result onto the scene surface.

Because Template Engine already resolved all group opacity:

```text
scratchContext.globalAlpha = 1
sceneContext.globalAlpha = node.opacity
```

The node-specific scratch callback MUST run at alpha 1. Do NOT apply `node.opacity` during the
scratch draw.

Do NOT multiply by hidden renderer-side ancestor alpha.

---

# 10. Opacity Zero

Canonical:

```text
opacity = 0
```

does NOT mean node is absent.

The scratch is still cleared, the node-specific draw callback still executes, and the completed
scratch is still composited to the scene with `sceneContext.globalAlpha = 0`.

Do NOT skip callback solely because opacity is zero.

This preserves structural/deterministic behavior and command-order tests.

---

# 11. Common Blur

Apply canonical:

```text
node.blur
```

only as the Canvas 2D filter for scratch → scene composition. The node-specific scratch draw uses
`scratchContext.filter = "none"`.

Exact mapping:

```text
node.blur === 0
→ sceneContext.filter = "none"

node.blur > 0
→ sceneContext.filter = `blur(${node.blur}px)`
```

Use logical canvas pixels.

Do not convert by DPR.

Common blur applies once to the completed, world-transformed visual result of the node. It is not
applied independently to the type-specific scratch drawing commands.

---

# 12. Blur Range

Scene Graph guarantees:

```text
0 <= blur <= 500
```

Task 3 may defensively guard the invariant.

Do NOT silently clamp malformed internal state.

If invalid after graph validation:

```text
renderer_invariant_violation
```

---

# 13. Common Blur vs Effect Blur

Task 3 owns ONLY:

```text
node.blur
```

It MUST NOT know or merge effect-specific:

```text
effect.blur
```

Task 7 owns Glow shadow blur.

No:

```text
node.blur + effect.blur
```

calculation.

---

# 14. State Isolation

The scratch draw and scratch → scene composite MUST use separate state-isolation scopes.

Required pattern:

```text
scratchContext.save()
try {
  apply world transform on scratch
  scratchContext.globalAlpha = 1
  scratchContext.filter = "none"
  scratchContext.globalCompositeOperation = "source-over"
  invoke node-specific scratch callback
} finally {
  scratchContext.restore()
}

sceneContext.save()
try {
  sceneContext.setTransform(1, 0, 0, 1, 0, 0)
  sceneContext.globalAlpha = node.opacity
  sceneContext.filter = node.blur === 0 ? "none" : `blur(${node.blur}px)`
  sceneContext.globalCompositeOperation = "source-over"
  sceneContext.drawImage(scratchCanvas, 0, 0)
} finally {
  sceneContext.restore()
}
```

Use the existing Task 1 state-isolation primitive if canonical and sufficient.

Do not duplicate competing save/restore logic.

---

# 15. Callback Throw

If internal node-specific callback throws unexpectedly:

Task 3 common pipeline must convert/return canonical:

```text
renderer_invariant_violation
```

through the internal renderer result model.

Raw exception MUST NOT escape a public-facing later pipeline.

Do not include raw exception message.

If `sceneContext.drawImage(scratchCanvas, 0, 0)` throws, return the same safe
`renderer_invariant_violation`; do not expose the Canvas exception. Task 3 does not perform final
caller-target cleanup because the final target is not involved.

---

# 16. Restore Failure

Preserve Task 1 canonical behavior for restore failure.

Do not swallow a failed `restore()` as success.

Use:

```text
renderer_invariant_violation
```

according to existing foundation semantics.

---

# 17. Common Node Pipeline Contract

Create one internal orchestrator with two clearly separated stages, or equivalent narrow internal
primitives conceptually shaped as:

```text
drawNodeToScratchWithWorldStateV1({
  scratchContext,
  node,
  draw
})

compositeNodeScratchToSceneV1({
  sceneContext,
  scratchCanvas,
  node
})
```

Because Task 3 owns active-scene layer-array order, it may also define an internal routine
conceptually equivalent to:

```text
renderVisualLayersToSceneV1({
  sceneSurface,
  scratchSurface,
  layers,
  drawNode
})
```

That routine clears the supplied scene surface once, processes `layers` exactly in array order,
clears the complete scratch surface before every node, draws the node to scratch, and composites
scratch to scene. It MUST NOT sort layers or switch over node types.

Use repository naming conventions.

It must not be exported from package root.

Do not create seven duplicated state pipelines.

---

# 18. Draw Callback Input

The node-specific callback should receive only what is needed.

Preferred conceptual shape:

```text
(context, node)
```

or a narrow equivalent.

Do not pass:

```text
TemplateV1
runtimeContext
resourceProvider
global renderer singleton
```

through the common state helper.

---

# 19. No Node-Type Branching in Common Pipeline

Task 3 common pipeline MUST NOT switch over:

```text
text
image
video
shape
device
card
effect
```

Node-specific dispatch belongs to later integration.

Task 3 works from common resolved-node fields.

---

# 20. Common Resolved Node Type

Use the existing public union/common-field types from Template Engine where possible.

Do NOT duplicate the seven-node Scene Graph schema.

If a small internal structural type is required, derive it from public contracts.

---

# 21. Clipping Ownership Preflight

Read `SCENE_RENDERER.md` carefully.

Task 3 title includes:

```text
Clipping
```

but DO NOT assume every node receives automatic local-rectangle clipping.

Implement only generic clipping primitives canonical docs require.

Node-specific use of those primitives belongs to later tasks.

---

# 22. Local Rectangle Clip Primitive

If canonical docs assign it to Task 3, create an internal helper for:

```text
rect(0, 0, width, height)
clip()
```

with proper:

```text
beginPath()
```

discipline.

No automatic invocation unless current architecture says common nodes are always clipped.

---

# 23. Rounded Rectangle Clip Primitive

If required by current canonical docs for later image/card/device reuse, implement a deterministic internal rounded-rectangle path/clip helper.

It must accept:

```text
x
y
width
height
radius
```

with finite values.

Do NOT silently clamp invalid radius unless the architecture explicitly defines clamping.

If the docs define canonical radius normalization, follow it exactly.

---

# 24. Rounded Rectangle Geometry

If implemented here, canonical radius must not exceed:

```text
min(width, height) / 2
```

Only apply normalization if `SCENE_RENDERER.md` explicitly assigns that behavior.

Otherwise invalid caller/internal value must fail invariant validation.

Preflight docs decide.

---

# 25. Path Isolation

Clipping/path helpers must not accidentally reuse prior Canvas current path.

Always establish a fresh path using:

```text
beginPath()
```

before canonical path construction.

---

# 26. No Global Clip

Do not create persistent clipping state outside:

```text
save()
...
restore()
```

scope.

No clip leakage between nodes.

---

# 27. No Image Mask Logic

Task 3 generic clipping primitives MUST NOT implement specific:

```text
ResolvedImageMaskV1
```

variant dispatch.

Task 5 owns image masks.

---

# 28. No Device Screen Clip Logic

Task 3 may provide rounded-rect primitive.

Task 6 owns:

```text
PreparedDeviceScreenGeometryV1
```

ratio-to-pixel conversion and Device screen clipping usage.

---

# 29. No Text Clip Overflow Logic

Task 4 owns:

```text
overflow = clip
```

usage.

Task 3 only provides generic Canvas clip primitives if canonical.

---

# 30. No Transition Wipe Clip Logic

Task 8 owns wipe transition clip geometry.

Task 3 may provide reusable generic rectangle clipping helper only.

---

# 31. Canvas Composite Mode

Set `globalCompositeOperation = "source-over"` explicitly before the node-specific scratch callback
and again during scratch → scene composition. Do not rely on prior context state and do not invent
other blend modes. Any later node-specific temporary composite behavior must remain inside the
scratch save/restore scope.

---

# 32. Shadow State

Common node pipeline MUST NOT set:

```text
shadowBlur
shadowColor
shadowOffsetX
shadowOffsetY
```

Those belong to Task 5 Card shadows and Task 7 Glow.

State isolation ensures their changes cannot leak.

---

# 33. Text State

Common pipeline MUST NOT set:

```text
font
textAlign
textBaseline
direction
```

Task 4 owns them.

State isolation must contain later changes.

---

# 34. Image Smoothing

Do not set:

```text
imageSmoothingEnabled
imageSmoothingQuality
```

unless canonical docs explicitly define a common renderer policy.

If docs do define it, implement exact policy here.

Do not leave browser-specific choice if architecture already locked it.

---

# 35. Filter Capability

Task 1 already established required Canvas capability validation.

Task 3 may rely on:

```text
ctx.filter
```

being available if canonical validation guarantees it.

Do not add a competing environment detector.

---

# 36. Deterministic Filter String

Use exactly:

```text
none
blur(<canonical-number>px)
```

Do not include extra CSS filters.

Do not locale-format numbers.

JavaScript numeric stringification is acceptable if architecture does not specify fixed decimals.

---

# 37. Graph Validation Boundary

Task 3 does NOT own public Scene Graph validation.

It consumes already-validated nodes inside later renderer flow.

Do not reparse full graph per node.

---

# 38. No Resource Provider Calls

Task 3 MUST NOT call:

```text
prepareImage
prepareVideoFrame
prepareFont
prepareDevice
```

Resource preparation integration comes later.

---

# 39. No Async

Common Canvas node pipeline in Task 3 should remain synchronous.

No Promise.

No provider await.

No AbortSignal orchestration.

---

# 40. No Target Commit

Task 3 does not draw to caller target through the final commit pipeline.

Its helpers operate on already-acquired, valid, full-size scene and reusable node-scratch surfaces.
Task 3 MUST NOT call `SceneRendererSurfaceFactoryV1`, acquire or release temporary surfaces, pool
surfaces, or decide their lifetime. It clears and draws only the supplied surfaces according to the
canonical active-scene routine.

Task 9 owns final target orchestration.

---

# 41. Internal Error Creation

Reuse existing Task 1 safe-error helper.

Do not create duplicate renderer error-shape construction logic.

---

# 42. Error Path

Internal common-node invariant errors should preserve the caller-provided canonical graph path if the helper contract accepts one.

If current Task 3 plan says path is supplied by later dispatch:

design the helper to accept path rather than guessing scene/layer indexes.

Do not search by IDs.

---

# 43. Path Immutability

If an error path array is accepted:

copy it before storing in a public error.

Caller mutation must not alter returned errors.

Preserve Task 1/2 isolation behavior.

---

# 44. No Logging

No:

```text
console.log
console.error
```

for node/Canvas state.

---

# 45. No Global Mutable State

No:

- current context singleton
- current node singleton
- global path
- global transform cache
- global clip cache

All state per invocation.

---

# 46. No Caching

Task 3 does not need a node draw cache.

No cross-frame global cache.

---

# 47. Public Package Boundary

Expected Task 3 public package-root change:

```text
none
```

unless canonical docs explicitly make a Canvas utility public, which they currently should not.

Task 3 implementation is internal foundation.

Do not export low-level helpers.

---

# 48. File Organization

Use small internal modules consistent with repository style.

Conceptually:

```text
src/internal/canvas/
  common-node.ts
  scene-layers.ts
  transform.ts
  clipping.ts
```

or equivalent.

Do not force exact names if Task 1 already established a better internal layout.

---

# 49. Tests — Matrix Mapping

Add focused tests proving exact:

```text
setTransform(a,b,c,d,tx,ty)
```

argument order.

Use an asymmetric matrix so swapped `b/c` cannot accidentally pass.

Example concept:

```text
a=1
b=2
c=3
d=4
tx=5
ty=6
```

Expected Canvas call exactly:

```text
scratch.setTransform(1,2,3,4,5,6)
```

Scene composition must use identity transform. The world matrix MUST NOT be applied to the scene
context.

---

# 50. Tests — No Transform Accumulation

Start fake context with a non-identity transform/state.

Scratch drawing must use absolute:

```text
setTransform
```

not relative multiplication.

Verify deterministic command sequence.

---

# 51. Tests — Opacity

Cover:

```text
opacity = 1
opacity = 0.5
opacity = 0
```

Verify callback still executes at zero opacity.

For every case, scratch drawing uses alpha 1 and the scene composite uses the exact node opacity.
At opacity zero, scratch is still cleared, callback still executes, and scratch is still composited
with scene alpha 0. No structural skip.

---

# 52. Tests — Common Blur

Cover:

```text
blur = 0
→ filter = "none"

blur = 12.5
→ filter = "blur(12.5px)"
```

The mapping is asserted on the scene context. Scratch filter remains `"none"` in both cases. No DPR
scaling.

---

# 53. Tests — Save / Restore

Verify separate balanced pairs around:

```text
scratch save → node callback → scratch restore
scene save → scratch composite → scene restore
```

Callback mutations to transform, alpha, filter, composite, text, shadow, and clip-related state
must not leak to the scene composite or the next node.

---

# 54. Tests — Callback Throw

Node draw callback throws a secret-bearing Error.

Expected:

```text
renderer_invariant_violation
```

Raw secret/message/stack must not appear.

Restore still attempted.

The failed scratch node must not be composited as a successful node.

---

# 55. Tests — Restore Failure

Simulate restore failure.

Expected safe invariant result.

No raw exception.

Cover scratch restore and scene restore failure according to the existing safe-error behavior.

---

# 55A. Tests — Two-Stage Composition and Ordering

Use supplied full-size scene and scratch surfaces to verify:

- the scene surface is transparently cleared once before its active-scene layers;
- the complete scratch surface is transparently cleared before every node at identity transform;
- scratch draw uses world transform, alpha 1, filter `"none"`, and source-over;
- scene composite uses identity transform, node opacity, node blur, and source-over;
- scene calls `drawImage(scratchCanvas, 0, 0)` with no scaling;
- command order is `clear scratch → draw node → composite scratch` for every node;
- `[L3, L1, L2]` is processed exactly as `L3 → L1 → L2`, without sorting;
- world-transform drawing completes on scratch before post-transform blur is applied on scene;
- a scene `drawImage` throw maps to safe `renderer_invariant_violation` without raw details;
- no surface factory or final caller-target concept enters the Task 3 pipeline.

---

# 56. Tests — Matrix Non-Finite

Even if TypeScript type permits number, runtime fake malformed node with:

```text
NaN
Infinity
```

must fail safely before Canvas matrix call.

Use internal test casting only.

---

# 57. Tests — Invalid Common State

Cover impossible malformed internal:

```text
width <= 0
height <= 0
opacity outside [0,1]
blur outside [0,500]
```

if Task 3 defensive guard owns them.

Expected invariant failure.

Do not weaken public Scene Graph schema.

---

# 58. Tests — Rectangle Clip

If generic rectangle clip helper is canonical Task 3 scope, verify exact command order:

```text
beginPath
rect(...)
clip
```

No path reuse.

---

# 59. Tests — Rounded Clip

If canonical Task 3 scope includes rounded rectangle primitive:

test:

- radius 0
- nonzero valid radius
- exact bounds
- fresh path
- no state leakage

Use deterministic command recorder.

---

# 60. Tests — Clip Leakage

Apply clip inside isolated save/restore scope.

Subsequent sibling callback must not inherit clip.

Use fake state recorder where practical.

---

# 61. Tests — Common Blur Separation

Task 3 should have no knowledge of effect-specific blur.

A structural/import/public-boundary test is sufficient.

Do not import effect rendering module that does not exist yet.

---

# 62. Tests — No Node Dispatch

Verify Task 3 common pipeline can operate on common fields without switch/case for node type.

Prefer source-boundary test only if repository conventions already use them.

Do not create brittle source-text assertions unless useful.

---

# 63. Tests — No Async

No common node helper returns Promise.

Type tests/compile surface should show synchronous result.

---

# 64. Tests — Public Export Boundary

Package root MUST NOT export:

```text
drawWithCommonNodeState...
drawNodeToScratchWithWorldState...
compositeNodeScratchToScene...
renderVisualLayersToScene...
applyWorldTransform...
clipRect...
clipRoundedRect...
```

Use current public API boundary testing pattern.

---

# 65. Existing Regressions

All existing:

```text
81 Scene Renderer tests
419 Template Engine tests
470 Template Schema tests
```

must remain green.

---

# 66. No New Dependencies

Expected:

```text
package.json unchanged
pnpm-lock.yaml unchanged
```

No Canvas library.

No geometry library.

No matrix library.

---

# 67. Security Boundary

Production Task 3 code must not use:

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

# 68. Framework Boundary

No imports from:

```text
react
react-dom
next
```

---

# 69. Template Boundary

No imports from:

```text
@app-promo/template-schema
```

Use only public Template Engine Scene Graph types.

---

# 70. Quality Gates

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

Report exact counts.

---

# 71. Security / Dependency Gates

Run repository-standard:

- secret scan
- dependency audit
- package/import boundary

Report exact results.

---

# 72. CURRENT_STATE Update

After Task 3 passes all gates, update:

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

Next:
Task 4 — Text Layout & Text Rendering
```

Use exact canonical Task 4 title from:

```text
PHASE_3_SCENE_RENDERER.md
```

---

# 73. Canonical Docs

Do NOT modify:

```text
SCENE_RENDERER.md
PHASE_3_SCENE_RENDERER.md
```

unless a genuine contradiction is discovered.

If contradiction is found:

```text
STOP.
Do not silently change docs to fit implementation.
Report it.
```

---

# 74. Scope Check

Before completion confirm Task 3 did NOT implement:

```text
text layout
text drawing
image fit
image mask dispatch
image drawing
video drawing
shape drawing
card drawing
device drawing
effect drawing
transitions
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
resource orchestration
surface acquisition/release
surface pooling
integrated cancellation
final caller-target commit
audio
React/Next
Headless Chromium
FFmpeg
DB/storage/queue/billing
```

---

# 75. Completion Gate

Task 3 is complete only if:

```text
[ ] preflight passed
[ ] Task 3 ownership exact
[ ] supplied full-size scene surface pipeline implemented
[ ] supplied reusable full-size scratch pipeline implemented
[ ] activeScene.layers[] array order preserved without sorting
[ ] scene surface cleared once before active-scene layer rendering
[ ] full scratch surface cleared before every node
[ ] common node two-stage pipeline implemented
[ ] exact Matrix2DV1 → setTransform mapping
[ ] world transform applied on scratch only
[ ] scene composite uses identity transform
[ ] no matrix recomputation
[ ] local node rectangle basis exact
[ ] finite matrix/dimension guards present
[ ] scratch alpha fixed at 1
[ ] scratch common filter fixed at none
[ ] scratch source-over base state set explicitly
[ ] node.opacity applied only during scratch → scene composite
[ ] opacity 0 does not skip callback or composite
[ ] node.blur mapped only to scene composite Canvas filter
[ ] blur 0 → none
[ ] scene composite source-over set explicitly
[ ] full scratch canvas composited at (0,0) without scaling
[ ] no effect blur mixing
[ ] scratch draw and scene composite independently isolated with save/restore
[ ] callback throw safely mapped
[ ] failed scratch callback is not composited as success
[ ] scene composite throw safely mapped
[ ] restore failure safely mapped
[ ] generic clip primitives implemented only where canonical
[ ] fresh beginPath used for clips
[ ] no clip leakage
[ ] no image-mask dispatch
[ ] no Device clip semantics
[ ] no text overflow semantics
[ ] no transition wipe semantics
[ ] common pipeline synchronous
[ ] no provider calls
[ ] no surface-factory acquisition/release or pooling
[ ] no final caller-target commit
[ ] no graph reparsing per node
[ ] no global mutable state
[ ] no logging
[ ] internal helpers remain internal
[ ] no new public operational API
[ ] no dependencies added
[ ] Task 1 regressions pass
[ ] Task 2 regressions pass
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
[ ] Task 4 not started
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

List important files created/changed.

## Preflight

Confirm canonical Task 3 preflight passed.

## Common Node Pipeline

Report:

- supplied full-size scene/scratch ownership and clear behavior
- exact two-stage scratch draw → scene composite shape
- activeScene.layers[] array-order behavior
- common resolved fields consumed
- callback contract
- synchronous behavior

## Matrix

Report exact:

```text
Matrix2DV1 → scratchContext.setTransform(a,b,c,d,tx,ty)
```

mapping, scene identity transform, and finite guards.

## Opacity / Blur

Report:

- scratch alpha 1 / filter none behavior
- scene-composite globalAlpha behavior
- opacity-zero behavior
- scene-composite common blur mapping
- separation from effect blur

## Clipping

Report only generic clipping primitives actually implemented and their canonical ownership.

Confirm node-specific masks/clips were not implemented.

## Canvas State Isolation

Report:

- separate scratch and scene save/restore behavior
- callback throw behavior
- scene composite throw behavior
- restore failure behavior
- no state leakage

## Public Package Boundary

Confirm Task 3 helpers are internal and no new operational public API was added.

## Tests

Report:

- Scene Renderer test file count
- Scene Renderer test count
- Template Engine test count
- Template Schema test count
- repository total
- key Task 3 regressions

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

Confirm Task 4+ rendering functionality was not implemented.

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List real remaining Task 3 issues only.

## Final Decision

Use exactly one:

**Phase 3 Task 3 complete. Task 4 may begin.**

or:

**Phase 3 Task 3 incomplete. Do not begin Task 4.**

Do not begin Task 4 automatically.

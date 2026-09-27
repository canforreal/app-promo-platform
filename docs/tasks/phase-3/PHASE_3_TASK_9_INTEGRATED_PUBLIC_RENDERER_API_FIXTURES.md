# Codex Task — Phase 3 / Task 9
## Integrated Public Renderer API & Fixtures

Phase 3 Task 8 is complete.

Verified current state before this task:

```text
Scene Graph:
1.1

Scene Renderer:
18 test files
270 tests passed

Template Engine:
419 tests passed

Template Schema:
470 tests passed

Repository:
1254 tests passed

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
Task 8 — Scene Surfaces & Transition Compositor
```

Implement only:

**Phase 3 — Task 9: Integrated Public Renderer API & Fixtures**

Do NOT begin Task 10.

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
9. current Scene Graph 1.1 root/node/resource contracts
10. `packages/scene-renderer/src/public-contracts.ts`
11. current Task 1 Canvas/surface/error foundation
12. current Task 2 provider/prepared-resource modules
13. current Task 3 common-node/scene population pipeline
14. current Task 4 text renderer
15. current Task 5 image/shape/card renderers
16. current Task 6 video/device renderers
17. current Task 7 effect renderer
18. current Task 8 scene-transition compositor
19. all current Scene Renderer tests
20. `packages/scene-renderer/package.json`

Do not load unrelated database, storage, queue, billing, admin, SEO or deployment code.

---

# 0. Mandatory Preflight

BEFORE modifying code, independently verify CURRENT canonical Task 9 ownership and all integration boundaries.

Confirm Task 9 exclusively owns:

```text
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1(...)

public graph validation
public target validation reuse

resource preparation orchestration
node → prepared-resource pairing
node-type dispatch integration

temporary-surface acquisition
temporary-surface validation
Task 3 active-scene population orchestration
Task 8 scene/transition composition orchestration

prepare-then-commit
cancellation checkpoints
final caller-target clear/commit
exactly-once release lifecycle
public renderer result/receipt
```

Confirm Task 9 MUST reuse Tasks 1–8 and MUST NOT duplicate their algorithms.

If ANY canonical ownership or integration contradiction remains:

```text
STOP.
Do not modify code.
Report exact conflicting files/sections.
```

---

# 1. Goal

Create the first complete public Scene Renderer operation:

```text
renderSceneGraphToCanvasV1(input)
```

It consumes:

```text
ResolvedSceneGraphV1
caller-owned Canvas target
SceneRendererResourceProviderV1
SceneRendererSurfaceFactoryV1
optional AbortSignal
```

and returns the exact canonical structured renderer result/receipt.

The operation must be deterministic, async only for preparation, and use a synchronous final commit.

---

# 2. Public Render Input

Implement/export the exact canonical:

```text
SceneRendererRenderInputV1
```

from `SCENE_RENDERER.md`.

Use EXACT current field names/types.

Expected conceptual fields:

```text
graph
target
resourceProvider
surfaceFactory
signal?
```

Do not add:

```text
fps
timeMs
template
runtimeContext
project
user
debug
devicePixelRatio
```

---

# 3. Public Operational API

Implement/export exactly:

```text
renderSceneGraphToCanvasV1(
  input: SceneRendererRenderInputV1
): Promise<SceneRendererResultV1<SceneRendererRenderReceiptV1>>
```

or the exact canonical signature already documented.

Do not add a second renderer operation.

---

# 4. No Stateful Renderer Object

Do NOT add:

```text
new SceneRenderer()
createRenderer()
Renderer class
renderer singleton
```

Public V1 operational API remains function-based.

---

# 5. Public Input Validation Order

Use the exact canonical validation order from `SCENE_RENDERER.md`:

1. cancellation-at-entry check;
2. Scene Graph 1.1 runtime-schema parse;
3. renderer semantic graph cross-field validation;
4. Scene Graph version compatibility confirmation when not already enforced by the parse;
5. target Canvas/environment and backing-dimension validation;
6. continue the canonical Task 9 orchestration.

Preserve canonical error ordering.

Both graph-validation layers are public input validation. Do not call the resource provider or
surface factory, populate scenes, or mutate the target until both have succeeded.

---

# 6. Scene Graph Runtime Validation

Reuse the public Scene Graph V1.1 runtime schema from:

```text
@app-promo/template-engine
```

Do NOT duplicate/rebuild Scene Graph validation.

Malformed graph:

```text
invalid_scene_graph
```

with canonical safe path/message behavior.

No partial rendering.

After this base structural parse succeeds, run one internal renderer semantic validator over the
parsed graph. It remains internal and MUST NOT be exported from the package root.

---

# 7. Scene Graph Version

Current renderer accepts exactly:

```text
sceneGraphVersion = "1.1"
```

No V1.0 adapter.

No silent coercion.

---

# 8. Target Validation

Reuse Task 1 canonical target validation.

Do NOT duplicate:

- dimension checks,
- context.canvas identity checks,
- Canvas capability checks.

Target backing dimensions must exactly equal:

```text
graph.canvas.width
graph.canvas.height
```

No resize.

No DPR.

---

# 9. Audio Boundary

`graph.audio` is part of the validated Scene Graph but Task 9 visual renderer does NOT:

- play audio,
- mix audio,
- schedule audio,
- call Web Audio.

Ignore it visually after validation.

Do not strip/mutate it.

---

# 10. Active Scene Count

Task 9 must respect current Scene Graph contract:

```text
transition == null
→ exactly one active scene

transition != null
→ exactly two active scenes [from, to]
```

The base runtime schema does not currently enforce these cross-field relationships. Task 9 MUST
therefore validate them as public Scene Graph semantics after schema parse and before surface or
provider work, in this exact first-failure order:

1. transition presence versus `activeScenes` count;
2. `transition.fromSceneId === activeScenes[0].sceneId`;
3. `transition.toSceneId === activeScenes[1].sceneId`.

Every failure returns `invalid_scene_graph`. Exact paths are:

```text
wrong active-scene count → ["activeScenes"]
fromSceneId mismatch     → ["transition", "fromSceneId"]
toSceneId mismatch       → ["transition", "toSceneId"]
other field-addressable transition cross-field defect → ["transition"]
```

Stop at the first failure. Make zero provider calls, zero surface acquisitions, zero scene-
population calls, and zero target writes. Do not look up TemplateV1 scenes or recompute timeline,
progress, local time, or easing. The current canonical contract adds no separate distinct-scene-ID
rule beyond these relationships.

---

# 11. Resource Preparation Phase

Resource preparation occurs BEFORE caller-target mutation.

All async provider work occurs in this phase.

Task 9 must discover resources needed ONLY by the CURRENT resolved graph.

Do not inspect TemplateV1.

Do not preload unrelated template/project assets.

---

# 12. Resource Need by Node Type

Canonical needs:

## Text

```text
ResolvedTextNodeV1
→ prepareFont(node.font, signal)
```

## Image

```text
ResolvedImageNodeV1
→ prepareImage(node.source, signal)
```

## Video

```text
ResolvedVideoNodeV1
→ prepareVideoFrame(request derived from already-resolved node fields, signal)
```

## Shape

```text
no prepared resource
```

## Card

```text
no prepared resource
```

## Device

```text
prepareDevice(node.device, signal)
+
prepare screen image OR screen video frame
```

## Effect

```text
no prepared resource
```

Use exact canonical Task 2 signatures.

---

# 13. No Resource-Time Recompute

Task 9 may BUILD provider request objects from already-resolved fields.

It MUST NOT recompute engine semantics.

For ordinary video, request uses exactly resolved:

```text
node.source
node.requestedPlaybackMs
node.loop
node.muted
```

or exact current fields.

For Device video screen, request uses exactly:

```text
node.screenSource
node.screenPlayback.requestedPlaybackMs
node.screenPlayback.loop
node.screenPlayback.muted
```

No activeRange/startOffset/local-time math.

---

# 14. Device Image Preparation

For Device image screen:

```text
prepareDevice(node.device)
prepareImage(node.screenSource)
```

`screenPlayback` must already be null.

No video provider call.

---

# 15. Device Video Preparation

For Device video screen:

```text
prepareDevice(node.device)
prepareVideoFrame(...)
```

using exact resolved `screenPlayback`.

No image provider call.

---

# 16. Device Audio Impossible

If impossible Device audio screen reaches integration after graph validation:

```text
renderer_invariant_violation
```

No prepareAudio.

No Web Audio.

---

# 17. Provider Invocation Wrapper

Reuse Task 2 canonical safe provider invocation/mapping primitive.

Do NOT duplicate operation/reason mapping.

Provider raw throw/rejection MUST NOT escape.

Cancellation override remains canonical:

```text
render_cancelled
path: null
```

---

# 18. Canonical Resource Paths

Pass exact graph field path into Task 2 provider mapping.

Use current active-scene/layer indexes.

Examples:

```text
["activeScenes", sceneIndex, "layers", layerIndex, "font"]
["activeScenes", sceneIndex, "layers", layerIndex, "source"]
["activeScenes", sceneIndex, "layers", layerIndex, "device"]
["activeScenes", sceneIndex, "layers", layerIndex, "screenSource"]
```

Do not derive paths from IDs.

---

# 19. Provider Operation Ordering

Use this exact sequential provider-call traversal:

```text
activeScenes[] order
→ layers[] order
→ per-node required provider operations in documented order
```

The node-specific operation order is:

```text
Text                 → prepareFont
Image                → prepareImage
Video                → prepareVideoFrame
Shape/Card/Effect    → no provider call
Device image screen  → prepareDevice, then prepareImage
Device video screen  → prepareDevice, then prepareVideoFrame
```

Prepare every resource-bearing node occurrence in array order. Do not sort or interleave scenes,
layers, node types, IDs, resources, or operations. If `prepareDevice` fails, do not call that
Device's screen operation. The first provider failure stops all later traversal after canonical
cancellation precedence. Do not use `Promise.all`, `Promise.allSettled`, provider races, or any
other parallel provider preparation.

---

# 20. Resource Deduplication

Phase 3 V1 has no renderer-owned resource deduplication, memoization, or prepared-resource cache.
If two node occurrences use the same resource reference or identical request, invoke the provider
once per node occurrence in canonical traversal order. Device nodes issue both canonical provider
operations even when an earlier Device requested the same identities. The injected provider may
cache internally; provider-owned caching does not change the renderer's observable call sequence.

---

# 21. Prepared Resource Validation

Every provider success result must pass Task 2 canonical prepared-resource validation before scene rendering.

Malformed provider success:

map according to Task 2 canonical failure/error behavior.

No unvalidated drawable reaches node renderer.

---

# 22. Prepared Resource Pairing

Create internal per-active-node prepared-resource state.

It must pair prepared values to the exact resolved node occurrence.

Do not pair by non-unique type alone.

Do not mutate Scene Graph nodes to attach resources.

---

# 23. No Public Prepared Graph

Prepared-resource pairing is INTERNAL.

Do NOT expose a second public:

```text
PreparedSceneGraph
HydratedSceneGraph
RendererSceneGraph
```

contract.

Public input remains `ResolvedSceneGraphV1`.

---

# 24. Cancellation Checkpoints

Implement the exact canonical cancellation checkpoints already documented.

They are exactly:

```text
A. function entry
B. after graph/target/environment validation
C. after each awaited resource-provider operation
D. before scene-surface drawing when control has returned from asynchronous resource work
E. immediately before caller-target commit
```

`SceneRendererSurfaceFactoryV1.create` is synchronous, so there is no separate cancellation
checkpoint after surface acquisition. Do not add checks between synchronous nodes, during scene
population, inside transition composition, or during commit. An abort after checkpoint E cannot
cancel the current uninterrupted synchronous commit.

---

# 25. Abort Result

Observed cancellation:

```text
render_cancelled
path: null
```

No target mutation if observed before final commit.

No provider error mapping overrides cancellation.

---

# 26. Prepare-Then-Commit Guarantee

Before final target commit:

```text
caller target must remain unchanged by renderer writes
```

Task 9 may freely mutate renderer-owned temporary surfaces.

It must NOT clear/draw caller target early.

---

# 27. Temporary Surface Acquisition

Task 9 exclusively invokes:

```text
SceneRendererSurfaceFactoryV1
```

using Task 1 canonical validation.

Do NOT allocate Canvas directly elsewhere.

---

# 28. Required Temporary Surfaces

Use the exact minimum bounded surface set implied by current architecture.

Expected V1 conceptual set:

```text
one reusable full-size node scratch
one full-size scene surface for first active scene
second full-size scene surface only when two active scenes exist
```

Do NOT allocate one scene surface per all template scenes.

Do NOT allocate a hidden extra transition surface unless canonical docs already require it.

Preflight exact architecture.

---

# 29. Surface Acquisition Order

Acquire temporary surfaces in exactly this order:

```text
1. node scratch
2. scene surface A for activeScenes[0]
3. scene surface B for activeScenes[1], only when two active scenes exist
```

For one active scene, acquire scratch then scene A only. Register every successfully acquired
surface for cleanup immediately before attempting the next acquisition or later work.

---

# 30. Surface Validation

Reuse Task 1 validation for every acquired temporary surface.

Validate:

```text
exact width/height
context.canvas identity
usable Canvas APIs
callable release
non-thenable sync result
```

Factory throw/invalid result maps canonically.

---

# 31. Acquired Surface Tracking

As soon as a temporary surface acquisition succeeds, register it for exactly-once cleanup.

If a later acquisition fails:

already-acquired surfaces still get release attempted exactly once.

No leak.

---

# 32. Scene Population

For each active scene, Task 9 invokes Task 3 scene population with:

```text
supplied scene surface
shared reusable node scratch surface
activeScene.layers[]
node draw dispatcher/callback
```

Task 9 does NOT duplicate Task 3:

- scene clear,
- scratch clear,
- world transform,
- common opacity,
- common blur,
- layer ordering.

---

# 33. Node Dispatcher

Task 9 owns integrated dispatch across exactly seven node types:

```text
text
image
video
shape
device
card
effect
```

No group.

No unknown custom type.

---

# 34. Text Dispatch

Text node dispatch passes:

```text
ResolvedTextNodeV1
PreparedFontV1
scratch context/path
```

to Task 4 renderer.

No provider call inside Task 4.

---

# 35. Image Dispatch

Pass:

```text
ResolvedImageNodeV1
PreparedImageV1
```

to Task 5 image renderer.

---

# 36. Video Dispatch

Pass:

```text
ResolvedVideoNodeV1
PreparedVideoFrameV1
```

to Task 6 video renderer.

---

# 37. Shape Dispatch

Pass:

```text
ResolvedShapeNodeV1
```

to Task 5 shape renderer.

No prepared resource.

---

# 38. Device Dispatch

Pass:

```text
ResolvedDeviceNodeV1
PreparedDeviceAssetV1
prepared screen image/video
```

to Task 6 Device renderer.

---

# 39. Card Dispatch

Pass:

```text
ResolvedCardNodeV1
```

to Task 5 Card renderer.

---

# 40. Effect Dispatch

Pass:

```text
ResolvedEffectNodeV1
```

to Task 7 effect renderer.

Preserve:

```text
effect_complexity_exceeded
```

if returned.

Do NOT convert it to invariant failure.

---

# 41. Dispatcher Exhaustiveness

Unknown impossible node type:

```text
renderer_invariant_violation
```

No silent skip.

No default success branch.

This invariant classification applies only after both public graph-validation layers have
succeeded. It does not apply to active-scene/transition cross-field defects, which are
`invalid_scene_graph`.

---

# 42. Node Error Propagation

Task 9 preserves canonical renderer errors returned by lower tasks.

Do NOT blanket-convert:

```text
effect_complexity_exceeded
unsupported_canvas_environment
...
```

into invariant errors.

Only unexpected impossible integration bugs become:

```text
renderer_invariant_violation
```

---

# 43. Stop on First Failure

Use the exact canonical error-collection behavior.

If renderer public contract is single-error/failure-array with one error:

stop at first deterministic failure.

If canonical result supports multiple errors and docs require accumulation:

follow that.

Preflight actual contract.

Do not invent accumulation.

---

# 44. Scene Population Ordering

Populate active scenes in exact:

```text
graph.activeScenes[]
```

order.

During transition:

```text
from scene first
to scene second
```

No ID sorting.

---

# 45. Shared Scratch Reuse

One reusable node scratch surface may be reused across both active scene populations because Task 3 clears it before every node.

No simultaneous async scene population.

Scene population is synchronous after all resources are prepared.

---

# 46. Transition Composition

After scene population, Task 9 invokes Task 8 compositor.

Do NOT duplicate transition formulas.

Task 8 consumes:

```text
completed scene surface(s)
graph.transition
canvas width/height
destination context
```

according to its exact internal API.

---

# 47. Final Destination

Follow exact `SCENE_RENDERER.md` prepare-then-commit architecture.

Expected V1:

```text
final caller target context
```

is the Task 8 destination DURING the synchronous commit after final cancellation check.

Do NOT mutate target before that point.

If current architecture instead defines an internal composition surface then copy-to-target:

use exact docs.

Preflight this ownership and stop if ambiguous.

---

# 48. Final Cancellation Check

Immediately before the FIRST caller-target mutation:

```text
if signal?.aborted:
    return render_cancelled
    do not clear/draw target
```

This is mandatory.

---

# 49. Synchronous Commit Critical Section

After final cancellation check:

```text
NO await
NO cancellation checkpoint
```

inside commit.

Canonical commit concept:

```text
save/reset target state
→ clear full target transparent
→ Task 8 single-scene/transition composition
→ restore/reset
```

Use exact current docs and Task 1 clear/state foundation.

---

# 50. Target First Mutation

The first renderer pixel mutation of caller target is:

```text
canonical transparent clear
```

inside final synchronous commit.

No earlier clear.

---

# 51. Abort After Final Check

If signal becomes aborted after the final pre-commit check but before JS returns from the uninterrupted synchronous commit:

current commit completes.

Do NOT return cancellation after a successful uninterrupted commit solely because signal is now aborted.

This rule is already canonical.

---

# 52. Pre-Commit Failure Target Guarantee

Any failure before target commit:

```text
target remains unchanged
```

including:

- invalid graph
- invalid target
- provider failure
- resource validation failure
- surface acquisition failure
- scene population failure
- effect complexity failure
- cancellation

---

# 53. Commit Failure

If synchronous target commit fails AFTER target clear begins:

canonical behavior:

```text
best-effort reset target state
best-effort clear target fully transparent
return renderer_invariant_violation
```

Raw Canvas error does not escape.

No intentional partial frame.

---

# 54. Surface Release Timing

Use exact canonical release timing from `SCENE_RENDERER.md`.

Current reviewed architecture previously specified release AFTER final target commit because scene surfaces are needed during commit.

Preserve exact current rule.

Do not change it in Task 9.

---

# 55. Exactly-Once Release

Every successfully acquired temporary surface:

```text
release attempted exactly once
```

regardless of:

- preparation failure after acquisition,
- scene-render failure,
- cancellation,
- commit failure,
- success.

No double release.

---

# 56. Release Order

Release in exact reverse acquisition order (LIFO):

```text
two active scenes → scene B, scene A, node scratch
one active scene  → scene A, node scratch
```

On partial acquisition failure, release only successfully acquired surfaces in reverse order. If
one release fails, continue attempting every remaining release in LIFO order. Every successfully
acquired surface receives exactly one release attempt. Existing primary-error precedence and
release-only invariant behavior remain unchanged.

---

# 57. Release Failure With Existing Primary Error

If a primary renderer error/cancellation already exists and release also fails:

```text
primary error wins
```

Raw release error does not escape.

No second public error unless canonical contract explicitly supports it.

---

# 58. Release-Only Failure After Successful Commit

If render/commit succeeded but release fails:

```text
return renderer_invariant_violation
```

and apply exact canonical target behavior.

Previously canonicalized:

```text
best-effort clear caller target transparent
```

before returning failure.

Use current docs.

---

# 59. Multiple Release Failures

Follow current canonical precedence.

Do NOT create arbitrary multi-error aggregation.

All successfully acquired surfaces still receive one release attempt.

---

# 60. Render Receipt

On final SUCCESS only, return exact:

```text
SceneRendererRenderReceiptV1
```

with no extra fields.

No receipt on failure.

No timing/debug telemetry.

No random ID.

No timestamp.

---

# 61. Receipt Values

Use exact canonical receipt fields/values from `SCENE_RENDERER.md`.

Do not invent:

- duration,
- renderedAt,
- resource count,
- draw-call count.

---

# 62. JSON-Safe Public Result

Public success/failure result remains canonical and safely serializable to the extent documented.

Browser Canvas handles must NOT appear in receipt/error.

---

# 63. No Graph Mutation

Task 9 MUST NOT mutate:

```text
graph
activeScenes
nodes
transition
resource refs
prepared input request objects supplied to provider
```

Prepared resources remain separate internal state.

---

# 64. No Provider Resource Mutation

Do not mutate provider-returned persistent prepared handles.

Renderer borrows them.

Do not dispose/revoke them.

---

# 65. No Renderer-Owned Persistent Cache

Task 9 must not introduce:

- module-global prepared-resource cache,
- scene cache,
- target cache,
- project/user cache.

One-render-call local structures only.

---

# 66. No Resource Preload Beyond Current Graph

Only resources required by currently active visual nodes.

Do not prepare resources for inactive scenes or absent nodes.

---

# 67. No Engine Recompute

Task 9 MUST NOT calculate:

```text
bindings
theme
font fallback
aspect/duration variant
scene timing
animation
activeRange
typewriter
group transform
layer order
transition easing
video requestedPlaybackMs
Device requestedPlaybackMs
audio fades
```

---

# 68. Deterministic Ordering

All integrated iteration must be deterministic.

At minimum:

```text
active scene order
layer order
provider-call order
surface acquisition order
surface release order
```

must follow canonical docs.

---

# 69. No Parallel Promise Scheduling Unless Canonical

Do NOT use:

```text
Promise.all
```

for resource preparation unless canonical docs explicitly define parallel provider calls and deterministic error precedence.

Sequential deterministic preparation is preferred when docs require stable call/error order.

Preflight actual rule.

---

# 70. Error Precedence

Preserve exact deterministic precedence among:

```text
entry cancellation
graph validation
target validation
provider/resource failures
surface failures
node render failures
transition/commit failures
release failures
```

Use canonical docs.

Do not let Promise race order choose public error.

---

# 71. Public Package Root

After Task 9, export exactly the intended new public API:

```text
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
```

plus existing public Task 1/2 contracts.

Do NOT export internal:

- node dispatcher,
- prepared-resource maps,
- surface tracker,
- commit helper,
- release helper,
- transition helpers,
- node renderers.

---

# 72. No Second Render API

No:

```text
renderFrame
renderToCanvas
renderScene
createRenderer
```

exports.

---

# 73. No React / Next

No framework integration.

---

# 74. No Headless Chromium

Task 9 remains browser renderer core only.

No Puppeteer/Playwright/Chromium orchestration.

---

# 75. No FFmpeg

No video encoding/export.

---

# 76. No Audio Playback

No Web Audio.

---

# 77. No DB / Storage / Queue / Billing

Resource provider remains injected abstraction.

No app infrastructure imports.

---

# 78. Internal Module Organization

Use small integration modules consistent with repository style.

Conceptually:

```text
src/internal/render-scene-graph.ts
src/internal/resource-preparation.ts
src/internal/node-dispatch.ts
src/internal/surface-lifecycle.ts
src/render-scene-graph-to-canvas.ts
```

Exact naming may differ.

Keep public root clean.

---

# 79. Integrated Fixtures

Add deterministic Task 9 fixtures that exercise all seven node types and both scene-count modes.

At minimum create:

```text
single-scene integration fixture
two-scene transition fixture
resource-heavy fixture
error fixture set
```

Do not add large binary media.

Use fake prepared browser handles/providers.

---

# 80. All Seven Node Types Integration

At least one successful public API integration fixture must cover:

```text
text
image
video
shape
device
card
effect
```

across one or more active scenes.

---

# 81. Resource Provider Fixture

Create deterministic fake provider implementing exactly:

```text
prepareImage
prepareVideoFrame
prepareFont
prepareDevice
```

Record call order and inputs.

No network.

---

# 82. Surface Factory Fixture

Create deterministic synchronous fake surface factory.

Record:

- acquisition order,
- requested dimensions,
- release count/order.

No real DOM required unless existing browser test infrastructure uses it.

---

# 83. Target Fixture

Use deterministic fake caller target/context able to record:

```text
clear
drawImage
transform
alpha
filter
clip
save/restore
```

and preserve an identifiable "old frame" state for pre-commit tests.

---

# 84. Test — Public API Success, Single Scene

Call:

```text
renderSceneGraphToCanvasV1(...)
```

with one active scene.

Verify:

- graph validated,
- resources prepared,
- temp surfaces acquired,
- scene populated,
- Task 8 single-scene composition used,
- target first mutated only at commit,
- releases exactly once,
- canonical receipt returned.

---

# 85. Test — Public API Success, Transition

Two active scenes + transition.

Verify:

- active scene order [from,to],
- both populated,
- Task 8 transition compositor used,
- target commit synchronous,
- surfaces released once.

---

# 86. Test — All Seven Nodes

Successful integrated graph includes every V1 visual node type.

Verify each corresponding renderer is invoked through the integrated dispatcher.

No unknown/group node.

---

# 87. Test — Provider Call Order

Use a graph with mixed resources.

Assert exact `activeScenes[]` order, then exact `layers[]` order, then node-specific provider order.
Cover Text → `prepareFont`, Image → `prepareImage`, Video → `prepareVideoFrame`, Device image →
`prepareDevice` then `prepareImage`, and Device video → `prepareDevice` then
`prepareVideoFrame`. Assert a Device preparation failure prevents its screen operation and the
first provider failure prevents all later traversal. Duplicate resource references must still
produce one provider call per node occurrence. Assert there is no parallel provider preparation.

---

# 88. Test — Video Request Pass-Through

Ordinary video provider request receives exact:

```text
requestedPlaybackMs
loop
muted
```

from Scene Graph.

No recomputation.

---

# 89. Test — Device Video Request Pass-Through

Device video screen provider request receives exact:

```text
screenPlayback.requestedPlaybackMs
loop
muted
```

No recomputation.

---

# 90. Test — Resource Path Mapping

Provider failure for each resource category yields exact canonical Scene Graph path.

Numeric indexes remain numeric.

---

# 91. Test — Provider Failure Leaves Target Untouched

For each representative provider failure:

```text
target old-frame state unchanged
```

No target clear.

---

# 92. Test — Prepared Resource Validation Failure

Provider returns malformed success.

Expected canonical safe error.

Target unchanged.

Surfaces/resources cleanup follows ownership/lifecycle exactly.

---

# 93. Test — Entry Cancellation

Signal already aborted before call:

```text
render_cancelled
path null
```

No provider calls.

No surface acquisition if canonical checkpoint occurs first.

Target unchanged.

This covers checkpoint A. Separately assert checkpoint B immediately after
graph/target/environment validation and before later orchestration.

---

# 94. Test — Cancellation During Provider Preparation

For checkpoint C, each awaited provider operation is followed by the canonical cancellation check.
Provider resolves and signal becomes aborted at that checkpoint.

Expected:

```text
render_cancelled
```

Target unchanged.

Already-acquired surfaces are released exactly once in LIFO order if acquisition already happened.
Also cover checkpoint D before scene-surface drawing when control has returned from asynchronous
resource work. There is no cancellation checkpoint after synchronous surface acquisition and no
check during synchronous scene/node/transition drawing.

---

# 95. Test — Cancellation Immediately Before Commit

All preparation and scene rendering complete.

Abort observed at checkpoint E immediately before caller-target commit:

```text
target unchanged
```

No target clear/draw.

Cleanup runs.

---

# 96. Test — Abort After Final Check

Simulate signal state change only after final pre-commit check while synchronous commit commands run.

Current commit succeeds.

Do not convert success into cancellation after commit.

---

# 97. Test — Target First Mutation

Record caller target commands.

Assert no renderer write occurs before final:

```text
transparent clear
```

commit step.

---

# 98. Test — Commit Success

Exact commit sequence according to canonical architecture:

```text
save/reset
clear target transparent
Task 8 composition
restore/reset
```

No await.

Receipt returned only after canonical cleanup succeeds.

---

# 99. Test — Commit Failure

Canvas throws after target clear begins.

Expected:

```text
renderer_invariant_violation
```

and best-effort full transparent target cleanup.

No partial frame intentionally retained.

---

# 100. Test — Surface Acquisition Failure

Factory fails on first/second/third acquisition according to available modes.

Verify:

- canonical error,
- target unchanged,
- first acquisition failure causes no release,
- scene A acquisition failure releases scratch exactly once,
- scene B acquisition failure releases scene A then scratch exactly once each,
- never-acquired surfaces not released.

---

# 101. Test — Exactly-Once Release on Success

Every acquired temporary surface:

```text
release count == 1
```

No leaks.

No double release.

---

# 102. Test — Exactly-Once Release on Primary Failure

Induce node render/provider/commit-preparation failure after acquisitions.

Every acquired surface still release attempted exactly once.

Primary error remains public result.

---

# 103. Test — Release-Only Failure

Rendering/commit succeeds, then one release fails.

Expected:

```text
renderer_invariant_violation
```

and canonical target cleanup behavior.

No success receipt.

---

# 104. Test — Primary Error + Release Failure

Primary error wins.

Release raw error hidden.

All release attempts still made according to canonical rules.

---

# 105. Test — Release Order

Assert scene B → scene A → scratch for two active scenes and scene A → scratch for one active
scene. If one release fails, assert remaining releases are still attempted in that same LIFO order.
No unordered Set/object behavior.

---

# 106. Test — Effect Complexity Integration

Graph contains Task 7 pattern exceeding budget.

Public result:

```text
effect_complexity_exceeded
```

preserved.

Target unchanged because failure occurs pre-commit.

No blanket invariant conversion.

---

# 107. Test — Invalid Graph

Cover the two public validation layers separately.

A structurally malformed graph object rejected by the base runtime schema returns:

```text
invalid_scene_graph
```

A structurally parseable graph must be rejected by renderer semantic validation for each case:

```text
transition null + 0 active scenes → invalid_scene_graph, ["activeScenes"]
transition null + 2 active scenes → invalid_scene_graph, ["activeScenes"]
transition present + 1 active scene → invalid_scene_graph, ["activeScenes"]
transition present + 3 active scenes → invalid_scene_graph, ["activeScenes"]
fromSceneId mismatch → invalid_scene_graph, ["transition", "fromSceneId"]
toSceneId mismatch → invalid_scene_graph, ["transition", "toSceneId"]
```

Also prove that null transition plus one active scene and transition plus exactly two matching
active scenes pass semantic validation.

No target mutation.

No provider calls or surface-factory calls for any invalid fixture.

No scene population.

---

# 108. Test — Scene Graph 1.0 Rejected

Current public renderer rejects old:

```text
sceneGraphVersion = "1.0"
```

through canonical invalid/version handling.

No compatibility adapter.

---

# 109. Test — Invalid Target

Wrong backing dimensions/context mismatch:

canonical Task 1 error.

No provider calls.

No surfaces.

No target mutation.

---

# 110. Test — No Audio Playback

Graph with active audio state still causes:

```text
zero audio playback/mixing calls
```

Visual render succeeds.

---

# 111. Test — Graph Immutability

Freeze/deep-copy graph before render.

After success/failure:

```text
graph deep-equal original
```

No resource attachment mutation.

---

# 112. Test — Prepared Resource Ownership

Fake prepared handles track disposal methods.

Renderer must not call provider-owned:

```text
dispose
close
revoke
```

unless current contract explicitly says otherwise, which it should not.

---

# 113. Test — Repeat Determinism

Same graph, equivalent fresh fake provider/surfaces/target:

result receipt and recorded deterministic render command sequence equivalent.

Ignore intentionally different object identities.

No clock/randomness.

---

# 114. Test — Cross-Call Isolation

Run:

```text
render A
render B
render A
```

with separate targets/providers.

First and third A behavior equivalent.

No module-global state.

---

# 115. Test — Public Export Boundary

Package root now MUST export:

```text
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
```

and still MUST NOT export internals.

---

# 116. Test — No Competing API

Ensure no public:

```text
renderFrame
renderScene
renderToCanvas
createRenderer
```

---

# 117. Test — No Engine Semantics Recompute

Use integration fixture with distinctive resolved:

- text visibleText,
- world transform,
- opacity/blur,
- video playback,
- transition easedProgress.

Verify renderer consumes them as-is.

No raw TemplateV1 needed.

---

# 118. Test — Public Result Safety

Failure JSON/enumerable fields contain only canonical public renderer error shape.

No raw provider/Canvas/surface exceptions.

---

# 119. Test — Receipt Exactness

Success receipt has exact canonical keys only.

No timestamps/performance/debug fields.

---

# 120. Async Boundary

Only provider preparation is async.

Surface factory, scene population, transition composition and final commit remain synchronous according to canonical contracts.

Do not add needless microtasks around Canvas drawing.

---

# 121. Sequential Error Determinism

If canonical preparation is sequential, test that two possible failing resources always report the first canonical traversal failure, not Promise race result.

No `Promise.all` race.

---

# 122. Surface Count Bounded

For:

```text
one active scene
```

acquire only canonical required temporary surfaces.

For:

```text
two active scenes
```

acquire only canonical required additional scene surface.

No all-template-scene allocation.

---

# 123. No Memory Retention

After render returns, Task 9 must not retain references in global/module state to:

- graph,
- target,
- prepared resources,
- temporary surfaces,
- provider.

No listener/timer.

---

# 124. Error Path Isolation

Returned error path arrays must not alias mutable caller-owned arrays.

Preserve existing copy semantics.

---

# 125. No New External Dependency

Expected:

```text
package.json unchanged
pnpm-lock.yaml unchanged
```

Task 9 should use current modules/contracts only.

No orchestration library.

---

# 126. Security

Production Task 9 source MUST NOT use:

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

except platform-native AbortSignal inspection and Canvas APIs.

---

# 127. Dependency Boundary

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

# 128. Existing Regressions

All current baselines must remain green:

```text
Scene Renderer: 270 tests
Template Engine: 419 tests
Template Schema: 470 tests
Repository: 1254 tests
```

Report final actual counts.

---

# 129. Quality Gates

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

# 130. Security / Dependency Gates

Run repository-standard:

- secret scan
- dependency audit
- package/import boundary

Report exact results.

---

# 131. CURRENT_STATE Update

After Task 9 passes all gates, update:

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
Task 9 — Complete

Public API:
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1

Next:
Task 10 — Determinism, Security, Performance & Visual Regression Hardening
```

Use exact canonical Task 10 title.

---

# 132. Canonical Docs

Do NOT modify:

```text
SCENE_RENDERER.md
PHASE_3_SCENE_RENDERER.md
```

unless preflight discovers a genuine implementation-blocking contradiction.

If so:

```text
STOP.
Do not silently resolve integration semantics.
Report exact issue.
```

---

# 133. Scope Check

Before completion confirm Task 9 did NOT implement:

```text
Task 10 hardening/visual golden suite beyond focused integration fixtures
Headless Chromium
FFmpeg
export pipeline
audio playback
React/Next UI
DB/storage/queue/billing
Phase 4 functionality
```

---

# 134. Completion Gate

Task 9 is complete only if:

```text
[ ] preflight passed
[ ] SceneRendererRenderInputV1 implemented/exported
[ ] renderSceneGraphToCanvasV1 implemented/exported
[ ] exactly one public operational renderer API
[ ] Scene Graph V1.1 validation reused
[ ] base Scene Graph runtime parse and internal renderer semantic validation are distinct
[ ] null transition requires exactly one active scene
[ ] present transition requires exactly two active scenes
[ ] transition IDs match activeScenes[0]/activeScenes[1]
[ ] semantic graph defects return invalid_scene_graph with canonical paths
[ ] semantic graph validation precedes provider calls and surface acquisition
[ ] renderer_invariant_violation is limited to post-validation internal impossibilities
[ ] invalid graph fails before mutation
[ ] target validation reused
[ ] audio ignored visually
[ ] resource needs derived from active resolved nodes only
[ ] provider call order canonical
[ ] provider preparation sequential and first failure stops traversal
[ ] Device preparation precedes its screen operation
[ ] duplicate resource refs still call provider per node occurrence
[ ] no renderer-owned resource deduplication
[ ] provider mapping reused
[ ] prepared-resource validation reused
[ ] node/resource pairing internal
[ ] ordinary video request pass-through exact
[ ] Device video request pass-through exact
[ ] no playback recomputation
[ ] temporary surfaces acquired only by Task 9
[ ] acquisition order scratch → scene A → scene B
[ ] surface validation reused
[ ] acquired surfaces tracked immediately
[ ] Task 3 populates active scenes
[ ] one reusable scratch used canonically
[ ] all seven node types dispatched
[ ] lower-task renderer errors preserved
[ ] effect_complexity_exceeded preserved
[ ] active scene order preserved
[ ] Task 8 compositor reused
[ ] no transition formula duplication
[ ] cancellation checkpoints exact
[ ] exact architecture A–E model with no F checkpoint
[ ] no surface-acquisition or mid-synchronous-draw cancellation checkpoint
[ ] target unchanged before commit
[ ] final cancellation check exact
[ ] final commit synchronous
[ ] target first mutation is transparent clear
[ ] abort-after-final-check rule exact
[ ] commit failure cleanup exact
[ ] every acquired surface release attempted exactly once
[ ] release order reverse acquisition / LIFO
[ ] release attempts continue after individual release failure
[ ] primary error beats release error
[ ] release-only failure behavior exact
[ ] success receipt exact
[ ] no receipt on failure
[ ] graph not mutated
[ ] provider-owned handles not disposed
[ ] no global cache/state
[ ] no unrelated resource preloading
[ ] public internals not exported
[ ] no competing renderer API
[ ] integrated fixtures cover all seven nodes
[ ] single-scene integration passes
[ ] transition integration passes
[ ] failure/cancellation/release fixtures pass
[ ] Task 1–8 regressions pass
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
[ ] no new external dependencies
[ ] CURRENT_STATE updated
[ ] Task 10 not started
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

List important files created/changed.

## Preflight

Confirm canonical Task 9 integration preflight passed.

## Public API

Report exact:

```text
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
```

signature/result/receipt behavior.

## Validation

Report:

- Scene Graph validation,
- Scene Graph 1.1 compatibility,
- target validation,
- pre-mutation guarantees.

## Resource Preparation

Report:

- deterministic traversal/call order,
- Text/Image/Video/Device needs,
- ordinary video request pass-through,
- Device video request pass-through,
- provider error mapping reuse,
- prepared-resource validation.

## Surface Lifecycle

Report:

- acquisition count/order,
- reusable scratch,
- scene surfaces,
- validation,
- exactly-once release,
- release order,
- primary/release failure precedence.

## Scene Population / Node Dispatch

Confirm Task 3 plus Tasks 4–7 are integrated for exactly seven node types.

## Transition Composition

Confirm Task 8 is reused and no transition semantics are recomputed.

## Cancellation / Commit

Report:

- checkpoints,
- prepare-then-commit,
- target first mutation,
- final cancellation check,
- synchronous commit,
- abort-after-final-check,
- commit failure cleanup.

## Public Result / Receipt

Report exact success receipt and safe error behavior.

## Public Package Boundary

List intended new Task 9 public exports.

Confirm internals remain internal and no competing renderer API exists.

## Tests

Report:

- Scene Renderer test files/count
- Scene Renderer test count
- Template Engine test count
- Template Schema test count
- repository total
- key Task 9 integration/failure regressions.

## Quality / Security Gates

Report:

- format
- lint
- typecheck
- test
- build
- secret scan
- dependency audit
- package/import boundary.

## Dependencies

Expected:

```text
none
```

Report manifest/lockfile status.

## Scope Check

Confirm Task 10, export pipeline and Phase 4 functionality were not implemented.

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List real remaining Task 9 issues only.

## Final Decision

Use exactly one:

**Phase 3 Task 9 complete. Task 10 may begin.**

or:

**Phase 3 Task 9 incomplete. Do not begin Task 10.**

Do not begin Task 10 automatically.

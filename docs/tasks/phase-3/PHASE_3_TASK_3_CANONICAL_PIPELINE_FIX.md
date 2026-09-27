# Codex Task — Phase 3 Task 3 Canonical Pipeline Documentation Fix
## Align Scene-Surface Ownership and Two-Stage Scratch → Scene Compositing

Phase 3 Task 3 preflight correctly stopped before implementation.

No code was changed.

The verified contradictions are:

1. `PHASE_3_SCENE_RENDERER.md` assigns Task 3:
   - full-size scene-surface rendering,
   - reusable full-size node scratch surface,
   - layer-array order.

2. The current Task 3 implementation task incorrectly excludes `scene surfaces` entirely.

3. `SCENE_RENDERER.md` defines a canonical TWO-STAGE node pipeline:
   - draw one node onto a full-size scratch surface using the node world transform,
     with `alpha = 1` and common filter disabled;
   - composite that completed scratch result onto the supplied scene surface at
     identity transform using `node.opacity`, `node.blur`, and `source-over`.

4. The current Task 3 instruction incorrectly applies:
   - world transform,
   - opacity,
   - common blur
   in the same node draw context before the node-specific callback.

These are semantically different pipelines.

This task is DOCUMENTATION ONLY.

Do NOT write Scene Renderer implementation code.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `docs/architecture/SCENE_RENDERER.md`
5. `docs/plans/PHASE_3_SCENE_RENDERER.md`
6. `docs/tasks/phase-3/PHASE_3_TASK_3_CANVAS_STATE_MATRIX_CLIPPING_COMMON_NODE_PIPELINE.md`
7. current Task 1 and Task 2 completion state only as needed

Do not load unrelated application or infrastructure code.

---

# 0. Mandatory Preflight

Before modifying documentation, re-verify the contradiction in CURRENT repository state.

Confirm canonical architecture requires:

```text
node-specific draw
→ full-size node scratch surface
→ world transform applied on scratch
→ scratch draw uses alpha = 1
→ scratch draw uses common filter = none
→ completed scratch composited onto scene surface
→ scene composite uses identity transform
→ scene composite uses node.opacity
→ scene composite uses node.blur
→ scene composite uses source-over
```

Also confirm Phase 3 plan assigns Task 3 responsibility for:

```text
supplied full-size scene surface behavior
reusable full-size node scratch surface behavior
active-scene layer-array order
```

while surface acquisition/lifecycle and final target commit belong elsewhere.

If CURRENT canonical docs no longer say this:

```text
STOP.
Do not modify documentation.
Report exact conflict.
```

---

# 1. Goal

Make the Task 3 implementation instruction match the canonical renderer architecture exactly.

This fix changes TASK OWNERSHIP / IMPLEMENTATION INSTRUCTIONS only.

Do NOT change renderer semantics.

---

# 2. Canonical Task 3 Ownership

Task 3 owns internal rendering behavior over ALREADY-SUPPLIED Canvas surfaces:

```text
supplied full-size scene surface/context
supplied reusable full-size node scratch surface/context
layer-array order
per-node scratch clear
per-node scratch drawing state
scratch → scene compositing
generic clipping/path primitives
Canvas state isolation
matrix/common-node invariant checks
```

Task 3 does NOT own:

```text
surface-factory acquisition
surface release lifecycle
surface pooling policy
resource-provider orchestration
node-specific rendering implementations
scene transition compositor
final caller-target commit
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
```

This distinction is normative.

---

# 3. Replace Broad “No Scene Surfaces” Exclusion

Remove/replace wording equivalent to:

```text
Task 3 does not own scene surfaces.
```

with exact narrower wording:

> Task 3 renders into caller/orchestrator-supplied full-size scene and reusable
> node-scratch surfaces. It does not acquire, release, pool, or commit those
> surfaces to the final caller target.

Do not leave the term `scene surfaces` broadly excluded.

---

# 4. Full-Size Scene Surface

Task 3 assumes one supplied scene surface whose backing dimensions equal:

```text
graph.canvas.width
graph.canvas.height
```

or the exact canonical scene dimensions supplied by the later integrated pipeline.

Task 3 does NOT allocate it.

Task 3 does NOT release it.

Task 3 clears/prepares it only according to the canonical scene-rendering routine defined in `SCENE_RENDERER.md`.

---

# 5. Reusable Full-Size Node Scratch Surface

Task 3 assumes one supplied reusable node scratch surface with the SAME full backing size as the scene surface:

```text
graph.canvas.width
graph.canvas.height
```

The scratch surface is reused for one visual node at a time.

Task 3 does NOT allocate or release it.

---

# 6. Why Scratch Is Full-Size

Document the canonical reason:

- `worldTransform` is already a world/canvas transform.
- The node is rendered into a full-size scratch surface in canvas/world coordinates.
- The completed scratch can therefore be composited 1:1 onto the scene surface
  using identity transform.

Do NOT introduce local-sized per-node scratch canvases in Task 3.

---

# 7. Canonical Per-Node Pipeline

Replace the previous single-context pipeline with this exact two-stage pipeline:

```text
For each visual node in activeScene.layers[] order:

A. Scratch preparation
   1. save/reset scratch state as required
   2. clear the entire scratch surface to transparent
   3. set scratch transform to identity before clear
   4. restore/reset deterministic draw state

B. Node draw into scratch
   1. save scratch context
   2. set world transform exactly:
        setTransform(a,b,c,d,tx,ty)
   3. set:
        globalAlpha = 1
   4. set:
        filter = "none"
   5. set:
        globalCompositeOperation = "source-over"
        unless node-specific canonical semantics later temporarily change it
   6. invoke node-specific draw callback
   7. restore scratch context

C. Scratch → scene composite
   1. save scene context
   2. set identity transform
   3. set:
        globalAlpha = node.opacity
   4. set:
        filter =
          node.blur === 0
            ? "none"
            : `blur(${node.blur}px)`
   5. set:
        globalCompositeOperation = "source-over"
   6. draw the full scratch canvas onto the scene surface at:
        0, 0
      with no scaling
   7. restore scene context
```

Use exact repository naming and Canvas APIs.

This pipeline is normative.

---

# 8. World Transform Ownership

`node.worldTransform` is applied ONLY during node-specific drawing into scratch.

Do NOT apply the world transform again during scratch → scene compositing.

Scene compositing uses identity transform.

---

# 9. Common Opacity Ownership

`node.opacity` is NOT applied during node-specific scratch draw.

Scratch node draw uses:

```text
globalAlpha = 1
```

Common opacity is applied ONLY during:

```text
scratch → scene composite
```

using:

```text
sceneContext.globalAlpha = node.opacity
```

---

# 10. Opacity Zero

If:

```text
node.opacity = 0
```

the node-specific draw callback still runs on scratch.

The scratch composite still occurs with:

```text
globalAlpha = 0
```

Do not structurally skip the node solely for zero opacity.

---

# 11. Common Blur Ownership

`node.blur` is NOT applied during node-specific scratch draw.

Scratch node draw uses:

```text
filter = "none"
```

Common blur is applied ONLY while compositing the completed scratch result onto the scene surface.

Exact mapping:

```text
node.blur === 0
→ sceneContext.filter = "none"

node.blur > 0
→ sceneContext.filter = `blur(${node.blur}px)`
```

---

# 12. Why Common Blur Is Post-Transform

Record canonical semantics:

> Common blur applies to the completed, world-transformed visual result of the
> node, not independently to each type-specific drawing command before the world
> transform is finalized.

Do not rewrite this as a CSS/DOM analogy.

---

# 13. Effect Blur Separation

Task 3 still owns only:

```text
node.blur
```

Effect-specific Glow:

```text
effect.blur
```

remains Task 7 behavior INSIDE the node-specific scratch draw.

Do NOT combine:

```text
node.blur + effect.blur
```

---

# 14. Composite Operation

Canonical scratch → scene composition uses:

```text
globalCompositeOperation = "source-over"
```

Task 3 must set this explicitly for the composite stage.

Do not rely on prior scene-context state.

---

# 15. Node Scratch Draw Composite Mode

The scratch stage begins with deterministic:

```text
globalCompositeOperation = "source-over"
```

before node-specific draw callback.

Later node-specific renderer tasks may temporarily use Canvas shadow/filter/path behavior only where canonical.

They must remain contained by scratch state isolation.

---

# 16. Layer Array Order

Task 3 owns iteration of:

```text
activeScene.layers[]
```

EXACTLY in array order for a supplied active scene.

Do NOT sort again.

Template Engine already resolved:

```text
zIndex
original scene index
```

ordering.

---

# 17. No Cross-Scene Ordering

Task 3 layer-array iteration applies WITHIN one supplied active scene.

Task 3 does not decide:

```text
from/to active scene order
transition composition order
```

Task 8/9 own scene-level composition.

---

# 18. Scene Surface Clear

If `SCENE_RENDERER.md` assigns scene-surface clear to the Task 3 scene routine:

document it exactly.

Expected canonical behavior:

```text
clear supplied scene surface to transparent
before rendering that active scene
```

Do NOT confuse this with final caller-target commit clear.

The final target remains untouched by Task 3.

---

# 19. Scratch Clear Every Node

The full reusable scratch surface MUST be cleared to transparent before EVERY visual node.

No prior-node residue may remain.

This is required even for:

```text
opacity = 0
```

and even when callback produces no visible pixels.

---

# 20. Scratch Clear Is Transform-Independent

Clear uses identity transform / full backing dimensions.

Prior node world transform must not limit the clear.

Reuse Task 1 transparent-clear foundation where canonical.

---

# 21. Canvas State Isolation — Scratch Draw

Scratch node draw uses a balanced save/restore scope.

State changes by node-specific callback must not leak to:

- scratch composite
- next node
- scene context

---

# 22. Canvas State Isolation — Scene Composite

Scratch → scene composite uses its OWN balanced scene-context save/restore scope.

The following must be deterministic for every node:

```text
identity transform
node.opacity
node.blur filter
source-over
```

No previous node state may leak.

---

# 23. Callback Throw

If node-specific scratch callback throws unexpectedly:

- scratch state restore is still attempted,
- public/internal safe error becomes:
  `renderer_invariant_violation`,
- raw exception does not escape,
- scratch is not composited as a successful node.

Use existing safe error semantics.

---

# 24. Scratch Composite Failure

If drawing scratch onto scene throws unexpectedly:

return:

```text
renderer_invariant_violation
```

through existing safe internal error semantics.

Raw Canvas exception must not escape.

Task 3 does not perform final caller-target cleanup because final target is not involved.

---

# 25. Restore Failure

Preserve Task 1 state-isolation semantics.

A restore failure is not success.

Map safely to:

```text
renderer_invariant_violation
```

according to current foundation behavior.

---

# 26. Matrix Mapping

Retain exact canonical mapping:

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

Use asymmetric tests.

No matrix recomputation.

---

# 27. Common Invariant Guards

Task 3 may defensively validate impossible malformed common node state before Canvas calls:

```text
finite width
finite height
width > 0
height > 0

finite world matrix components

0 <= opacity <= 1
0 <= blur <= 500
```

Invalid post-Scene-Graph state maps to:

```text
renderer_invariant_violation
```

Do NOT silently clamp.

---

# 28. Generic Clipping Primitives

Task 3 may still own generic clipping/path primitives required by later tasks:

- local rectangle path/clip
- canonical rounded-rectangle path/clip if architecture assigns it here

These operate during node-specific scratch drawing.

Do NOT apply a universal local-rectangle clip automatically unless `SCENE_RENDERER.md` explicitly requires that.

---

# 29. No Image Mask Dispatch

Task 5 still owns:

```text
ResolvedImageMaskV1
```

dispatch and usage.

Task 3 provides only generic reusable path/clip primitives.

---

# 30. No Device Screen Clip Usage

Task 6 owns Device screen geometry and clip usage.

Task 3 may provide the rounded-rect primitive only.

---

# 31. No Text Overflow Clip Usage

Task 4 owns text overflow clipping.

Task 3 may provide generic rect clip helper only.

---

# 32. No Wipe Transition Clip Usage

Task 8 owns wipe transition clipping.

---

# 33. Surface Acquisition Exclusion

Replace broad surface exclusion with this exact one:

Task 3 MUST NOT:

```text
call SceneRendererSurfaceFactoryV1
acquire temporary surfaces
release temporary surfaces
pool surfaces
decide surface lifetime
```

It receives already-acquired valid surfaces.

---

# 34. Final Target Exclusion

Task 3 MUST NOT:

```text
clear caller final target
commit scene surfaces to caller final target
apply transition compositor to caller target
implement prepare-then-commit orchestration
```

Task 9 owns integrated final target behavior.

---

# 35. Resource Provider Exclusion

Task 3 MUST NOT call:

```text
prepareImage
prepareVideoFrame
prepareFont
prepareDevice
```

Later node tasks/integration consume prepared resources according to ownership.

---

# 36. No Node-Specific Rendering

Task 3 does not implement:

```text
text
image
video
shape
card
device
effect
```

drawing semantics.

It accepts/internally supports a node-specific scratch draw callback that later tasks supply.

---

# 37. Internal Pipeline Shape

The Task 3 instruction should now describe TWO internal concepts, conceptually:

```text
drawNodeToScratchWithWorldStateV1(...)
compositeNodeScratchToSceneV1(...)
```

or one orchestrator with clearly separated stages.

Do not force exact function names if repository style differs.

The important rule is that world draw and common opacity/blur composite are separate stages.

---

# 38. Scene Layer Routine

Because Phase 3 plan assigns Task 3 layer-array order, Task 3 may define an internal scene-layer routine conceptually:

```text
renderVisualLayersToSceneV1({
  sceneContext,
  scratchContext,
  layers,
  drawNode
})
```

It must:

```text
clear scene surface
iterate layers in array order
clear scratch per node
draw node to scratch
composite scratch to scene
```

The node-specific `drawNode` callback remains supplied/injected/internal for later tasks.

Do NOT implement final public renderer dispatch.

---

# 39. No Type-Switch Required Yet

Task 3 scene-layer routine MUST NOT need to switch over seven node types.

A later dispatch layer can provide the callback.

No placeholder type-specific draw implementations.

---

# 40. Synchronous Behavior

Task 3 pipeline remains synchronous.

No:

```text
Promise
await
AbortSignal checkpoint orchestration
```

Surface/resource async work happens outside.

---

# 41. Public Package Boundary

Task 3 helpers remain internal.

Expected package-root public additions:

```text
none
```

---

# 42. Update Task 3 Tests Section

Rewrite planned tests to match the TWO-STAGE canonical pipeline.

At minimum require the following.

---

# 43. Test — Matrix On Scratch Only

Use asymmetric matrix:

```text
a=1
b=2
c=3
d=4
tx=5
ty=6
```

Expected:

```text
scratch.setTransform(1,2,3,4,5,6)
```

Scene composite uses IDENTITY transform.

No world matrix call on scene context.

---

# 44. Test — Scratch Alpha / Filter

Before callback:

```text
scratch.globalAlpha = 1
scratch.filter = "none"
```

regardless of:

```text
node.opacity
node.blur
```

---

# 45. Test — Scene Composite Opacity

Scene composite uses:

```text
scene.globalAlpha = node.opacity
```

Scratch draw must not.

Cover:

```text
1
0.5
0
```

Callback still executes at opacity 0.

---

# 46. Test — Scene Composite Blur

Scene composite uses:

```text
blur=0 → "none"
blur=12.5 → "blur(12.5px)"
```

Scratch draw remains:

```text
filter = "none"
```

---

# 47. Test — Source-Over

Both deterministic base stages use:

```text
globalCompositeOperation = "source-over"
```

according to canonical state setup.

Node-specific callback state remains isolated.

---

# 48. Test — Full Scratch Composite

Expected scene operation is equivalent to:

```text
drawImage(
  scratchCanvas,
  0,
  0
)
```

with no scaling because scratch and scene are same full dimensions.

Use exact Canvas contract documented in repo.

---

# 49. Test — Scratch Cleared Per Node

Two nodes in order:

```text
node A
node B
```

must produce:

```text
clear scratch
draw A
composite A
clear scratch
draw B
composite B
```

No residue.

---

# 50. Test — Layer Array Order

Given layers:

```text
[L3, L1, L2]
```

Task 3 must process exactly:

```text
L3 → L1 → L2
```

No sorting.

---

# 51. Test — Scene Clear

Supplied scene surface is transparently cleared once before active-scene layer rendering if canonical scene routine owns clear.

Do not clear final caller target.

---

# 52. Test — Callback Throw

If node-specific draw callback throws:

- scratch restore attempted,
- node not composited as success,
- safe `renderer_invariant_violation`,
- raw secret omitted.

---

# 53. Test — Composite Throw

If scene `drawImage(scratch,0,0)` throws:

return safe invariant error.

No raw Canvas exception.

---

# 54. Test — State Isolation

Prove callback mutations to:

```text
globalAlpha
filter
transform
composite mode
clip/path-related state where representable
```

do not affect next node or scene composite.

---

# 55. Test — Opacity Zero Still Draws Scratch

With:

```text
node.opacity = 0
```

verify:

- scratch cleared,
- callback invoked,
- scratch composited with scene alpha 0.

No optimization skip.

---

# 56. Test — Blur Post-Transform

Command-order test must show:

```text
world transform + callback
```

occur on scratch BEFORE:

```text
scene.filter = blur(...)
scene.drawImage(scratch)
```

This is a key regression.

---

# 57. Test — No Surface Factory Calls

Task 3 tests must use already-provided fake scene/scratch surfaces.

No surface factory invocation in production Task 3 pipeline.

---

# 58. Test — No Final Target Commit

Task 3 pipeline has no caller-final-target concept.

Do not import/invoke final render input or operational API.

---

# 59. Task 3 Scope Section

Update the Task 3 instruction's scope exclusions to say:

Task 3 DOES NOT implement:

```text
surface acquisition/release
surface pooling
final target commit
resource preparation
node-specific renderers
text layout
transitions
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
```

Do NOT say broadly:

```text
scene surfaces excluded
```

---

# 60. Completion Gate Synchronization

Rewrite Task 3 completion checklist to require:

```text
[ ] supplied full-size scene surface pipeline
[ ] supplied reusable full-size scratch pipeline
[ ] scene layer array order preserved
[ ] scratch cleared per node
[ ] world transform applied on scratch only
[ ] scratch alpha = 1
[ ] scratch common filter = none
[ ] scratch source-over base state
[ ] node-specific callback isolated on scratch
[ ] scene composite uses identity transform
[ ] scene composite alpha = node.opacity
[ ] scene composite filter = node.blur
[ ] scene composite source-over
[ ] opacity 0 still invokes node callback/composite
[ ] common blur remains separate from effect blur
[ ] surface acquisition/release NOT implemented
[ ] final target commit NOT implemented
[ ] no node-specific renderer implemented
```

Preserve all relevant quality/security/test gates.

---

# 61. CURRENT_STATE

Update only if repository workflow records the preflight blocker/fix status.

Final status after THIS documentation fix must remain:

```text
Phase 3 implementation: In Progress
Task 1 — Complete
Task 2 — Complete
Task 3 — Not complete / pending re-run
Next: re-run Phase 3 Task 3
```

Use current repository style.

Do NOT mark Task 3 complete.

---

# 62. Canonical Architecture

Do NOT modify:

```text
SCENE_RENDERER.md
```

unless you discover the reported two-stage architecture text itself is internally inconsistent.

Expected change target is primarily the Task 3 implementation task document.

Do NOT change canonical render semantics to fit the old task file.

---

# 63. Phase 3 Plan

Do NOT change:

```text
PHASE_3_SCENE_RENDERER.md
```

unless a residual direct ownership ambiguity remains.

The reported plan ownership is canonical and should normally remain unchanged.

---

# 64. No Code Changes

This task MUST NOT modify:

```text
packages/scene-renderer/src/*
packages/scene-renderer/test/*
packages/template-engine/*
packages/template-schema/*
```

No dependencies.

No manifests.

No lockfile.

No migrations.

---

# 65. Documentation Self-Audit

After edits, search the Task 3 file for stale contradictory phrases equivalent to:

```text
scene surfaces are out of scope
apply node.opacity before callback
apply node.blur before callback
single-context common node pipeline
world transform + opacity + blur on same context before draw
```

No such active instruction may remain.

---

# 66. Completion Gate

This documentation fix is complete only if:

```text
[ ] original Task 3 contradictions reproduced
[ ] supplied scene-surface ownership documented
[ ] supplied full-size scratch ownership documented
[ ] surface acquisition/release still excluded
[ ] final target commit still excluded
[ ] layer-array order owned by Task 3
[ ] exact scratch clear-per-node rule documented
[ ] world transform applied on scratch only
[ ] scratch alpha fixed at 1
[ ] scratch common filter fixed at none
[ ] common opacity applied only scratch→scene
[ ] common blur applied only scratch→scene
[ ] scene composite uses identity transform
[ ] scene composite uses source-over
[ ] opacity-zero structural behavior preserved
[ ] effect blur remains separate
[ ] node-specific draw remains future task
[ ] Task 3 tests rewritten for two-stage pipeline
[ ] completion checklist synchronized
[ ] canonical renderer semantics unchanged
[ ] no code/tests/dependencies/manifests/lockfiles changed
[ ] Task 3 remains incomplete
[ ] next action is re-run Task 3
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

List changed documentation files.

## Conflict Verified

Describe:

- scene-surface ownership contradiction,
- single-context vs two-stage pipeline contradiction.

## Task 3 Surface Ownership

Report exact final responsibility for:

- supplied scene surface,
- supplied reusable node scratch,
- layer-array order,
- acquisition/release exclusion,
- final-target exclusion.

## Canonical Node Pipeline

State exactly:

```text
clear scratch
→ draw node on scratch with world transform, alpha=1, filter=none
→ restore scratch
→ composite scratch to scene at identity
→ scene alpha=node.opacity
→ scene filter=node.blur
→ source-over
```

## Opacity / Blur

Confirm common opacity/blur are applied only during scratch→scene composite.

## Layer Ordering

Confirm `activeScene.layers[]` order is consumed exactly without sorting.

## Tests Planned

Summarize revised Task 3 regression requirements.

## Architecture / Plan

Confirm canonical `SCENE_RENDERER.md` semantics were not changed and Phase 3 plan ownership remains aligned.

## Code Changes

State exactly:

```text
No implementation code, tests, dependencies, manifests, lockfiles or migrations were changed.
```

## Implementation Status

State exactly:

```text
Phase 3 Task 1 is complete.
Phase 3 Task 2 is complete.
Phase 3 Task 3 is not complete.
```

## Known Issues

List any remaining Task 3 ownership/render-order ambiguity.

## Final Decision

Use exactly one:

**Task 3 canonical pipeline fixed. Re-run Phase 3 Task 3.**

or:

**Task 3 canonical pipeline remains inconsistent. Do not re-run Task 3 yet.**

Do not begin Task 3 implementation automatically.

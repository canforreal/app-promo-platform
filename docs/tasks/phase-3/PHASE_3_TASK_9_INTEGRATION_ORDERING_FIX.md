# Codex Task — Phase 3 Task 9 Integration Ordering Documentation Fix
## Provider Order, Resource Dedup Policy, Surface Lifecycle Order & Cancellation Checkpoints

Phase 3 Task 9 preflight correctly stopped before implementation.

No implementation code was changed.

The verified blockers are:

```text
I1 — Provider call order is not canonical.
I2 — Renderer-owned resource deduplication policy is not canonical.
I3 — Temporary-surface acquisition/release order is not canonical.
I4 — Task 9 cancellation checkpoints conflict with SCENE_RENDERER.md exact A–E model.
```

This task is DOCUMENTATION ONLY.

Do NOT implement Task 9 code.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `docs/architecture/SCENE_RENDERER.md`
5. `docs/plans/PHASE_3_SCENE_RENDERER.md`
6. `docs/tasks/phase-3/PHASE_3_TASK_9_INTEGRATED_PUBLIC_RENDERER_API_FIXTURES.md`
7. current Task 2 provider contracts
8. current Task 3 scene-population ownership
9. current Task 8 compositor ownership
10. current Task 1 surface-factory contracts

Do not load unrelated project areas.

---

# 0. Mandatory Preflight

Before modifying documentation, independently re-verify I1–I4 against CURRENT repository state.

Confirm:

- provider traversal/call order is not yet normative,
- Device provider sub-order is not yet normative,
- renderer-owned resource dedup policy is not yet normative,
- surface acquisition order is not yet normative,
- surface release order is not yet normative,
- `SCENE_RENDERER.md` already defines EXACT cancellation checkpoints A–E,
- Task 9 instruction currently contains a conflicting A–F model.

If any premise is false:

```text
do not duplicate or overwrite an existing canonical rule;
report the exact source and fix only still-open items.
```

---

# 1. Goal

After this task, Task 9 orchestration must be deterministic and implementation-ready.

The following must have exactly one canonical answer:

```text
provider traversal order
per-node provider operation order
resource dedup policy
surface acquisition order
surface release order
cancellation checkpoint model
```

No renderer visual semantics change.

No Scene Graph change.

---

# I1 — PROVIDER CALL ORDER

# 2. Canonical Traversal Order

Task 9 resource preparation traverses the CURRENT resolved graph in exactly this order:

```text
for sceneIndex = 0 .. graph.activeScenes.length - 1:
    scene = graph.activeScenes[sceneIndex]

    for layerIndex = 0 .. scene.layers.length - 1:
        node = scene.layers[layerIndex]

        prepare exactly the resources required by that node
```

Therefore provider-call order is:

```text
activeScenes[] array order
→ layers[] array order
→ node-specific provider sub-order
```

No sorting by:

```text
sceneId
layerId
node type
resource ID
provider operation
```

---

# 3. Active Scene Order

Preserve canonical Scene Graph ordering.

When transition is active:

```text
graph.activeScenes[0] = from
graph.activeScenes[1] = to
```

Provider preparation therefore prepares all resource-bearing nodes in the FROM scene first, then all resource-bearing nodes in the TO scene.

Do not interleave scenes.

---

# 4. Layer Order

Within each active scene, resource preparation follows:

```text
scene.layers[]
```

EXACT array order.

Do not reorder by type or resource cost.

---

# 5. Node-Specific Provider Order

For each node occurrence, canonical provider operation order is:

## Text

```text
prepareFont
```

exactly once.

## Image

```text
prepareImage
```

exactly once.

## Video

```text
prepareVideoFrame
```

exactly once.

## Shape

```text
no provider call
```

## Card

```text
no provider call
```

## Effect

```text
no provider call
```

## Device — image screen

```text
1. prepareDevice(node.device, signal)
2. prepareImage(node.screenSource, signal)
```

## Device — video screen

```text
1. prepareDevice(node.device, signal)
2. prepareVideoFrame(device-screen request, signal)
```

Device asset preparation ALWAYS precedes Device screen resource preparation.

---

# 6. Device Failure Short-Circuit

If:

```text
prepareDevice
```

fails for a Device node:

```text
do NOT call the Device screen provider operation for that node.
```

Return the canonical first failure after applying cancellation precedence.

---

# 7. Node Failure Short-Circuit

Task 9 uses deterministic FIRST-FAILURE semantics during sequential preparation.

If a provider operation for the current node fails:

```text
stop resource preparation immediately
```

Do not continue to later layers/scenes merely to collect more errors.

Preserve the canonical public result/error model.

---

# 8. No Parallel Provider Preparation

Phase 3 V1 MUST NOT use:

```text
Promise.all
Promise.allSettled
parallel provider races
```

for graph resource preparation.

Provider preparation is sequential according to canonical traversal order.

Reason:

- deterministic call order,
- deterministic first failure,
- deterministic cancellation observation,
- deterministic provider side-effect ordering.

---

# I2 — RESOURCE DEDUP POLICY

# 9. No Renderer-Owned Deduplication in V1

Phase 3 V1 Scene Renderer performs NO renderer-owned resource deduplication within one render call.

This is canonical.

If two node occurrences require the same exact resource identity/request:

```text
provider is called once PER node occurrence
```

according to canonical traversal order.

---

# 10. No Cross-Node Reuse Table

Task 9 MUST NOT build a renderer-owned map such as:

```text
resourceRef → prepared handle
fontRef → prepared font
videoRequest → prepared frame
deviceRef → prepared device
```

for cross-node deduplication.

No memoization by resource ID.

No prepared-resource cache.

---

# 11. Provider May Cache Internally

The injected provider MAY internally cache/deduplicate according to its own implementation.

That is outside Scene Renderer semantics.

Renderer call order remains observable as one provider invocation per resource-bearing node occurrence.

---

# 12. Same Node, Multiple Resources

Device nodes still issue both canonical provider operations even if:

```text
device asset identity
screen resource identity
```

were already requested by an earlier Device node.

No renderer-owned reuse.

---

# 13. Why No Dedup

Document the V1 reason succinctly:

> Provider contracts own resource acquisition/caching policy. The Scene Renderer
> preserves deterministic node-occurrence traversal and does not add a second
> cache/dedup semantic layer.

Do not change this in Task 9 implementation.

---

# 14. Task 9 Provider Tests

Task 9 acceptance/tests MUST verify:

```text
[ ] activeScenes order controls provider order
[ ] layers order controls provider order
[ ] text → prepareFont
[ ] image → prepareImage
[ ] video → prepareVideoFrame
[ ] Device image → prepareDevice then prepareImage
[ ] Device video → prepareDevice then prepareVideoFrame
[ ] Device failure prevents screen preparation
[ ] first provider failure stops later traversal
[ ] duplicate resource refs still cause per-node provider calls
[ ] no Promise.all / parallel ordering
```

---

# I3 — TEMPORARY SURFACE ORDER

# 15. Required Surface Set

Preserve the current canonical bounded V1 surface set:

```text
one reusable full-size node scratch surface

one full-size scene surface for active scene 0

one additional full-size scene surface ONLY when
graph.activeScenes.length == 2
```

No extra transition surface.

No one-surface-per-template-scene allocation.

---

# 16. Canonical Acquisition Order

Task 9 acquires temporary surfaces in exactly this order:

```text
1. node scratch
2. scene surface A (activeScenes[0])
3. scene surface B (activeScenes[1]) only when two active scenes exist
```

This acquisition order is normative.

---

# 17. Surface Factory Call Inputs

Every acquisition request uses exact logical:

```text
width = graph.canvas.width
height = graph.canvas.height
```

and the current Task 1 surface-factory contract.

Do not DPR-scale.

Do not resize after acquisition.

---

# 18. Immediate Tracking

Immediately after each successful acquisition:

```text
register that surface in the cleanup stack
```

before attempting the next acquisition or any later operation.

This guarantees cleanup if subsequent acquisition/preparation/population fails.

---

# 19. Canonical Release Order

Release is deterministic REVERSE ACQUISITION ORDER (LIFO).

For two active scenes:

```text
1. release scene surface B
2. release scene surface A
3. release node scratch
```

For one active scene:

```text
1. release scene surface A
2. release node scratch
```

No other release order is conforming.

---

# 20. Partial Acquisition Failure

Examples:

## Scratch acquisition fails

```text
no release calls
```

because no surface was successfully acquired.

## Scratch succeeds, scene A acquisition fails

```text
release scratch exactly once
```

## Scratch + scene A succeed, scene B acquisition fails

```text
release scene A exactly once
release scratch exactly once
```

in reverse acquisition order.

---

# 21. Release Attempt Continues After Release Failure

If one `release()` throws/fails:

```text
continue attempting release on the remaining successfully acquired surfaces
```

in canonical LIFO order.

Do not stop cleanup after the first release failure.

---

# 22. Exactly Once

Every successfully acquired surface:

```text
release attempted exactly once
```

No duplicate release.

No skipped release.

---

# 23. Primary Failure Precedence

Preserve current canonical rule:

If a primary renderer error/cancellation already exists:

```text
primary error wins
```

even if one or more releases fail.

Raw release errors never escape.

---

# 24. Release-Only Failure

If there was no primary failure and one or more release calls fail:

```text
renderer_invariant_violation
```

is returned according to the already-canonical final-target cleanup semantics.

Do not change that behavior.

---

# 25. Multiple Release Failures

If multiple release calls fail and no earlier primary error exists:

- continue all release attempts,
- return one canonical `renderer_invariant_violation`,
- do not expose multiple raw cleanup errors.

---

# 26. Surface Acquisition/Release Tests

Task 9 acceptance/tests MUST verify:

```text
[ ] acquisition order = scratch → scene A → scene B
[ ] one-scene acquisition = scratch → scene A only
[ ] release order = exact reverse acquisition
[ ] immediate cleanup tracking
[ ] first acquisition failure → zero release
[ ] second acquisition failure → scratch release
[ ] third acquisition failure → scene A then scratch release
[ ] successful render releases scene B/A/scratch LIFO
[ ] cleanup continues after one release throws
[ ] every acquired surface release attempted exactly once
[ ] primary error beats release error
[ ] release-only failure behavior remains canonical
```

---

# I4 — CANCELLATION CHECKPOINTS

# 27. Architecture Is Authoritative

`SCENE_RENDERER.md` already defines the exact Phase 3 V1 cancellation checkpoint model.

DO NOT change that model in this fix unless the architecture itself is internally contradictory.

Task 9 instruction must be aligned to the architecture.

---

# 28. Exact A–E Model

Copy the exact canonical A–E checkpoint wording from CURRENT `SCENE_RENDERER.md` into/synchronize the Task 9 implementation instruction.

Do NOT paraphrase in a way that changes checkpoint count or position.

The resulting Task 9 task file MUST contain exactly five canonical checkpoints:

```text
A
B
C
D
E
```

No F checkpoint.

---

# 29. No Surface-Acquisition Cancellation Checkpoint

Because:

```text
SceneRendererSurfaceFactoryV1
```

is synchronous, Phase 3 V1 has NO separate cancellation checkpoint immediately after each surface acquisition.

Remove any Task 9 instruction requiring such a checkpoint.

Do NOT turn the surface factory async.

---

# 30. Provider Await Checkpoints

Preserve the architecture's checkpoint after EACH awaited provider operation.

Because provider preparation is sequential:

```text
await provider operation
→ canonical cancellation check
→ next provider operation
```

Use exact architecture wording.

---

# 31. Before Scene Rendering Checkpoint

Preserve the exact architecture checkpoint that occurs after asynchronous preparation and before synchronous scene-surface population, if present in the canonical A–E list.

Do not add another equivalent duplicate check.

---

# 32. Final Pre-Commit Checkpoint

Preserve the exact canonical final cancellation check:

```text
immediately before first caller-target mutation
```

If aborted there:

```text
render_cancelled
target unchanged
```

---

# 33. No Mid-Synchronous-Draw Checkpoints

Task 9 MUST NOT add cancellation checks:

- between nodes during synchronous Task 3 population,
- inside Task 8 compositor,
- in the middle of final synchronous commit.

This preserves deterministic no-partial-cancel behavior.

---

# 34. Abort After Final Check

Preserve existing canonical rule:

If abort occurs after the final pre-commit check during the uninterrupted synchronous commit:

```text
current commit completes successfully
```

Do not re-check signal after successful commit merely to convert success into cancellation.

---

# 35. Cancellation Precedence

At every canonical checkpoint:

```text
observed signal.aborted
→ render_cancelled
→ path: null
```

Cancellation overrides provider failure mapping only where already defined by Task 2/provider invocation semantics.

Do not create a new cancellation code.

---

# 36. Task 9 Cancellation Tests

Task 9 tests MUST mirror EXACT A–E checkpoints.

Remove tests for a non-canonical surface-acquisition checkpoint.

At minimum include:

```text
[ ] A checkpoint behavior
[ ] B checkpoint behavior
[ ] C after awaited provider operation
[ ] D exact architecture location
[ ] E immediately before commit
[ ] no checkpoint after synchronous surface acquisition
[ ] no mid-scene-render checkpoint
[ ] no mid-transition checkpoint
[ ] abort after E does not cancel current synchronous commit
```

Use actual A–E labels/descriptions from architecture.

---

# SYNCHRONIZATION

# 37. Update SCENE_RENDERER.md

Update only if needed to add I1–I3:

- provider traversal order,
- Device provider sub-order,
- no renderer-owned dedup,
- surface acquisition order,
- surface release LIFO order.

Do NOT alter the existing exact cancellation A–E model except to clarify references if necessary.

---

# 38. Update PHASE_3_SCENE_RENDERER.md

Task 9 acceptance criteria MUST explicitly include:

```text
[ ] sequential activeScenes→layers provider traversal
[ ] Device prepareDevice before screen resource
[ ] no renderer-owned resource dedup
[ ] first provider failure stops traversal
[ ] acquisition order scratch→scene A→scene B
[ ] release order reverse acquisition
[ ] cleanup continues after release failure
[ ] exact architecture A–E cancellation model
[ ] no surface-acquisition cancellation checkpoint
```

---

# 39. Update Task 9 Instruction

Update:

```text
docs/tasks/phase-3/PHASE_3_TASK_9_INTEGRATED_PUBLIC_RENDERER_API_FIXTURES.md
```

so:

- provider order is exact,
- dedup policy is exact,
- acquisition order is exact,
- release order is exact,
- cancellation list exactly matches canonical A–E.

Remove blocker language that says these are unspecified.

---

# 40. CURRENT_STATE Update

Record:

```text
Task 9 preflight stopped correctly.
Integration-order blockers I1–I4 addressed.
Task 9 remains incomplete.
Next action: re-run Phase 3 Task 9.
```

Use repository style.

Do NOT mark Task 9 complete.

---

# 41. No Public API Code Yet

This fix MUST NOT implement:

```text
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
```

Task 9 implementation is re-run after documentation is synchronized.

---

# 42. No Code Changes

This documentation task MUST NOT modify:

```text
packages/scene-renderer/src/*
packages/scene-renderer/test/*
packages/template-engine/*
packages/template-schema/*
```

No dependencies.

No manifest.

No lockfile.

No migrations.

---

# 43. Scene Graph

Keep:

```text
SCENE_GRAPH_VERSION = "1.1"
```

unchanged.

---

# 44. Renderer Semantics

Do NOT change:

- node rendering,
- provider error mapping,
- transition formulas,
- surface validation,
- release error precedence,
- target commit behavior,
- public result/receipt shape.

This task only resolves orchestration ORDER/POLICY.

---

# 45. Documentation Self-Audit

After edits, search active Task 9/canonical integration sections for unresolved wording equivalent to:

```text
provider calls may be parallel
provider order implementation-defined
deduplicate resources if useful
surface order implementation-defined
release in any order
check cancellation after each surface
A–F checkpoints
```

No such active ambiguity may remain.

---

# 46. Deterministic Ownership Table

Final canonical table:

| Concern | Canonical rule |
|---|---|
| provider scene order | `activeScenes[]` order |
| provider layer order | `layers[]` order |
| Device provider order | `prepareDevice` then screen resource |
| provider concurrency | sequential |
| renderer resource dedup | none |
| surface acquire order | scratch → scene A → scene B |
| surface release order | reverse acquisition / LIFO |
| cancellation checkpoints | exact SCENE_RENDERER A–E |
| surface-acquire cancellation checkpoint | none |

This table or equivalent prose must be present in canonical documentation.

---

# Completion Gate

This fix is complete only if:

```text
[ ] I1 verified and closed
[ ] activeScenes provider order exact
[ ] layers provider order exact
[ ] Device provider sub-order exact
[ ] first provider failure short-circuit exact
[ ] no parallel provider preparation
[ ] I2 verified and closed
[ ] renderer-owned dedup explicitly disabled
[ ] duplicate resource refs still call provider per occurrence
[ ] I3 verified and closed
[ ] surface acquisition order exact
[ ] surface release LIFO exact
[ ] partial-acquisition cleanup exact
[ ] release continues after cleanup failure
[ ] exactly-once release preserved
[ ] I4 verified and closed
[ ] Task 9 uses exact architecture A–E checkpoints
[ ] no F checkpoint
[ ] no surface-acquisition cancellation checkpoint
[ ] final pre-commit rule unchanged
[ ] abort-after-final-check rule unchanged
[ ] SCENE_RENDERER.md synchronized
[ ] Phase 3 plan synchronized
[ ] Task 9 instruction synchronized
[ ] CURRENT_STATE synchronized
[ ] Scene Graph remains 1.1
[ ] no implementation code/tests/dependencies/manifests/lockfiles changed
[ ] Task 9 remains incomplete
[ ] Task 10 not started
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

List changed documentation files.

## Preflight

Confirm I1–I4 were independently re-verified.

## Provider Ordering

Report exact:

```text
activeScenes order
→ layers order
→ node-specific provider order
```

and Device sub-order.

## Resource Deduplication

State exactly whether renderer-owned dedup exists in V1 and how duplicate refs are handled.

## Surface Acquisition

Report exact one-scene and two-scene acquisition order.

## Surface Release

Report exact LIFO order, partial-acquisition cleanup and cleanup-failure continuation.

## Cancellation

Report the exact canonical A–E checkpoint model and confirm there is no surface-acquisition checkpoint.

## Task 9 Synchronization

Confirm SCENE_RENDERER, Phase 3 plan and Task 9 instruction now agree.

## Architecture Semantics

Confirm no visual renderer, Scene Graph, error precedence or commit semantic was changed.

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
Phase 3 Task 3 is complete.
Phase 3 Task 4 is complete.
Phase 3 Task 5 is complete.
Phase 3 Task 6 is complete.
Phase 3 Task 7 is complete.
Phase 3 Task 8 is complete.
Phase 3 Task 9 is not complete.
```

## Known Issues

List any remaining Task 9 integration-order ambiguity.

## Final Decision

Use exactly one:

**Task 9 integration ordering fixed. Re-run Phase 3 Task 9.**

or:

**Task 9 integration ordering remains ambiguous. Do not re-run Task 9 yet.**

Do not begin Task 9 implementation automatically.

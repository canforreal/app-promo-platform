# Codex Task — Phase 3 Task 8 / Task 9 Surface Lifecycle Ownership Fix
## Align Supplied Scene-Surface Compositor With Integrated Lifecycle Ownership

Phase 3 Task 8 preflight correctly stopped before implementation.

No code was changed.

The verified ownership contradiction is:

- `PHASE_3_SCENE_RENDERER.md` Task 8 currently includes wording that assigns acquired
  scene-surface clearing/release lifecycle to Task 8.
- The Task 8 implementation instruction correctly defines Task 8 as a compositor
  over already-supplied, already-rendered scene surfaces.
- The same Phase 3 plan assigns exactly-once temporary-surface lifecycle and
  integrated orchestration to Task 9.
- Task 3 already owns the actual scene/scratch clear behavior while populating
  supplied surfaces.

This task is DOCUMENTATION ONLY.

Do NOT implement Task 8 or Task 9 code.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `docs/architecture/SCENE_RENDERER.md`
5. `docs/plans/PHASE_3_SCENE_RENDERER.md`
6. `docs/tasks/phase-3/PHASE_3_TASK_3_CANVAS_STATE_MATRIX_CLIPPING_COMMON_NODE_PIPELINE.md`
7. `docs/tasks/phase-3/PHASE_3_TASK_8_SCENE_SURFACES_TRANSITION_COMPOSITOR.md`
8. current Task 9 section in `PHASE_3_SCENE_RENDERER.md`
9. current Task 1 surface-factory contracts only as needed

Do not load unrelated project areas.

---

# 0. Mandatory Preflight

Before modifying documentation, re-verify the CURRENT ownership contradiction.

Confirm:

```text
Task 3
→ renders/populates supplied scene + scratch surfaces
→ clears scene before active-scene population
→ clears scratch before every node
```

Confirm:

```text
Task 8
→ consumes already-rendered supplied active-scene surfaces
→ performs only single-scene / transition compositing
```

Confirm:

```text
Task 9
→ acquires temporary surfaces
→ pairs/orchestrates them through Task 3 and Task 8
→ guarantees exactly-once release
→ owns integrated prepare-then-commit lifecycle
```

If CURRENT canonical docs no longer contain the contradiction:

```text
STOP.
Do not modify documentation.
Report that this fix is obsolete.
```

---

# 1. Goal

Make Task 3 / Task 8 / Task 9 surface ownership strictly non-overlapping.

Final canonical ownership MUST be:

```text
Task 3
→ supplied scene/scratch population behavior
→ scene clear before layer rendering
→ scratch clear per node
→ per-scene layer rendering
```

```text
Task 8
→ supplied COMPLETED scene surfaces
→ single-scene composition
→ transition composition
→ no surface acquisition/release/population lifecycle
```

```text
Task 9
→ SceneRendererSurfaceFactoryV1 invocation
→ temporary scene/scratch surface acquisition
→ integrated Task 3 population orchestration
→ integrated Task 8 composition orchestration
→ exactly-once release
→ final caller-target prepare/commit lifecycle
```

This ownership split is normative.

---

# 2. Task 8 Does NOT Acquire Surfaces

Update:

```text
docs/plans/PHASE_3_SCENE_RENDERER.md
```

so Task 8 MUST NOT call:

```text
SceneRendererSurfaceFactoryV1
```

Task 8 receives already-acquired surfaces from the later integrated pipeline.

No Task 8 allocation/pooling.

---

# 3. Task 8 Does NOT Release Surfaces

Remove Task 8 acceptance criteria or ownership wording that requires:

```text
release()
```

or:

```text
exactly-once temporary-surface release
```

Task 8 MUST NOT own release lifecycle.

Exactly-once release belongs to Task 9.

---

# 4. Task 8 Does NOT Populate Scene Surfaces

Task 8 does NOT:

- iterate active-scene visual nodes,
- invoke Task 3 node pipeline,
- clear scene surface before population,
- clear scratch per node,
- render text/image/video/device/effect nodes.

Task 8 consumes scene surfaces AFTER Task 3 population has completed successfully.

---

# 5. Task 3 Clear Ownership Remains

Do NOT move Task 3 clear behavior into Task 8 or Task 9 implementation semantics.

Task 3 remains the canonical owner of the actual Canvas clear commands used while populating supplied surfaces:

```text
scene surface:
  clear once before active-scene layer population

node scratch:
  clear before every visual node
```

Task 9 only ORCHESTRATES Task 3.

---

# 6. Task 9 Acquisition Ownership

Task 9 exclusively owns calling the synchronous:

```text
SceneRendererSurfaceFactoryV1
```

for all temporary surfaces required by one integrated render call.

Use the exact canonical required surface count/purpose from current architecture.

Do not alter the public surface factory contract.

---

# 7. Task 9 Integrated Surface Roles

The Phase 3 plan MUST state that Task 9 acquires and wires the temporary surfaces required by prior tasks, conceptually:

```text
reusable full-size node scratch
active scene surface A
active scene surface B when transition requires two scenes
```

If current architecture uses another exact bounded set, preserve it.

Do NOT allocate one surface for every template scene.

---

# 8. Task 9 Population Orchestration

Task 9 owns the integrated control flow:

```text
acquire required temporary surfaces
→ for each active scene:
     invoke Task 3 scene population using supplied scene + scratch surfaces
→ pass completed scene surface(s) to Task 8 compositor
```

Task 9 does not duplicate Task 3 drawing logic.

---

# 9. Task 9 Transition Orchestration

Task 9 passes the completed scene surface(s) and already-resolved transition state to Task 8.

Task 9 MUST NOT duplicate transition formulas.

---

# 10. Exactly-Once Release Ownership

Task 9 exclusively owns:

```text
every successfully acquired temporary surface
→ release attempted exactly once
```

Use the already-canonical Task 1 / renderer documentation lifecycle rules.

No double-release.

No leak.

---

# 11. Primary Error vs Release Failure

Do NOT change the already-canonical cleanup precedence:

```text
if a primary renderer error/cancellation already exists
and release also fails:
    primary error wins
```

If rendering otherwise succeeds but release fails:

```text
renderer_invariant_violation
```

with the canonical target-state behavior already documented.

Task 9 owns this integration.

---

# 12. Clear-Before-Population Wording

If Phase 3 plan Task 8 currently says:

```text
acquired scene surfaces are cleared before use
```

rewrite it so ownership is explicit:

> Task 9 supplies acquired surfaces to Task 3; Task 3 performs the canonical
> transparent clear before populating each active-scene surface and before each
> node scratch draw.

Do NOT imply Task 8 clears completed scene surfaces.

---

# 13. Task 8 Input State

Task 8's supplied scene surfaces are assumed to contain the COMPLETE per-scene rendered result.

They must already include:

- all visual layers,
- world transforms,
- common node opacity,
- common node blur,
- text/media/device/effect output.

Task 8 only composites whole scene surfaces.

---

# 14. Task 8 Single-Scene Responsibility

When no transition is active, Task 8 may composite one supplied completed scene surface into its supplied destination composition context according to canonical Task 8 rules.

This is still NOT the final public target lifecycle.

Do not conflate internal destination composition with Task 9 caller-target commit.

---

# 15. Task 8 Transition Responsibility

When transition is active, Task 8 composites exactly two supplied completed scene surfaces:

```text
[from, to]
```

using the canonical transition formulas.

No acquisition/release.

No layer rendering.

---

# 16. Internal Destination Ownership

Preserve the exact canonical Task 8 destination-context ownership from `SCENE_RENDERER.md`.

If Task 8 composites into a Task 9-supplied internal composition surface/context:

state that explicitly.

If Task 8's compositor is called directly during Task 9 synchronous target commit:

preserve that exact architecture.

Do NOT invent a new extra surface.

The only purpose of this fix is lifecycle ownership, not transition architecture.

---

# 17. No New Surface Type

Do NOT create a new:

```text
TransitionSurfaceV1
CompositionSurfaceV1
```

contract unless CURRENT canonical architecture already has one.

Use existing Canvas surface contracts.

---

# 18. Task 8 Acceptance Criteria

Synchronize Task 8 acceptance criteria to require:

```text
[ ] consumes already-rendered supplied scene surfaces
[ ] validates supplied scene-surface dimensions
[ ] no surface-factory call
[ ] no surface acquisition
[ ] no surface release
[ ] no scene-layer population
[ ] no Task 3 node pipeline invocation
[ ] single-scene composition exact
[ ] fade exact
[ ] slide exact
[ ] wipe exact
[ ] zoom exact
[ ] blur exact
[ ] push exact
[ ] easedProgress consumed directly
[ ] from/to order preserved
[ ] state isolation exact
[ ] helpers internal
```

Remove lifecycle criteria owned by Task 9.

---

# 19. Task 8 Exclusions

Task 8 explicitly excludes:

```text
SceneRendererSurfaceFactoryV1 invocation
temporary-surface acquisition
temporary-surface release
surface pooling
scene-node population
resource preparation
node/resource pairing
final caller-target commit lifecycle
integrated cancellation
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
```

---

# 20. Task 9 Acceptance Criteria

Task 9 MUST explicitly require:

```text
[ ] acquires required temporary surfaces through SceneRendererSurfaceFactoryV1
[ ] validates acquired surfaces using Task 1 foundation
[ ] supplies scene/scratch surfaces to Task 3
[ ] invokes Task 3 to populate each active scene
[ ] supplies completed scene surfaces to Task 8
[ ] invokes Task 8 compositor
[ ] each successfully acquired surface release attempted exactly once
[ ] primary-error vs release-error precedence exact
[ ] no surface leak
[ ] bounded active-scene surface count
[ ] prepare-then-commit target semantics exact
[ ] cancellation checkpoints exact
```

---

# 21. Task 9 Does Not Reimplement Clear Logic

Task 9 MUST NOT manually duplicate the actual Task 3 Canvas clear command sequences.

It orchestrates Task 3, which owns the clear behavior.

This distinction should be explicit in the plan.

---

# 22. Task 9 Does Not Reimplement Transition Logic

Task 9 invokes Task 8.

It does not copy:

- fade formulas,
- slide offsets,
- wipe clip,
- zoom transforms,
- transition blur,
- push offsets.

---

# 23. Task 9 Surface Release Timing

Preserve the exact already-canonical release timing in `SCENE_RENDERER.md`.

If current canonical rule is:

```text
temporary surfaces released after final target commit
```

retain it.

If it is another exact timing, preserve that.

Do not change lifecycle timing in this ownership fix.

---

# 24. Task 8 Task File

Re-read:

```text
docs/tasks/phase-3/PHASE_3_TASK_8_SCENE_SURFACES_TRANSITION_COMPOSITOR.md
```

The Task 8 file is already largely aligned with supplied-scene-surface ownership.

Edit it ONLY if any residual wording still conflicts with the corrected plan.

Do not rewrite transition formulas.

---

# 25. SCENE_RENDERER.md

Do NOT change canonical renderer semantics unless the architecture document itself contains the same lifecycle ownership contradiction.

If its lifecycle wording is already clear:

```text
leave it unchanged.
```

If it is genuinely inconsistent:

make the minimum ownership clarification only.

Do not change surface/error/cancellation semantics.

---

# 26. CURRENT_STATE

Update:

```text
docs/plans/CURRENT_STATE.md
```

to record:

```text
Phase 3 Task 8 preflight stopped correctly.
Task 8 / Task 9 surface lifecycle ownership conflict fixed.
Task 8 remains incomplete.
Next action: re-run Phase 3 Task 8.
```

Use repository style.

Do NOT mark Task 8 complete.

---

# 27. No Code Changes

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

# 28. Documentation Self-Audit

After edits, search Phase 3 plan / Task 8 instructions for contradictory phrases involving:

```text
Task 8 acquire
Task 8 release
Task 8 clear acquired surfaces
Task 8 exactly-once release
Task 9 release
Task 9 surface factory
Task 3 scene clear
Task 3 scratch clear
```

Final ownership must be single-valued.

---

# 29. Ownership Self-Audit

After edits, the following table must be true:

| Concern | Owner |
|---|---|
| surface factory contract | Task 1 |
| scene/scratch clear commands during population | Task 3 |
| supplied scene-surface transition composition | Task 8 |
| surface acquisition | Task 9 |
| surface release | Task 9 |
| exactly-once release orchestration | Task 9 |
| prepare-then-commit | Task 9 |
| final target commit | Task 9 |

No concern may have two implementation owners.

---

# Completion Gate

This documentation fix is complete only if:

```text
[ ] original lifecycle contradiction reproduced
[ ] Task 3 clear ownership preserved
[ ] Task 8 supplied completed scene-surface ownership explicit
[ ] Task 8 no longer owns acquisition
[ ] Task 8 no longer owns release
[ ] Task 8 no longer owns exactly-once release lifecycle
[ ] Task 8 no longer owns scene population
[ ] Task 9 exclusively owns surface-factory invocation
[ ] Task 9 exclusively owns acquisition
[ ] Task 9 orchestrates Task 3 population
[ ] Task 9 orchestrates Task 8 composition
[ ] Task 9 exclusively owns exactly-once release
[ ] Task 9 prepare-then-commit ownership preserved
[ ] transition formulas unchanged
[ ] surface factory contract unchanged
[ ] error/release precedence unchanged
[ ] Task 8 task file agrees with Phase 3 plan
[ ] CURRENT_STATE updated
[ ] no code/tests/dependencies/manifests/lockfiles changed
[ ] Task 8 remains incomplete
[ ] Task 9 not started
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

List changed documentation files.

## Conflict Verified

Describe the Task 8 / Task 9 lifecycle ownership contradiction.

## Task 3 Ownership

Confirm Task 3 still owns:

- scene clear before population,
- scratch clear per node,
- supplied-surface node/layer population.

## Task 8 Ownership

Confirm Task 8 owns only:

- already-rendered supplied scene surfaces,
- single-scene composition,
- six transition compositors,
- supplied-surface validation/state isolation.

Confirm Task 8 does NOT acquire/release surfaces.

## Task 9 Ownership

Confirm Task 9 owns:

- surface-factory invocation,
- acquisition,
- Task 3 population orchestration,
- Task 8 composition orchestration,
- exactly-once release,
- prepare-then-commit,
- final target lifecycle.

## Transition Semantics

Confirm fade/slide/wipe/zoom/blur/push semantics were unchanged.

## Architecture Semantics

Confirm no Scene Graph or renderer public API semantic change occurred.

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
Phase 3 Task 8 is not complete.
```

## Known Issues

List any remaining surface-lifecycle ownership ambiguity.

## Final Decision

Use exactly one:

**Task 8/9 surface lifecycle ownership fixed. Re-run Phase 3 Task 8.**

or:

**Task 8/9 surface lifecycle ownership remains inconsistent. Do not re-run Task 8 yet.**

Do not begin Task 8 implementation automatically.

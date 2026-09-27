# Codex Task — Phase 3 Task 9 Scene-Graph Semantic Validation Fix
## Align Active-Scene / Transition Cross-Field Validation With Renderer Error Taxonomy

Phase 3 Task 9 preflight correctly stopped before implementation.

No implementation code was changed.

Verified canonical conflict:

- `SCENE_RENDERER.md` requires active-scene / transition cross-field violations to fail as:
  `invalid_scene_graph`.
- The current Task 9 instruction says an equivalent post-schema mismatch becomes:
  `renderer_invariant_violation`.
- The current Template Engine Scene Graph runtime schema does not fully enforce:
  - active-scene count vs transition presence,
  - transition `fromSceneId` vs activeScenes[0],
  - transition `toSceneId` vs activeScenes[1].

Therefore a structurally parseable but semantically inconsistent Scene Graph can currently pass the base schema.

This task is DOCUMENTATION ONLY.

Do NOT implement Task 9 code automatically.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `docs/architecture/SCENE_RENDERER.md`
5. `docs/plans/PHASE_3_SCENE_RENDERER.md`
6. `docs/tasks/phase-3/PHASE_3_TASK_9_INTEGRATED_PUBLIC_RENDERER_API_FIXTURES.md`
7. `packages/template-engine/src/scene-graph.ts`
8. public Scene Graph 1.1 contracts exported by `@app-promo/template-engine`
9. current Scene Renderer public error contract

Do not load unrelated project areas.

---

# 0. Mandatory Preflight

Before editing documentation, independently re-verify:

1. Base Scene Graph schema parses the relevant fields structurally.
2. It does NOT currently reject all activeScenes/transition relationship violations.
3. `SCENE_RENDERER.md` classifies these violations as public input defects:
   `invalid_scene_graph`.
4. `renderer_invariant_violation` is reserved for impossible internal/post-validation states.

If any premise is false in CURRENT repository state:

```text
STOP.
Do not modify documentation.
Report the exact canonical source.
```

---

# 1. Goal

Define a two-layer public graph validation boundary for Task 9:

```text
Layer 1
→ Template Engine Scene Graph 1.1 runtime schema parse

Layer 2
→ Scene Renderer semantic cross-field validation
```

Both layers are part of PUBLIC INPUT validation.

Any failure in either layer must return:

```text
invalid_scene_graph
```

before:

```text
resource preparation
temporary-surface acquisition
scene population
target mutation
```

---

# 2. Do NOT Reopen Template Engine Schema

This fix MUST NOT require modifying:

```text
packages/template-engine/src/scene-graph.ts
```

Phase 3 renderer may perform additional semantic validation over an already parsed public Scene Graph.

Reason:

> Structural Scene Graph validation and renderer-specific public semantic
> readiness checks are distinct validation layers.

Do not reopen Phase 2 merely to duplicate renderer entry-boundary semantics.

---

# 3. No Scene Graph Version Change

Keep:

```text
SCENE_GRAPH_VERSION = "1.1"
```

unchanged.

No new Scene Graph fields.

No version bump.

---

# 4. Renderer Semantic Graph Validator

Task 9 owns one INTERNAL semantic validator, conceptually:

```text
validateSceneGraphForRendererV1(graph)
```

or repository-equivalent naming.

It must remain internal.

Do NOT export it from package root.

---

# 5. Validation Order

Task 9 public validation order must be:

```text
A. canonical cancellation-at-entry check
B. Scene Graph runtime schema parse
C. renderer semantic cross-field validation
D. Scene Graph version compatibility confirmation if not already enforced by parse
E. target/environment validation
F. continue canonical Task 9 flow
```

Use exact current architecture ordering where already more specific.

The critical rule:

> semantic cross-field validation occurs before resource preparation and before any target mutation.

---

# 6. Transition Null Rule

If:

```text
graph.transition == null
```

then canonical semantic requirement:

```text
graph.activeScenes.length == 1
```

Anything else:

```text
invalid_scene_graph
```

Examples invalid:

```text
0 active scenes
2 active scenes
3+ active scenes
```

---

# 7. Transition Present Rule

If:

```text
graph.transition != null
```

then canonical requirement:

```text
graph.activeScenes.length == 2
```

Anything else:

```text
invalid_scene_graph
```

---

# 8. Active Scene Order

When transition exists:

```text
graph.activeScenes[0]
```

is canonically:

```text
from
```

and:

```text
graph.activeScenes[1]
```

is canonically:

```text
to
```

Renderer MUST NOT reorder them.

---

# 9. Transition `fromSceneId`

When transition exists:

```text
graph.transition.fromSceneId
==
graph.activeScenes[0].sceneId
```

must hold.

Mismatch:

```text
invalid_scene_graph
```

---

# 10. Transition `toSceneId`

When transition exists:

```text
graph.transition.toSceneId
==
graph.activeScenes[1].sceneId
```

must hold.

Mismatch:

```text
invalid_scene_graph
```

---

# 11. Distinct Transition Scenes

If current canonical transition contract requires:

```text
fromSceneId != toSceneId
```

renderer semantic validator must enforce it.

If this is already guaranteed structurally by current Scene Graph schema, do not duplicate unnecessarily.

Preflight actual contract.

Do not invent a distinctness rule if current canonical docs permit same IDs.

---

# 12. Scene ID Presence / Consistency

Use only the actual fields present in Scene Graph 1.1.

Do NOT look up TemplateV1 scenes.

Do NOT validate against inactive template scenes.

Renderer validator only checks relationships among:

```text
graph.activeScenes
graph.transition
```

already present in the public graph.

---

# 13. No Timeline Recompute

Semantic validation MUST NOT recompute:

```text
transition timing
progress
sceneLocalTime
timeline windows
easing
```

It checks cross-field consistency only.

---

# 14. Error Code

Every semantic graph failure described in this task returns:

```text
invalid_scene_graph
```

NOT:

```text
renderer_invariant_violation
```

This is normative.

---

# 15. Error Path

`SCENE_RENDERER.md` MUST define exact deterministic paths for these cross-field failures.

Canonical rules for this amendment:

## Wrong active-scene count

```text
path = ["activeScenes"]
```

## `fromSceneId` mismatch

```text
path = ["transition", "fromSceneId"]
```

## `toSceneId` mismatch

```text
path = ["transition", "toSceneId"]
```

## other transition cross-field mismatch with no more specific field

```text
path = ["transition"]
```

Do not use:

```text
path: null
```

for a field-addressable graph defect.

---

# 16. Error Message Safety

Use deterministic renderer-owned messages.

Messages MUST NOT dump the whole graph.

Do not include:

- raw parsed object,
- target object,
- provider object,
- stack,
- internal helper name.

---

# 17. First-Failure Ordering

Semantic graph validation uses deterministic first-failure order:

```text
1. transition/null vs activeScenes count
2. transition.fromSceneId match
3. transition.toSceneId match
4. any remaining canonical transition cross-field rule
```

Stop at the first semantic graph failure.

Do not accumulate multiple public errors unless current public result contract explicitly requires it, which it currently should not.

---

# 18. Resource Preparation Must Not Start

On semantic graph validation failure:

```text
zero provider calls
zero temporary-surface acquisitions
zero scene population
zero target writes
```

This must be required by Task 9 tests.

---

# 19. Target Must Remain Untouched

Any:

```text
invalid_scene_graph
```

result from runtime schema or semantic cross-field validation leaves caller target unchanged.

No clear.

No draw.

---

# 20. Surface Factory Must Not Run

Semantic graph failure occurs before Task 9 surface acquisition.

Therefore:

```text
SceneRendererSurfaceFactoryV1
```

must not be invoked.

---

# 21. `renderer_invariant_violation` Boundary

Update Task 9 wording so this code is used only for genuinely impossible INTERNAL states after successful public validation.

Examples:

- internal prepared-resource map corruption,
- impossible node-dispatch mismatch after validated graph/resource pairing,
- Canvas internal failure,
- impossible surface state after Task 1 validation.

Do NOT use invariant failure to report malformed public Scene Graph relationships.

---

# 22. Architecture Documentation

Update:

```text
docs/architecture/SCENE_RENDERER.md
```

only as needed to make the two-layer validation model explicit:

```text
base Scene Graph runtime validation
+
renderer semantic cross-field validation
```

Do NOT alter Scene Graph semantics.

---

# 23. Phase 3 Plan

Update Task 9 acceptance criteria in:

```text
docs/plans/PHASE_3_SCENE_RENDERER.md
```

to require:

```text
[ ] base Scene Graph runtime parse
[ ] renderer semantic graph validation
[ ] transition-null ↔ exactly one active scene
[ ] transition-present ↔ exactly two active scenes
[ ] fromSceneId matches activeScenes[0].sceneId
[ ] toSceneId matches activeScenes[1].sceneId
[ ] semantic graph failures → invalid_scene_graph
[ ] semantic graph validation before provider/surface work
[ ] renderer_invariant_violation reserved for post-validation internal impossibilities
```

---

# 24. Task 9 Instruction

Update:

```text
docs/tasks/phase-3/PHASE_3_TASK_9_INTEGRATED_PUBLIC_RENDERER_API_FIXTURES.md
```

Remove/replace wording that says these transition/active-scene cross-field defects become:

```text
renderer_invariant_violation
```

They must become:

```text
invalid_scene_graph
```

at public validation boundary.

---

# 25. Task 9 Tests

Require focused tests:

## Null transition + 1 active scene

```text
valid
```

## Null transition + 0 scenes

```text
invalid_scene_graph
path ["activeScenes"]
```

## Null transition + 2 scenes

```text
invalid_scene_graph
path ["activeScenes"]
```

## Transition + exactly 2 matching scenes

```text
valid
```

## Transition + 1 scene

```text
invalid_scene_graph
path ["activeScenes"]
```

## Transition + 3 scenes

```text
invalid_scene_graph
path ["activeScenes"]
```

## fromSceneId mismatch

```text
invalid_scene_graph
path ["transition", "fromSceneId"]
```

## toSceneId mismatch

```text
invalid_scene_graph
path ["transition", "toSceneId"]
```

---

# 26. No Side Effects Test

For every invalid cross-field fixture verify:

```text
provider call count = 0
surface factory call count = 0
target mutation count = 0
```

---

# 27. Base Schema vs Semantic Validator Tests

Add separate integration tests proving:

- structurally invalid graph is rejected by base runtime schema,
- structurally valid but semantically inconsistent graph is rejected by renderer semantic validator.

This distinction must be explicit.

---

# 28. Scene Graph 1.0 Test

Keep existing:

```text
sceneGraphVersion = "1.0"
→ invalid_scene_graph
```

or exact current public validation behavior.

No compatibility adapter.

---

# 29. No Template Engine Changes

This documentation-fix task MUST NOT modify:

```text
packages/template-engine/*
packages/template-schema/*
```

---

# 30. No Renderer Implementation Yet

This fix task MUST NOT implement:

```text
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
semantic validator source code
provider orchestration
surface orchestration
node dispatch
commit pipeline
```

Task 9 implementation is re-run after docs synchronize.

---

# 31. CURRENT_STATE

Update:

```text
docs/plans/CURRENT_STATE.md
```

to record:

```text
Task 9 preflight stopped correctly.
Scene Graph cross-field error taxonomy conflict fixed.
Task 9 remains incomplete.
Next action: re-run Phase 3 Task 9.
```

Use repository style.

Do NOT mark Task 9 complete.

---

# 32. No Dependency / Manifest Changes

Expected:

```text
no code
no tests
no dependencies
no package manifest changes
no lockfile changes
no migrations
```

---

# 33. Documentation Self-Audit

After edits, search active Task 9/canonical validation sections for contradictory wording involving:

```text
activeScenes count
transition fromSceneId
transition toSceneId
invalid_scene_graph
renderer_invariant_violation
```

No public graph relationship defect may still be classified as internal invariant failure.

---

# 34. Canonical Validation Table

Final architecture should contain or clearly imply:

| Defect | Public renderer error |
|---|---|
| base Scene Graph parse failure | `invalid_scene_graph` |
| wrong activeScenes count vs transition | `invalid_scene_graph` |
| transition.fromSceneId mismatch | `invalid_scene_graph` |
| transition.toSceneId mismatch | `invalid_scene_graph` |
| unexpected post-validation internal corruption | `renderer_invariant_violation` |

---

# Completion Gate

This documentation fix is complete only if:

```text
[ ] original conflict reproduced
[ ] two-layer graph validation model documented
[ ] transition null → exactly one active scene
[ ] transition present → exactly two active scenes
[ ] fromSceneId relation exact
[ ] toSceneId relation exact
[ ] semantic graph errors → invalid_scene_graph
[ ] exact paths documented
[ ] deterministic first-failure order documented
[ ] semantic validation occurs before provider calls
[ ] semantic validation occurs before surface acquisition
[ ] semantic validation occurs before target mutation
[ ] renderer_invariant_violation boundary clarified
[ ] Scene Graph remains 1.1
[ ] no Template Engine/Schema change
[ ] SCENE_RENDERER.md synchronized
[ ] Phase 3 plan synchronized
[ ] Task 9 instruction synchronized
[ ] CURRENT_STATE synchronized
[ ] no implementation code/tests/dependencies/manifests/lockfiles changed
[ ] Task 9 remains incomplete
[ ] Task 10 not started
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

List changed documentation files.

## Conflict Verified

Describe the `invalid_scene_graph` vs `renderer_invariant_violation` conflict.

## Validation Model

Report the final two-layer validation model:

```text
base Scene Graph runtime schema
→ renderer semantic cross-field validation
```

## Cross-Field Rules

Report exact:

- transition null / active scene count,
- transition present / active scene count,
- fromSceneId relation,
- toSceneId relation.

## Error Taxonomy

Confirm semantic public graph defects return:

```text
invalid_scene_graph
```

and internal post-validation impossibilities return:

```text
renderer_invariant_violation
```

## Error Paths

Report exact paths for:

- activeScenes count,
- fromSceneId mismatch,
- toSceneId mismatch.

## Side-Effect Boundary

Confirm semantic graph validation occurs before:

- provider calls,
- surface acquisition,
- target mutation.

## Scene Graph

Confirm:

```text
SCENE_GRAPH_VERSION = "1.1"
```

unchanged and Template Engine contracts were not modified.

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

List any remaining Task 9 validation ambiguity.

## Final Decision

Use exactly one:

**Task 9 Scene Graph validation taxonomy fixed. Re-run Phase 3 Task 9.**

or:

**Task 9 validation taxonomy remains inconsistent. Do not re-run Task 9 yet.**

Do not begin Task 9 implementation automatically.

# Codex Task — Phase 2 Final Audit Finding M1 Fix
## Prune Hidden/Inactive Ancestor Branches Before Transform Propagation

Phase 2 Task 11 final audit correctly stopped closure.

Current final-audit result:

```text
Blocker: 0
High: 0
Medium: 1
Low: 0
```

Open finding:

```text
M1 — Hidden/inactive ancestor branches are transformed before they are gated out.
```

This task fixes ONLY M1.

Do NOT begin Phase 3.
Do NOT close Phase 2 in this task.
Do NOT begin a new feature.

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
8. `docs/tasks/phase-2/PHASE_2_TASK_6_GROUP_TRANSFORM_PROPAGATION_FLATTENING.md`
9. `docs/tasks/phase-2/PHASE_2_TASK_10_DETERMINISM_PERFORMANCE_SECURITY_HARDENING.md`
10. `docs/tasks/phase-2/PHASE_2_TASK_11_FINAL_AUDIT_AND_CLOSURE.md`
11. `packages/template-engine/src/groups/flatten.ts`
12. other current group/transform/visibility/animation modules only as required
13. existing group, hardening and integration tests

Do not load unrelated renderer, database, storage, queue, billing or Phase 3 code.

---

# 0. Mandatory Preflight

Before modifying code, independently reproduce/verify M1 against CURRENT repository state.

The reported reproduction is conceptually:

```text
deep valid group chain
ancestor group is invisible OR inactive
large but schema-valid group scale values
leaf visual would normally be omitted
```

Current incorrect behavior:

```text
ancestor matrices are composed first
→ propagation becomes non-finite
→ engine_invariant_violation
```

Canonical behavior:

```text
ancestor active/visible gate first
→ branch is omitted
→ no transform/opacity/blur work for the pruned branch
→ resolve succeeds with no emitted descendant nodes
```

If CURRENT canonical documentation contradicts this ordering:

```text
STOP.
Do not modify code.
Report the contradiction.
```

Do not silently choose a new behavior.

---

# 1. Canonical Processing Order

For a visual descendant, ancestor processing MUST follow the canonical order:

```text
1. evaluate ancestor local active/visible state
2. if any ancestor is not render-active:
     prune the branch immediately
     do not compose that ancestor or deeper transforms
     do not multiply ancestor opacity
     do not accumulate ancestor blur
3. only for a surviving ancestor chain:
     evaluate/use local animated transform state
     compose world transforms
     propagate opacity
     propagate blur
4. evaluate/assemble the surviving visual descendant
```

This is the required observable behavior.

---

# 2. Ancestor Gate Must Precede Matrix Composition

The core correction in:

```text
flattenSceneVisualLayersV1
```

and/or:

```text
resolveGroupWorld
```

must ensure that an ancestor group whose Task 5 local state has:

```text
renderActive = false
```

causes immediate pruning BEFORE:

```text
buildLocalTransformMatrixV1(...)
multiplyMatrix2DV1(...)
```

for that pruned ancestor path.

Do not build a non-finite world matrix for a branch that canonical visibility rules already exclude.

---

# 3. Hidden Ancestor

For:

```text
group.visible = false
```

and locally valid scene time:

all descendants are omitted.

The engine MUST NOT require the hidden group's transform chain to remain finite in order to omit those descendants, provided the template values themselves are schema-valid.

---

# 4. Inactive Ancestor

For a group whose inclusive activeRange does NOT contain the supplied:

```text
localTimeMs
```

all descendants are omitted.

The engine MUST prune the branch before transform propagation.

---

# 5. Task 5 Reuse

Reuse the existing Task 5 primitive:

```text
evaluateLocalLayerVisibilityV1
```

or the current equivalent.

Do NOT duplicate:

- visible semantics
- activeRange inclusivity
- `renderActive = active && visible`

Task 6 remains a consumer of Task 5 local gating.

---

# 6. Do Not Change ActiveRange Semantics

Keep canonical layer-level interval:

```text
startMs <= localTimeMs <= endMs
```

inclusive.

This fix is about ordering only.

Do not alter boundaries.

---

# 7. Do Not Change Matrix Semantics

Keep exactly:

```text
M_local =
T(x,y)
*
R(rotationDeg)
*
S(scaleX,scaleY)
*
T(-anchorPxX,-anchorPxY)
```

and:

```text
M_world(child) =
M_world(parentGroup)
*
M_local(child)
```

for branches that survive visibility/active gating.

No matrix-formula changes.

---

# 8. Do Not Weaken Finite Checks

For ACTIVE/VISIBLE branches, all existing finite guards remain mandatory.

If an active branch produces:

```text
NaN
Infinity
-Infinity
```

during matrix/propagation math:

continue to fail closed with:

```text
engine_invariant_violation
```

Do NOT remove finite checks globally.

---

# 9. Pruning Is Not Error Suppression

The rule is:

```text
non-render-active ancestor
→ no transform work for that pruned branch
```

It is NOT:

```text
catch matrix invariant error and ignore it
```

Do not swallow errors after performing the invalid calculation.

The calculation must not occur for the pruned branch.

---

# 10. Ancestor Opacity / Blur Ordering

For a pruned ancestor branch:

do NOT compute descendant-propagated:

```text
opacity
blur
```

because the descendant is omitted.

For surviving chains, preserve canonical formulas:

```text
resolvedOpacity =
childLocalOpacity
*
product(all ancestor local opacities)
```

and:

```text
resolvedBlur =
clamp(
  childLocalBlur
  + sum(all ancestor local blurs),
  0,
  500
)
```

No semantic change.

---

# 11. No Group Node

GroupLayer remains non-renderable.

Do NOT emit a group node to represent pruning.

---

# 12. Exactly-Once Flattening

Preserve:

```text
each visual layer emitted 0 or 1 times
```

Pruning an ancestor chain means:

```text
0
```

for descendants in that hidden/inactive branch.

Do not change duplicate-emission semantics.

---

# 13. Draw Order Must Not Change

For surviving visual nodes, preserve final order:

```text
own zIndex ascending
then own original scene.layers[] index ascending
```

The fix must not reorder surviving siblings.

---

# 14. Group zIndex Semantics Must Not Change

Group zIndex remains irrelevant to descendant paint ordering.

No stacking context.

---

# 15. Group Child-List Order Must Not Change

Group child-list order remains structural only.

Do not make pruning implementation accidentally use DFS order as paint order.

---

# 16. Ancestor Traversal Strategy

Implementation may choose:

- lazy ancestor resolution
- memoized group-state resolution
- branch-pruned traversal

but observable behavior must satisfy:

```text
visibility/active gate before transform/opacity/blur propagation
```

Do not create global mutable cache.

---

# 17. Memoization Safety

If group world/propagation states are memoized per call:

distinguish at least conceptually between:

```text
pruned/non-render-active ancestor state
```

and:

```text
successfully resolved active ancestor state
```

A pruned state must not require a world matrix.

Do not memoize a fabricated identity matrix as if the hidden ancestor were active.

---

# 18. Pruned-State Contract

A private/internal representation may use one of these patterns:

```text
{ renderActive: false }
```

or:

```text
null
```

or another explicit internal discriminant.

The key requirement:

> a pruned ancestor result must not expose a fake valid transform/opacity/blur propagation state that could later be used accidentally.

Do not add this to the public Scene Graph.

---

# 19. Child Own Local Gate

Preflight the canonical current implementation order for the VISUAL CHILD itself.

If the current canonical flatten algorithm already permits evaluating the child's own local visibility before its own transform construction, preserve/use that behavior.

If docs only require ancestor gating before ancestor propagation, do NOT invent a broader semantic rule solely for this fix.

However, no render-inactive visual may appear in final output.

Report the exact retained child ordering in completion notes.

---

# 20. Animation Evaluation Boundary

Task 4 animation semantics remain unchanged.

For a hidden/inactive ancestor:

if visibility can be determined without sampling transform animation, do not perform unnecessary transform animation work solely to build a matrix.

But do NOT redesign Task 4 ownership.

If local visibility/activeRange is independent of animation (as canonical V1 defines), gate first.

---

# 21. Opacity Animation Is Not Visibility

Do NOT prune an ancestor merely because animated opacity is:

```text
0
```

Opacity zero is still structurally render-active.

Only:

```text
visible=false
```

or:

```text
activeRange inactive
```

prunes the branch.

This regression is REQUIRED.

---

# 22. Blur Does Not Control Visibility

Do not use blur values for pruning.

Visibility/activeRange only.

---

# 23. Canonical Reproduction — Hidden Chain

Add a regression equivalent to the final audit reproduction:

```text
deep nested group chain
schema-valid large scale values
root or ancestor group visible=false
leaf shape
```

Expected:

```text
resolve succeeds
active scene exists
layers = []
```

or the equivalent result if other visible layers exist.

Must NOT return:

```text
engine_invariant_violation
```

---

# 24. Canonical Reproduction — Inactive Chain

Add a second regression:

```text
deep nested group chain
schema-valid large scale values
ancestor activeRange excludes local time
leaf shape
```

Expected:

```text
resolve succeeds
descendant omitted
```

No transform overflow error.

---

# 25. Depth

Use a depth sufficient to reproduce the reported issue, preferably the same or near:

```text
156 nested groups
```

if valid under canonical limits and reasonable for CI.

Do not exceed Template Schema limits.

---

# 26. Scale Values

Use schema-valid scale values sufficient to make eager composition overflow/non-finite in the old implementation.

The test must prove the new branch pruning happens before that computation.

Do not weaken scale validation.

---

# 27. Active Deep Chain Still Fails Closed If Non-Finite

Add/retain a paired regression where the same or similar deep chain is:

```text
visible
active
```

and actual transform propagation becomes non-finite.

Expected:

```text
engine_invariant_violation
```

This proves finite guards were not removed.

---

# 28. Opacity-Zero Ancestor Regression

Ancestor:

```text
visible = true
active = true
opacity = 0
```

must NOT be treated as pruned.

Descendant remains structurally emitted if transform math is valid.

Final opacity:

```text
0
```

This preserves canonical zero-opacity semantics.

---

# 29. ActiveRange Boundary Regression

At exact:

```text
localTimeMs == ancestor.activeRange.startMs
```

ancestor is active.

At exact:

```text
localTimeMs == ancestor.activeRange.endMs
```

ancestor is active.

The new pruning logic must not accidentally change inclusive boundaries.

---

# 30. Nested Mixed Gate Regression

Example:

```text
Group A visible/active
  Group B hidden
    Group C large transform
      Visual D
```

Expected:

- A may resolve normally
- B prunes the branch
- C transform is never required
- D omitted

No error.

---

# 31. Sibling Isolation

A hidden/inactive overflowing branch must not prevent a separate valid visible sibling branch from resolving.

Required regression:

```text
hidden deep branch + visible normal shape
```

Expected final layers contain only the visible shape.

---

# 32. Deterministic Ordering After Pruning

With several surviving layers and one pruned group branch:

survivors retain canonical:

```text
zIndex → original scene index
```

order.

---

# 33. No Mutation

Verify fix does not mutate:

- scene
- group child arrays
- compiled indexes
- Task 5 visibility state
- Task 4 animation state

---

# 34. Determinism

Repeated resolve of a pruned deep branch must produce deep-equal graph.

No cache-state leakage.

---

# 35. Compile / Resolve API

Do NOT change signatures:

```text
compileTemplateV1({ template, runtimeContext })
resolveSceneGraphAtTime({ compiled, timeMs })
```

---

# 36. Scene Graph Contract

Do NOT change public graph or node fields.

No Scene Graph version bump.

Keep:

```text
SCENE_GRAPH_VERSION = "1.0"
```

---

# 37. Error Contract

Do NOT add a new public error code.

For truly active branches with impossible non-finite propagation, existing:

```text
engine_invariant_violation
```

remains correct.

For pruned hidden/inactive branches:

no invariant error should occur merely because their unneeded transform chain would overflow.

---

# 38. Historical Semantics Must Remain Closed

This fix MUST NOT regress:

- group blur
- group opacity
- group non-stacking behavior
- group zIndex behavior
- exactly-once emission
- matrix order
- anchor semantics
- activeRange inclusivity
- zero-opacity node retention
- Task 3 time ownership
- audio compile boundary
- Segmenter compile boundary
- prototype-safe indexes

---

# 39. Task 6 Unit Regression

Add focused group-level tests around:

```text
flattenSceneVisualLayersV1
```

where practical.

Do not rely only on public integration test.

---

# 40. Public Integration Regression

Add at least one test through:

```text
compileTemplateV1
resolveSceneGraphAtTime
```

that reproduces the final-audit hidden/inactive ancestor scenario.

This ensures the fix survives full pipeline integration.

---

# 41. Stress / Performance

This fix should IMPROVE work for pruned branches.

Do not add an absolute timing threshold.

Optionally compare operation behavior via deterministic test instrumentation if existing architecture supports it.

No benchmark dependency.

---

# 42. No New Dependencies

Expected:

```text
package.json unchanged
pnpm-lock.yaml unchanged
```

---

# 43. No IO / Renderer

No:

- filesystem
- network
- renderer
- Canvas
- SVG
- WebGL
- Chromium
- FFmpeg
- database
- storage
- queue

---

# 44. Task 1–10 Regressions

All existing Template Engine tests must remain green.

The final-audit fix should add only focused regressions.

---

# 45. Template Schema Regressions

All Template Schema tests remain green.

Do NOT modify Template Schema semantics.

---

# 46. Quality Gates

Run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Also direct Template Engine:

- lint
- typecheck
- test
- build

Report exact counts.

---

# 47. Security / Boundary Gates

Re-run existing:

- secret scan
- dependency audit
- package/import boundary check

because this modifies core group resolution used by public resolve.

Report exact results.

---

# 48. CURRENT_STATE Update

After M1 is fixed and all gates pass, update:

```text
docs/plans/CURRENT_STATE.md
```

to record:

```text
Phase 2 — In Progress
Tasks 1–10 — Complete
Task 11 — Final audit pending re-run
```

Also record:

- final-audit M1 fixed
- ancestor visibility/activeRange pruning now precedes transform propagation
- active branches retain finite invariant checks
- hidden/inactive deep-chain regressions added
- tests/gates
- next action: re-run Task 11 final audit

Do NOT mark Phase 2 complete.

---

# 49. No Completion Audit Yet

Do NOT create:

```text
docs/plans/PHASE_2_COMPLETION_AUDIT.md
```

This remains Task 11 responsibility after independent audit passes.

---

# 50. Canonical Documentation

Do NOT modify canonical architecture/Scene Engine semantics unless preflight finds a real contradiction.

This finding is an implementation-order drift, not a request to redefine the docs.

Expected canonical docs to remain unchanged.

---

# 51. Completion Gate

This fix task is complete only if:

```text
[ ] M1 independently reproduced/verified first
[ ] ancestor local visibility/activeRange gate occurs before ancestor matrix composition
[ ] pruned ancestor branch does not build unnecessary transform chain
[ ] pruned branch does not propagate opacity/blur
[ ] no catch-and-ignore workaround
[ ] hidden deep chain resolves successfully without descendant
[ ] inactive deep chain resolves successfully without descendant
[ ] sibling visible branch remains unaffected
[ ] active deep non-finite chain still fails invariant
[ ] opacity=0 ancestor is NOT treated as hidden
[ ] activeRange start/end remain inclusive
[ ] group opacity semantics unchanged
[ ] group blur semantics unchanged
[ ] matrix semantics unchanged
[ ] exactly-once flattening unchanged
[ ] zIndex/original-index order unchanged
[ ] no group node emitted
[ ] public API unchanged
[ ] Scene Graph version remains 1.0
[ ] no new error codes
[ ] no new dependencies
[ ] no mutation
[ ] deterministic output
[ ] Task 1–10 regressions pass
[ ] Template Schema regressions pass
[ ] format passes
[ ] lint passes
[ ] typecheck passes
[ ] full tests pass
[ ] build passes
[ ] secret scan passes
[ ] dependency audit passes
[ ] package/import boundary passes
[ ] CURRENT_STATE updated
[ ] Phase 2 remains In Progress
[ ] Phase 3 not started
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

List important changed files.

## Preflight

Confirm M1 was reproduced/verified before implementation.

## Canonical Ordering

State exactly:

```text
ancestor active/visible gate
→ surviving ancestor transform composition
→ opacity/blur propagation
→ descendant resolution
```

## Pruning Behavior

Report behavior for:

- hidden ancestor
- inactive ancestor
- nested hidden ancestor
- sibling visible branch

## Active Branch Safety

Confirm active/visible branches still retain non-finite matrix/propagation invariant checks.

## Zero-Opacity Behavior

Confirm opacity 0 does NOT prune an otherwise active/visible branch.

## Matrix / Group Semantics

Confirm unchanged:

- local matrix formula
- parent-child multiplication
- opacity multiplication
- blur addition/clamp
- exactly-once flattening
- final z-order

## Tests

Report:

- Template Engine test files/count
- Template Schema test files/count
- repository test count
- focused new regressions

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

## Scope Check

Confirm these were NOT implemented:

- new product semantics
- Scene Graph schema changes
- new error codes
- renderer
- Phase 3
- DB/storage/queue
- Task 11 closure

## Documentation

Confirm `CURRENT_STATE.md` updated and Phase 2 remains In Progress.

## Known Issues

List any remaining issue related to M1.

## Final Decision

Use exactly one:

**Final audit M1 fixed. Re-run Phase 2 Task 11.**

or:

**Final audit M1 remains. Do not re-run Task 11 yet.**

Do not begin Phase 3.

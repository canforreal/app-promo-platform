# Codex Task — Phase 2 / Task 3 Documentation Fix
## Canonicalize `timeMs` Ownership and Re-run Task 3

This is a DOCUMENTATION-ONLY correction task.

Do NOT:

- write application code
- modify TypeScript/JavaScript source
- modify tests
- install dependencies
- modify package manifests or lockfiles
- modify migrations
- begin Task 3 implementation
- begin Task 4
- begin Scene Renderer work

The purpose of this task is to resolve the single ownership contradiction that correctly blocked Phase 2 Task 3.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `ARCHITECTURE.md`
5. `docs/architecture/SCENE_ENGINE.md`
6. `docs/plans/PHASE_2_SCENE_ENGINE.md`
7. `docs/tasks/phase-2/PHASE_2_TASK_3_ASPECT_DURATION_TIMELINE_COMPILATION.md`

Do not load unrelated documentation.

---

# Current Blocker

The current Phase 2 plan and active Task 3 file disagree about ownership of per-time evaluation.

Current contradiction:

`PHASE_2_SCENE_ENGINE.md` Task 3 assigns:

- public `timeMs` validation
- `sceneLocalTimeMs` conversion for active scenes

while the active Task 3 implementation task correctly states:

- Task 3 does NOT accept `timeMs`
- Task 3 does NOT resolve active scenes
- Task 3 only compiles aspect/duration/timeline metadata
- per-time resolution belongs to later tasks

`SCENE_ENGINE.md` also describes global-time evaluation as resolution-time behavior rather than static timeline compilation.

This contradiction MUST be resolved before Task 3 implementation resumes.

---

# 1. Canonical Final Ownership

Use this exact Phase 2 responsibility split:

```text
Task 3
Aspect / Duration / Static Timeline Compilation

Task 4
Animation evaluation from an already-supplied scene-local time

Task 5
Typewriter / visibility / active-range evaluation from an already-supplied scene-local time

Task 7
Per-time timeline resolution:
global timeMs
→ time validation
→ active scene set
→ sceneLocalTimeMs
→ transition state/progress

Task 9
Integrated public API:
resolveSceneGraphAtTime()
orchestrates Task 7 and other completed engine primitives
without reimplementing their math
```

This ownership is normative.

---

# 2. Task 3 MUST NOT Accept `timeMs`

Task 3 compile logic MUST depend only on compile-time inputs already available from:

```text
TemplateV1
TemplateRuntimeContextV1 selections
```

Relevant Task 3 selections are:

```text
aspectVariantId?
durationVariantId?
```

Task 3 MUST NOT accept:

```text
timeMs
frame
frameIndex
fps
```

---

# 3. Task 3 Responsibilities

Task 3 owns only static/deterministic compile metadata:

- selected aspect variant
- selected duration variant
- resolved canvas
- selected layer override lookup
- selected scene durations
- scene order
- scene `globalStartMs`
- scene `globalEndMs`
- transition static start/end windows
- total resolved duration

These values are independent of a specific evaluation timestamp.

---

# 4. Static Timeline vs Per-Time Resolution

Canonical distinction:

## Static timeline compilation — Task 3

Produces metadata such as:

```text
scene.globalStartMs
scene.globalEndMs
scene.durationMs
transition.startMs
transition.endMs
transition.durationMs
totalDurationMs
```

## Per-time timeline resolution — Task 7

Consumes:

```text
compiled timeline metadata
+
timeMs
```

and determines:

```text
active scene(s)
sceneLocalTimeMs
active transition or null
raw transition progress
eased transition progress
```

Do not mix these responsibilities.

---

# 5. Public `timeMs` Domain Ownership

The canonical valid logical time domain remains:

```text
finite number
0 <= timeMs <= totalDurationMs
```

Fractional milliseconds remain allowed.

However, ownership is:

```text
Task 7:
implement reusable per-time validation/resolution semantics

Task 9:
expose/integrate those semantics through the public
resolveSceneGraphAtTime() API
```

Task 3 MUST NOT perform this validation because it has no evaluation time input.

---

# 6. Invalid `timeMs` Error Ownership

The existing public error code:

```text
invalid_time
```

remains canonical.

Task 7 must produce this structured error for invalid per-time resolution input.

Task 9 must propagate/use Task 7's canonical result and MUST NOT create a second competing time-validation algorithm.

Task 3 must not emit `invalid_time`.

---

# 7. Global-to-Local Conversion Ownership

The canonical formula remains:

```text
sceneLocalTimeMs =
timeMs - activeScene.globalStartMs
```

No rounding.

This formula is implemented in Task 7.

Task 3 only compiles:

```text
globalStartMs
```

It does not calculate a `sceneLocalTimeMs`.

---

# 8. Transition Local Times

During an active transition, Task 7 computes independently:

```text
fromSceneLocalTimeMs =
timeMs - fromScene.globalStartMs

toSceneLocalTimeMs =
timeMs - toScene.globalStartMs
```

Task 3 does not calculate either value.

---

# 9. Task 4 Ownership Clarification

Task 4 owns animation sampling.

Its animation evaluator receives an already-derived scene-local logical time.

Conceptually:

```text
evaluateAnimationAtLocalTime(..., localTimeMs)
```

Task 4 MUST NOT own:

```text
global timeMs → sceneLocalTimeMs
```

conversion.

Do not duplicate timeline ownership inside animation code.

---

# 10. Task 5 Ownership Clarification

Task 5 owns:

- active-range evaluation at scene-local time
- typewriter reveal at scene-local time
- cursor state at scene-local time
- local visibility primitives assigned by the Phase 2 plan

Task 5 receives scene-local time.

Task 5 MUST NOT derive local time from global `timeMs`.

This preserves the already-canonical typewriter rule:

```text
localTimeMs < textReveal.startMs
```

---

# 11. Task 7 Ownership — Exact Scope

Update the Phase 2 plan so Task 7 explicitly owns:

```text
validateEvaluationTime(...)
resolveActiveTimelineAtTime(...)
```

or repository-appropriate internal equivalents.

Task 7 must implement:

- finite `timeMs`
- fractional time accepted
- reject NaN
- reject Infinity/-Infinity
- reject negative time
- reject `timeMs > totalDurationMs`
- final endpoint rule
- active scene set
- scene-local time for every active scene
- transition active/inactive state
- raw transition progress
- eased transition progress
- canonical active scene order

Do not require these exact helper names.

---

# 12. Final Endpoint Ownership

Task 7 owns the rule:

At:

```text
timeMs == totalDurationMs
```

resolve:

```text
last scene only
last scene localTimeMs = last scene resolved duration
transition = null
```

Task 3 compiles only the total duration and final scene timing metadata needed by this rule.

---

# 13. Transition Window Ownership

Task 3 compiles exact static transition window boundaries:

```text
transitionStartMs
transitionEndMs
```

Task 7 evaluates whether:

```text
timeMs ∈ [transitionStartMs, transitionEndMs)
```

and calculates progress.

This is the exact division of responsibility.

---

# 14. Task 7 Transition Progress

Task 7 owns:

```text
rawProgress =
(timeMs - transitionStartMs)
/
transition.durationMs
```

for an active transition.

Task 7 also owns:

```text
easedProgress
```

using Task 4's already-implemented canonical easing primitive.

Task 7 MUST NOT duplicate easing formulas if Task 4 exports/provides an internal reusable evaluator.

---

# 15. Task 9 Ownership — Integration Only

Task 9 owns public integration:

```text
compileTemplateV1(...)
resolveSceneGraphAtTime(...)
```

For per-time timeline semantics, Task 9 MUST orchestrate/reuse Task 7.

Task 9 MUST NOT independently reimplement:

- time validation
- active scene selection
- sceneLocalTime conversion
- transition progress

This prevents semantic drift.

---

# 16. SCENE_ENGINE.md

Inspect:

```text
docs/architecture/SCENE_ENGINE.md
```

The canonical architecture already places per-time operations in resolution.

If it is already consistent with the ownership above:

```text
DO NOT CHANGE IT.
```

Only edit it if an explicit sentence assigns `timeMs` validation or global→local conversion to static timeline compilation.

Do not rewrite unrelated architecture.

---

# 17. PHASE_2_SCENE_ENGINE.md — Task 3 Fix

Update Task 3 so it owns only:

```text
Aspect Selection
Duration Selection
Static Timeline Compilation
```

Remove from Task 3:

- public `timeMs` validation
- active scene resolution
- sceneLocalTime calculation
- final endpoint evaluation
- transition progress evaluation

Task 3 MAY still compile the static boundaries later needed for those operations.

---

# 18. PHASE_2_SCENE_ENGINE.md — Task 4 Fix

Ensure Task 4 wording says animation/easing evaluation consumes an already-supplied scene-local time.

Do not assign global timeline conversion to Task 4.

---

# 19. PHASE_2_SCENE_ENGINE.md — Task 5 Fix

Ensure Task 5 wording says typewriter/active-range/visibility primitives consume an already-supplied scene-local time.

Do not assign global timeline conversion to Task 5.

---

# 20. PHASE_2_SCENE_ENGINE.md — Task 7 Fix

Task 7 must explicitly own:

```text
global timeMs validation
active scene resolution
sceneLocalTimeMs derivation
transition active-state resolution
raw/eased transition progress
final endpoint behavior
```

Rename the task heading only if needed to make ownership clear.

A suitable conceptual title is:

```text
Transition & Per-Time Timeline Resolution
```

but follow repository naming style.

---

# 21. PHASE_2_SCENE_ENGINE.md — Task 9 Fix

Task 9 must explicitly state:

Public:

```text
resolveSceneGraphAtTime()
```

reuses Task 7 per-time timeline resolution.

Task 9 is integration/orchestration, not a second implementation of timeline math.

---

# 22. Active Task 3 File Synchronization

Update:

```text
docs/tasks/phase-2/PHASE_2_TASK_3_ASPECT_DURATION_TIMELINE_COMPILATION.md
```

only as needed to ensure it clearly matches the canonical ownership.

It should continue stating:

```text
Task 3 does not accept/evaluate timeMs.
Task 3 does not resolve active scenes.
Task 3 does not calculate sceneLocalTimeMs.
Task 3 does not evaluate transition progress.
```

If these statements are already correct, keep them.

Add an explicit sentence:

> Public/per-time `timeMs` validation is intentionally deferred to Task 7 and later exposed by Task 9.

---

# 23. Task 3 Preflight Update

The Task 3 preflight must now verify:

- Task 3 static timeline fields
- Task 7 owns per-time resolution
- no canonical document assigns active-time evaluation back to Task 3

After this fix, the same Task 3 implementation task should be safe to rerun.

---

# 24. Task 3 Acceptance Criteria

Task 3 acceptance criteria MUST include:

```text
[ ] no `timeMs` parameter introduced
[ ] no `invalid_time` produced by Task 3
[ ] no active scene set calculated
[ ] no `sceneLocalTimeMs` calculated
[ ] no transition progress calculated
[ ] static scene boundaries compiled
[ ] static transition windows compiled
[ ] totalDurationMs compiled
```

---

# 25. Task 7 Plan Acceptance Criteria

Add/verify future Task 7 acceptance criteria:

```text
[ ] finite fractional timeMs accepted
[ ] NaN/Infinity rejected
[ ] negative time rejected
[ ] time > totalDurationMs rejected
[ ] invalid_time uses structured engine error
[ ] active scenes resolved
[ ] sceneLocalTimeMs derived without rounding
[ ] half-open transition window applied
[ ] raw transition progress calculated
[ ] eased transition progress calculated
[ ] final endpoint resolves last scene only
```

Do NOT implement these now.

---

# 26. Task 9 Plan Acceptance Criteria

Add/verify:

```text
[ ] public resolveSceneGraphAtTime reuses Task 7 time/timeline resolution
[ ] Task 9 does not duplicate time validation
[ ] Task 9 does not duplicate active-scene math
[ ] Task 9 does not duplicate transition-progress math
```

Do NOT implement these now.

---

# 27. CURRENT_STATE Update

Update:

```text
docs/plans/CURRENT_STATE.md
```

Record:

```text
Phase 2 — In Progress
Task 1 — Complete
Task 2 — Complete
Task 3 — Pending implementation
```

Also record:

- Task 3 preflight correctly stopped before code changes
- task-ownership contradiction was resolved
- Task 3 now owns static timeline compilation only
- Task 7 owns per-time timeline resolution
- Task 9 owns public API integration
- next action: re-run Task 3

Do NOT mark Task 3 complete.

---

# 28. docs/index.md

No status change expected.

Verify Phase 2 canonical docs remain:

```text
AVAILABLE
```

Do not edit if already correct.

---

# 29. Files Expected To Change

Expected:

```text
docs/plans/PHASE_2_SCENE_ENGINE.md
docs/tasks/phase-2/PHASE_2_TASK_3_ASPECT_DURATION_TIMELINE_COMPILATION.md
docs/plans/CURRENT_STATE.md
```

Potentially:

```text
docs/architecture/SCENE_ENGINE.md
```

ONLY if it contains an explicit ownership contradiction after inspection.

Do not modify implementation files.

---

# 30. No Code Changes

At completion verify:

```text
no packages/template-engine source changed
no packages/template-engine tests changed
no packages/template-schema source changed
no package manifest changed
no lockfile changed
no dependency installed
no migration changed
```

Task 3 implementation must still not have started.

---

# 31. Consistency Search

Search the relevant Phase 2 docs for phrases involving:

```text
timeMs
sceneLocalTimeMs
active scene
timeline resolution
Task 3
Task 7
Task 9
```

There must be one clear ownership model:

```text
Task 3 = static timeline compile
Task 7 = per-time timeline resolution
Task 9 = public integration
```

No contradictory assignment may remain.

---

# 32. Documentation Formatting

Run documentation format/check only.

Do not run implementation tests as evidence for this docs-only correction.

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

## Canonical Ownership

State exactly:

```text
Task 3 = static aspect/duration/timeline compilation
Task 7 = per-time timeMs validation, active-scene/local-time/transition resolution
Task 9 = public resolve integration using Task 7
```

## Task 3 Scope

Confirm Task 3 does NOT:

- accept timeMs
- validate timeMs
- emit invalid_time
- resolve active scenes
- calculate sceneLocalTimeMs
- calculate transition progress

## Task 7 Scope

Confirm future Task 7 owns:

- finite/range time validation
- active scenes
- local time
- transition state/progress
- final endpoint

## Task 9 Scope

Confirm Task 9 reuses Task 7 rather than duplicating timeline math.

## Task 3 Synchronization

Confirm the active Task 3 file matches the canonical plan.

## Code Changes

State exactly:

```text
No implementation code, tests, dependencies, manifests, lockfiles or migrations were changed.
```

## Implementation Status

State exactly:

```text
Phase 2 Task 3 implementation has not started.
```

## Known Issues

List any remaining task-ownership ambiguity.

## Final Recommendation

Use exactly one:

**Re-run Phase 2 Task 3 implementation.**

or:

**Task ownership contradiction remains. Do not re-run Task 3 yet.**

Do not begin Task 4.

# Codex Task — Phase 2 / Task 7
## Transition & Per-Time Timeline Resolution

Phase 2 Task 6 is complete.

Verified current state:

```text
Template Engine tests: 269 passed
Repository tests: 834 passed
Template Schema tests: 470 passed
Typecheck: 17/17
Build: 17/17
```

Implement only:

**Phase 2 — Task 7: Transition & Per-Time Timeline Resolution**

Do not begin Task 8.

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
8. current `packages/template-engine/src/compilation/*`
9. current `packages/template-engine/src/animation/*`
10. current `packages/template-engine/src/groups/*`
11. current `packages/template-engine/src/visibility/*`
12. current Task 1 Scene Graph contracts
13. existing Template Engine tests

Do not load unrelated renderer, billing, database, storage, queue, admin or deployment documentation.

---

# 0. Mandatory Preflight Contract Gate

BEFORE writing code, verify CURRENT canonical docs and current Task 3–6 implementation agree on:

```text
Compiled scene timing fields
Compiled transition timing fields
totalDurationMs
transition type
transition easing
scene order
transition adjacency
timeMs valid domain
fractional time behavior
scene-local time formula
active scene ordering
transition half-open interval
transition raw progress
transition eased progress
final endpoint behavior
```

Verify the ownership split is still exactly:

```text
Task 3 = static timeline compilation
Task 7 = per-time timeline resolution
Task 9 = public integration
```

If a genuine contradiction exists requiring a semantic choice:

```text
STOP.
Do not modify implementation.
Do not modify tests.
Do not modify dependencies.
Report exact conflicting files/sections and minimum documentation fix.
```

Do not silently choose a side.

---

# Goal

Implement deterministic renderer-neutral per-time timeline resolution that consumes:

```text
Task 3 compiled static timeline metadata
+
timeMs
```

and resolves:

- `timeMs` validity
- active scene set
- scene-local time for every active scene
- transition active/inactive state
- raw transition progress
- eased transition progress
- deterministic final endpoint state

Task 7 provides reusable INTERNAL primitives for Task 9.

Task 7 DOES NOT:

- rebuild static timeline metadata
- evaluate layer animations
- evaluate typewriter
- flatten groups
- assemble type-specific resolved nodes
- evaluate root audio
- generate final `ResolvedSceneGraphV1`
- implement public `compileTemplateV1()`
- implement public `resolveSceneGraphAtTime()`
- render pixels

---

# 1. Public Logical Time Domain

Canonical logical evaluation input:

```text
timeMs: finite number
```

Fractional milliseconds ARE allowed.

Valid domain:

```text
0 <= timeMs <= totalDurationMs
```

Reject:

```text
NaN
Infinity
-Infinity
negative values
values > totalDurationMs
```

---

# 2. Error Code

Invalid logical time MUST produce:

```text
invalid_time
```

using the existing canonical Template Engine error/result foundation.

Do not add another time-related public error code.

---

# 3. Error Path

For the per-time resolver input, canonical path should be:

```text
["timeMs"]
```

unless current `SCENE_ENGINE.md` explicitly specifies another path.

Use the existing:

```text
Array<string | number> | null
```

path contract.

Do not use string paths.

---

# 4. Task 7 Owns Time Validation

Task 7 is the ONE reusable implementation of:

```text
finite/range validation for timeMs
```

Task 9 later reuses Task 7.

Task 9 MUST NOT implement another independent time validator.

---

# 5. No Rounding

Do NOT:

- floor
- ceil
- round
- truncate

valid fractional `timeMs`.

Store/use the exact validated JavaScript number.

---

# 6. Static Timeline Input

Task 7 MUST consume Task 3 compiled metadata.

Do NOT recompute:

- selected duration variant
- scene starts
- scene ends
- transition windows
- total duration

inside Task 7.

Task 3 is authoritative for static boundaries.

---

# 7. Required Static Scene Metadata

Use current Task 3 internal timing contract, conceptually containing:

```text
sceneId
sceneIndex
globalStartMs
globalEndMs
durationMs
```

Do not invent a second timeline representation if current metadata already provides this.

---

# 8. Required Static Transition Metadata

Use current Task 3 compiled transition metadata, conceptually containing:

```text
fromSceneId
toSceneId
startMs
endMs
durationMs
type
easing
```

Task 7 evaluates it at one `timeMs`.

---

# 9. Canonical Scene Local Time

For every active scene:

```text
sceneLocalTimeMs =
timeMs - scene.globalStartMs
```

No rounding.

This may be fractional.

---

# 10. Normal Scene Activity

For normal non-final evaluation:

A scene is globally active when the compiled timeline says the current time lies within its effective active interval.

Because adjacent scenes overlap during transitions, Task 7 must derive the active set from the static scene/transition boundaries without inventing new overlap rules.

Canonical observable result:

- outside transition overlap → one active scene
- inside transition overlap → exactly two adjacent active scenes
- exact final endpoint → last scene only

---

# 11. Transition Active Window

For transition:

```text
A → B
```

compiled by Task 3:

```text
transitionStartMs = globalStart(B)
transitionEndMs   = globalEnd(A)
```

Canonical active interval:

```text
[transitionStartMs, transitionEndMs)
```

Half-open.

---

# 12. Exact Transition Start

At:

```text
timeMs == transitionStartMs
```

transition IS active.

Active scenes MUST be:

```text
[ A, B ]
```

in this order:

```text
from → to
```

and:

```text
rawProgress = 0
```

---

# 13. Inside Transition

For:

```text
transitionStartMs < timeMs < transitionEndMs
```

both adjacent scenes are active.

Active scene array order remains:

```text
from scene
to scene
```

Do not sort by ID or local time.

---

# 14. Exact Transition End

At:

```text
timeMs == transitionEndMs
```

the transition is NOT active.

Only the destination scene remains active at that boundary, subject to the next adjacent transition if one begins at the same exact timestamp under canonical valid timeline rules.

Because windows are half-open, the ending transition must not remain active.

---

# 15. Touching Transition Windows

A middle scene may legally satisfy:

```text
incomingTransitionEndMs == outgoingTransitionStartMs
```

when the canonical overlap safety sum exactly equals scene duration.

At that timestamp:

- incoming transition is inactive
- outgoing transition is active
- active scene set corresponds only to the outgoing transition pair

There must NEVER be three simultaneously active scenes in canonical V1.

Add a required regression test.

---

# 16. No Simultaneous Transition Overlap

Canonical valid TemplateV1/Task 3 metadata guarantees transition windows do not overlap in a way that produces two active transitions simultaneously.

If impossible compiled metadata produces overlapping transitions:

```text
engine_invariant_violation
```

Do not choose one transition arbitrarily.

---

# 17. Raw Transition Progress

For active transition:

```text
rawProgress =
(timeMs - transitionStartMs)
/
transition.durationMs
```

Canonical domain during active half-open interval:

```text
0 <= rawProgress < 1
```

At transition start exactly:

```text
0
```

At exact transition end the transition is no longer active, so no transition state with `rawProgress = 1` is emitted.

---

# 18. Resolved Transition Progress Contract

Task 1 `ResolvedTransitionV1` permits:

```text
rawProgress ∈ [0,1]
easedProgress ∈ [0,1]
```

Task 7's active half-open transition state naturally returns values `<1` except possible floating precision edge cases.

Do NOT artificially emit a transition at end just to produce progress 1.

---

# 19. Eased Transition Progress

Task 7 MUST reuse Task 4's canonical easing evaluator.

Compute:

```text
easedProgress =
evaluateEasingV1(
  transition.easing,
  rawProgress
)
```

or current internal equivalent.

Do NOT duplicate easing formulas.

---

# 20. Transition Type

Carry through the canonical transition type:

```text
fade
slide
wipe
zoom
blur
push
```

Task 7 does NOT calculate renderer-specific visual parameters.

No slide direction, wipe geometry or zoom matrix should be invented unless canonical schema already stores such data and Scene Graph contract requires it.

---

# 21. Resolved Transition State

Task 7 should produce an INTERNAL transition state compatible with later Task 1 public:

```text
ResolvedTransitionV1
```

Conceptually:

```text
{
  type
  fromSceneId
  toSceneId
  rawProgress
  easedProgress
}
```

Do not produce extra renderer metadata.

---

# 22. No Active Transition

Outside transition windows:

```text
transition = null
```

No synthetic transition state.

---

# 23. Active Scene Result Contract

Implement an INTERNAL per-time scene timing result conceptually:

```text
ActiveSceneTimeV1 {
  sceneId
  sceneIndex
  globalStartMs
  durationMs
  localTimeMs
}
```

Exact naming may follow repository style.

This is not yet a full `ResolvedActiveSceneV1` because Task 7 does not assemble layer nodes.

---

# 24. Per-Time Timeline Result

Implement an INTERNAL result conceptually:

```text
ResolvedTimelineAtTimeV1 {
  timeMs
  activeScenes
  transition
}
```

It may also carry:

```text
totalDurationMs
```

if useful for Task 9, but do not create a competing public Scene Graph root.

---

# 25. One Active Scene Outside Transition

For any valid:

```text
0 <= timeMs < totalDurationMs
```

that is not inside a transition window:

exactly one scene MUST be active.

If zero or more than one non-transition scene is resolved from valid compiled metadata:

```text
engine_invariant_violation
```

---

# 26. Two Active Scenes During Transition

During one active transition:

exactly two scenes MUST be active:

```text
from
to
```

No other scene.

---

# 27. Scene Local Time — From Scene

During transition:

```text
fromLocalTimeMs =
timeMs - from.globalStartMs
```

Near transition end, this approaches the from scene duration.

At active half-open times it remains:

```text
< from.durationMs
```

unless floating arithmetic edge behavior requires tolerance in invariant checking.

Do not round.

---

# 28. Scene Local Time — To Scene

During transition:

```text
toLocalTimeMs =
timeMs - to.globalStartMs
```

At exact transition start:

```text
0
```

Then increases fractionally/integer as time advances.

---

# 29. Final Endpoint

At exactly:

```text
timeMs == totalDurationMs
```

canonical result:

```text
activeScenes = [lastScene]
transition = null
```

and:

```text
lastScene.localTimeMs =
lastScene.durationMs
```

This is the ONLY normal closed-endpoint exception.

---

# 30. Final Endpoint Is Not Half-Open Scene Logic

Do not try to model the exact final template timestamp solely using ordinary half-open scene intervals.

Handle the canonical endpoint rule explicitly and deterministically.

---

# 31. Initial Endpoint

At exactly:

```text
timeMs == 0
```

the first scene is active.

If the first transition begins at `0` under canonical schema constraints, preflight must verify whether that is possible.

Do not invent behavior.

For ordinary valid templates, first scene local time is:

```text
0
```

---

# 32. One-Scene Template

For one scene:

```text
0 <= timeMs < duration
```

active:

```text
first/only scene
```

At:

```text
timeMs == duration
```

final endpoint returns the same scene with:

```text
localTimeMs = duration
```

No transition.

---

# 33. Fractional Time

Test values such as:

```text
16.6666667
```

Task 7 must preserve fractional:

```text
timeMs
localTimeMs
rawProgress
easedProgress
```

No frame quantization.

---

# 34. No FPS / Frame API

Task 7 does NOT accept:

```text
fps
frameIndex
frame
```

Future renderer/export converts frame coordinates to logical time before calling the integrated engine.

---

# 35. No Runtime Seed

No random seed.

Timeline resolution is fully deterministic from:

```text
compiled timeline
+
timeMs
```

---

# 36. Final Scene Ordering

Outside transitions:

single scene.

During transitions:

```text
activeScenes[0] = from
activeScenes[1] = to
```

This order is canonical and meaningful.

---

# 37. No Layer Evaluation Yet

Task 7 does NOT:

- call Task 6 flattening
- evaluate Task 4 layer animation
- evaluate Task 5 typewriter
- assemble scene layers

Task 7 resolves time/timeline only.

Task 9 later uses each active scene's `localTimeMs` to run layer resolution.

---

# 38. No Group Work

Do not traverse or flatten groups.

Task 6 is complete and authoritative.

---

# 39. No Audio Work

Do not inspect root audio tracks.

Task 8 owns audio logical state.

---

# 40. No Final Scene Graph

Do NOT construct:

```text
ResolvedSceneGraphV1
```

Task 9 owns integrated graph assembly.

---

# 41. No Public Resolve Function

Do NOT implement public:

```text
resolveSceneGraphAtTime()
```

Task 9 owns the final public API.

Task 7 implements reusable INTERNAL per-time resolver.

---

# 42. No Public Compile Function

Do not implement public:

```text
compileTemplateV1()
```

Task 9 owns integrated compile API.

---

# 43. No Renderer

No transition drawing logic.

No DOM/Canvas/CSS/FFmpeg/Chromium.

Transition state stays renderer-neutral.

---

# 44. Static Metadata Validation

Task 3 already produces valid compiled timeline metadata.

Task 7 SHOULD still fail closed if impossible internal metadata is detected, including:

- no scenes
- totalDuration mismatch where relevant
- invalid scene interval
- invalid transition window
- transition duration <= 0 if forbidden by canonical schema
- transition window/duration mismatch
- transition references unknown scene
- non-adjacent transition metadata
- overlapping active transitions
- unsafe/non-finite boundaries

Use:

```text
engine_invariant_violation
```

Do not repair.

---

# 45. Do Not Recompute Total Duration

Use Task 3:

```text
totalDurationMs
```

If static metadata internally contradicts it:

invariant failure.

Do not silently choose a new total.

---

# 46. Do Not Sort Scene Timings

Task 3 preserves canonical scene order.

Task 7 uses compiled:

```text
sceneIndex
```

and array order.

Do not sort by global start unless implementation internally verifies identical canonical order.

Observable active ordering must remain canonical.

---

# 47. Do Not Sort Transitions by ID

Use compiled canonical transition order.

No identifier sorting.

---

# 48. Efficient Lookup

A linear scan over up to canonical scene/transition limits may already be acceptable.

Binary search or indexed lookup is allowed if simpler/safer.

Do not introduce a dependency.

Prioritize correctness and deterministic boundary semantics.

---

# 49. Deterministic Error Ordering

If an invalid `timeMs` is supplied, return the time error directly.

Do not continue into timeline invariant resolution with an invalid caller time.

For internal invariant failures, use one deterministic most-specific invariant error according to current engine conventions.

---

# 50. No Mutation

Do not mutate:

- Task 3 compiled metadata
- scene timing arrays
- transition timing arrays
- `timeMs`
- TemplateV1
- runtime context

Add regression tests.

---

# 51. Determinism

Same:

```text
compiled timeline
timeMs
```

must always produce deep-equal output.

No environment/time/randomness dependence.

---

# 52. Suggested Module Organization

Follow repository conventions.

Conceptually:

```text
packages/template-engine/src/
  timeline/
    contracts.ts
    validate-time.ts
    resolve-at-time.ts
    index.ts
```

If current compilation module already owns timeline naming, choose a non-conflicting structure.

Do not force exact layout.

---

# 53. Internal Export Boundary

Task 7 resolver/evaluator should remain internal to package implementation unless canonical docs explicitly make it public.

Task 9 imports/reuses it internally.

Do not expand package-root public API unnecessarily.

---

# 54. Required Invalid-Time Tests

Test:

```text
NaN
Infinity
-Infinity
-0.001
totalDuration + smallest representative positive delta
```

Expected:

```text
invalid_time
```

Path:

```text
["timeMs"]
```

---

# 55. Required Valid-Time Tests

Test:

```text
0
fractional value
transition start
inside transition
transition end
totalDuration - fractional delta
totalDuration
```

---

# 56. One-Scene Tests

Test:

- start
- middle
- fractional
- exact end/final endpoint

No transition.

---

# 57. Two-Scene Transition Tests

Use a known compiled timeline.

Test:

### Before transition

one from-scene active.

### Exact transition start

from + to active, raw=0.

### Middle

from + to active with expected raw/eased.

### Exact transition end

destination only, transition=null.

### Final endpoint

destination only, local=duration.

---

# 58. Three-Scene Tests

Use Task 3 representative:

```text
S0
S1
S2
```

with two transitions.

Test times:

- first scene only
- first transition
- middle scene only
- second transition
- last scene only
- final endpoint

---

# 59. Touching Transition Regression

Create valid timeline where:

```text
incoming.endMs == outgoing.startMs
```

At exact shared timestamp:

Expected only outgoing transition state.

Expected active scenes:

```text
middle scene
next scene
```

No previous scene.

No three-scene output.

This regression is REQUIRED.

---

# 60. Transition Start Progress Test

Exact start:

```text
rawProgress = 0
```

For all easing types:

```text
easedProgress
```

must equal canonical easing output at 0.

---

# 61. Transition Middle Progress Tests

Use each canonical easing:

```text
linear
easeIn
easeOut
easeInOut
```

Verify Task 7 reuses Task 4 evaluator semantics.

Do not duplicate formulas in test helper in a way that could mask implementation duplication; compare against known expected values.

---

# 62. Transition End Exclusion Test

At exact:

```text
endMs
```

transition MUST be null.

Do not emit progress 1 transition.

---

# 63. Local-Time Tests

Verify exact:

```text
local = time - globalStart
```

for:

- one active scene
- from scene in transition
- to scene in transition
- final endpoint

---

# 64. Fractional Local-Time Test

Use fractional global time against integer scene start.

Expected fractional local value unchanged.

---

# 65. Active Scene Ordering Test

During transition, verify array:

```text
[from, to]
```

even if IDs sort differently lexicographically.

---

# 66. No Three Active Scenes Test

Across representative valid timeline samples, assert:

```text
activeScenes.length <= 2
```

and exactly `2` only during active transition.

---

# 67. Transition Window Invariant Test

Bypass normal Task 3 metadata if practical:

```text
endMs - startMs != durationMs
```

Expected:

```text
engine_invariant_violation
```

No repair.

---

# 68. Unknown Scene Reference Invariant

Transition references missing scene timing.

Expected invariant failure.

---

# 69. Overlapping Transition Invariant

Inject two active transition windows at same time.

Expected invariant failure.

Do not select first.

---

# 70. Invalid Static Boundary Invariant

Examples:

- negative globalStart
- end < start
- non-finite timing

Expected invariant failure.

---

# 71. Total-Duration Mismatch Invariant

If final scene endpoint contradicts compiled:

```text
totalDurationMs
```

expected invariant failure.

Do not recalculate silently.

---

# 72. No Mutation Test

Freeze/copy compiled timeline metadata.

Resolution must not alter it.

---

# 73. Repeated Determinism Test

Resolve same time repeatedly.

Deep-equal result.

---

# 74. Task 1 Regression

Scene Graph/error contracts remain green.

---

# 75. Task 2 Regression

Runtime/theme/font tests remain green.

---

# 76. Task 3 Regression

Static timeline compilation tests remain green.

Do not change Task 3 time ownership.

---

# 77. Task 4 Regression

Easing/animation tests remain green.

Task 7 MUST reuse Task 4 easing primitive.

---

# 78. Task 5 Regression

Visibility/typewriter tests remain green.

No global/local time semantics should be changed.

---

# 79. Task 6 Regression

Group/matrix/flattening tests remain green.

Task 7 must not modify Task 6 behavior.

---

# 80. Template Schema Regression

All Phase 1 Template Schema tests remain green.

Do not modify Template Schema implementation unless preflight discovers a genuine canonical contradiction.

If found:

```text
STOP before coding.
```

---

# 81. Package Boundary

Do not add dependencies on:

```text
scene-renderer
React
Next
Fastify
database
storage
queue
worker
billing
FFmpeg
date/time libraries
animation libraries
```

Expected dependency changes:

```text
none
```

---

# 82. No IO

No filesystem/network/media/font/browser IO.

Pure deterministic timeline math.

---

# 83. Quality Gates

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

# 84. CURRENT_STATE Update

After Task 7 passes all gates, update:

```text
docs/plans/CURRENT_STATE.md
```

to record:

```text
Phase 2 — In Progress
Task 1 — Complete
Task 2 — Complete
Task 3 — Complete
Task 4 — Complete
Task 5 — Complete
Task 6 — Complete
Task 7 — Complete
Next: Task 8 — Audio Logical State Resolution
```

Use exact canonical Task 8 title from current plan.

Record:

- finite fractional time validation
- invalid_time behavior
- active scene selection
- scene-local time
- half-open transition windows
- raw/eased progress
- final endpoint
- touching-transition behavior
- tests/gates

Do not mark Phase 2 complete.

---

# 85. docs/index.md

No status change expected.

Do not modify unless a real index issue exists.

---

# 86. Canonical Documentation Drift

Do NOT modify:

```text
ARCHITECTURE.md
TEMPLATE_SCHEMA_V1.md
SCENE_ENGINE.md
PHASE_2_SCENE_ENGINE.md
```

to fit implementation convenience.

If preflight finds a real contradiction:

```text
STOP and report.
```

---

# 87. Completion Gate

Task 7 is complete only if:

```text
[ ] preflight passes
[ ] Task 3 static metadata reused
[ ] finite timeMs validation implemented
[ ] fractional timeMs accepted
[ ] NaN rejected
[ ] Infinity/-Infinity rejected
[ ] negative time rejected
[ ] time > totalDuration rejected
[ ] invalid_time error used
[ ] canonical error path used
[ ] no rounding
[ ] one active scene outside transitions
[ ] two active scenes during transition
[ ] active scene order = from → to
[ ] sceneLocalTimeMs = timeMs - globalStartMs
[ ] transition window half-open
[ ] exact transition start active
[ ] exact transition end inactive
[ ] rawProgress formula exact
[ ] Task 4 easing evaluator reused
[ ] easedProgress correct
[ ] transition=null outside overlap
[ ] exact final endpoint = last scene only
[ ] final localTime = last duration
[ ] touching transitions produce only outgoing pair
[ ] no three active scenes
[ ] invalid overlapping transitions fail invariant
[ ] invalid static metadata fails invariant
[ ] no static timeline recomputation
[ ] no layer evaluation
[ ] no group flattening
[ ] no audio state
[ ] no final Scene Graph
[ ] no public compile/resolve API
[ ] no renderer
[ ] no mutation
[ ] deterministic output
[ ] no new dependencies
[ ] Task 1–6 regressions pass
[ ] Template Schema regressions pass
[ ] package tests pass
[ ] format passes
[ ] lint passes
[ ] typecheck passes
[ ] repository tests pass
[ ] build passes
[ ] CURRENT_STATE updated
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

List important changed files.

## Preflight

Confirm per-time timeline/transition canonical preflight passed.

If it failed, stop there and report exact contradiction.

## Time Validation

Report:

- valid domain
- fractional support
- invalid_time behavior
- error path

## Active Scenes

Report:

- normal one-scene state
- transition two-scene state
- active scene ordering
- sceneLocalTimeMs formula

## Transition

Report:

- half-open window
- exact start
- exact end
- raw progress
- eased progress
- Task 4 easing reuse

## Final Endpoint

Report exact `timeMs == totalDurationMs` behavior.

## Internal API

List internal timeline resolver contracts/primitives added.

Confirm no unnecessary package-root export.

## Invariants

Report behavior for:

- malformed static boundary
- unknown transition scene
- transition window mismatch
- overlapping active transitions
- total-duration mismatch

## Tests

Report:

- Template Engine test file count
- Template Engine test count
- repository test count
- Template Schema test count
- prior Task 1–6 regressions

## Quality Gates

Report:

- format
- lint
- typecheck
- test
- build

## Dependencies

List dependency changes.

Expected:

```text
none
```

## Scope Check

Confirm these were NOT implemented:

- static aspect/duration compilation changes
- layer animation evaluation changes
- typewriter changes
- group flattening changes
- audio logical-state calculation
- final Scene Graph generation
- public `compileTemplateV1` behavior
- public `resolveSceneGraphAtTime` behavior
- renderer
- database/storage/queue integration

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List only real Task 7 limitations.

## Final Decision

Use exactly one:

**Phase 2 Task 7 complete. Task 8 may begin.**

or:

**Phase 2 Task 7 incomplete. Do not begin Task 8.**

Do not begin Task 8 automatically.

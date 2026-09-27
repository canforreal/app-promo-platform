# Codex Task — Phase 4 Task 5 Engine Duration Metadata Amendment
## Public Compiled Duration Accessor + Canonical Task 5 Filename Repair

Phase 4 Task 5 preflight correctly stopped before implementation.

Current canonical project checkpoint remains:

```text
Phase 4 Task 1 — Complete
Phase 4 Task 2 — Complete
Phase 4 Task 3 — Complete
Phase 4 Task 4 — Complete
Phase 4 Task 5 — Not Started / Blocked
Phase 4 Task 6 — Not Started
```

The blocker:

```text
Browser Live Preview Task 5 must validate explicit logical time against the
current compiled total duration before calling resolveSceneGraphAtTime(...).

CompiledTemplateV1 is opaque.

No current public Template Engine API exposes the exact final compiled
totalDurationMs.

Browser Live Preview must not:
- inspect Engine internals,
- recompute duration from TemplateV1,
- duplicate duration-variant logic,
- probe resolve calls to discover the endpoint.
```

This task adds the MINIMUM read-only Template Engine API needed by Phase 4.

It also repairs the temporary Task 5 task-file name so the repository returns to
the canonical task naming convention.

Do NOT implement the Browser Preview controller.

Do NOT begin Task 6.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `ARCHITECTURE.md`
4. `docs/plans/CURRENT_STATE.md`
5. `docs/plans/PHASE_2_COMPLETION_AUDIT.md`
6. `docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md`
7. `docs/plans/PHASE_4_PREVIEW_DOCUMENTATION_REVIEW.md`
8. `docs/architecture/SCENE_ENGINE.md`
9. `docs/architecture/LIVE_PREVIEW.md`
10. `docs/architecture/SCENE_RENDERER.md`
11. `packages/template-engine/src/index.ts`
12. Template Engine public types/contracts
13. `compileTemplateV1` implementation
14. `resolveSceneGraphAtTime` implementation
15. duration / duration-variant compilation code
16. Template Engine compile/resolve tests
17. `docs/tasks/phase-4/PHASE_4_TASK_5_FROM_TASK4_CHECKPOINT.md`
18. any current docs reference to the Phase 4 Task 5 filename

Do not load unrelated application code.

---

# 0. Mandatory Preflight

Before editing code or docs, independently verify:

```text
A. CompiledTemplateV1 is intentionally opaque.
B. No existing public Template Engine API already returns the exact final
   compiled total duration.
C. resolveSceneGraphAtTime(...) internally validates against one canonical
   totalDurationMs value.
D. Exact endpoint timeMs == totalDurationMs is valid.
E. timeMs > totalDurationMs is rejected by existing Engine semantics.
F. Browser Live Preview Task 5 requires this metadata for controller_input
   upper-bound validation.
G. Future Task 6 requires the same metadata for exact playback endpoint.
```

If an existing public API already provides the exact value:

```text
STOP.
Do not add another accessor.
Report the existing API and update only Phase 4 docs/task references.
```

If the Engine has multiple conflicting notions of total duration:

```text
STOP.
Report the contradiction.
Do not choose one silently.
```

---

# 1. Canonical Public API Decision

Add exactly one new public Template Engine accessor:

```ts
getCompiledTemplateDurationMsV1(
  compiled: CompiledTemplateV1
): number
```

Use the repository's exact public compiled type name if it differs.

No competing duration API.

Do NOT add:

```text
calculateTemplateDuration(...)
getTimeline(...)
getDurationVariant(...)
getCompiledInternals(...)
```

---

# 2. Duration Ownership

Duration remains owned by:

```text
Template Engine
```

Browser Live Preview receives only the already-compiled immutable value.

Dependency direction remains:

```text
template-schema
→ template-engine
→ scene-renderer
→ browser-live-preview
```

---

# 3. Return Semantics

The accessor returns exactly:

```text
the same final compiled totalDurationMs value used by
resolveSceneGraphAtTime(...) for valid-range enforcement
```

No independent formula.

No recomputation from:

```text
TemplateV1
runtimeContext
duration variants
scene list
```

---

# 4. Unit / Precision

Unit:

```text
milliseconds
```

Preserve current Engine precision.

If Engine duration is integer milliseconds today:

```text
return integer milliseconds
```

Do not introduce fractional compiled duration.

---

# 5. Duration Variant Semantics

The accessor must return the duration AFTER all Engine-owned compile-time
duration selection has already occurred.

This includes the selected canonical:

```text
durationVariantId
```

and any other existing Engine-owned duration resolution.

Browser Preview MUST NOT inspect variants itself.

---

# 6. Opacity Preservation

`CompiledTemplateV1` remains opaque.

Do NOT:

```text
export its internal object shape
make totalDurationMs a public readable field
expose private compiled metadata
```

The accessor is the approved boundary.

---

# 7. Immutability

Calling the accessor MUST NOT mutate:

```text
compiled
TemplateV1
runtimeContext
Scene Graph
```

Repeated calls on the same compiled instance return the same result.

No clock.

No randomness.

No locale.

---

# 8. Internal Source Reuse

Implement the accessor by reading the same internal compiled duration source
already used by resolve-time validation.

Where practical, both:

```text
getCompiledTemplateDurationMsV1(...)
resolveSceneGraphAtTime(...)
```

should depend on the same internal source/helper.

Do not duplicate duration calculation code.

Do not refactor unrelated Engine behavior.

---

# 9. No New Error Contract

Expected signature:

```ts
(compiled: CompiledTemplateV1) => number
```

Follow the current trust model for genuine `CompiledTemplateV1` handles.

Do not invent a new Engine result/error union solely for this accessor.

If the current opaque-handle design makes direct numeric access unsafe under the
existing public trust model:

```text
STOP.
Report the blocker.
```

---

# 10. Public Export

Export:

```text
getCompiledTemplateDurationMsV1
```

from:

```text
@app-promo/template-engine
```

package root.

No internal duration helper exports.

---

# 11. Declaration Boundary

Generated declarations must expose:

```text
getCompiledTemplateDurationMsV1
```

and only the already-public opaque compiled type reference.

No compiled internals may leak through `.d.ts`.

---

# 12. Scene Graph Freeze

Keep:

```text
SCENE_GRAPH_VERSION = "1.1"
```

Do NOT add:

```text
totalDurationMs
```

to Scene Graph solely for Phase 4.

---

# 13. Template Schema Freeze

Do NOT modify Template Schema types, parsing or validation.

No new template field.

---

# 14. Scene Renderer Freeze

Do NOT modify:

```text
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
SceneRendererResourceProviderV1
SceneRendererSurfaceFactoryV1
Scene Renderer error codes
```

---

# 15. Browser Preview Time Validation

Update the canonical Browser Live Preview contract.

For a successful compiled snapshot:

```ts
const totalDurationMs =
  getCompiledTemplateDurationMsV1(compiled);
```

A controller render intent is valid only if:

```text
timeMs is finite
0 <= timeMs <= totalDurationMs
```

before:

```text
resolveSceneGraphAtTime(...)
```

---

# 16. Non-Finite / Negative Time

These are independent of template duration.

Canonical Task 5 behavior:

```text
NaN
Infinity
-Infinity
timeMs < 0
```

→ `controller_input`

→ no resolve

→ no resource scope

→ no renderer

→ no Canvas backing mutation

A compile does not need to be performed solely to reject these values.

---

# 17. No Compiled Snapshot Yet

For finite nonnegative `timeMs` when no valid compiled snapshot exists:

```text
compileTemplateV1(...)
→ if compile succeeds:
     totalDurationMs =
       getCompiledTemplateDurationMsV1(compiled)
→ validate upper bound
```

If:

```text
timeMs > totalDurationMs
```

then:

```text
controller_input
resolve calls = 0
resource scopes = 0
renderer calls = 0
Canvas backing mutation = 0
```

---

# 18. Exact Endpoint

Canonical:

```text
timeMs == totalDurationMs
```

is VALID.

Controller calls:

```text
resolveSceneGraphAtTime(...)
```

with the exact endpoint.

No epsilon.

No `duration - 1`.

No rounding.

---

# 19. Above Endpoint

For:

```text
timeMs > totalDurationMs
```

Task 5 rejects at the controller boundary after a current compiled duration is
available.

Do NOT call resolve merely to obtain an Engine range error.

---

# 20. Compile Revision Coupling

A new compile-input revision invalidates:

```text
old compiled snapshot
old compiled duration metadata
```

The duration from revision A MUST NOT validate render intents for revision B.

---

# 21. Time-Only Reuse

For unchanged compile inputs:

```text
reuse compiled snapshot
reuse/get duration from that compiled snapshot
resolve new time
```

No recompile.

Accessor is O(1).

---

# 22. Future Task 6 Ownership

Task 6 playback scheduler must obtain endpoint duration from the current
compiled snapshot through:

```text
getCompiledTemplateDurationMsV1(...)
```

Task 6 MUST NOT:

```text
calculate template duration
inspect duration variants
read compiled private fields
probe resolve until failure
```

---

# 23. Playback Endpoint Rule

Existing canonical behavior remains unchanged:

```text
candidateLogicalTime >= totalDurationMs
→ intended logical time = exact totalDurationMs
→ request exact endpoint frame
→ stop scheduler
→ ended
```

This amendment only provides the public source of `totalDurationMs`.

---

# 24. Template Engine Tests

Add focused tests.

Required:

```text
public root export exists
default compiled duration exact
duration variant compiled duration exact
repeated accessor calls stable
accessor does not mutate inputs/compiled state
resolve at time 0 still works
resolve at exact accessor endpoint succeeds
resolve above endpoint keeps existing Engine failure behavior
Scene Graph version remains 1.1
public declaration does not expose compiled internals
```

---

# 25. Default Duration Fixture

Compile a canonical template without selecting a non-default duration variant.

Assert accessor returns the exact already-expected compiled duration.

Do not invent a new template timing fixture if an existing canonical fixture can
be reused.

---

# 26. Duration Variant Fixture

Compile a template selecting an existing canonical duration variant.

Assert accessor returns the selected final compiled duration.

No Browser Preview logic in this test.

---

# 27. Exact Endpoint Agreement Test

Mandatory:

```ts
const duration =
  getCompiledTemplateDurationMsV1(compiled);

resolveSceneGraphAtTime({
  compiled,
  timeMs: duration
});
```

must succeed according to current canonical Engine behavior.

---

# 28. Above Endpoint Agreement Test

Use a canonical small test delta above duration.

Existing Engine rejection behavior must remain unchanged.

Do NOT alter error code/path/message merely for this amendment.

---

# 29. No Duplicate Computation

Implementation should make clear the accessor reads compiled metadata.

Do not rerun duration-variant resolution.

Avoid brittle source-string assertions unless repository style already uses
them.

---

# 30. SCENE_ENGINE.md

Document:

```text
getCompiledTemplateDurationMsV1
```

including:

```text
purpose
signature
milliseconds
same compiled duration used by resolve range validation
opaque compiled contract preserved
no recomputation
exact endpoint remains valid
```

---

# 31. Phase 2 Completion Audit Amendment

Append a concise integration amendment to:

```text
docs/plans/PHASE_2_COMPLETION_AUDIT.md
```

State:

```text
Phase 2 remains COMPLETE.

During Phase 4 Browser Live Preview integration, one minimal read-only
Template Engine accessor was added so consumers can obtain the Engine-owned
compiled timeline endpoint.

No Template Engine timing semantics changed.
No Template Schema change occurred.
No Scene Graph version change occurred.
```

Do not rewrite the historical audit.

---

# 32. LIVE_PREVIEW.md

Update the controller timeline section to explicitly consume:

```text
getCompiledTemplateDurationMsV1
```

State:

```text
Engine owns duration semantics.
Browser Preview owns controller/user time validation against Engine-owned
compiled metadata.
```

Do not duplicate duration formulas.

---

# 33. Phase 4 Plan

Record that Task 5 preflight correctly stopped because the public Engine API
lacked compiled duration metadata.

Record the minimal accessor amendment.

Task 5 remains:

```text
Incomplete / re-run required
```

Task 6 remains:

```text
Not Started
```

---

# 34. Task 5 Canonical Filename Repair

Current repository contains the temporary task filename:

```text
docs/tasks/phase-4/PHASE_4_TASK_5_FROM_TASK4_CHECKPOINT.md
```

Rename/move it to the canonical Phase 4 task name:

```text
docs/tasks/phase-4/PHASE_4_TASK_5_COMPILE_RESOLVE_RENDER_PREVIEW_CONTROLLER.md
```

Do NOT leave two competing Task 5 files.

Preserve the current Task 5 content, then synchronize it with this duration
accessor decision.

---

# 35. Task 5 Instruction Update

The canonical Task 5 file must require:

```text
getCompiledTemplateDurationMsV1(compiled)
```

for upper-bound validation.

Remove any language implying:

```text
controller already somehow knows totalDurationMs
```

without a public source.

Keep the mandatory preflight for NEW blockers.

---

# 36. docs/index / Cross-References

If `docs/index.md` or Phase 4 plan references the Task 5 filename, normalize
those references to:

```text
PHASE_4_TASK_5_COMPILE_RESOLVE_RENDER_PREVIEW_CONTROLLER.md
```

No stale `FROM_TASK4_CHECKPOINT` reference may remain.

---

# 37. CURRENT_STATE

Update:

```text
Phase 4 Task 5 preflight stopped correctly.

Blocker:
Browser Live Preview needed Engine-owned totalDurationMs, but the public
CompiledTemplateV1 contract was opaque and no duration accessor existed.

Minimal Template Engine compiled-duration accessor added.

Task 5 remains incomplete.
Next action: re-run Phase 4 Task 5.
Task 6 remains not started.
```

Use repository style.

---

# 38. No Browser Preview Controller

Do NOT implement:

```text
createBrowserPreviewController...
generation queue
single-flight
render orchestration
controller state
```

in this amendment.

---

# 39. No Task 6 Implementation

Do NOT implement:

```text
play
pause
seek
replay
RAF
visibility
quality
reduced motion
```

---

# 40. No Dependency Changes Expected

Expected:

```text
new external dependencies: none
```

Template Engine manifest should not need changes.

Browser Live Preview package dependency on Template Engine should remain a Task 5
implementation concern unless it already exists.

---

# 41. Quality Gates

Run Template Engine package:

```text
lint
typecheck
test
build
```

Run existing Browser Live Preview tests.

Run Scene Renderer:

```text
tests
read-only visual gate
```

Run Template Schema tests.

Run repository-wide:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Run:

```text
secret scan
dependency audit
package/import boundary
public-export boundary
```

---

# 42. Documentation Self-Audit

After edits, verify no active Phase 4 doc/task instructs Browser Preview to:

```text
inspect CompiledTemplateV1 internals
derive total duration from TemplateV1
derive duration variants itself
call resolve solely to discover duration
probe/binary-search endpoint
```

---

# 43. Canonical Validation Table

Active docs must clearly support:

| Input condition | Compile needed? | Resolve called? | Result/domain |
|---|---:|---:|---|
| non-finite time | no | no | `controller_input` |
| negative time | no | no | `controller_input` |
| finite nonnegative with no compiled snapshot | yes | only after duration check | normal or `controller_input` |
| `time == totalDurationMs` | maybe | yes | valid |
| `time > totalDurationMs` | maybe | no | `controller_input` |

---

# Completion Gate

Complete only if:

```text
[ ] blocker independently re-verified
[ ] no existing equivalent accessor found
[ ] exactly one public duration accessor added
[ ] accessor returns exact compiled Engine duration
[ ] unit/precision preserved
[ ] duration variant semantics preserved
[ ] CompiledTemplateV1 remains opaque
[ ] accessor immutable/stable
[ ] no duration recomputation
[ ] exact endpoint resolve agrees
[ ] above-endpoint Engine behavior unchanged
[ ] Scene Graph remains 1.1
[ ] Template Schema unchanged
[ ] Scene Renderer contracts unchanged
[ ] package root export correct
[ ] declaration boundary correct
[ ] SCENE_ENGINE synchronized
[ ] Phase 2 completion audit amended
[ ] LIVE_PREVIEW synchronized
[ ] Phase 4 plan synchronized
[ ] Task 5 file renamed to canonical name
[ ] no duplicate Task 5 task file remains
[ ] Task 5 instruction synchronized
[ ] stale temporary filename references removed
[ ] CURRENT_STATE synchronized
[ ] Task 6 duration ownership documented
[ ] no Browser Preview controller implemented
[ ] no Task 6 implementation
[ ] no external dependency added
[ ] all package/repository/security/boundary gates pass
[ ] Task 5 remains incomplete
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

List source/test/documentation/task files changed or renamed.

## Preflight

Confirm the duration-visibility blocker and absence of an existing equivalent
public accessor.

## Public Template Engine API

Report exact accessor signature.

## Duration Semantics

Report milliseconds, final compiled duration, duration-variant behavior,
immutability, stability and no recomputation.

## Browser Preview Time Validation

Report behavior for:

- non-finite,
- negative,
- first finite nonnegative render before compile,
- exact endpoint,
- above endpoint,
- input revision change.

## Playback Ownership

Confirm future Task 6 uses Engine-provided duration and does not recompute timing.

## Task 5 Filename Repair

Confirm:

```text
PHASE_4_TASK_5_FROM_TASK4_CHECKPOINT.md
```

no longer exists and canonical file is:

```text
PHASE_4_TASK_5_COMPILE_RESOLVE_RENDER_PREVIEW_CONTROLLER.md
```

## Frozen Contracts

Confirm Scene Graph 1.1, Template Schema and Scene Renderer public contracts are
unchanged and CompiledTemplateV1 remains opaque.

## Tests

Report Template Engine test files/count, Template Engine tests, Browser Live
Preview tests, Scene Renderer tests, Template Schema tests and repository total.

## Quality / Security Gates

Report format, lint, typecheck, tests, build, Scene Renderer visual gate, secret
scan, dependency audit, import boundary and public-export boundary.

## Dependencies

State:

```text
new external dependencies: none
```

and report manifest/lockfile status.

## Documentation

Confirm updates to:

- `SCENE_ENGINE.md`
- `PHASE_2_COMPLETION_AUDIT.md`
- `LIVE_PREVIEW.md`
- Phase 4 plan
- canonical Task 5 file
- `CURRENT_STATE.md`
- index/cross-references if changed.

## Scope Check

Confirm Browser Preview controller and Task 6+ functionality were not
implemented.

## Known Issues

For successful amendment:

```text
None within the duration-metadata amendment scope.
```

## Final Decision

Use exactly one:

**Template Engine duration metadata amendment complete. Re-run Phase 4 Task 5.**

or:

**Template Engine duration metadata amendment incomplete. Do not re-run Task 5 yet.**

Do not begin Task 5 automatically.

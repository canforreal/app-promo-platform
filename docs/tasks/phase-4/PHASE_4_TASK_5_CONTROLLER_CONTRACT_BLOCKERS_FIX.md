# Codex Task — Phase 4 Task 5 Controller Contract Blockers Fix
## Input Replacement, Diagnostic Domains, No-Throw Scope Settlement & Observation Contract

Phase 4 Task 5 preflight correctly stopped before implementation.

No implementation files were changed.

Verified blockers:

```text
C1 — setDocument/input-replacement logical-time behavior is undefined.
C2 — controller diagnostic-domain mapping is incomplete.
C3 — Task 5 cleanup-failure expectations conflict with the real Task 4
     render-scope contract: settle(): void is canonical no-throw cleanup.
C4 — Task 5 observable snapshot/subscription contract is undefined.
```

This task resolves ONLY C1–C4.

This is DOCUMENTATION ONLY.

Do NOT implement Task 5 controller code.

Do NOT begin Task 6.

After this fix, re-run the canonical Phase 4 Task 5 implementation task.

---

# Current Canonical Checkpoint

```text
Phase 4 — Browser Live Preview
Status: IN PROGRESS

Task 1 — Complete
Task 2 — Complete
Task 3 — Complete
Task 4 — Complete
Task 5 — Incomplete / preflight blocked
Task 6 — Not Started
```

The Template Engine public duration accessor is already available:

```ts
getCompiledTemplateDurationMsV1(
  compiled: CompiledTemplateV1
): number
```

Scene Graph remains:

```text
1.1
```

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `ARCHITECTURE.md`
4. `docs/product/PRODUCT_SPEC.md`
5. `docs/plans/CURRENT_STATE.md`
6. `docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md`
7. `docs/plans/PHASE_4_PREVIEW_DOCUMENTATION_REVIEW.md`
8. `docs/architecture/LIVE_PREVIEW.md`
9. `docs/architecture/SCENE_ENGINE.md`
10. `docs/architecture/SCENE_RENDERER.md`
11. `docs/security/SECURITY.md`
12. Template Engine public exports/contracts
13. Scene Renderer public error/result contracts
14. `packages/browser-live-preview/src/resource-contracts.ts`
15. `packages/browser-live-preview/src/resource-session.ts`
16. all current Browser Live Preview public exports
17. canonical Task 5 file:
    `docs/tasks/phase-4/PHASE_4_TASK_5_COMPILE_RESOLVE_RENDER_PREVIEW_CONTROLLER.md`

Do not load Task 6+ implementation code because it must not exist yet.

---

# 0. Mandatory Preflight

Independently re-verify C1–C4.

Confirm:

```text
C1:
setDocument/input replacement invalidates compile state, but current docs do not
define whether logical time resets, is retained or is clamped to new duration.

C2:
diagnostic domains exist, but exact lower-layer error → Phase 4 domain mapping
is not exhaustive.

C3:
Task 4 public render scope exposes settle(): void and its implementation safely
contains cleanup/finalizer failures; Task 5 currently asks for observable
cleanup-failure precedence that the public contract does not provide.

C4:
controller state is conceptual, but exact Task 5 snapshot fields,
getSnapshot/subscribe semantics, notification timing and disposal behavior are
not canonical.
```

If any current canonical source already resolves a point:

```text
preserve it;
do not create a competing rule.
```

If a decision below conflicts with an active canonical source:

```text
STOP.
Report the exact conflict.
Do not silently overwrite it.
```

---

# 1. Files This Fix May Change

Synchronize only the minimum relevant documentation:

```text
docs/architecture/LIVE_PREVIEW.md
docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md
docs/plans/CURRENT_STATE.md
docs/tasks/phase-4/PHASE_4_TASK_5_COMPILE_RESOLVE_RENDER_PREVIEW_CONTROLLER.md
```

Update `PRODUCT_SPEC.md` only if repository style requires a short
user-visible statement that document edits preserve preview position.

Do not modify production source/tests/manifests/lockfile.

---

# C1 — INPUT REPLACEMENT LOGICAL-TIME POLICY

# 2. Canonical Principle

Browser Live Preview V1 preserves preview position across document/runtime
updates.

A new TemplateV1 / TemplateRuntimeContextV1 snapshot does NOT automatically
reset logical time to zero.

Canonical behavior:

```text
setDocument(newTemplate, newRuntimeContext)
→ new document revision
→ preserve the controller's current intendedTimeMs provisionally
→ invalidate old compiled snapshot/duration
→ compile the new revision
→ read the new Engine-owned totalDurationMs
→ normalize the preserved intended time only if required by the new endpoint
```

---

# 3. Initial Controller

The initial controller still starts with:

```text
intendedTimeMs = 0
```

and requests the exact time-zero frame.

C1 changes only document/runtime replacement after controller creation.

---

# 4. Preserve Time When New Duration Covers It

Given old intended time:

```text
oldIntendedTimeMs
```

and newly compiled duration:

```text
newTotalDurationMs
```

if:

```text
oldIntendedTimeMs <= newTotalDurationMs
```

then:

```text
newIntendedTimeMs = oldIntendedTimeMs
```

The new document is resolved/rendered at the same logical position.

No reset.

---

# 5. Clamp When New Duration Is Shorter

If:

```text
oldIntendedTimeMs > newTotalDurationMs
```

then:

```text
newIntendedTimeMs = newTotalDurationMs
```

This is an INTERNAL normalization caused by document replacement.

It is NOT:

```text
controller_input
```

because the previous intended time was valid for the previous document revision
and became out of range only because the new compiled document is shorter.

The exact new endpoint is valid.

---

# 6. No Lower Clamp Needed

The controller's current intended time is already canonical and nonnegative.

Therefore document replacement only needs upper-endpoint normalization.

Do NOT invent modulo/wrap behavior.

---

# 7. New Duration Longer

If the new document becomes longer:

```text
retain current intended time
```

Do not proportionally scale preview position.

Example:

```text
old duration = 10,000
old intended = 7,500
new duration = 20,000

new intended = 7,500
```

NOT:

```text
15,000
```

---

# 8. New Duration Shorter Example

```text
old duration = 10,000
old intended = 7,500
new duration = 5,000

new intended = 5,000
```

Render the exact new endpoint.

---

# 9. Compile Failure on New Document

If the new revision fails compilation:

```text
document revision remains the new accepted revision
intendedTimeMs remains the provisionally preserved old intended time
totalDurationMs for the new revision remains unknown/null
diagnostic = engine_compile
old compiled snapshot is NOT reused for the new revision
```

The last successfully rendered old-document frame may remain visible if the
Canvas was not resized/mutated.

Snapshot metadata must make it clear that any last rendered frame belongs to an
older document revision.

---

# 10. Later Recovery After Compile Failure

If another `setDocument(...)` later supplies a valid document:

```text
preserve the controller's current intendedTimeMs provisionally
compile the new revision
clamp only if it exceeds the newly compiled duration
```

Do not implicitly reset just because an intermediate revision failed.

---

# 11. Replacement Supersedes Active Work

`setDocument(...)`:

```text
increments document/input revision
creates a newer render intent/generation
aborts/supersedes active old-revision work where possible
replaces any previous pending intent
invalidates old compiled snapshot + old duration
```

No old revision result may become current observable state.

---

# 12. Backing Resize

Canvas backing dimensions are not changed until:

```text
new compile succeeds
new time is normalized against new duration
new resolve succeeds
generation is still fresh
```

Therefore failed compile/resolve does not clear the display Canvas.

---

# 13. Task 6 Interaction

Future Task 6 playback policy must build on this Task 5 behavior.

Task 5 does NOT decide whether playback remains playing/paused after a document
replacement.

Task 6 owns playback interaction state.

But Task 6 MUST use the Task 5 normalized current intended time and new compiled
duration.

Do not duplicate document-time normalization in Task 6.

---

# C2 — DIAGNOSTIC DOMAIN MAPPING

# 14. Canonical Diagnostic Domains

Keep exactly the currently canonical domains:

```text
engine_compile
engine_resolve
renderer
browser_resource
capability
controller_input
disposed
```

Superseded cancellation remains control flow, not a persistent diagnostic.

Do NOT add a new domain in this fix.

---

# 15. Engine Mapping

All errors returned by:

```text
compileTemplateV1(...)
```

map to:

```text
engine_compile
```

Preserve the Engine's safe:

```text
code
path
message
```

where available.

All errors returned by:

```text
resolveSceneGraphAtTime(...)
```

map to:

```text
engine_resolve
```

Preserve safe Engine fields.

---

# 16. Controller Input Mapping

Errors owned by Task 5 before lower-layer execution map to:

```text
controller_input
```

Examples:

```text
non-finite requested time
negative requested time
requested time > getCompiledTemplateDurationMsV1(compiled)
invalid controller command argument owned by Task 5
```

Do not use `controller_input` for Engine/Renderer/browser-resource errors.

---

# 17. Disposed Mapping

Commands rejected because the Browser Preview controller is terminally disposed:

```text
domain = disposed
```

This is distinct from Task 4's resource-session disposed provider behavior
encountered unexpectedly while the controller itself is still active.

---

# 18. Browser Resource Mapping

Scene Renderer errors caused by its injected browser resource provider map to:

```text
browser_resource
```

Required Scene Renderer codes:

```text
resource_unavailable
resource_type_mismatch
font_unavailable
video_frame_unavailable
```

map to:

```text
browser_resource
```

Use the exact current public renderer literals from source.

If the actual union contains additional resource-specific error literals, the
review/fix MUST enumerate them and map them to `browser_resource`.

Do not invent literals.

---

# 19. Renderer Cancellation

Canonical:

```text
render_cancelled
```

when caused by Task 5 superseding a generation:

```text
control flow
no persistent diagnostic
```

When caused by controller disposal:

```text
control flow
controller remains disposed
no renderer diagnostic publication
```

Task 5 owns the renderer AbortSignal, so no third user-owned cancellation source
is introduced in Task 5.

---

# 20. Capability Mapping

Renderer/Task 3 errors whose semantic meaning is that the browser Canvas target,
Canvas environment or required Canvas surface capability cannot satisfy the
frozen renderer contract map to:

```text
capability
```

During this documentation fix:

1. Read the exact current `SceneRendererErrorCodeV1` union.
2. Enumerate every Canvas-target / Canvas-environment / surface-capability error
   literal that exists.
3. Add an exhaustive canonical mapping table using the exact literals.

Do NOT invent nonexistent codes.

Task 3 host-foundation capability failures likewise map to:

```text
capability
```

---

# 21. Renderer Mapping

All remaining Scene Renderer errors that are neither:

```text
resource-specific
cancellation
Canvas capability/target environment
```

map to:

```text
renderer
```

This includes, using exact current literals where present:

```text
invalid_scene_graph
effect_complexity_exceeded
renderer_invariant_violation
```

and any other non-resource/non-capability renderer-domain error in the current
public union.

---

# 22. Exhaustive Renderer Table Required

`LIVE_PREVIEW.md` MUST contain an exhaustive mapping table covering EVERY current
literal in:

```text
SceneRendererErrorCodeV1
```

Each literal must map to exactly one of:

```text
browser_resource
capability
renderer
control flow
```

No literal may be left implementation-defined.

If the union changes in a future phase, the mapping table must be updated.

---

# 23. Task 4 Session Failure Outside Renderer Result

If Task 5 cannot create a Task 4 render scope/provider because the resource
session unexpectedly cannot serve work while the controller itself is active:

```text
domain = browser_resource
```

If the controller is already disposed:

```text
domain = disposed
```

Precedence:

```text
controller disposed
→ disposed
otherwise unexpected resource-session failure
→ browser_resource
```

---

# 24. Diagnostic Redaction

All mappings preserve the existing Phase 4 redaction rules.

No raw:

```text
Error/DOMException
stack/cause
Canvas
Blob/File
blob/private URL
provider/session object
prepared resource
authorization data
```

is exposed.

---

# C3 — RENDER-SCOPE SETTLEMENT CONTRACT

# 25. Frozen Task 4 Public Contract

The real Task 4 render-scope public contract is authoritative.

Current canonical settlement signature:

```ts
settle(): void
```

Use the exact public type name/source.

Settlement is:

```text
idempotent
no-throw at the public contract boundary
best-effort cleanup internally
```

---

# 26. Cleanup Failure Is Not Observable to Task 5

Internal Task 4 cleanup/finalizer/revoke failures are contained by Task 4.

They do NOT produce:

```text
a settlement result
a thrown error
a Scene Renderer provider result
a Task 5 diagnostic
```

Task 5 MUST NOT invent cleanup-result precedence that its lower-layer contract
does not expose.

---

# 27. Renderer Success + Internal Cleanup Failure

Canonical Task 5 outcome:

```text
renderer success remains renderer success
```

`settle()` is called exactly once after renderer Promise settlement.

Internal best-effort cleanup failure does not retroactively turn successful
rendering into an error state.

---

# 28. Renderer Error + Internal Cleanup Failure

Canonical outcome:

```text
primary renderer result remains authoritative
```

Task 5 does not observe/replace it with cleanup failure.

---

# 29. Scope Settlement Ordering

Task 5 still MUST call:

```text
scope.settle()
```

after the matching renderer Promise has settled and before starting the next
pending renderer invocation.

This preserves borrow lifetime.

No change to single-flight sequencing.

---

# 30. Unexpected Contract Violation

Because Task 4 is an internal trusted package dependency, Task 5 tests MUST NOT
inject a deliberately throwing `settle()` and define new public semantics around
that impossible contract violation.

If production Task 4 `settle()` ever throws, that is a Task 4 contract bug to be
fixed there, not a Task 5 cleanup-precedence feature.

---

# 31. Task 5 Test Alignment

Remove/replace Task 5 requirements for:

```text
renderer success + cleanup failure
renderer failure + cleanup failure
```

with tests asserting:

```text
settle called exactly once on success
settle called exactly once on renderer failure
settle called exactly once on cancellation
settle called exactly once on disposal
next pending render starts only after settle returns
Task 5 preserves renderer result because settle is no-throw
```

---

# C4 — TASK 5 OBSERVATION CONTRACT

# 32. Observation Model

Task 5 uses a synchronous external-store style observation model.

The render controller exposes canonical operations equivalent to:

```ts
getSnapshot(): BrowserLivePreviewRenderSnapshotV1

subscribe(
  listener: () => void
): () => void
```

Use repository naming style, but there must be exactly one snapshot model and one
subscription model.

Do NOT create React hooks in Task 5.

---

# 33. Render Status

Task 5 render status is exactly:

```text
updating
ready
error
disposed
```

Task 5 does NOT add:

```text
playing
paused
ended
visibility_suspended
```

Those are Task 6 playback concerns.

---

# 34. Snapshot Shape

Define a canonical read-only snapshot equivalent to:

```ts
type BrowserLivePreviewRenderStatusV1 =
  | "updating"
  | "ready"
  | "error"
  | "disposed";

interface BrowserLivePreviewRenderedFrameV1 {
  readonly documentRevision: number;
  readonly timeMs: number;
  readonly receipt: SceneRendererRenderReceiptV1;
}

interface BrowserLivePreviewRenderSnapshotV1 {
  readonly status: BrowserLivePreviewRenderStatusV1;

  readonly documentRevision: number;

  readonly intendedTimeMs: number;

  readonly totalDurationMs: number | null;

  readonly lastRenderedFrame:
    | BrowserLivePreviewRenderedFrameV1
    | null;

  readonly diagnostic:
    | BrowserLivePreviewDiagnosticV1
    | null;
}
```

Use exact current renderer receipt type name.

Do NOT expose:

```text
compiled object
ResolvedSceneGraphV1
AbortController
active resource scope
pending intent object
resource session internals
```

---

# 35. Document Revision

`documentRevision`:

```text
controller-local
monotonically increasing
starts at 1 for initial document
increments exactly once for every accepted setDocument/input replacement
```

It is distinct from the per-render generation counter.

The render generation remains internal in Task 5.

Do NOT expose generation merely for debugging.

---

# 36. Intended Time

`intendedTimeMs` is the newest canonical logical-time intent for the CURRENT
document revision.

It can differ from:

```text
lastRenderedFrame.timeMs
```

while an update is in flight.

---

# 37. Total Duration

`totalDurationMs`:

```text
null
```

until the current document revision compiles successfully.

After successful compile:

```text
totalDurationMs =
getCompiledTemplateDurationMsV1(compiled)
```

When `setDocument(...)` accepts a new revision:

```text
totalDurationMs becomes null immediately
```

until that revision compiles.

Do not temporarily expose the previous revision's duration as if it belonged to
the new revision.

---

# 38. Last Rendered Frame

`lastRenderedFrame` describes the actual last successful frame metadata still
known to have been committed/visible under canonical lower-layer guarantees.

It records:

```text
documentRevision of that frame
timeMs
Scene Renderer receipt
```

Therefore after `setDocument(...)`, it MAY temporarily refer to the prior
document revision while the new revision is updating, if the old pixels remain
visible.

This is intentional and observable.

---

# 39. Backing Resize Clears Last Frame Metadata

When Task 5 successfully changes display Canvas backing dimensions for the
current generation:

```text
old pixels are cleared by browser Canvas semantics
```

At that moment:

```text
lastRenderedFrame = null
```

before invoking the renderer.

If subsequent render fails:

snapshot remains without a last rendered frame.

This prevents metadata from claiming an old frame remains visible after resize.

---

# 40. Renderer Commit Failure

If lower-layer renderer failure canonically clears the target during commit
failure:

```text
lastRenderedFrame = null
```

when Task 5 knows the committed display is no longer the previous valid frame.

Use exact Scene Renderer receipt/error semantics.

Do not retain stale frame metadata after a known clear.

---

# 41. Pre-Commit Failure Same Dimensions

For compile/resolve/resource/pre-commit renderer failure where backing dimensions
did not change and Phase 3 guarantees target preservation:

```text
lastRenderedFrame remains unchanged
```

status becomes:

```text
error
```

with diagnostic for the newest current generation.

---

# 42. Initial Snapshot

Controller creation with valid initial document immediately creates the initial
render intent at time 0.

The synchronously observable initial snapshot is:

```text
status = updating
documentRevision = 1
intendedTimeMs = 0
totalDurationMs = null
lastRenderedFrame = null
diagnostic = null
```

unless canonical construction can synchronously establish compiled duration
before returning.

For consistency across implementations, Task 5 SHALL publish duration through a
later observable update rather than requiring synchronous compile in the
constructor return path.

Controller construction remains synchronous.

---

# 43. Compile Success Publication

When current generation compile succeeds:

```text
totalDurationMs becomes the current compiled duration
```

If preserved intended time exceeds the duration because of `setDocument`:

```text
intendedTimeMs is clamped to exact endpoint
```

Publish an updated snapshot if any public field changed.

Status remains:

```text
updating
```

until render succeeds or a current-generation error occurs.

---

# 44. Render Success Publication

For current generation renderer success:

```text
status = ready
diagnostic = null
lastRenderedFrame =
  {
    documentRevision: current revision,
    timeMs: canonical rendered logical time,
    receipt: renderer receipt
  }
```

`intendedTimeMs` remains that generation's latest intended time.

---

# 45. Current Generation Failure Publication

For a non-superseded Task 5 failure:

```text
status = error
diagnostic = mapped safe diagnostic
```

Retain or clear `lastRenderedFrame` according to Sections 39–41.

---

# 46. New Accepted Render Intent

When an accepted new render intent becomes current:

```text
status = updating
intendedTimeMs = requested/canonical normalized time
diagnostic = null
```

`lastRenderedFrame` remains until a canonical lower-layer event clears/replaces
the visible frame.

---

# 47. `setDocument` Snapshot Transition

Immediately after accepting a new document/runtime snapshot:

```text
documentRevision += 1
status = updating
totalDurationMs = null
diagnostic = null
intendedTimeMs = previously current intendedTimeMs
lastRenderedFrame = previous value if pixels still exist
```

After compile succeeds:

```text
totalDurationMs = new duration
intendedTimeMs =
  min(previous intendedTimeMs, new totalDurationMs)
```

Then resolve/render continues.

---

# 48. Disposed Snapshot

On `dispose()`:

```text
status = disposed
diagnostic = null
```

Keep non-sensitive historical snapshot metadata:

```text
documentRevision
intendedTimeMs
totalDurationMs
lastRenderedFrame
```

as their final values.

No new work may start.

---

# 49. `getSnapshot()` Referential Stability

`getSnapshot()` returns the SAME snapshot object reference until an observable
state field actually changes.

On an observable change:

```text
create a new read-only snapshot object
replace current snapshot
then notify subscribers
```

This is important for future React external-store integration.

Do not allocate a fresh snapshot on every `getSnapshot()` call.

---

# 50. Snapshot Mutation Safety

Caller mutation MUST NOT corrupt controller state.

Use:

```text
readonly data
defensive copies for mutable nested arrays such as diagnostic paths
```

and repository-standard runtime protection where appropriate.

At minimum no internal mutable object may be handed out directly.

---

# 51. Subscribe

Canonical:

```ts
subscribe(listener): unsubscribe
```

Behavior:

```text
- registering a listener does NOT invoke it immediately
- caller obtains current state via getSnapshot()
- listener is called after a new snapshot object becomes current
- listener sees the new snapshot if it calls getSnapshot()
```

---

# 52. Notification Timing

Notifications are synchronous with snapshot publication:

```text
internal state updated
→ current snapshot replaced
→ subscribers notified
```

No required microtask/timer.

Task 5 uses no wall-clock scheduler.

---

# 53. Notification Count

One snapshot publication causes:

```text
at most one notification per currently subscribed listener
```

Internal events that do not change any observable snapshot field do NOT notify.

Stale/superseded generation results do NOT publish and therefore do NOT notify.

---

# 54. Listener Order

Listeners are notified in:

```text
subscription insertion order
```

using a stable snapshot of the subscriber list for that publication.

A listener unsubscribing during notification affects subsequent publications,
not the already-created current notification batch.

---

# 55. Listener Errors

A listener exception:

```text
must not roll back controller state
must not stop notification of remaining listeners
must not become a Browser Preview diagnostic
```

The controller contains/ignores consumer-listener exceptions after preserving
deterministic notification of other listeners.

Do not expose raw listener exceptions through preview diagnostics.

---

# 56. Re-Entrant Commands

A listener MAY synchronously call a controller command such as:

```text
requestRenderAtTime(...)
setDocument(...)
dispose()
```

Such commands go through the same canonical generation/single-flight logic.

They must not corrupt the current notification batch.

Subsequent snapshot changes create their own notification publication.

No special parallel renderer path is introduced.

---

# 57. Unsubscribe

The returned unsubscribe function is:

```text
idempotent
```

After unsubscribe:

```text
listener receives no future publications
```

---

# 58. Dispose Notification

`dispose()`:

```text
publishes exactly one terminal disposed snapshot if not already disposed
notifies currently subscribed listeners once for that publication
then clears the controller's subscriber registry
```

After disposal:

```text
getSnapshot() returns the same terminal disposed snapshot
```

---

# 59. Subscribe After Dispose

Calling `subscribe(listener)` after disposal:

```text
does not invoke listener
returns an idempotent no-op unsubscribe
```

The caller may inspect terminal state with:

```text
getSnapshot()
```

---

# 60. Repeated Dispose

Second/subsequent `dispose()`:

```text
does not create a new snapshot
does not notify subscribers again
```

---

# 61. Playback State Remains Task 6

Task 5 snapshot MUST NOT contain:

```text
playing
paused
ended
visibilitySuspended
quality tier
reducedMotion
RAF timestamp
```

Task 6/7 may later compose/wrap the render snapshot without changing Task 5
render semantics.

---

# DOCUMENT SYNCHRONIZATION

# 62. LIVE_PREVIEW.md

Add/clarify canonical sections for:

```text
setDocument time retention + clamp
diagnostic mapping table
render-scope settle no-throw semantics
Task 5 snapshot shape
getSnapshot
subscribe/unsubscribe
notification timing
dispose notification
lastRenderedFrame semantics
```

Do not duplicate lower-layer algorithms.

---

# 63. Renderer Error Mapping Table

During this fix, inspect the ACTUAL current:

```text
SceneRendererErrorCodeV1
```

and add an exhaustive table to `LIVE_PREVIEW.md`.

The table must contain every actual literal and classify it into:

```text
browser_resource
capability
renderer
control flow
```

using Sections 18–21.

Do not omit or invent literals.

---

# 64. Phase 4 Plan

Record:

```text
Task 5 preflight correctly stopped.
C1–C4 controller contract blockers identified and resolved.
Task 5 remains incomplete.
Next action: re-run Task 5.
Task 6 remains not started.
```

Do not mark Task 5 complete.

---

# 65. Canonical Task 5 Instruction

Update:

```text
docs/tasks/phase-4/PHASE_4_TASK_5_COMPILE_RESOLVE_RENDER_PREVIEW_CONTROLLER.md
```

so implementation consumes C1–C4 explicitly.

Remove requirements for observable cleanup-failure precedence.

Replace them with no-throw settlement tests.

Require the exact observation contract.

Keep mandatory preflight for NEW blockers.

---

# 66. CURRENT_STATE

Record:

```text
Phase 4 Task 5 preflight stopped correctly.

Documentation blockers:
- input replacement logical-time policy
- diagnostic domain mapping
- render-scope cleanup semantics
- observation/subscription contract

C1–C4 resolved.
Task 5 remains incomplete.
Next action: re-run Phase 4 Task 5.
Task 6 remains not started.
```

Use repository style.

---

# 67. No Implementation Code

Do NOT modify:

```text
apps/*
packages/*/src/*
packages/*/test/*
package.json
pnpm-lock.yaml
```

This is documentation-only.

---

# 68. Frozen Contracts

Do NOT change:

```text
Scene Graph 1.1
Template Engine public contracts
getCompiledTemplateDurationMsV1
Scene Renderer public contracts
Task 3 Canvas contracts
Task 4 resource-session public contracts
```

Especially do NOT change:

```ts
settle(): void
```

to make Task 5 cleanup errors observable.

---

# 69. Documentation Self-Audit

After edits, verify exactly one answer exists for:

```text
setDocument retains vs resets time
new shorter duration behavior
new longer duration behavior
compile failure after setDocument
diagnostic mapping for every renderer code
resource-session unexpected failure domain
superseded render_cancelled behavior
settle throw/result semantics
primary result after internal cleanup failure
snapshot exact fields
status literals
documentRevision semantics
totalDuration nullability
lastRenderedFrame semantics
backing-resize clearing metadata
getSnapshot referential stability
subscribe immediate-call behavior
notification timing/order
listener exception behavior
reentrant commands
unsubscribe
dispose notification
subscribe after dispose
repeated dispose
```

No implementation-significant ambiguity may remain.

---

# 70. Documentation Gates

Run at minimum:

```text
pnpm format:check
pnpm lint
pnpm security:secrets
docs/index AVAILABLE-target consistency
local documentation-link consistency
```

No implementation test is required for a documentation-only fix unless
repository policy always runs it.

---

# Completion Gate

Complete only if:

```text
[ ] C1 re-verified
[ ] setDocument preserves intended time
[ ] shorter duration clamps to exact endpoint
[ ] longer duration does not rescale time
[ ] document replacement clamp is not controller_input
[ ] compile failure behavior exact
[ ] stale old revision cannot publish
[ ] C2 re-verified
[ ] engine_compile mapping exact
[ ] engine_resolve mapping exact
[ ] browser_resource mapping exact
[ ] capability mapping exact
[ ] renderer mapping exact
[ ] controller_input mapping exact
[ ] disposed mapping exact
[ ] render_cancelled supersede/dispose control flow exact
[ ] every actual SceneRendererErrorCodeV1 literal mapped
[ ] C3 re-verified
[ ] settle(): void preserved
[ ] settle canonical no-throw
[ ] no observable cleanup result
[ ] renderer success remains success after internal cleanup failure
[ ] primary renderer error remains primary
[ ] settle still gates next pending render
[ ] Task 5 cleanup-failure tests corrected
[ ] C4 re-verified
[ ] status exact: updating/ready/error/disposed
[ ] snapshot exact fields documented
[ ] documentRevision exact
[ ] intendedTime exact
[ ] totalDuration nullability exact
[ ] lastRenderedFrame exact
[ ] backing resize clears lastRenderedFrame metadata
[ ] initial snapshot exact
[ ] success/error/disposed publication exact
[ ] getSnapshot reference stability exact
[ ] snapshot mutation safety exact
[ ] subscribe semantics exact
[ ] notification timing/order exact
[ ] listener-error isolation exact
[ ] reentrant command behavior exact
[ ] unsubscribe idempotent
[ ] dispose notification exact
[ ] subscribe-after-dispose exact
[ ] repeated dispose no re-notify
[ ] no Task 6 playback state added
[ ] LIVE_PREVIEW synchronized
[ ] Phase 4 plan synchronized
[ ] Task 5 instruction synchronized
[ ] CURRENT_STATE synchronized
[ ] no implementation/test/manifest/lockfile changes
[ ] Task 5 remains incomplete
[ ] Task 6 not started
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

List changed documentation/task/status files.

## Preflight

Confirm C1–C4 were independently re-verified.

## Input Replacement Policy

Report:

- initial time,
- preserved intended time,
- shorter-duration clamp,
- longer-duration behavior,
- compile failure,
- revision/stale behavior.

## Diagnostic Mapping

Report the complete domain rules and confirm every actual
`SceneRendererErrorCodeV1` literal has exactly one mapping.

## Resource-Scope Settlement

Confirm:

```text
settle(): void
no-throw
no observable cleanup failure
renderer/primary result unchanged
settle still required before next pending render
```

## Observation Contract

Report:

- status union,
- exact snapshot fields,
- documentRevision,
- intended vs last-rendered time,
- totalDuration behavior,
- lastRenderedFrame behavior,
- getSnapshot reference stability,
- subscribe/unsubscribe,
- notification order/timing,
- listener-error isolation,
- dispose notification.

## Task 6 Boundary

Confirm no playback/visibility/reduced-motion/quality state was added to Task 5
snapshot.

## Frozen Contracts

Confirm Scene Graph 1.1, Engine/Renderer APIs, duration accessor and Task 4
`settle(): void` contract are unchanged.

## Code / Dependencies

State exactly:

```text
No production code, tests, dependencies, manifests, lockfiles or migrations were changed.
```

## Documentation Status

Report:

- LIVE_PREVIEW update
- Phase 4 plan update
- canonical Task 5 instruction update
- CURRENT_STATE update.

## Gates

Report documentation gate results.

## Known Issues

List any remaining implementation-blocking Task 5 ambiguity.

## Final Decision

Use exactly one:

**Phase 4 Task 5 controller contract blockers fixed. Re-run Phase 4 Task 5.**

or:

**Phase 4 Task 5 controller contract blockers remain unresolved. Do not re-run Task 5 yet.**

Do not begin Task 5 implementation automatically.

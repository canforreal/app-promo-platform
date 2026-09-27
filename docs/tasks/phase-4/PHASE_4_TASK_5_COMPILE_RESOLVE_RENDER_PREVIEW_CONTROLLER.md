# Codex Task — Phase 4 / Task 5
## Compile / Resolve / Render Preview Controller

Phase 4 Task 1 — COMPLETE
Phase 4 Task 2 — COMPLETE
Phase 4 Task 3 — COMPLETE
Phase 4 Task 4 — COMPLETE

Current canonical checkpoint:

```text
Phase 4 — Browser Live Preview
Status: IN PROGRESS

Next:
Task 5 — Compile / Resolve / Render Preview Controller
```

Canonical architecture:

```text
docs/architecture/LIVE_PREVIEW.md
```

Independent documentation gate:

```text
docs/plans/PHASE_4_PREVIEW_DOCUMENTATION_REVIEW.md
```

Current package:

```text
packages/browser-live-preview/
@app-promo/browser-live-preview
```

Task 5 owns ONLY:

```text
Compile / Resolve / Render Preview Controller
```

Do NOT begin Task 6.

---

# Verified Baseline

Expected baseline before Task 5:

```text
Browser Live Preview:
6 test files
64 tests

Scene Renderer:
21 test files
344 tests

Scene Renderer visual gate:
21 assertions

Template Engine:
32 test files
419 tests

Template Schema:
22 test files
470 tests

Repository:
98 test files
1392 tests

Workspaces:
18
```

Use the actual repository state as source of truth.

Task 4 completed:

```text
authorized resource registry
browser resource provider
generation/render resource scopes
borrow-safe retirement
object URL lifecycle
image/video/font/device preparation
media acceptance limits
stable video frame snapshots
```

Do not reimplement Task 4 behavior in Task 5.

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
12. `packages/template-engine/src/index.ts`
13. Template Engine public compile/resolve contracts
14. `packages/scene-renderer/src/index.ts`
15. Scene Renderer public render contracts
16. all current `packages/browser-live-preview/src/`
17. all current `packages/browser-live-preview/test/`
18. Phase 4 Task 5 section in the phase plan

Do not load Task 6+ implementation areas except to verify ownership.

---

# 0. Mandatory Preflight

BEFORE writing code, independently verify all of the following.

## Ownership

```text
Task 5:
compile / resolve / render orchestration
controller-local compiled cache
generation/revision
single-flight renderer execution
newest-pending intent coalescing
stale-result suppression
Task 3 Canvas integration
Task 4 resource-scope integration
controller diagnostic/state foundation
controller disposal foundation

Task 6:
play / pause / seek / replay
RAF scheduling
timeline playback anchors
visibility lifecycle

Task 7:
quality cadence
reduced motion
full capability policy
viewport/presentation policy

Task 8:
minimal web/React integration
```

## Required public information

Verify the Browser Preview controller can obtain every piece of information it
needs through PUBLIC canonical contracts.

In particular independently verify:

```text
A. How Task 5 obtains the exact valid logical-time upper bound / total duration
   for the current compiled Template Engine state.

B. Whether exact endpoint time is valid.

C. Whether the public compiled Engine contract exposes the required metadata
   through the canonical
   `getCompiledTemplateDurationMsV1(compiled)` accessor.

D. Task 5 can perform controller-level invalid-time classification without
   inspecting Engine internals or recomputing Engine timing semantics.
```

If exact duration/endpoint ownership is not implementation-ready through public
canonical Engine APIs:

```text
STOP.
Do not inspect private Engine fields.
Do not recompute duration from TemplateV1.
Do not probe resolve repeatedly to discover the endpoint.
Report a Documentation / Public-API Blocker.
```

The expected current public source is exactly:

```ts
const totalDurationMs = getCompiledTemplateDurationMsV1(compiled);
```

Do not add a competing accessor or infer the value from any other object.

Also verify exact canonical rules for:

```text
controller ownership of Task 4 resource session
input replacement behavior
initial logical time
diagnostic domains
scope-settlement no-throw/result-preservation semantics
controller observable-state shape
controller disposal behavior
subscription model, if any
```

The current canonical answers are mandatory implementation inputs:

- `setDocument` preserves current `intendedTimeMs` provisionally, invalidates compiled state and
  duration, then retains that exact time or clamps only to a shorter new inclusive endpoint. The
  clamp is not `controller_input`; longer documents do not rescale time. Failed replacement compile
  keeps the new revision, preserved intended time, `totalDurationMs = null`, and old frame metadata
  under its old revision, but never reuses the old compile.
- diagnostics use exactly `engine_compile | engine_resolve | renderer | browser_resource |
  capability | controller_input | disposed` and the exhaustive current Renderer-code table in
  `LIVE_PREVIEW.md`; supersession/disposal `render_cancelled` is control flow.
- `BrowserPreviewRenderResourceScopeV1.settle(): void` is idempotent and publicly no-throw. Internal
  cleanup failures are not observable to Task 5 and never replace the renderer's primary result.
- observation is exactly the `BrowserLivePreviewRenderSnapshotV1` plus synchronous
  `getSnapshot()`/`subscribe()` contract in `LIVE_PREVIEW.md`.
- immediate command acceptance/rejection uses exactly one synchronous
  `BrowserLivePreviewCommandResultV1`. Rejected commands do not become intents or mutate the
  snapshot. `disposed` and immediately knowable `controller_input` failures return through this
  command channel; asynchronous failures of accepted intents publish only through the snapshot.

If any are implementation-significant and ambiguous:

```text
STOP.
Report the exact blocker.
```

---

# 1. Goal

Implement one framework-independent Browser Live Preview controller that
orchestrates:

```text
TemplateV1
+ TemplateRuntimeContextV1
        ↓
compileTemplateV1(...)
        ↓
controller-local compiled snapshot
        ↓
resolveSceneGraphAtTime(...)
        ↓
ResolvedSceneGraphV1
        ↓
Task 3 exact Canvas target/backing helpers
        ↓
Task 4 render-resource scope
        ↓
renderSceneGraphToCanvasV1(...)
        ↓
scope settlement
        ↓
safe controller state / diagnostic
```

Task 5 must not implement playback.

---

# 2. Package Placement

Extend:

```text
packages/browser-live-preview/
```

Do NOT create a second controller package.

---

# 3. Dependencies

Task 5 may add/use the existing workspace dependency:

```text
@app-promo/template-engine
```

if not already present.

Expected:

```text
new external dependencies: none
```

Do NOT import:

```text
@app-promo/template-schema
react
react-dom
next
database
storage
queue
worker
billing
FFmpeg
Headless Chromium
```

---

# 4. Dependency Direction

Preserve:

```text
template-schema
→ template-engine
→ scene-renderer
→ browser-live-preview
```

Browser Live Preview consumes public APIs only.

---

# 5. One Controller Model

Implement exactly one canonical Task 5 controller/core model.

No competing public controller abstractions.

---

# 6. Framework Independence

No React/Next imports.

No JSX.

No hooks.

---

# 7. Controller Construction

Use the exact dependencies required by current architecture.

Conceptually:

```text
display Canvas / Task 3 target adapter
Task 3 SceneRendererSurfaceFactoryV1 adapter
Task 4 browser resource session
initial TemplateV1
initial TemplateRuntimeContextV1
```

Use actual repository type names.

---

# 8. Resource Session Ownership

Use the exact ownership rule from `LIVE_PREVIEW.md`.

If controller owns the session:

```text
controller disposal eventually disposes it
```

If it borrows an externally owned session:

```text
controller disposal must not dispose the external owner
```

Do not guess.

---

# 9. Input Snapshot

Controller must not mutate:

```text
TemplateV1
TemplateRuntimeContextV1
compiled Engine result
ResolvedSceneGraphV1
```

No hidden attachment of controller metadata to caller objects.

---

# 10. Input Replacement

Use the exact canonical operation/name.

Replacing compile inputs must:

```text
create a new input revision
invalidate the old compiled snapshot
supersede active/pending old-revision work
follow the canonical logical-time reset/retention rule
```

Do not deep-hash the full template unless canonical docs require it.

For an active controller, a structurally acceptable `setDocument(...)` returns `{ ok: true }` and
compile success/failure remains asynchronous. After disposal it returns the synchronous `disposed`
command result, increments no document revision, and publishes no snapshot.

---

# 11. Compiled Cache

Compiled cache scope:

```text
one controller instance
```

No global/cross-controller/persistent cache.

Only a successful compile result becomes the valid compiled snapshot for that
input revision.

---

# 12. Compile Invalidation

Any change to an input consumed by:

```text
compileTemplateV1(...)
```

invalidates current compiled state.

Use actual `TemplateRuntimeContextV1`.

No stale compile reuse across revisions.

---

# 13. Time-Only Reuse

When compile inputs are unchanged:

```text
new logical time
→ reuse compiled snapshot
→ resolve only
```

No recompile.

---

# 14. Initial Frame

For valid initial inputs:

```text
initial logical time = 0
```

Task 5 requests the exact initial render.

Task 5 does NOT start playback.

---

# 15. Explicit Render Intent

Expose the minimal operation later Task 6 can use to request an exact logical
time.

Canonical Task 5 commands return:

```ts
type BrowserLivePreviewCommandResultV1 =
  | { readonly ok: true }
  | {
      readonly ok: false;
      readonly diagnostic: BrowserLivePreviewDiagnosticV1;
    };
```

`setDocument(...)`, `requestRenderAtTime(...)`, `retry()`, and `dispose()` use this one result
model. `ok: true` means acceptance only, not asynchronous pipeline success. First and repeated
`dispose()` return `ok: true`; only the first publishes the terminal snapshot.

This is NOT playback `seek()` behavior.

---

# 16. Time Validation

Use only canonical public Engine information.

Required valid range:

```text
0 <= timeMs <= canonical compiled total duration
```

No modulo, epsilon, rounding or clamping.

Controller must not reimplement duration logic.

---

# 17. Invalid Time

Reject non-finite and negative explicit time synchronously as `ok: false` / `controller_input`.
When the current revision already exposes `totalDurationMs`, reject an above-endpoint request in
the same way and accept the exact endpoint. When duration is `null`, accept a finite nonnegative
request synchronously; if compilation later proves it above the endpoint, publish
`status = error` / `controller_input` through the snapshot.

Invalid values must not reach renderer.

If public duration metadata is not actually available, stop in preflight rather
than inspecting Engine internals.

---

# 18. Generation / Revision

Every accepted preview intent is tied to a monotonically increasing
controller-local generation/revision.

No randomness.

---

# 19. Single-Flight

For one controller/target:

```text
maximum active render pipeline = 1
```

No overlapping renderer calls.

---

# 20. Newest Pending Intent

At most:

```text
one active intent
one newest pending intent
```

If B/C/D arrive while A is active:

```text
A remains active until settlement
pending = D
B/C discarded
```

No FIFO backlog.

---

# 21. Abort on Supersede

A newer intent signals abort to current renderer work where possible.

Do not reuse an aborted controller.

Respect Phase 3 synchronous commit semantics.

---

# 22. Stale Result Suppression

A superseded generation must not become current observable controller state.

Cleanup must still happen.

A synchronously rejected command is not a generation: it increments no counter, replaces no
pending intent, aborts no work, starts no lower-layer operation, mutates no Canvas or snapshot, and
notifies no subscriber.

---

# 23. Commit Ordering

Single-flight must guarantee an older generation cannot commit after a newer
generation has already committed.

---

# 24. Pipeline Ordering

Canonical flow:

```text
1. reject disposed controller
2. validate locally-known controller input
3. compile if current revision lacks valid compiled snapshot
4. obtain `totalDurationMs` through `getCompiledTemplateDurationMsV1(compiled)`
5. reject invalid upper-bound time before resolve
6. resolve exact logical time
7. freshness check
8. ensure Canvas backing dimensions through Task 3
9. create one Task 4 render-resource scope
10. build exact SceneRendererRenderInputV1
11. call renderSceneGraphToCanvasV1(...)
12. await renderer result
13. settle Task 4 scope exactly once
14. preserve the primary renderer result because public settlement is no-throw
15. publish state only if generation is still current
16. start newest pending intent if present
```

If `LIVE_PREVIEW.md` defines a different exact order, follow canonical docs.

---

# 25. No Scope Before Resolve

No Task 4 render scope on controller-input, compile or resolve failure.

---

# 26. Freshness Before Backing Resize

Before host-owned Canvas backing resize:

```text
verify generation is still current
```

Stale generation must not resize/clear display Canvas.

---

# 27. Backing Dimensions

Use Task 3 helper.

Exact resolved Scene Graph Canvas dimensions.

No DPR.

No quality scaling.

No same-size rewrite.

---

# 28. Resize Exception

If backing dimensions change, old pixels are cleared by Canvas resize.

If later render fails, last-good-frame preservation is not guaranteed.

---

# 29. Resource Scope

Create exactly one Task 4 render scope per renderer invocation.

Pass its scoped provider to renderer.

Do not dispose the whole Task 4 session per render.

---

# 30. Surface Factory

Use Task 3 browser surface factory.

No direct temporary Canvas allocation inside controller.

---

# 31. Renderer Input

Build exact frozen:

```text
SceneRendererRenderInputV1
```

using only canonical fields.

---

# 32. Renderer Result

Preserve safe canonical renderer error details where architecture allows.

---

# 33. Scope Settlement

Scope settlement occurs only AFTER renderer Promise settles.

Settlement happens exactly once on success, failure, cancellation and disposal.

---

# 34. Cleanup Failure Precedence

`BrowserPreviewRenderResourceScopeV1.settle(): void` is canonical, idempotent and no-throw at the
public Task 4 boundary. Task 4 contains internal cleanup/finalizer/revoke failures. Task 5 observes
no cleanup result or exception, publishes no cleanup diagnostic, preserves renderer success or the
primary renderer error unchanged, and starts the newest pending renderer invocation only after
`settle()` returns.

---

# 35. Observable State

Implement exactly:

```ts
type BrowserLivePreviewRenderStatusV1 = "updating" | "ready" | "error" | "disposed";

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
  readonly lastRenderedFrame: BrowserLivePreviewRenderedFrameV1 | null;
  readonly diagnostic: BrowserLivePreviewDiagnosticV1 | null;
}
```

The initial synchronous snapshot is `updating`, revision `1`, intended time `0`, duration `null`,
last frame `null`, and diagnostic `null`. `documentRevision` increments once per accepted
`setDocument`; it is distinct from the unexposed render generation. A replacement immediately
publishes the new revision, `updating`, duration `null`, diagnostic `null`, provisionally preserved
intended time, and any still-visible prior frame under that frame's own revision. Compile success
publishes the accessor duration and any required upper clamp. Render success publishes `ready` and
the current revision/time/receipt; current failure publishes `error` and the mapped diagnostic.
Backing resize or a known target-clearing commit failure clears frame metadata; same-size
pre-commit failure preserves it. Disposal publishes the single terminal `disposed` snapshot with a
null diagnostic and retained non-sensitive historical fields.

Do not prematurely implement Task 6 playback state.

---

# 36. Intended vs Rendered Time

Do not conflate newest intended logical time with last successfully rendered
logical time.

---

# 37. Renderer Receipt

Use canonical renderer receipt.

No wall-clock completion timestamp.

---

# 38. Diagnostic Domains

Use canonical domains:

```text
engine_compile
engine_resolve
renderer
browser_resource
capability
controller_input
disposed
```

Superseded cancellation is control flow, not persistent error.

Immediate command diagnostics and asynchronous snapshot diagnostics are separate channels. A
rejected command returns its safe diagnostic and never publishes it. An accepted command returns
`ok: true`; any later compile/resolve/render/resource failure is published only in the snapshot.
Post-dispose commands other than idempotent `dispose()` return `disposed` without changing the
stable terminal snapshot whose diagnostic remains `null`.

---

# 39. Compile Failure

No renderer, resource scope or backing mutation.

---

# 40. Resolve Failure

No renderer, resource scope or backing mutation.

---

# 41. Superseded Cancellation

No persistent diagnostic.

Cleanup completes and newest pending starts.

---

# 42. Last-Good Frame

Preserve lower-layer semantics including dimension-change exception.

---

# 43. Subscription / Observation

Implement only:

```ts
getSnapshot(): BrowserLivePreviewRenderSnapshotV1
subscribe(listener: () => void): () => void
```

`getSnapshot()` is referentially stable until an observable field changes and never exposes mutable
internals. A publication creates a new read-only, mutation-safe snapshot before synchronous
notification. `subscribe` does not invoke immediately; listeners run at most once per publication
in insertion order from a stable listener-list snapshot. No observable change or stale result does
not notify. Listener errors are contained, remaining listeners still run, and re-entrant commands
follow normal single-flight rules in their own later publications. Unsubscribe is idempotent.
First disposal publishes/notifies exactly once and clears subscribers; subscribe after disposal is
silent and returns a no-op idempotent unsubscribe; repeated disposal does not republish.
Synchronous command rejection never publishes and therefore never notifies. If a listener issues a
rejected command re-entrantly, the result is returned directly and no nested notification occurs.

Do not invent React integration.

---

# 44. Snapshot Safety

Caller mutation of returned state must not corrupt internals.

---

# 45. No History

No unbounded frame/intent/diagnostic history.

---

# 46. Controller Disposal

Implement Task 5 disposal foundation:

```text
mark disposed
abort active render
drop pending intent
prevent new work
allow active renderer Promise to settle
settle its resource scope
dispose owned Task 4 resource session only if canonical ownership requires
```

Task 6 later owns RAF/visibility cleanup.

---

# 47. Disposal Idempotence

Second dispose safe.

No double settlement or double session disposal.

First and repeated `dispose()` return `{ ok: true }`. After first disposal, `setDocument(...)`,
`requestRenderAtTime(...)`, and `retry()` return `{ ok: false, diagnostic: { domain: "disposed",
... } }` without changing the terminal snapshot reference or notifying subscribers.

---

# 48. No Playback / Quality / React

Task 5 MUST NOT implement:

```text
play
pause
seek interaction state machine
replay
ended
RAF
visibility
reduced motion
quality cadence
hardwareConcurrency
React
Next
```

---

# 49. No Task 4 Duplication

No MIME/media/object-URL/video/font implementation in controller source.

---

# 50. No Direct IO / Wall Clock

No network/filesystem/storage.

No `Date.now`, `performance.now` or RAF semantics for explicit rendering.

---

# TESTS

# 51. Initial Compile / Render

Initial valid controller:

```text
compile once
resolve time 0
renderer once
```

---

# 52. Time-Only Reuse

Multiple time renders with unchanged inputs keep compile count at 1.

---

# 53. Input Replacement

New compile inputs increment `documentRevision`, preserve intended time provisionally, invalidate
old compiled cache and duration, retain time against an equal/longer new endpoint, and clamp only to
a shorter exact endpoint without `controller_input`. Cover failed compile, later recovery,
old-frame revision metadata, no old compile reuse, and stale old-revision suppression.

---

# 54. Compile / Resolve Failures

No renderer/scope/backing mutation.

Safe canonical diagnostics.

---

# 55. Invalid Time

Test non-finite, negative, above duration and exact endpoint according to public
Engine duration contract available at preflight.

Cover both upper-bound paths: known duration rejects synchronously without snapshot change;
unknown duration accepts synchronously and later publishes `controller_input` if compile reveals an
above-endpoint time.

---

# 56. One Active Render

Maximum renderer concurrency = 1.

---

# 57. Newest Pending

A active + B/C/D requests results in D only after A settles.

---

# 58. Abort / Stale Suppression

Newer intent aborts active work where possible.

Stale success/failure does not publish.

---

# 59. Pending Bound

Deterministic burst never creates more than one pending intent.

---

# 60. Scope Lifecycle

One scope per renderer call.

Settlement exactly once.

No scope before resolve.

Next render waits for cleanup.

---

# 61. Cleanup Failure Precedence

Do not inject a throwing `settle()` fake; that violates Task 4. Test settlement exactly once after
renderer success, error, cancellation, and disposal; verify the next pending renderer starts only
after no-throw `settle()` returns and the primary renderer result remains unchanged.

---

# 62. Canvas Freshness

Same-size no-op, dimension change, stale-before-resize and resize failure.

---

# 63. Diagnostics

Cover every canonical domain, Task 4 active-session scope-creation failure, redaction, and every
actual `SceneRendererErrorCodeV1` literal through the exhaustive `LIVE_PREVIEW.md` mapping.
Also prove command diagnostics and snapshot diagnostics are never duplicated.

---

# 64. Intended vs Rendered Time

Verify distinction during a pending newer generation. Also cover the exact initial snapshot,
duration publication, revision replacement, old-frame revision metadata, backing-resize clearing,
referential stability, mutation safety, synchronous insertion-order notifications, no-change/stale
silence, listener-error isolation, re-entrant commands, and idempotent unsubscribe.

---

# 65. Disposal

Idle, active, pending and noninterruptible-commit cases. Verify exactly one terminal publication,
subscriber clearing, stable terminal `getSnapshot()`, silent subscribe-after-dispose with an
idempotent no-op unsubscribe, and no publication on repeated dispose.
Verify post-dispose command results use `disposed`, retain the same terminal snapshot reference,
and notify no subscriber. Repeated `dispose()` remains accepted with `ok: true`.

---

# 66. Boundary Tests

Production controller source must not contain Task 6/7/8 behavior or Task 4
resource implementation.

---

# 67. Public Export Boundary

Expose only the minimum controller/render-orchestration contracts, including the canonical
`BrowserLivePreviewDiagnosticDomainV1`, `BrowserLivePreviewDiagnosticV1`,
`BrowserLivePreviewCommandResultV1`,
`BrowserLivePreviewRenderStatusV1`, `BrowserLivePreviewRenderedFrameV1`,
`BrowserLivePreviewRenderSnapshotV1`, and controller observation surface required by Sections
35–43.

Keep cache/queue/abort/resource internals private.

---

# QUALITY GATES

# 68. Browser Live Preview Package

Run lint, typecheck, test and build.

---

# 69. Repository-Wide

Run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

---

# 70. Regression Gates

Keep green:

```text
Browser Live Preview Task 3/4 tests
Scene Renderer tests
Scene Renderer read-only visual gate
Template Engine tests
Template Schema tests
```

---

# 71. Security / Boundary

Run secret scan, dependency audit, package/import boundary and public-export
boundary.

---

# 72. Dependencies

Expected:

```text
new external dependencies: none
```

Possible internal workspace dependency:

```text
@app-promo/template-engine
```

Report manifest/lockfile changes exactly.

---

# 73. Documentation / Status

After all gates pass:

```text
Phase 4 Task 5 — Complete

Next:
Task 6 — Visual Playback Scheduler & Interaction Lifecycle
```

Update the Phase 4 plan and `CURRENT_STATE.md`.

Do NOT change `LIVE_PREVIEW.md` semantics to fit code.

---

# Completion Gate

Task 5 is complete only if:

```text
[ ] preflight passed
[ ] all required controller metadata available through public APIs
[ ] controller/resource-session/cleanup/diagnostic ownership exact
[ ] framework-independent controller implemented
[ ] initial time-0 render
[ ] compile invalidation exact
[ ] controller-local cache
[ ] time-only reuse
[ ] no old compile leakage
[ ] deterministic generation
[ ] max active render = 1
[ ] max pending = 1 newest
[ ] active abort on newer intent
[ ] no FIFO backlog
[ ] stale success/failure suppressed
[ ] no old commit after new commit
[ ] freshness before resize
[ ] Task 3 helpers reused
[ ] one Task 4 scope per renderer call
[ ] exact SceneRendererRenderInputV1
[ ] scope settles after renderer Promise
[ ] cleanup on all terminal paths
[ ] pending starts after cleanup
[ ] settle(): void treated as idempotent public no-throw cleanup
[ ] no observable cleanup-failure result or diagnostic
[ ] diagnostics exact
[ ] every current SceneRendererErrorCodeV1 literal mapped exhaustively
[ ] superseded cancel non-persistent
[ ] intended/rendered time not conflated
[ ] setDocument time preservation/clamp semantics exact
[ ] render snapshot fields and synchronous subscription semantics exact
[ ] one synchronous BrowserLivePreviewCommandResultV1 model
[ ] immediate disposed/controller_input rejection does not create an intent
[ ] known-duration above-endpoint rejects; unknown-duration validates asynchronously
[ ] rejected commands do not mutate snapshot or notify subscribers
[ ] command and snapshot diagnostics are not duplicated
[ ] disposal idempotent/terminal
[ ] no Task 6/7/8 behavior
[ ] no Task 4 duplication
[ ] no React/Next
[ ] no direct IO
[ ] no external dependency
[ ] all package/repository/regression/security gates pass
[ ] Task 5 marked Complete
[ ] Task 6 not started
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

List important source/test/package/docs files changed.

## Preflight

Confirm controller ownership, public duration/time metadata availability,
resource-session ownership, cleanup precedence and diagnostic mapping.

## Controller API / State

Report controller construction, observable state/snapshot model, intended vs
rendered time and public/internal boundary.

## Compile Cache

Report compile invalidation, controller-local cache and time-only reuse.

## Generation / Single-Flight

Report active/pending bounds, abort, coalescing and stale-result suppression.

## Compile / Resolve / Render Pipeline

Report exact ordering from compile through time validation, resolve, backing
resize, resource scope, renderer and cleanup.

## Canvas / Resource Integration

Report Task 3 target/backing/surface use and Task 4 scoped provider lifecycle.

## Diagnostics / Last-Good Behavior

Report Engine/Renderer/resource/controller/disposed mappings, superseded
cancellation and resize exception.

## Disposal

Report idempotence, active abort, pending drop, scope settlement and resource
session ownership behavior.

## Public Package Boundary

List intended Task 5 exports and confirm scheduler/quality/React internals are
absent.

## Tests

Report Browser Live Preview tests, Scene Renderer tests, Template Engine tests,
Template Schema tests and repository total.

## Quality / Security Gates

Report format, lint, typecheck, tests, build, Scene Renderer visual gate, secret
scan, dependency audit, package/import boundary and public-export boundary.

## Dependencies

State:

```text
new external dependencies: none
```

and report internal workspace dependency/lockfile status.

## Scope Check

Confirm Task 6+ playback/visibility/reduced-motion/quality/React functionality
was not implemented.

## Documentation

Confirm Phase 4 plan Task 5 status, CURRENT_STATE next task and unchanged
LIVE_PREVIEW semantics.

## Known Issues

For successful Task 5:

```text
None within Task 5 scope.
```

## Final Decision

Use exactly one:

**Phase 4 Task 5 complete. Task 6 may begin.**

or:

**Phase 4 Task 5 incomplete. Do not begin Task 6.**

Do not begin Task 6 automatically.

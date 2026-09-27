# Codex Task — Phase 4 Task 6 Final Web-Standards Contract Freeze
## Exhaustive Pre-Implementation Audit — Clock / RAF / Visibility / State-Machine Closure

> IMPORTANT
>
> This is the FINAL documentation-only pre-implementation audit for Phase 4 Task 6.
>
> Do NOT implement Task 6 in this task.
>
> Unlike earlier preflights, DO NOT stop after finding the first documentation
> ambiguity. Audit the ENTIRE Task 6 contract first, collect ALL implementation-
> significant blockers, then resolve every documentation-only blocker that can be
> resolved without changing completed lower-layer public contracts.
>
> If any blocker requires a production/public API change outside the already
> approved Task 6 API surface, report ALL blockers together and leave Task 6
> blocked.

---

# 1. Why This Audit Exists

Repeated Task 6 preflights found valid ambiguities one at a time because the
playback specification was being checked locally instead of as one complete
event/state machine.

The final contract must be closed as a whole before implementation.

This audit must therefore verify one coherent model for:

```text
clock source
RAF timestamps
visibility event timestamps
playback states
visibility states
anchors
play/pause/replay/seek
document replacement
Task 5 async success/error
Task 5 synchronous rejection
endpoint
hidden behavior
disposal
snapshot publication
subscription
Task 5 ownership
Task 7 boundary
```

---

# 2. Authoritative Browser-Timing Facts to Preserve

The browser adapter and canonical docs must follow these Web Platform facts:

1. `requestAnimationFrame` callback receives a `DOMHighResTimeStamp` in
   milliseconds based on the document/global time origin.
2. The RAF timestamp is a frame timestamp; it is not guaranteed to be identical
   to a `performance.now()` reading made inside the callback.
3. `performance.now()` is a monotonic high-resolution millisecond clock relative
   to `Performance.timeOrigin`, unlike `Date.now()` which is wall-clock/epoch
   based and can be affected by clock adjustment.
4. `Event.timeStamp` is a `DOMHighResTimeStamp` measured in milliseconds from
   the relevant global object's time origin and represents the event creation
   time.
5. `visibilitychange` is a normal `Event`, therefore its `event.timeStamp` is
   available.
6. `requestAnimationFrame` callbacks are commonly paused/throttled for hidden
   documents/background tabs; hidden-time capture MUST NOT depend on waiting for
   another RAF.
7. Browser timer precision can be coarsened for privacy. Correctness must depend
   on monotonic ordering and common origin, not on microsecond precision.

The default browser scheduler adapter MUST bind all timing/visibility operations
to the SAME Window/Document realm.

---

# 3. Required Reading Order

Read exactly:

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
11. all current Task 5 Browser Live Preview public source/contracts
12. Task 5 controller tests
13. current Browser Live Preview package root exports
14. canonical Task 6 file:
    `docs/tasks/phase-4/PHASE_4_TASK_6_VISUAL_PLAYBACK_SCHEDULER_INTERACTION_LIFECYCLE.md`

---

# 4. Frozen Completed Contracts

Do NOT change:

```text
Template Schema
Template Engine timing semantics
getCompiledTemplateDurationMsV1
Scene Graph 1.1
Scene Renderer contracts
Task 3 Canvas contracts
Task 4 resource-session contracts
Task 5 command-result contract
Task 5 render snapshot contract
Task 5 single-flight/newest-pending behavior
Task 5 setDocument preserve+clamp behavior
Task 5 ownership of its resource session
```

Task 6 composes Task 5.

---

# 5. Task Ownership

Canonical:

```text
Task 6:
- playback interaction
- 1x playback clock
- requestAnimationFrame scheduling
- Page Visibility lifecycle
- Task 5 playback composition
- playback snapshot/subscription
- playback disposal

Task 7:
- reduced-motion detection and policy
- Auto / Low / Medium / High quality
- quality sampling cadence
- hardwareConcurrency policy
- viewport / contain presentation policy
- remaining browser capability policy

Task 8:
- React / Next integration
```

No ownership conflict may remain anywhere in active docs.

---

# 6. Canonical Task 6 State Model

Public playback state EXACTLY:

```ts
type BrowserLivePreviewPlaybackStateV1 =
  | "paused"
  | "playing"
  | "ended";
```

Public visibility state EXACTLY:

```ts
type BrowserLivePreviewVisibilityStateV1 =
  | "visible"
  | "hidden";
```

There is NO public:

```text
visibility_suspended
```

state.

Canonical meaning:

```text
playbackState = playing
visibilityState = hidden
```

means play intent remains active but continuous logical-time progression is
suspended.

---

# 7. Canonical Task 6 Snapshot

Equivalent to:

```ts
interface BrowserLivePreviewPlaybackSnapshotV1 {
  readonly playbackState: BrowserLivePreviewPlaybackStateV1;
  readonly visibilityState: BrowserLivePreviewVisibilityStateV1;
  readonly renderSnapshot: BrowserLivePreviewRenderSnapshotV1;
}
```

Task 5 fields are not duplicated.

Canonical logical time:

```text
renderSnapshot.intendedTimeMs
```

Canonical duration:

```text
renderSnapshot.totalDurationMs
```

Snapshot publication occurs only when:

```text
playbackState changes
visibilityState changes
renderSnapshot reference changes
```

Same snapshot reference until an observable component changes.

---

# 8. Canonical Scheduler Environment

Define one scheduler environment equivalent to:

```ts
interface BrowserLivePreviewPlaybackSchedulerEnvironmentV1 {
  nowMonotonicMs(): number;

  requestAnimationFrame(
    callback: (timestampMs: number) => void
  ): BrowserLivePreviewAnimationFrameHandleV1;

  cancelAnimationFrame(
    handle: BrowserLivePreviewAnimationFrameHandleV1
  ): void;

  getVisibilityState(): BrowserLivePreviewVisibilityStateV1;

  subscribeVisibilityChange(
    listener: (
      change: Readonly<{
        visibilityState: BrowserLivePreviewVisibilityStateV1;
        timestampMs: number;
      }>
    ) => void
  ): () => void;
}
```

Use repository naming conventions.

Do not define multiple competing clock/scheduler environments.

---

# 9. Browser Adapter — One Realm Only

A default browser adapter, if canonical Task 6 provides one, binds all of these
from the SAME Window/Document realm:

```text
window.performance.now()
window.requestAnimationFrame()
window.cancelAnimationFrame()
window.document.visibilityState
window.document visibilitychange
```

Visibility notification timestamp:

```text
visibilitychange Event.timeStamp
```

NOT a later `performance.now()` reading.

Reason:

```text
Event.timeStamp represents the browser event creation time.
A handler-time performance.now() may be later if dispatch/processing was delayed.
```

The core receives the normalized timestamp through the scheduler environment.

---

# 10. Clock Coordinate System

All of:

```text
nowMonotonicMs()
RAF timestampMs
visibility change timestampMs
```

are:

```text
finite
milliseconds
fractional values allowed
same relevant-global time origin
```

Each source is based on the same monotonic clock, but event occurrence time can
be delivered after a newer command sample (for example, when an earlier
visibility listener invokes a command). Therefore cross-source values are
comparable but are not required to be nondecreasing in handler-consumption
order. Visibility elapsed time is floored at zero against a newer anchor; the
source remains `Event.timeStamp` and handler-time `performance.now()` is not
substituted.

Task 6 MUST NOT mix:

```text
Date.now()
Unix epoch timestamps
another Window's Performance timeline
Worker timestamps without explicit time-origin translation
```

---

# 11. Where Each Timestamp Comes From

Use this exact source table:

| Transition/source | Timestamp source |
|---|---|
| `play()` invocation | one `nowMonotonicMs()` read |
| visible `pause()` invocation | one `nowMonotonicMs()` read |
| visible `replay()` anchor | one `nowMonotonicMs()` read after accepted time-0 intent |
| visible playing `seek()` anchor | one `nowMonotonicMs()` read after accepted seek |
| visible playing `setDocument()` capture | one `nowMonotonicMs()` read |
| successful replacement resume | one fresh `nowMonotonicMs()` read |
| RAF sampling | RAF callback `timestampMs` |
| visible → hidden | visibility event `timestampMs` |
| hidden → visible resume | visibility event `timestampMs` |
| hidden play/replay/seek | one accepted-command `nowMonotonicMs()` ordering watermark; no progression anchor until visible |
| hidden `setDocument()` | no progression clock capture |

Do not substitute one source for another.

An eligible hidden-to-visible resume anchors at
`max(visibilityEventTimestampMs, hiddenExplicitIntentTimestampMs)` when an
accepted hidden play/replay/seek recorded a later watermark. This is not a
handler-time clock substitution; both operands were captured at their own
canonical event/command times.

---

# 12. Anchor Model

Private only:

```text
anchorLogicalTimeMs
anchorMonotonicMs
```

Formula:

```text
candidateLogicalTimeMs =
  anchorLogicalTimeMs
  + (sampleTimestampMs - anchorMonotonicMs)
```

Playback rate:

```text
1x
```

No frame-count accumulation.

No FPS assumption.

---

# 13. RAF Semantics

RAF callback handling order:

```text
1. reject if disposed
2. reject stale scheduler generation
3. require playbackState = playing
4. require visibilityState = visible
5. consume RAF timestamp
6. calculate candidate
7. normalize endpoint
8. issue Task 5 exact-time intent
9. schedule at most one next RAF only if still eligible
```

Stale callback timestamp must not affect current state.

At most one outstanding RAF.

---

# 14. Endpoint Rule

Engine domain remains inclusive:

```text
0 <= timeMs <= totalDurationMs
```

If any command/event/RAF calculation gives:

```text
candidate >= totalDurationMs
```

canonical time becomes:

```text
exact totalDurationMs
```

Then:

```text
issue exact endpoint frame if needed
playbackState = ended
cancel/invalidate RAF
invalidate anchor
no auto-loop
no request above endpoint
```

Endpoint precedence applies even if endpoint is discovered between RAFs during
pause or visibility transition.

---

# 15. Initial State

Task 5 owns initial exact time-zero render.

Task 6 initial state:

```text
playbackState = paused
visibilityState = schedulerEnvironment.getVisibilityState()
renderSnapshot = Task 5 current snapshot
autoplay = off
automatic loop = off
no duplicate time-zero render
no RAF
```

---

# 16. Play Transition

## Visible + paused + below endpoint

```text
accepted
anchorLogical = current Task 5 intended time
anchorMonotonic = nowMonotonicMs()
playbackState = playing
schedule one RAF
```

## Hidden + paused + below endpoint

```text
playbackState = playing
record one nowMonotonicMs ordering watermark
no progression anchor
no RAF
```

## Ended

Canonical play-from-ended:

```text
request exact time 0
playbackState = playing
visible → fresh command-time anchor + RAF
hidden → accepted time-zero intent records one ordering watermark; no progression anchor until visible
```

---

# 17. Pause Transition

## Visible + playing

Read `nowMonotonicMs()` ONCE.

Calculate exact event-time logical position.

If endpoint reached:

```text
ended
exact endpoint intent
no RAF
```

Else:

```text
request exact captured time
accepted → cancel/invalidate RAF and become paused immediately
rejected → preserve playing state, old anchor and RAF
```

## Hidden + playing

Hidden progression already frozen:

```text
use current Task 5 intended time
paused
no auto-resume
```

If exact endpoint:

```text
ended
```

---

# 18. Replay

Canonical:

```text
request exact time 0 immediately
playbackState = playing
```

Visible:

```text
fresh nowMonotonicMs anchor
RAF
```

Hidden:

```text
record one nowMonotonicMs ordering watermark after accepted time-zero intent
no progression anchor
no RAF
visible event later creates anchor from max(event timestamp, ordering watermark)
```

---

# 19. Seek

## Paused below endpoint

```text
exact Task 5 render
remain paused
```

## Paused endpoint

```text
exact endpoint render
ended
```

## Playing + visible below endpoint

```text
exact Task 5 seek intent
accepted → invalidate old RAF/anchor
accepted → fresh nowMonotonicMs anchor from seek time, remain playing, RAF
rejected → preserve old playing state, anchor and RAF
```

## Playing + hidden below endpoint

```text
exact Task 5 seek intent immediately
remain playing
after acceptance record one nowMonotonicMs ordering watermark
no anchor / no RAF
```

## Endpoint

```text
ended
no RAF
```

Synchronous Task 5 rejection leaves playback state unchanged.

---

# 20. Visibility Transition — Critical Web-Standards Rule

`visibilitychange` callback must carry:

```text
event.timeStamp
```

into Task 6 core.

Do NOT use a handler-time `performance.now()` as the canonical hide/show event
timestamp.

---

# 21. Visible → Hidden

If playing:

```text
sampleTimestamp = visibility event timestampMs
calculate exact anchored time
normalize endpoint
invalidate/cancel RAF
visibilityState = hidden
```

Below endpoint:

```text
issue exact static Task 5 intent
playbackState remains playing
```

At endpoint:

```text
playbackState = ended
```

Paused/ended:

```text
only visibilityState changes
```

No hidden clock progression.

---

# 22. Hidden → Visible

Always set:

```text
visibilityState = visible
```

If playbackState = playing and current Task 5 state is eligible and below
endpoint:

```text
anchorLogical = renderSnapshot.intendedTimeMs
anchorMonotonic = visibility event timestampMs
schedule RAF
```

If endpoint:

```text
ended
no RAF
```

If paused/ended/error/disposed:

```text
no autoplay
```

No hidden catch-up.

---

# 23. Hidden Explicit Intents

Hidden state suspends continuous RAF only.

Immediate through Task 5:

```text
seek
replay
play-from-ended time-zero intent
setDocument
```

No second hidden/deferred render queue.

Task 5 newest-pending behavior remains the only render backpressure queue.

---

# 24. Current Task 5 Error

If current Task 5 render snapshot becomes:

```text
status = error
```

while Task 6 is playing:

```text
cancel/invalidate RAF
invalidate anchor
playbackState = paused
no automatic retry
```

Diagnostic remains only in Task 5 `renderSnapshot.diagnostic`.

No duplicate playback diagnostic.

Hidden + playing error likewise becomes paused and cannot auto-resume.

---

# 25. Document Replacement While Visible + Playing

This is a multi-step canonical transaction:

```text
1. read nowMonotonicMs() once
2. capture exact current playback logical time
3. normalize against old endpoint
4. keep old RAF/anchor logically current until lower-layer acceptance
```

If old endpoint already reached at command time:

```text
old play intent has ended
synchronize exact endpoint if needed
forward setDocument
new revision later recomputes state:
  new intended == new endpoint → ended
  otherwise → paused
```

If below old endpoint:

```text
5. call Task 5 requestRenderAtTime(capturedTime)
6. require synchronous acceptance
7. rely on verified Task 5 contract that intendedTimeMs is updated before return
8. immediately call Task 5 setDocument(...)
9. only after accepted setDocument, invalidate/cancel old RAF + anchor
10. preserve prior active-play intent while new revision updates
11. no RAF while replacement is updating
```

Intermediate render commit is NOT required; the accepted time intent exists to
synchronize Task 5's canonical intended time before replacement.

If synchronization rejects, skip `setDocument()` and preserve the old
anchor/state/RAF. If synchronization succeeds but `setDocument()` rejects, the
old document remains at the accepted captured time and visible playback below
endpoint uses a fresh anchor from the same command-time sample; endpoint stays
ended. A re-entrant newer accepted command wins: the superseded outer command
returns `ok: true`, skips not-yet-issued lower-layer calls and installs no stale
anchor/RAF.

---

# 26. Replacement Completion

Old play intent active + new revision success:

```text
new intended < new endpoint
```

Visible:

```text
playbackState = playing
fresh resume anchor:
  logical = new intended
  monotonic = nowMonotonicMs() at resume decision
schedule RAF
```

Hidden:

```text
playbackState = playing
no anchor / RAF
visible event later anchors
```

If:

```text
new intended == new endpoint
```

then:

```text
ended
```

Failure:

```text
paused
no automatic retry
```

Replacement compile/render latency never advances logical playback.

---

# 27. Replacement From Paused / Ended

Paused:

```text
new intended == new endpoint → ended
otherwise → paused
never autoplay
```

Ended:

```text
old ended state does not force new document ended
new intended == new endpoint → ended
otherwise → paused
never autoplay
```

---

# 28. Task 5 Ownership

Task 6 always owns exactly one private Task 5 controller.

Task 6 factory creates it from Task 5 construction inputs.

No borrowed mode.

No public mutable Task 5 controller handle.

Task 6 snapshot exposes the read-only Task 5 render snapshot.

Task 6 disposal disposes Task 5 exactly once.

---

# 29. Task 6 Observation

Exactly one internal Task 5 subscription.

Task 6 external-store behavior:

```text
same snapshot reference until observable change
new immutable snapshot before notification
no immediate subscribe callback
insertion-order listeners
listener errors isolated
idempotent unsubscribe
re-entrant commands safe
```

No RAF-handle/anchor/generation exposure.

---

# 30. Disposal

First disposal:

```text
cancel/invalidate RAF
invalidate anchor
remove visibility listener
unsubscribe from Task 5
dispose Task 5 exactly once
publish terminal Task 6 state according to canonical API
clear Task 6 subscribers at canonical point
```

No visible resume after dispose.

Repeated disposal idempotent.

---

# 31. Reduced Motion / Quality Boundary

Task 6 MUST NOT implement:

```text
matchMedia
prefers-reduced-motion
hardwareConcurrency
Auto / Low / Medium / High
15 Hz / 30 Hz cadence
viewport contain policy
DPR scaling
React / Next
```

Task 7 owns reduced-motion / quality / capability / viewport.

Task 8 owns React/Next.

---

# 32. Exhaustive Event Inventory

Before editing docs, enumerate and audit ALL events:

```text
CONSTRUCT
PLAY
PAUSE
REPLAY
SEEK(t)
SET_DOCUMENT
RAF(timestamp)
VISIBILITY_HIDDEN(eventTimestamp)
VISIBILITY_VISIBLE(eventTimestamp)
TASK5_SNAPSHOT_UPDATE
TASK5_SYNC_REJECTION
DISPOSE
REPEATED_DISPOSE
```

Do not stop after discovering the first ambiguity.

---

# 33. Exhaustive State Matrix

Build an internal audit matrix across:

```text
playbackState:
paused / playing / ended

visibilityState:
visible / hidden
```

for every event in Section 32.

For each valid combination record:

```text
accepted/rejected
timestamp source
logical-time source/result
playback-state result
visibility result
Task 5 command(s)
RAF cancel?
RAF schedule?
anchor invalidated?
anchor created?
snapshot publication?
diagnostic channel?
```

If a combination is impossible, document WHY.

Every cell must have one deterministic answer.

---

# 34. Async Task 5 Matrix

Separately audit Task 5 snapshot transitions while Task 6 is:

```text
paused visible
paused hidden
playing visible
playing hidden
ended visible
ended hidden
```

for Task 5:

```text
updating
ready
error
disposed
```

Define every Task 6 reaction.

No state may be implementation-defined.

---

# 35. Clock Invariants Audit

Prove active docs contain no conflicting clock rules.

Required invariants:

```text
I1: Date.now is never playback clock.
I2: command-time sample = nowMonotonicMs().
I3: RAF sample = RAF callback timestamp.
I4: visibility sample = visibility Event.timeStamp.
I5: all samples are same-realm/same-origin milliseconds.
I6: hidden elapsed time never advances logical playback.
I7: replacement async latency never advances logical playback.
I8: stale RAF is rejected before timestamp consumption.
I9: endpoint is never exceeded.
```

---

# 36. Browser Adapter Audit

If default browser environment is part of Task 6, document exactly:

```text
same Window:
  performance.now
  requestAnimationFrame
  cancelAnimationFrame

same Window.document:
  visibilityState
  visibilitychange Event.timeStamp
```

No module-import-time eager global access.

No cross-realm mix.

No Date.now fallback.

If required APIs are unavailable, use the existing canonical capability/error
boundary; do not silently substitute setTimeout-based playback.

---

# 37. Cross-Browser Hidden-Time Rule

Do not depend on whether `performance.now()` advances during OS sleep/freeze.

Reason:

```text
hidden transition freezes logical time
visible transition creates a new anchor
hidden elapsed monotonic duration is discarded by design
```

This preserves behavior even when platform/browser sleep ticking differs.

---

# 38. Precision Rule

Do not promise mathematical "exactness" beyond browser clock precision.

Canonical wording should use:

```text
canonical monotonic event-time sample
```

or:

```text
exact relative to the scheduler environment timestamp supplied
```

not "physically exact instant".

Fractional milliseconds are preserved.

Browser privacy-related timer coarsening is acceptable.

---

# 39. Task 5 Synchronization Re-Verification

Before approving docs, re-run the source/test verification that:

```text
accepted Task 5 requestRenderAtTime(t)
→ synchronously makes intendedTimeMs = t canonical before returning
```

and:

```text
immediately following Task 5 setDocument()
→ provisionally preserves that intendedTimeMs
```

If either is false:

```text
report ALL audit findings first;
do not mark Task 6 contract frozen;
identify minimal Task 5 API amendment.
```

---

# 40. Canonical File-Name Audit

Verify actual repository file path is exactly:

```text
docs/tasks/phase-4/PHASE_4_TASK_6_VISUAL_PLAYBACK_SCHEDULER_INTERACTION_LIFECYCLE.md
```

Do not create or reference:

```text
PHASE_0_TASK_6_...
```

If only a completion-report display label contained PHASE_0, report it as a
report typo, not a repository rename.

---

# 41. Documentation Synchronization

Synchronize:

```text
docs/architecture/LIVE_PREVIEW.md
docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md
docs/plans/PHASE_4_PREVIEW_DOCUMENTATION_REVIEW.md
docs/tasks/phase-4/PHASE_4_TASK_6_VISUAL_PLAYBACK_SCHEDULER_INTERACTION_LIFECYCLE.md
docs/plans/CURRENT_STATE.md
```

`docs/index.md` only if needed.

Preserve historical review content; append amendments instead of rewriting
history.

---

# 42. Canonical Visibility Timestamp Correction

If current docs say:

```text
visibility transition capture = nowMonotonicMs() called by handler
```

replace that active canonical rule with:

```text
visibility transition capture = visibilitychange Event.timeStamp
```

passed through the same-realm scheduler environment.

`nowMonotonicMs()` remains for programmatic command invocation timing.

---

# 43. Task 6 Test Plan Must Mirror Every Rule

Task 6 canonical implementation task must require deterministic tests for at
least:

```text
initial paused/no duplicate render
play visible
play hidden
pause between RAFs
pause endpoint between RAFs
replay visible
replay hidden
seek paused
seek playing visible
seek playing hidden
seek endpoint
first RAF delta
multiple RAFs
one outstanding RAF
stale RAF ignored before timestamp consumption
RAF endpoint crossing
no automatic loop
visible→hidden using event.timeStamp
hidden no catch-up
hidden→visible using event.timeStamp
pause hidden prevents resume
endpoint hidden prevents resume
render error visible playing → paused
render error hidden playing → paused
visible playing setDocument exact command-time capture
replacement Task 5 synchronization
replacement async latency does not advance time
replacement shorter clamp endpoint
replacement failure → paused
replacement while hidden
Task 5 synchronous rejection
Task 5 async error
Task 5 disposed
snapshot referential stability
subscription ordering/error isolation/reentrancy
dispose visible
dispose hidden
repeated dispose
same-realm clock comparability
no Date.now/setTimeout playback fallback
no Task 7/8 behavior
```

No real sleeps.

Use deterministic fake scheduler.

---

# 44. Final Contract-Freeze Gate

After synchronization, perform a SECOND full pass from scratch.

Do not merely inspect edited paragraphs.

The second pass must answer:

```text
Can a developer implement every Task 6 branch without choosing an undocumented
behavior?
```

If NO:

```text
Task 6 gate = FAIL
list ALL remaining blockers together
do not implement
```

If YES:

```text
Task 6 gate = PASS
```

Record the PASS in:

```text
CURRENT_STATE.md
Phase 4 plan
```

as:

```text
Task 6 implementation contract frozen / implementation may be re-run
```

Do NOT mark Task 6 itself Complete.

---

# 45. Documentation Gates

Run:

```text
pnpm format:check
pnpm lint
pnpm security:secrets
docs/index AVAILABLE-target consistency
local documentation-link consistency
```

Plus any repository-native docs consistency/audit command.

---

# Completion Gate

Complete only if:

```text
[ ] entire audit completed before fixing first issue
[ ] all blockers collected together
[ ] web timing facts reflected correctly
[ ] RAF timestamp role exact
[ ] performance.now role exact
[ ] visibility Event.timeStamp role exact
[ ] no Date.now playback timing
[ ] no cross-realm clock mix
[ ] delayed/listener-ordered visibility event cannot rewind a newer anchor
[ ] playback state union exact
[ ] visibility union exact
[ ] Task 6 snapshot exact
[ ] every event/state matrix cell deterministic
[ ] every Task 5 async-state matrix cell deterministic
[ ] play exact
[ ] pause exact
[ ] replay exact
[ ] seek exact
[ ] endpoint exact
[ ] visibility exact
[ ] hidden explicit intents exact
[ ] render-error policy exact
[ ] document replacement exact
[ ] Task 5 synchronization verified in code/tests
[ ] Task 5 ownership exact
[ ] observation exact
[ ] disposal exact
[ ] Task 7 ownership exact
[ ] actual Task 6 filename verified
[ ] PHASE_0 typo not introduced into repo
[ ] deterministic test plan mirrors canonical rules
[ ] second independent full pass completed
[ ] no implementation-significant ambiguity remains
[ ] documentation gates pass
[ ] no production/test/manifest/lockfile changes
[ ] Task 6 remains incomplete
[ ] Task 7 remains not started
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

## Web-Standards Timing Verification

Report:

- RAF timestamp meaning
- performance.now meaning
- Event.timeStamp meaning
- same-realm requirement
- hidden RAF behavior
- timer-precision caveat

## Full Blocker Inventory

List ALL implementation-significant ambiguities found during the first complete
audit, not merely the first one.

If none beyond the visibility timestamp correction, say so explicitly.

## Clock Contract

Report exact source for:

- command time
- RAF sample
- visibility event time
- replacement command time
- replacement resume time.

## State / Event Matrix Audit

Report total event/state combinations reviewed and whether every reachable cell
has one canonical result.

## Task 5 Async Matrix Audit

Report complete handling for updating/ready/error/disposed across Task 6
playback/visibility states.

## Document Replacement Audit

Report Task 5 intended-time synchronization proof and replacement latency rule.

## Observation / Disposal Audit

Report snapshot/subscription/ownership/disposal closure.

## Task Ownership Audit

Confirm Task 6/7/8 ownership.

## Filename / Cross-Reference Audit

Report actual Task 6 path and whether any real PHASE_0 filename exists.

## Acceptance-Test Audit

Confirm every canonical transition has deterministic test coverage.

## Second Full Pass

Use exactly one:

**PASS — Task 6 implementation contract is fully frozen.**

or:

**FAIL — Task 6 implementation contract still has blockers.**

If FAIL, list ALL blockers together.

## Code / Dependencies

State exactly:

```text
No production code, tests, dependencies, manifests, lockfiles or migrations were changed.
```

## Gates

## Final Decision

Use exactly one:

**Phase 4 Task 6 final contract freeze passed. Re-run Task 6 implementation.**

or:

**Phase 4 Task 6 final contract freeze failed. Do not implement Task 6 yet.**

Do not implement Task 6 automatically.

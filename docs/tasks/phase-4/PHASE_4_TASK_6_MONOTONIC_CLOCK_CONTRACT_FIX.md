# Codex Task — Phase 4 Task 6 Monotonic Clock Contract Fix
## Same-Origin Scheduler Clock, Exact Event-Time Capture & Anchor Semantics

Phase 4 Task 6 mandatory preflight correctly stopped before implementation.

No production code was changed.

Verified blocker:

```text
M1 — Task 6 defines RAF callback timestamps as the playback clock, but pause,
     visibility changes and other controller commands/events may occur between
     RAF callbacks.

     LIVE_PREVIEW refers to nowMonotonicMs, but the scheduler environment does
     not currently define a same-origin monotonic now() source.

     Therefore exact event-time logical position cannot be computed
     canonically between RAF callbacks.
```

This documentation fix resolves M1 comprehensively.

It MUST also audit and close every transition that needs event-time capture so
the same clock ambiguity does not reappear during Task 6 implementation.

This is DOCUMENTATION ONLY.

Do NOT implement Task 6.

Do NOT begin Task 7.

After this fix passes, re-run the canonical Phase 4 Task 6 implementation task.

---

# Current Canonical Checkpoint

```text
Phase 4 Task 1 — Complete
Phase 4 Task 2 — Complete
Phase 4 Task 3 — Complete
Phase 4 Task 4 — Complete
Phase 4 Task 5 — Complete
Phase 4 Task 6 — Incomplete / preflight blocked
Phase 4 Task 7 — Not Started
```

Already-resolved Task 6 contracts remain frozen:

```text
playbackState = paused | playing | ended
visibilityState = visible | hidden

playing + hidden
→ play intent remains active
→ continuous RAF progression is suspended

hidden explicit intents
→ immediate Task 5 intents
→ no hidden deferred-render queue

current Task 5 async error while playing
→ cancel RAF
→ paused
→ no automatic retry

Task 6 always owns exactly one private Task 5 controller

Task 6 = playback / RAF / visibility
Task 7 = reduced-motion / quality / capability / viewport
```

Do not reopen those decisions unless this clock fix proves an actual direct
contradiction.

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
11. Task 5 Browser Live Preview public controller contracts
12. Task 5 controller tests relevant to:
    - requestRenderAtTime
    - setDocument
    - intendedTimeMs publication
    - command-result acceptance/rejection
13. canonical Task 6 instruction:
    `docs/tasks/phase-4/PHASE_4_TASK_6_VISUAL_PLAYBACK_SCHEDULER_INTERACTION_LIFECYCLE.md`

Do not load unrelated Task 7/8 implementation areas.

---

# 0. Mandatory Preflight

Before editing documentation, independently verify ALL:

```text
A. Task 6 currently lacks a public/internal scheduler-environment monotonic
   event-time source comparable with RAF callback timestamps.

B. LIVE_PREVIEW currently requires exact logical-time capture for pause and
   visibility transitions.

C. RAF callbacks alone cannot provide the exact command/event time between
   callbacks.

D. Task 5 publishes intendedTimeMs synchronously when an accepted exact-time
   command becomes current, OR there is another frozen public Task 5 mechanism
   by which Task 6 can synchronize an exact captured time before setDocument.

E. Task 5 setDocument preserves its CURRENT intendedTimeMs provisionally before
   compiling the new revision.

F. Task 6 currently has no requirement to use Date.now() or an unrelated clock.

G. Reduced-motion/capability browser-policy ownership remains Task 7.
```

If D is false:

```text
STOP.

Report a Task 5 public-contract blocker:
Task 6 cannot preserve exact event-time logical position across a visible
playing setDocument without either:
- synchronously updating Task 5 intended time first, or
- a public setDocument time parameter.

Do not invent a private Task 5 mutation.
```

If an equivalent same-origin `nowMonotonicMs()` contract already exists:

```text
do not add a duplicate;
synchronize stale docs/task wording only.
```

---

# 1. Scope of This Fix

This fix may change only relevant documentation:

```text
docs/architecture/LIVE_PREVIEW.md
docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md
docs/plans/PHASE_4_PREVIEW_DOCUMENTATION_REVIEW.md
docs/plans/CURRENT_STATE.md
docs/tasks/phase-4/PHASE_4_TASK_6_VISUAL_PLAYBACK_SCHEDULER_INTERACTION_LIFECYCLE.md
```

Update `docs/index.md` only if a relevant reference/status becomes stale.

Do NOT modify:

```text
packages/*
apps/*
package.json
pnpm-lock.yaml
migrations
```

---

# M1 — CANONICAL SCHEDULER CLOCK

# 2. Scheduler Environment Contract

Task 6 core requires an injected scheduler environment with the conceptual
contract:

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
    listener: () => void
  ): () => void;
}
```

Use the repository's exact naming/style.

If RAF/visibility types already exist, extend/reuse them.

Do NOT create a second competing scheduler environment.

---

# 3. Clock Unit

Both:

```text
nowMonotonicMs()
RAF callback timestampMs
```

use:

```text
milliseconds
```

Fractional milliseconds are allowed.

Do NOT round scheduler timestamps to integer milliseconds before computing
logical time.

Task 5/Engine exact render-time contract receives the canonical finite numeric
logical time already supported by the current public API.

---

# 4. Same Time Origin

The scheduler environment MUST guarantee:

```text
nowMonotonicMs()
and
RAF callback timestampMs
```

are directly comparable because they use the SAME monotonic time origin.

Task 6 core MUST NOT combine:

```text
Date.now() epoch time
with
DOMHighResTimeStamp RAF time
```

---

# 5. Monotonic Guarantee

For one scheduler environment instance:

```text
nowMonotonicMs()
```

is nondecreasing.

RAF callback timestamps supplied for currently scheduled frames are also
nondecreasing and comparable to the same clock origin.

No wall-clock/calendar adjustment may move playback backwards.

---

# 6. Browser Adapter Ownership

Task 6 core uses the injected scheduler environment.

Task 6 does NOT need to own the full Task 7 capability-detection policy.

If a thin default browser scheduler adapter already belongs in Task 6 according
to current architecture, it must use one browser realm and conceptually:

```text
performance.now()
window.requestAnimationFrame(...)
window.cancelAnimationFrame(...)
document.visibilityState
document.visibilitychange
```

such that RAF timestamps and `performance.now()` share the same performance
time origin.

If no Task 6 default adapter is already canonical:

```text
do NOT invent a broad browser capability adapter in this documentation fix.
Task 7 remains the capability-policy owner.
```

---

# 7. No Direct Clock Calls in Playback Core

Task 6 playback core MUST NOT directly call:

```text
Date.now()
performance.now()
new Date()
```

The core reads time only through:

```text
schedulerEnvironment.nowMonotonicMs()
RAF callback timestampMs
```

This makes tests deterministic.

---

# 8. Environment Trust Boundary

The injected scheduler environment is a trusted Task 6 infrastructure contract.

It MUST provide:

```text
finite
same-origin
monotonic
millisecond
```

clock values.

Task 6 tests use deterministic fake scheduler environments satisfying the same
contract.

Do NOT introduce a second public playback-diagnostic channel solely for a
malformed test scheduler.

If current canonical architecture requires runtime validation of injected
environment values, reuse the existing command/capability mechanism; otherwise
treat contract violation as an internal invariant/test failure.

Do not invent raw browser-exception exposure.

---

# ANCHOR MODEL

# 9. Canonical Anchor

While visible playback is actively progressing, Task 6 holds internal:

```text
anchorLogicalTimeMs
anchorMonotonicMs
```

No anchor timestamp is public.

---

# 10. Anchor Formula

For a comparable monotonic time `tMs`:

```text
candidateLogicalTimeMs =
  anchorLogicalTimeMs
  + (tMs - anchorMonotonicMs)
```

Playback rate is exactly:

```text
1x
```

No frame-count accumulation.

No elapsed time from hidden periods.

---

# 11. Anchor Creation Uses `nowMonotonicMs()`

A fresh anchor is created at the EXACT controller/event transition time by
reading:

```text
const anchorMonotonicMs =
  schedulerEnvironment.nowMonotonicMs();
```

The logical anchor value is the canonical Task 5 intended time at that
transition.

This applies to visible progression starting/resuming after:

```text
play from paused
play/replay from time 0
playing seek below endpoint
visible resume after hidden
successful document replacement that preserves play intent
```

Use exact existing command semantics.

---

# 12. First RAF

The first RAF callback does NOT become the anchor origin.

It uses the already-created command/event-time anchor.

Therefore:

```text
firstRafLogicalTime =
  anchorLogicalTimeMs
  + (firstRafTimestampMs - anchorMonotonicMs)
```

This reflects only real monotonic time elapsed after the play/resume command.

No artificial jump from an unrelated timestamp origin.

---

# 13. First-RAF Contract Guarantee

For a RAF requested after a fresh anchor is created, the scheduler environment
must provide the callback timestamp from the same origin and not earlier than
the anchor time under normal contract-compliant operation.

Task 6 must invalidate/ignore stale RAF callbacks by scheduler generation BEFORE
using their timestamp.

Do not use a stale callback timestamp to compute current logical time.

---

# EVENT-TIME CAPTURE

# 14. Single Read Per Event

For one command/event-time capture:

```text
read nowMonotonicMs() exactly once
```

and use that one value for the transition calculation.

Do not read twice and create an intra-command drift.

---

# 15. Current Anchored Time Helper

While:

```text
playbackState = playing
visibilityState = visible
```

the canonical current anchored time at event time is:

```text
capturedTimeMs =
  anchorLogicalTimeMs
  + (nowMonotonicMs() - anchorMonotonicMs)
```

then endpoint normalization is applied.

---

# 16. Endpoint Normalization

If current duration is known:

```text
capturedTimeMs >= totalDurationMs
```

canonical event-time result is:

```text
exact totalDurationMs
```

Never request a value above the endpoint.

No epsilon.

No modulo.

---

# 17. Endpoint State Precedence

If an event-time capture reaches/passes the exact endpoint BEFORE the next RAF
callback, endpoint semantics win.

Canonical:

```text
logical time = exact endpoint
playbackState = ended
outstanding RAF cancelled/invalidated
exact endpoint Task 5 render intent issued if needed
no auto-resume
```

Do NOT leave the controller:

```text
paused at endpoint
or
playing+hidden at endpoint
```

when the exact event-time calculation proves playback has already ended.

This rule prevents a scheduler frame gap from delaying `ended`.

---

# PAUSE BETWEEN RAF CALLBACKS

# 18. Pause Uses `nowMonotonicMs()`

When visible + playing:

```text
pause()
```

must:

```text
1. read nowMonotonicMs() once
2. calculate exact current anchored logical time
3. normalize against endpoint
4. invalidate/cancel outstanding RAF
5. issue exact Task 5 render intent at canonical captured time
6. if below endpoint → playbackState = paused
7. if endpoint reached → playbackState = ended
```

No last-RAF-time fallback.

---

# 19. Pause While Hidden

When:

```text
playbackState = playing
visibilityState = hidden
```

continuous progression is already suspended.

The current Task 5 intended time is therefore the canonical paused time.

No elapsed hidden wall-clock time is added.

`pause()`:

```text
→ playbackState = paused
→ no auto-resume
```

If current intended time is endpoint:

```text
→ ended
```

according to endpoint precedence.

---

# VISIBILITY EVENT BETWEEN RAF CALLBACKS

# 20. Visible → Hidden Capture

When visible playback receives a visibility transition to hidden:

```text
playbackState = playing
visibilityState was visible
```

Task 6 MUST:

```text
1. read nowMonotonicMs() once at the visibility event
2. calculate exact current anchored time
3. normalize against endpoint
4. cancel/invalidate RAF
5. set visibilityState = hidden
6. issue exact Task 5 static render intent for captured time if below endpoint
```

If below endpoint:

```text
playbackState remains playing
```

meaning suspended play intent.

If endpoint reached:

```text
playbackState = ended
```

and no future visible auto-resume.

---

# 21. Hidden Duration Does Not Advance Time

After hidden capture:

```text
do not call nowMonotonicMs() to accumulate hidden elapsed playback time
```

Hidden wall-clock duration is irrelevant to logical playback progression.

Explicit hidden commands still follow the already-canonical immediate-intent
policy.

---

# 22. Hidden → Visible Resume

If:

```text
visibilityState changes hidden → visible
playbackState = playing
current Task 5 snapshot is eligible to resume
current intendedTimeMs < totalDurationMs
```

then:

```text
anchorLogicalTimeMs =
  renderSnapshot.intendedTimeMs

anchorMonotonicMs =
  schedulerEnvironment.nowMonotonicMs()
```

using one fresh `nowMonotonicMs()` read.

Then schedule RAF.

No hidden catch-up.

---

# 23. Hidden → Visible At Endpoint

If current intended time is exact endpoint:

```text
playbackState = ended
no anchor
no RAF
```

---

# PLAY / REPLAY / SEEK ANCHORS

# 24. Play From Paused While Visible

For an accepted play command below endpoint:

```text
anchorLogicalTimeMs =
  renderSnapshot.intendedTimeMs

anchorMonotonicMs =
  nowMonotonicMs()
```

then:

```text
playbackState = playing
schedule RAF
```

Use exact canonical command publication order already defined in
`LIVE_PREVIEW.md`.

---

# 25. Play While Hidden

For accepted play below endpoint:

```text
playbackState = playing
```

but:

```text
NO active wall-clock anchor is required for progression
NO RAF is scheduled
```

On visible transition, create a fresh anchor using Section 22.

Do not create an anchor that could later include hidden elapsed time.

---

# 26. Replay / Play From Ended While Visible

After the canonical exact time-zero Task 5 intent is accepted:

```text
anchorLogicalTimeMs = 0
anchorMonotonicMs = nowMonotonicMs()
playbackState = playing
schedule RAF
```

Do not derive anchor time from first RAF.

If existing canonical docs require a render-ready barrier before RAF for replay,
preserve that rule instead and document the exact barrier.

If no such barrier exists, do not invent one here.

---

# 27. Replay / Play From Ended While Hidden

Issue the canonical immediate exact time-zero Task 5 intent.

Set:

```text
playbackState = playing
```

Do NOT create a progression anchor that includes hidden time.

Visible transition creates the fresh anchor.

---

# 28. Seek While Playing + Visible

For accepted explicit seek below endpoint:

```text
Task 5 exact-time intent = requested seek time

anchorLogicalTimeMs = requested seek time
anchorMonotonicMs = nowMonotonicMs()
```

Invalidate old RAF generation and schedule from the fresh anchor.

The explicit seek time, not pre-seek elapsed wall-clock time, is authoritative.

---

# 29. Seek While Playing + Hidden

No progression anchor.

The exact seek intent is issued immediately through Task 5.

Playback remains playing.

Visible transition later anchors from Task 5 current intended time.

---

# DOCUMENT REPLACEMENT TIMING

# 30. Visible Playing `setDocument()` Needs Event-Time Capture

This transition MUST NOT preserve only the time of the last RAF callback.

When:

```text
playbackState = playing
visibilityState = visible
setDocument(newDocument)
```

Task 6 must first capture the exact current anchored logical time using ONE
`nowMonotonicMs()` read.

---

# 31. Synchronize Captured Time Into Task 5 Before Replacement

Task 5 `setDocument()` preserves its current `intendedTimeMs`.

Therefore Task 6 must ensure Task 5's current intended time equals the exact
captured event-time value BEFORE forwarding `setDocument()`.

Canonical sequence:

```text
1. capture exact current logical time with nowMonotonicMs()
2. normalize against CURRENT endpoint
3. cancel/invalidate RAF
4. if captured time reaches current endpoint:
     apply endpoint semantics
5. otherwise:
     call Task 5 exact render-time command with captured time
6. require synchronous Task 5 command acceptance
7. verify/contractually rely on Task 5 current intendedTimeMs being updated for
   the accepted command
8. immediately forward setDocument(newDocument)
9. Task 5 setDocument preserves that exact current intendedTimeMs provisionally
10. Task 5 later performs new-duration preserve/clamp logic
```

The intermediate exact render command may be superseded by the immediately
following `setDocument`; its purpose is to synchronize Task 5's canonical
intended time, not to require an intermediate visible frame commit.

Task 5 newest-pending/supersession semantics remain authoritative.

---

# 32. Task 5 Preflight Dependency

The documentation fix MUST verify the completed Task 5 public contract actually
guarantees that an accepted exact render-time command updates the observable/
canonical `intendedTimeMs` synchronously enough for the immediately following
`setDocument()` to preserve it.

If not:

```text
STOP.
Do not claim M1 resolved.

Report the required minimal Task 5 API amendment instead.
```

This check is mandatory to avoid another implementation blocker.

---

# 33. Visible Replacement At Old Endpoint

If event-time capture reaches CURRENT document endpoint before replacement:

```text
current playback becomes ended
```

Then forward document replacement using Task 5 canonical semantics.

For the NEW document:

```text
old ended state does not force new document ended
```

Use the already-canonical replacement state recomputation:

```text
new intended == new endpoint → ended
otherwise → paused
```

because the old active play intent ended before replacement was accepted.

Do not silently preserve a play intent that had already reached endpoint.

---

# 34. Visible Replacement Below Endpoint

If current captured time is below old endpoint:

```text
preserve active play intent across replacement
```

No RAF while new Task 5 revision is updating.

On successful new revision:

```text
new intended < new endpoint
→ create fresh anchor at resume event using nowMonotonicMs()
→ playing

new intended == new endpoint
→ ended
```

---

# 35. Hidden Playing Replacement

No event-time wall-clock capture is needed because hidden progression is already
suspended.

Forward `setDocument()` immediately using current Task 5 intended time.

On successful below-endpoint new revision:

```text
playbackState remains playing
no RAF
```

Visible transition later establishes fresh anchor with `nowMonotonicMs()`.

---

# 36. Replacement Resume Anchor

When a successful replacement becomes eligible to resume visible playing:

```text
anchorLogicalTimeMs =
  new renderSnapshot.intendedTimeMs

anchorMonotonicMs =
  schedulerEnvironment.nowMonotonicMs()
```

Use time at RESUME, not time at replacement command start.

This prevents async compile/render latency from advancing logical playback.

---

# RENDER ERROR + CLOCK

# 37. Error Invalidates Anchor

When current Task 5 async error causes:

```text
playing → paused
```

Task 6 invalidates the playback anchor/generation.

No later `nowMonotonicMs()` calculation may use the old anchor.

Recovery creates a fresh anchor only after a later accepted play/replay/seek or
successful replacement rule that actually enters playing.

---

# RAF CALLBACK SEMANTICS

# 38. Current RAF Callback Uses Callback Timestamp

For a CURRENT scheduler generation RAF callback:

```text
candidate =
  anchorLogicalTimeMs
  + (rafTimestampMs - anchorMonotonicMs)
```

Do NOT replace the callback timestamp with a separate `nowMonotonicMs()` read.

This keeps RAF frame sampling tied to the browser frame timestamp.

---

# 39. Stale RAF Checked First

Callback order:

```text
1. verify controller not disposed
2. verify RAF/scheduler generation is current
3. verify playbackState = playing
4. verify visibilityState = visible
5. only then consume callback timestamp
6. calculate candidate
```

Stale callbacks are ignored without affecting current anchor/state.

---

# 40. Endpoint Crossing In RAF

If:

```text
candidate >= totalDurationMs
```

request:

```text
exact totalDurationMs
```

only.

Then:

```text
playbackState = ended
invalidate anchor
no next RAF
```

Never send candidate above endpoint to Task 5.

---

# 41. Below Endpoint RAF

If below endpoint:

```text
request Task 5 exact render at candidate
schedule at most one next RAF
```

Task 5 backpressure remains:

```text
one active + newest pending
```

No Task 6 frame queue.

---

# CLOCK LIFECYCLE / ANCHOR INVALIDATION

# 42. Anchor Is Invalidated On

At minimum:

```text
pause
ended
seek before new anchor creation
replay before new anchor creation
visible→hidden
document replacement start
current Task 5 render error
dispose
```

Old anchor values must not be reused.

---

# 43. No Hidden Anchor Reuse

An anchor created while visible is permanently invalid after hiding.

Visible resume always creates a new anchor.

---

# 44. No Replacement Anchor Reuse

An anchor from document revision N is permanently invalid after `setDocument`
starts revision N+1.

Successful continuation uses a new resume-time anchor.

---

# 45. No Error Anchor Reuse

A playback error pause invalidates old anchor.

Later play creates a new one from current Task 5 intended time.

---

# PUBLIC / TESTABLE SCHEDULER ENVIRONMENT

# 46. Public Boundary

Expose only the minimum scheduler environment type required to inject/test Task
6 timing if canonical package design requires consumers to construct Task 6 with
it.

If the environment is purely internal and Task 6 exposes a documented browser
factory plus test-only internal injection pattern already used by the repo,
follow that established boundary.

Do not export:

```text
anchor
scheduler generation
RAF handle
internal now helper
```

---

# 47. Deterministic Test Fake

Task 6 tests must be able to control independently:

```text
nowMonotonicMs()
next RAF callback timestamp
visibility state
visibility event timing
```

This is necessary to test events between RAF callbacks.

No real wall-clock sleeps.

---

# 48. Required Between-RAF Test

Example deterministic timeline:

```text
play anchor:
  now = 1000 ms
  logical = 2000 ms

no RAF fires yet

pause event:
  now = 1007.5 ms
```

Expected captured logical time:

```text
2007.5 ms
```

subject to endpoint normalization.

The result MUST NOT remain:

```text
2000 ms
```

and MUST NOT require a RAF callback first.

---

# 49. Visibility Between-RAF Test

Example:

```text
anchor now = 500
anchor logical = 1000

last RAF callback = 508
later hidden event now = 513.25
```

Expected hidden capture:

```text
1013.25
```

not:

```text
1008
```

No hidden catch-up after that point.

---

# 50. First RAF Test

Example:

```text
play/resume anchor:
  nowMonotonicMs = 100

first RAF callback timestamp = 116.5
```

Expected candidate:

```text
anchorLogicalTime + 16.5
```

No unrelated-origin jump.

---

# 51. Hidden Resume Test

Example:

```text
hidden capture logical = 3000
hidden lasts arbitrary wall-clock duration

visible event:
  nowMonotonicMs = 90000
```

Fresh anchor:

```text
logical = 3000
monotonic = 90000
```

First RAF at 90016:

```text
logical = 3016
```

NOT logical time including hidden duration.

---

# 52. Replacement Capture Test

Visible playing:

```text
anchorLogical = 4000
anchorMonotonic = 100
setDocument event now = 112.75
```

Before replacement, Task 5 intended time must be synchronized to:

```text
4012.75
```

Then `setDocument()` preserves/clamps that value for the new revision.

No stale last-RAF intended time may be used.

---

# 53. Replacement Async-Latency Test

If replacement starts with preserved:

```text
4012.75
```

and new revision becomes ready much later:

```text
resume now = 10000
```

fresh anchor must be:

```text
anchorLogical = new normalized intended time
anchorMonotonic = 10000
```

Replacement compile/render latency does NOT advance playback.

---

# 54. Endpoint Between RAFs — Pause

If event-time pause calculation reaches/passes endpoint before next RAF:

```text
exact endpoint render
ended
no future RAF
```

not paused.

---

# 55. Endpoint Between RAFs — Hidden

If hidden event-time calculation reaches/passes endpoint before next RAF:

```text
exact endpoint render
ended + hidden
no visible auto-resume
```

---

# 56. Clock-Origin Test

A deterministic fake must demonstrate that:

```text
nowMonotonicMs
RAF timestamp
```

are treated as one comparable coordinate system.

Do not convert either to epoch time.

---

# TASK 7 OWNERSHIP

# 57. Capability Policy Remains Task 7

Do NOT use this clock fix to implement:

```text
browser support matrix
hardwareConcurrency policy
reduced-motion detection
quality tier selection
viewport policy
```

Task 7 remains owner.

The scheduler environment contract is Task 6 infrastructure, not Task 7 quality
policy.

---

# DOCUMENT SYNCHRONIZATION

# 58. LIVE_PREVIEW.md

Add/clarify canonical sections for:

```text
scheduler environment nowMonotonicMs()
same-origin relation with RAF timestamp
millisecond/fractional precision
anchor creation
first RAF semantics
pause event-time capture
hidden event-time capture
endpoint precedence between RAFs
visible resume fresh anchor
visible setDocument event-time synchronization into Task 5
replacement resume-time anchor
anchor invalidation lifecycle
```

Remove any wording implying RAF callbacks are the ONLY way to read current
monotonic time.

---

# 59. Phase 4 Plan

Record:

```text
Task 6 preflight correctly stopped on missing same-origin monotonic event-time
clock contract.

Monotonic scheduler clock + exact event-time capture semantics documented.

Task 6 remains incomplete.
Next action: re-run Task 6.
Task 7 remains not started.
```

---

# 60. Independent Review Amendment

Append, do not rewrite history:

```text
A later Task 6 implementation preflight found that RAF timestamps alone were
insufficient for exact pause/visibility event-time capture.

Canonical scheduler environment now requires a same-origin monotonic
nowMonotonicMs() source.
```

Record that product playback behavior is unchanged; the amendment makes the
existing exact-time semantics implementable/testable.

---

# 61. Canonical Task 6 Instruction

Update:

```text
docs/tasks/phase-4/PHASE_4_TASK_6_VISUAL_PLAYBACK_SCHEDULER_INTERACTION_LIFECYCLE.md
```

Require:

```text
nowMonotonicMs()
same-origin RAF comparison
event-time capture
endpoint precedence
visible setDocument exact-time synchronization
fresh replacement resume anchor
deterministic fake-clock tests
```

Remove wording that says RAF callback timestamp alone is sufficient for all
playback clock operations.

---

# 62. CURRENT_STATE

Record:

```text
Phase 4 Task 6 preflight stopped correctly.

Blocker:
RAF timestamps alone cannot provide exact logical-time capture for commands and
visibility events occurring between RAF callbacks.

Resolved contract:
same-origin scheduler nowMonotonicMs() + RAF timestamps.

Task 6 remains incomplete.
Next action: re-run Phase 4 Task 6.
Task 7 remains not started.
```

---

# 63. No Production Changes

Do NOT modify:

```text
packages/*/src/*
packages/*/test/*
apps/*
package manifests
pnpm-lock.yaml
```

This task is documentation-only.

---

# 64. Frozen Contracts

Do NOT change:

```text
Scene Graph 1.1
Template Engine contracts
Scene Renderer contracts
Task 3 Canvas contracts
Task 4 resource contracts
Task 5 controller public behavior
Task 5 command-result contract
Task 5 setDocument preserve+clamp semantics
Task 6 B1–B6 remediation decisions
Task 7 ownership
```

---

# PRE-SUBMISSION CONSISTENCY AUDIT

# 65. Clock Source Audit

Search all active Phase 4 Live Preview docs/tasks for:

```text
Date.now
performance.now
nowMonotonic
RAF timestamp
requestAnimationFrame timestamp
anchor timestamp
```

Ensure there is exactly ONE canonical relationship:

```text
Task 6 core time source:
- same-origin nowMonotonicMs for commands/events
- RAF callback timestamp for RAF frame sampling
```

No conflicting clock formula may remain.

---

# 66. Transition Audit

For each transition below, verify docs specify:

```text
whether nowMonotonicMs is read
whether an anchor exists
whether old anchor is invalidated
whether RAF is scheduled
what exact logical time becomes canonical
what happens at endpoint
```

Transitions:

```text
construction
play visible
play hidden
pause visible
pause hidden
replay visible
replay hidden
seek playing visible
seek playing hidden
visibility visible→hidden
visibility hidden→visible
setDocument playing visible
setDocument playing hidden
replacement ready visible
replacement ready hidden
render error
endpoint
dispose
```

No cell may remain implementation-defined.

---

# 67. Task 5 Synchronization Audit

Verify active docs clearly state how exact captured time becomes Task 5's current
intended time before visible-playing `setDocument()`.

If this depends on a Task 5 behavior not actually guaranteed by completed public
contracts/tests:

```text
STOP.
Do not approve this documentation fix as complete.
```

---

# 68. Task Ownership Audit

Confirm:

```text
Task 6:
clock / anchor / RAF / visibility / playback interaction

Task 7:
reduced-motion / quality / capability / viewport

Task 8:
React/Next integration
```

No ownership conflict may remain.

---

# 69. File / Cross-Reference Audit

Verify:

```text
canonical Task 6 filename
Phase 4 plan Task 6 reference
CURRENT_STATE next action
review amendment
docs/index references if any
```

No stale task filename/path.

---

# 70. Acceptance-Test Audit

Every new canonical rule in this fix must have a corresponding Task 6 test
requirement, especially:

```text
pause between RAFs
hidden between RAFs
first RAF same-origin delta
endpoint between RAFs
hidden no catch-up
visible setDocument exact capture
replacement async latency
stale RAF checked before timestamp use
```

---

# Documentation Gates

# 71. Required Gates

Run at minimum:

```text
pnpm format:check
pnpm lint
pnpm security:secrets
docs/index AVAILABLE-target consistency
local documentation-link consistency
```

If the repository has a dedicated docs consistency command, run it too.

No production tests are required for this documentation-only amendment unless
repository policy mandates them.

---

# Completion Gate

Complete only if:

```text
[ ] M1 independently re-verified
[ ] scheduler environment has exactly one nowMonotonicMs source
[ ] now and RAF timestamp units both milliseconds
[ ] same time origin requirement explicit
[ ] monotonic requirement explicit
[ ] fractional milliseconds preserved
[ ] Task 6 core uses no Date.now
[ ] direct performance.now not used by core
[ ] anchor pair exact
[ ] anchor created from nowMonotonicMs at transition time
[ ] first RAF uses preexisting anchor
[ ] stale RAF checked before timestamp use
[ ] pause visible captures between-RAF exact time
[ ] pause endpoint precedence exact
[ ] hidden transition captures between-RAF exact time
[ ] hidden endpoint precedence exact
[ ] hidden duration does not advance playback
[ ] visible resume gets fresh now-based anchor
[ ] play visible anchor exact
[ ] play hidden creates no progression anchor
[ ] replay visible/hidden anchor behavior exact
[ ] seek playing visible fresh anchor exact
[ ] seek hidden creates no progression anchor
[ ] visible-playing setDocument captures exact event time
[ ] captured time synchronized into Task 5 before setDocument
[ ] Task 5 public contract for that synchronization independently verified
[ ] replacement latency does not advance playback
[ ] replacement resume anchor created at resume event
[ ] old document anchor never reused
[ ] render error invalidates anchor
[ ] endpoint invalidates anchor
[ ] dispose invalidates anchor
[ ] no Task 6 FIFO or second hidden queue
[ ] Task 7 ownership unchanged
[ ] LIVE_PREVIEW synchronized
[ ] Phase 4 plan synchronized
[ ] review amendment added
[ ] canonical Task 6 instruction synchronized
[ ] CURRENT_STATE synchronized
[ ] clock-source consistency audit passed
[ ] full transition audit passed
[ ] Task 5 synchronization audit passed
[ ] task ownership audit passed
[ ] filename/cross-reference audit passed
[ ] acceptance-test audit passed
[ ] no production/test/manifest/lockfile changes
[ ] Task 6 remains incomplete
[ ] Task 7 remains not started
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

List changed documentation/task/status files.

## Preflight

Confirm M1 and the Task 5 intended-time synchronization prerequisite were
independently re-verified.

## Scheduler Environment

Report exact:

- `nowMonotonicMs()` contract,
- millisecond unit,
- same-origin relationship with RAF timestamp,
- monotonic guarantee,
- browser-adapter ownership boundary.

## Anchor Semantics

Report:

- anchor fields,
- anchor creation time,
- first RAF behavior,
- RAF candidate formula,
- anchor invalidation cases.

## Event-Time Capture

Report exact behavior for:

- pause between RAF callbacks,
- visibility hidden between RAF callbacks,
- endpoint reached between RAF callbacks,
- hidden no-catch-up,
- visible resume.

## Document Replacement Timing

Report:

- exact visible-playing event-time capture,
- how Task 5 intendedTimeMs is synchronized before `setDocument`,
- hidden-playing replacement,
- replacement latency behavior,
- fresh resume anchor.

## Deterministic Test Requirements

Report the newly-required fake-clock test cases and confirm no real wall-clock
sleep is required.

## Pre-Submission Consistency Audit

Report results of:

- clock-source audit,
- full transition audit,
- Task 5 synchronization audit,
- task-ownership audit,
- file/cross-reference audit,
- acceptance-test audit.

## Frozen Contracts

Confirm Task 5 and all completed lower-layer contracts plus B1–B6 Task 6
decisions remain unchanged.

## Code / Dependencies

State exactly:

```text
No production code, tests, dependencies, manifests, lockfiles or migrations were changed.
```

## Documentation Status

Report LIVE_PREVIEW, Phase 4 plan, review amendment, canonical Task 6 task and
CURRENT_STATE updates.

## Gates

Report documentation gate results.

## Known Issues

List any remaining implementation-blocking Task 6 ambiguity.

## Final Decision

Use exactly one:

**Phase 4 Task 6 monotonic clock contract fixed. Re-run Phase 4 Task 6.**

or:

**Phase 4 Task 6 monotonic clock contract remains unresolved. Do not re-run Task 6 yet.**

Do not begin Task 6 implementation automatically.

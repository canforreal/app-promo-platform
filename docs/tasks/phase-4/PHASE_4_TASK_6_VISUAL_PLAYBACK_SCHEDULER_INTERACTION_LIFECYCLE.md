# Codex Task — Phase 4 / Task 6
## Visual Playback Scheduler & Interaction Lifecycle

Phase 4 Task 1 — COMPLETE
Phase 4 Task 2 — COMPLETE
Phase 4 Task 3 — COMPLETE
Phase 4 Task 4 — COMPLETE
Phase 4 Task 5 — COMPLETE

Current canonical checkpoint:

```text
Phase 4 — Browser Live Preview
Status: IN PROGRESS

Next:
Task 6 — Visual Playback Scheduler & Interaction Lifecycle
```

Canonical architecture:

```text
docs/architecture/LIVE_PREVIEW.md
```

Current Browser Live Preview package:

```text
packages/browser-live-preview/
@app-promo/browser-live-preview
```

Task 6 owns ONLY:

```text
visual playback state
play / pause / replay
playback seek interaction semantics
requestAnimationFrame scheduling
same-origin scheduler clock / exact event-time capture
1x logical-time anchoring
exact endpoint handling
visibility suspension / resume lifecycle
scheduler cancellation / supersession
playback observation composition over Task 5
```

Do NOT begin Task 7.

---

# Verified Baseline

Expected baseline before Task 6:

```text
Browser Live Preview:
7 test files
77 tests

Scene Renderer:
21 test files
344 tests

Scene Renderer visual gate:
21 assertions

Template Engine:
33 test files
422 tests

Template Schema:
22 test files
470 tests

Repository:
100 test files
1408 tests

Workspaces:
18
```

Use actual repository state as source of truth.

Task 5 completed:

```text
framework-independent render controller
synchronous command-result model
immutable referentially-stable render snapshot
getSnapshot()/subscribe()
documentRevision
intendedTimeMs
totalDurationMs
lastRenderedFrame
controller-local compile cache
public Engine duration accessor usage
single active + newest pending intent
stale-result suppression
Task 3 Canvas integration
Task 4 render-scope integration
idempotent terminal disposal
```

Do not reimplement Task 5 behavior.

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
11. all current `packages/browser-live-preview/src/`
12. all current `packages/browser-live-preview/test/`
13. current Browser Live Preview package public declarations/exports
14. Phase 4 Task 6 section in the plan

Do not load Task 7+ implementation areas except to verify ownership.

---

# 0. Mandatory Preflight

BEFORE writing code, independently verify all Task 6 implementation-significant
contracts.

At minimum verify:

```text
A. Exact Task 6 playback states and their names.
B. Whether Task 6 composes/wraps the Task 5 controller or extends the same
   public controller object.
C. Exact play(), pause(), replay() and playback-seek command semantics.
D. Initial state and autoplay behavior.
E. Exact 1x anchor formula and endpoint behavior.
F. Exact requestAnimationFrame ownership and environment abstraction.
G. Visibility event source and hidden/resume semantics.
H. Hidden explicit seek/replay/play-from-ended/setDocument intents execute
   immediately through Task 5 and Task 6 creates no hidden render queue.
I. Interaction between Task 5 render-controller command results and Task 6
   playback commands.
J. Observation/snapshot composition and subscriber behavior.
K. Disposal ownership and order.
L. Task 7 ownership of quality cadence / reduced motion / viewport policy.
```

Canonical ownership expected from current Phase 4 architecture:

```text
Task 6:
play / pause / replay / playback seek
RAF scheduler
visibility lifecycle
1x playback anchoring
exact end behavior

Task 7:
quality cadence
Auto/Low/Medium/High
hardwareConcurrency policy
reduced-motion policy
viewport/presentation behavior
additional capability policy
```

If active canonical docs assign any item differently:

```text
follow canonical docs;
do not silently override them.
```

If any implementation-significant Task 6 behavior remains ambiguous:

```text
STOP.
Do not invent behavior in code.
Report the exact Documentation / Public-API Blocker.
```

---

# 1. Goal

Implement one framework-independent visual playback layer over the completed
Task 5 render controller.

Conceptually:

```text
Browser Playback Controller
        ↓ owns / composes
Task 5 Render Controller
        ↓
compile / resolve / render pipeline
```

Task 6 controls WHEN exact logical-time render intents are requested.

Task 5 remains the owner of HOW an exact logical-time frame is compiled,
resolved and rendered.

---

# 2. Do Not Duplicate Task 5

Task 6 MUST NOT reimplement:

```text
compileTemplateV1
getCompiledTemplateDurationMsV1
resolveSceneGraphAtTime
Scene Renderer invocation
Canvas backing logic
resource scopes
renderer diagnostic mapping
Task 5 compile cache
Task 5 single-flight queue
Task 5 stale-result suppression
```

Use Task 5 public controller APIs.

---

# 3. Framework Independence

No React/Next.

No JSX/hooks.

No application UI.

---

# 4. Playback Layer Shape

Implement a composition/wrapper layer that always owns one private Task 5
controller. The Task 6 factory receives the canonical Task 5 construction
inputs and creates exactly one Task 5 controller through the completed Task 5
factory. There is no borrowed-controller mode or ownership flag.

Do not mutate Task 5 render snapshot contract.

If Task 6 introduces a higher-level snapshot, it must compose Task 5 state
without weakening Task 5 guarantees.

---

# 5. Task 6 Playback State

Use the exact canonical state literals from `LIVE_PREVIEW.md`.

The public playback-state union is exactly:

```ts
type BrowserLivePreviewPlaybackStateV1 =
  | "paused"
  | "playing"
  | "ended";
```

Visibility is an orthogonal public axis:

```ts
type BrowserLivePreviewVisibilityStateV1 = "visible" | "hidden";
```

`playbackState = "playing"` plus `visibilityState = "hidden"` means play
intent remains active while continuous logical-time progression is suspended.
`visibility_suspended` is not a public playback state.

Do NOT add Task 7 quality or reduced-motion state.

---

# 6. Initial State

Canonical initial behavior:

```text
logical time = 0
playback state = paused
autoplay = off
automatic looping = off
```

Task 5 already owns the initial exact time-zero render.

Task 6 must not trigger an unnecessary duplicate initial render merely because
the playback wrapper is created.

---

# 7. Playback Rate

Task 6 V1 playback rate is exactly:

```text
1x
```

No speed control.

No reverse playback.

No negative rate.

No custom rate API.

---

# 8. Scheduler Environment

Scheduler must be testable without real browser timing.

Use or add the minimum canonical environment abstraction equivalent to:

```ts
interface BrowserLivePreviewPlaybackSchedulerEnvironmentV1 {
  nowMonotonicMs(): number;
  requestAnimationFrame(
    callback: (timestampMs: number) => void,
  ): BrowserLivePreviewAnimationFrameHandleV1;
  cancelAnimationFrame(handle: BrowserLivePreviewAnimationFrameHandleV1): void;
  getVisibilityState(): BrowserLivePreviewVisibilityStateV1;
  subscribeVisibilityChange(
    listener: (change: Readonly<{
      visibilityState: BrowserLivePreviewVisibilityStateV1;
      timestampMs: number;
    }>) => void,
  ): () => void;
}
```

`nowMonotonicMs()`, RAF callback timestamps, and visibility-change timestamps
are finite fractional-millisecond values from the SAME relevant-global
monotonic time origin. They are directly comparable. Preserve fractional
milliseconds; do not round. A visibility event is occurrence-time data and can
be numerically earlier than a newer command anchor when an earlier listener ran
first. Browser timer coarsening/jitter is allowed, so exactness is relative to
the supplied environment timestamp.

Use exact browser types where appropriate. A thin browser adapter binds
`window.performance.now()`, RAF, and the same `window.document` visibility APIs
from one realm. It forwards `visibilitychange` `Event.timeStamp`, not a later
handler-time `performance.now()` reading. RAF time is a frame timestamp and need
not equal `performance.now()` called inside that callback.

Do not use:

```text
setInterval
setTimeout loop
Date.now
```

as the playback clock.

Task 6 clock ownership is exactly:

```text
programmatic commands       → nowMonotonicMs()
RAF frame sampling          → RAF callback timestamp
visibility transitions      → visibilitychange Event.timeStamp
```

Playback core MUST NOT directly call `Date.now()`, `performance.now()`, or
`new Date()`, mix another Window/Worker timeline, or substitute `setTimeout`
playback.

---

# 9. Browser Environment

If a default browser/document adapter is added:

```text
no eager global browser access at package import time
feature access occurs at construction/use time
safe capability failure rather than raw DOM exception leakage
same Window: performance.now / requestAnimationFrame / cancelAnimationFrame
same Window.document: visibilityState / visibilitychange Event.timeStamp
```

No React dependency.

---

# 10. Playback Anchor

Playing time is derived from a fresh playback anchor.

Conceptually:

```text
anchorLogicalTimeMs
anchorMonotonicMs
```

Programmatic command/resume anchors read `nowMonotonicMs()` once. A visibility
resume anchor instead consumes the supplied same-realm visibility event
timestamp. For a comparable time `t`:

```text
candidateLogicalTimeMs =
  anchorLogicalTimeMs
  + (t - anchorMonotonicMs)
```

at 1x.

For visibility events only, use
`max(0, eventTimestampMs - anchorMonotonicMs)` as elapsed time. This preserves
the event timestamp source while preventing delayed dispatch/listener ordering
from rewinding a newer logical-time intent. Do not substitute handler-time
`nowMonotonicMs()`.

Use the exact canonical formula/precision from `LIVE_PREVIEW.md`.

Do not derive playback time from frame count.

---

# 11. Anchor Creation

A fresh anchor is established when playback starts/resumes, including:

```text
play from paused middle
play from replay time 0
playing seek below endpoint
successful replacement resume when canonical resume conditions are satisfied
visibility resume from the visibility event timestamp
```

Do not reuse stale wall-clock anchors.

Hidden play/replay/seek records one `nowMonotonicMs()` ordering watermark after
acceptance but does not create a progression anchor. Visibility resume creates
a new anchor from current Task 5 `intendedTimeMs` and
`max(visibleEventTimestampMs, hiddenExplicitIntentTimestampMs)` when that
watermark exists. A replacement that becomes ready while already visible uses
one fresh `nowMonotonicMs()` read at that readiness decision. Hidden duration is
never included.

---

# 12. First RAF Timestamp

The first RAF callback does not create the anchor. It uses the command/event-
time anchor that already exists:

```text
firstCandidate =
  anchorLogicalTimeMs
  + (firstRafTimestampMs - anchorMonotonicMs)
```

Check scheduler generation, disposal, playback state and visibility before
consuming the callback timestamp. Same-origin clock values prevent an unrelated
timestamp jump.

---

# 13. Play From Paused Middle

Canonical:

```text
state = paused
current logical time < endpoint
play()
→ state = playing
→ continue from current logical time
→ fresh anchor
→ 1x progression
```

No reset to zero.

---

# 14. Play From Ended

Canonical:

```text
state = ended
play()
→ request exact time-zero frame
→ accepted: restart from exact time 0, state = playing, fresh visible anchor
→ rejected: retain ended state and no anchor/RAF
```

This is replay-from-ended semantics.

No modulo loop.

---

# 15. Replay

Canonical:

```text
replay()
→ request exact time-zero frame
→ accepted: supersede current playback/render intent, logical time = 0,
  state = playing, and create a fresh visible anchor
→ rejected: preserve the pre-command playback/anchor/RAF state
```

Works from:

```text
paused
playing
ended
playing + hidden
```

When hidden, the time-zero render is issued immediately and RAF waits until
visibility returns. An accepted hidden replay records one command-time ordering
watermark but creates no anchor.

No automatic looping.

---

# 16. Pause

Canonical pause while playing:

```text
read nowMonotonicMs() exactly once
capture current anchored logical time from that event-time value
normalize against the endpoint
request one exact render at the captured paused time
only after synchronous acceptance, stop/cancel RAF scheduling and invalidate the anchor
below endpoint → state becomes paused immediately
at endpoint → state becomes ended
rejection → retain the old playing state, anchor and RAF
```

State transition timing must follow canonical docs.

The exact paused frame request is a static invalidation and is not skipped.

---

# 17. Pause When Already Paused

Use canonical idempotent command behavior.

Do not create duplicate RAF or unnecessary duplicate render work.

---

# 18. Pause From Ended

Do not move away from endpoint.

Use canonical idempotent/no-op semantics.

---

# 19. Playback Seek

Task 6 exposes the exact higher-level playback interaction `seek(timeMs)` named
by the canonical public surface in Section 48.

Do NOT replace Task 5 exact render primitive.

Playback seek uses Task 5 render-time command internally.

---

# 20. Seek While Paused

Canonical:

```text
seek(validTimeBelowEndpoint)
→ exact render intent at requested time
→ remain paused
```

If:

```text
seek(endpoint)
```

then canonical state becomes:

```text
ended
```

because logical position is exact terminal endpoint.

No autoplay after paused seek.

---

# 21. Seek While Playing

Canonical:

```text
seek(validTimeBelowEndpoint)
→ exact render intent
→ remain playing
→ fresh playback anchor from requested time
```

No catch-up from prior anchor.

If seek targets exact endpoint:

```text
→ exact endpoint render
→ stop RAF
→ state = ended
```

---

# 22. Seek Validation

Use Task 5 command-result semantics.

Task 6 must not independently duplicate duration validation rules.

For synchronously rejected Task 5 render-time command:

```text
Task 6 returns/propagates canonical command rejection
playback state remains unchanged
```

Use canonical Task 6 public result contract.

---

# 23. Endpoint

Exact Engine domain remains:

```text
0 <= timeMs <= totalDurationMs
```

Endpoint is supported.

---

# 24. End Detection

When anchored candidate reaches or passes endpoint:

```text
candidate >= totalDurationMs
```

canonical behavior:

```text
logical time = exact totalDurationMs
request exact endpoint frame
stop/cancel RAF
state = ended
```

No epsilon.

No modulo.

No automatic replay.

No frame request beyond endpoint.

---

# 25. Endpoint Render Is Mandatory

The final exact endpoint frame is a static/terminal invalidation and must not be
lost merely because a previous playback render is active.

Task 5 newest-pending semantics may coalesce obsolete intermediate frames, but
the exact terminal intent must become the newest pending/current intent.

---

# 26. Continuous Playback Frame Requests

During visible active playback before endpoint:

```text
RAF
→ compute exact candidate logical time
→ request render at that time through Task 5
```

Task 6 baseline may request on every eligible RAF.

Task 7 later owns quality-based cadence reduction.

Do NOT implement 15Hz/30Hz/Auto/High cadence in Task 6.

---

# 27. Renderer Backpressure

Do not wait for each render to complete before logical playback clock can
advance.

Task 5 already coalesces to:

```text
one active
one newest pending
```

Task 6 should feed newest logical-time intents and rely on Task 5 backpressure.

No Task 6 FIFO frame queue.

---

# 28. No Frame-Time Accumulation

Do not calculate logical time by:

```text
previousRenderedTime + assumed frame interval
```

Always derive from canonical playback anchor.

Dropped/coalesced frames must not slow logical playback.

---

# 29. Render Failure While Playing

If Task 5 publishes a CURRENT render snapshot with `status = error` while Task
6 is `playing`, Task 6 MUST:

```text
cancel outstanding RAF
invalidate the playback anchor/generation
set playbackState = paused
do not automatically retry
do not issue a duplicate render solely because the error occurred
```

The diagnostic remains only in `renderSnapshot.diagnostic`. Task 6 does not
duplicate it into a playback diagnostic. A stale Task 5 error is already
suppressed and causes no Task 6 transition. A Task 5 `disposed` snapshot enters
the Task 6 terminal disposal path instead of this recoverable-error path.

---

# VISIBILITY LIFECYCLE

# 30. Hidden Transition

When the document becomes hidden during anchored visible playback:

```text
consume the same-realm visibilitychange Event.timeStamp
floor event elapsed at zero against a newer anchor, then endpoint-normalize
the canonical event-time logical position
cancel RAF
invalidate the old anchor
suspend logical progression
visibilityState = hidden
issue exact Task 5 static intent
below endpoint → playbackState remains playing
at endpoint → playbackState = ended
```

No separate public resume flag or `visibility_suspended` state exists. No
wall-clock catch-up occurs while hidden.

If `playbackState = playing` but no anchor exists because the current Task 5
revision is still `updating` with unknown duration, the hidden transition only
publishes `visibilityState = hidden`. It performs no clock read, issues no Task
5 command and retains play intent. Paused/ended visibility changes likewise
publish only the visibility axis and do not consume the supplied timestamp.
A duplicate hidden notification is an observable no-op.

---

# 31. Hidden From Paused / Ended

Ordinary paused/ended state remains paused/ended. Visibility does not create
autoplay or resumable play intent.

---

# 32. No Hidden Catch-Up

If hidden for 60 seconds:

```text
visible resume starts from captured hidden time
```

NOT:

```text
captured time + 60 seconds
```

Correctness does not depend on `performance.now()` advancing by any particular
amount while the operating system sleeps or the page/browser process is
frozen. Hidden duration is excluded by the fresh event-time resume anchor.

---

# 33. Visible Resume

On becoming visible, resume playing from the current Task 5 intended time with
a fresh anchor ONLY if:

```text
playbackState = playing
AND Task 5 status is neither error nor disposed
AND renderSnapshot.totalDurationMs is known
AND renderSnapshot.intendedTimeMs is below the endpoint
```

Use a fresh playback anchor.

The fresh anchor uses the supplied same-realm visible-event timestamp floored
against any later accepted hidden-command ordering watermark. If the current
revision is still updating with unknown duration, retain playing intent without
anchor/RAF until a ready snapshot permits a fresh readiness-time anchor.

No wall-clock catch-up.

---

# 34. Resume Cancellation

Any canonical interaction that means "do not continue old playing intent" while
hidden must clear the pending auto-resume intent.

Examples expected to cancel auto-resume:

```text
pause
seek-to-end
dispose
document replacement clamped to endpoint or ending in error
future Task 7 reduced-motion forced pause
```

Task 6 must expose internal behavior that Task 7 can later use without Task 7
reimplementing visibility.

Do not implement reduced-motion detection here.

---

# 35. Hidden Explicit Seek

Hidden visibility suspends only continuous RAF progression. Explicit static
intents execute immediately through Task 5 and use Task 5's existing
one-active/one-newest-pending backpressure:

```text
hidden seek below endpoint
  → issue exact render immediately
  → retain paused or playing state
  → after acceptance record one command-time ordering watermark, no anchor
hidden seek to endpoint
  → issue exact endpoint render immediately
  → playbackState = ended
hidden replay / play from ended
  → issue exact time-0 render immediately
  → playbackState = playing
  → after acceptance record one command-time ordering watermark, no anchor
hidden play from paused
  → playbackState = playing
  → record one command-time ordering watermark, no anchor
  → no duplicate static render when the current Task 5 intent already represents that position
```

No RAF runs while hidden. Task 6 creates no hidden deferred-render queue.

---

# 36. Hidden Document Replacement

Task 5 `setDocument()` remains authoritative for document revision/time
normalization.

Task 6 forwards `setDocument()` immediately even while hidden. It never defers
replacement until visibility returns.

If replacement starts while visible, playing and anchored, first read
`nowMonotonicMs()` exactly once and capture/normalize exact command time against
the CURRENT endpoint. Below the old endpoint, perform this synchronous
transaction without allowing a RAF callback to interleave:

```text
1. call Task 5 requestRenderAtTime(capturedTimeMs)
2. if rejected, do not call setDocument; retain the old state, anchor and RAF
3. if accepted, Task 5 has synchronously published capturedTimeMs as intendedTimeMs
4. immediately call Task 5 setDocument(document, inputs)
5. if accepted, invalidate/cancel the old anchor/RAF and wait without RAF
6. if rejected, keep the old document at its accepted captured time and either
   continue below endpoint from a fresh anchor using the SAME command timestamp,
   or remain ended when endpoint precedence applies
```

The result returned by Task 6 is the first rejection, or the `setDocument`
result after the synchronization command succeeds. The accepted intermediate
render may be superseded and need not commit a frame. A rejected replacement
never silently leaves the old document advancing from its pre-command anchor.

If the old endpoint is reached during capture, issue exact endpoint semantics
first and do not preserve old play intent. If that exact endpoint command is
rejected, do not forward replacement. If it is accepted, immediately forward
replacement; a rejected replacement leaves the old document ended. An accepted
new revision becomes `ended` only at its own endpoint, otherwise `paused`.

If replacement starts while hidden and playing, progression is already
suspended: perform no event-time clock read, forward immediately with current
Task 5 intended time, create no anchor, and retain play intent only below the
new endpoint.

If replacement starts while visible and playing but already waits without an
anchor for an updating/unknown-duration revision, perform no clock read or
synchronizing render. Forward `setDocument()` immediately. Acceptance replaces
the pending revision while retaining play intent; rejection preserves the
prior waiting revision and state. Repeated replacements in this waiting state
follow the same rule.

For a below-old-endpoint visible replacement, retain play intent and wait for
the new Task 5 revision without continuous RAF.
On successful current-revision render:

```text
normalized intendedTimeMs < new endpoint
  → playbackState = playing
  → when visible, create a fresh anchor at RESUME time with one nowMonotonicMs() read
normalized intendedTimeMs == new endpoint
  → playbackState = ended
  → no RAF / no auto-resume
```

Replacement from paused or ended never autoplays: after the new duration is
known it is `ended` only at the exact endpoint, otherwise `paused`. Hidden
replacement uses the same recomputation and starts no RAF until visible. The
old document anchor is never reused. Async replacement compile/render latency
does not advance logical playback.

While a playing replacement is waiting, `pause()` uses the current Task 5
`intendedTimeMs` without a clock read, cancels continuation intent and becomes
paused. Visibility changes update only the visibility axis; becoming visible
does not start RAF until a current ready snapshot has known duration. Explicit
replay/seek still issue their exact Task 5 commands immediately and follow the
ordinary accepted/rejected state rules.

Do not duplicate compile/duration logic.

---

# 37. Visibility Listener Ownership

Register at most one visibility listener per playback controller.

Remove it on disposal.

No listener leaks.

No duplicate registration after play/pause cycles.

---

# 38. RAF Ownership

At most one outstanding RAF callback per playback controller.

No recursive double scheduling.

Every stop/suspend/dispose path cancels outstanding RAF where possible.

Stale RAF callbacks must not mutate current playback state.

Use an internal scheduler generation/token if needed.

---

# 39. Stale RAF Suppression

A RAF callback scheduled under an older playback generation must be ignored
after:

```text
pause
replay
seek
visibility suspension/resume
document policy transition
dispose
```

where those operations supersede the old anchor.

No stale time jump.

---

# 40. Task 5 Command Rejection

Task 6 commands return Task 5's frozen synchronous command-result contract.
For any first Task 5 call rejected with `disposed` or `controller_input`:

```text
return that rejection
do not change playback/visibility state, anchor, RAF generation or snapshot
do not make a later Task 5 call in the same command
```

For visible-playing replacement, the two-call transaction in Section 36 is the
only multi-call exception: if synchronization succeeds but `setDocument()` is
rejected, the accepted synchronization is real, so Task 6 publishes the nested
Task 5 intended-time update before returning the replacement rejection and
re-anchors the old document from the same command timestamp. No diagnostic is
copied to the Task 6 top level.

All Task 5 publications are observed synchronously through the single nested
subscription. Task 6 publishes its composed snapshot before a command returns.
Listener-triggered re-entrant commands are processed synchronously; the newest
accepted command wins, and the outer command must not later overwrite that
newer state or schedule stale RAF work. If such re-entry supersedes an outer
command after its first lower-layer intent was accepted, the outer command
returns `ok: true`, skips every not-yet-issued lower-layer call and is treated
as accepted then superseded; it never reports that skipped work became current.

---

# 41. Task 5 Accepted Async Failure

If Task 5 accepts a render intent (`ok: true`) but later publishes an async
error:

follow the canonical Task 6 render-failure behavior verified in preflight.

Do not convert the original synchronous command result retroactively.

## 41A. Exhaustive State/Event Matrix

Implementation and tests MUST cover every cell of the canonical 13-event-row by
six-state-pair matrix in `LIVE_PREVIEW.md` Section 8.1: `CONSTRUCT`, `PLAY`,
`PAUSE`, `REPLAY`, `SEEK(t)`, `SET_DOCUMENT`, `RAF(timestamp)`,
`VISIBILITY_HIDDEN(eventTimestamp)`, `VISIBILITY_VISIBLE(eventTimestamp)`,
`TASK5_SNAPSHOT_UPDATE`, `TASK5_SYNC_REJECTION`, `DISPOSE`, and
`REPEATED_DISPOSE` across `paused|playing|ended × visible|hidden` (78 audited
cells). Cells impossible before construction or after terminal disposal state
why; unreachable RAF cells are deterministic stale/no-op cells, not unspecified
behavior. Seek/RAF below-endpoint and endpoint branches, replacement
accepted/rejected stages, and every async Task 5 status are explicit sub-branches
of those cells.

Non-obvious matrix rules are mandatory:

```text
seek below endpoint from ended → paused
play from current error → issue the exact current-time intent; acceptance restores play intent
playing with updating/unknown duration → retained play intent, no anchor or RAF
duplicate visibility event → no-op
post-dispose event/command → ignored or canonical disposed rejection
```

Every accepted render-time intent publishes Task 5's new `intendedTimeMs`
synchronously. Every rejected intent preserves the preceding Task 6 state.

## 41B. Task 5 Async-State Matrix

Apply this complete 4-status by six-state-pair matrix (24 cells):

| Task 5 status | `Pa/V` | `Pa/H` | `Pl/V` | `Pl/H` | `En/V` | `En/H` |
| --- | --- | --- | --- | --- | --- | --- |
| `updating` | retain paused; no anchor/RAF | same, hidden | ordinary time-only update retains an existing valid anchor/RAF; initial, replacement or unknown-duration work remains Wait without RAF | retain play intent without anchor/RAF | retain ended; no RAF | same, hidden |
| `ready` | retain paused; replacement at endpoint becomes ended | same, hidden | ordinary anchor continues; Wait below endpoint creates one fresh resume-time `nowMonotonicMs()` anchor and RAF; endpoint becomes ended | below endpoint retain playing without anchor; endpoint becomes ended | retain ended; replacement below endpoint from a non-playing origin becomes paused | same, hidden |
| `error` | retain paused and nested diagnostic; no retry | same, hidden | cancel/invalidate RAF/anchor, become paused, retain only nested diagnostic, no retry | become paused and cancel resume eligibility | retain ended for endpoint-frame failure; replacement failure becomes paused | same, hidden |
| `disposed` | terminal Task 6 disposal retaining paused/visibility | same | terminal disposal, cancel/invalidate RAF and become paused | same, hidden | terminal disposal retaining ended/visibility | same, hidden |

A document replacement invalidates the old anchor after acceptance and enters
the explicit Wait behavior. Stale Task 5 snapshots are suppressed by Task 5
and cause no transition.

---

# PLAYBACK OBSERVATION

# 42. Observation Composition

Use exactly one immutable, referentially stable Task 6 snapshot:

```ts
interface BrowserLivePreviewPlaybackSnapshotV1 {
  readonly playbackState: BrowserLivePreviewPlaybackStateV1;
  readonly visibilityState: BrowserLivePreviewVisibilityStateV1;
  readonly renderSnapshot: BrowserLivePreviewRenderSnapshotV1;
}
```

Do not mutate the Task 5 render snapshot.

---

# 43. Playback Snapshot Minimum

The canonical current logical-time intent is
`snapshot.renderSnapshot.intendedTimeMs`. The canonical duration is
`snapshot.renderSnapshot.totalDurationMs`. Do not add a competing
`currentTimeMs`, duration, diagnostic, revision, or last-frame field at the
Task 6 top level.

Do not expose:

```text
RAF handle
anchor timestamp
internal scheduler generation
Task 5 pending intent
AbortController
```

---

# 44. Snapshot Referential Stability

Follow the same external-store discipline as Task 5:

```text
same object reference until observable state changes
new immutable snapshot on observable change
notify after publication
```

No fresh allocation on every `getSnapshot()`.

---

# 45. Subscription

Use the canonical subscribe/unsubscribe semantics.

No React hook.

Listener exceptions must not corrupt scheduler state.

Re-entrant commands must remain safe.

---

# 46. Render Snapshot Updates

Task 6 must observe Task 5 render snapshot changes without creating duplicate
render-controller subscriptions.

At most one internal Task 5 subscription per Task 6 controller.

Dispose/unsubscribe it exactly once.

---

# 47. No 60Hz Duplicate Notification Requirement

Publish a new Task 6 snapshot if and only if at least one of these observable
components changes:

```text
playbackState
visibilityState
Task 5 renderSnapshot object reference
```

Do not publish merely because a RAF callback, anchor, scheduler generation, or
internal resume bookkeeping changed. `getSnapshot()` returns the same object
reference while those three public components are unchanged.

---

# COMMAND RESULT

# 48. Playback Commands

Use a canonical synchronous command-result model.

If Task 6 can reuse:

```text
BrowserLivePreviewCommandResultV1
```

do so.

Do not invent a second structurally equivalent result type unless Task 6 has
additional canonical failure domains.

The exact Task 6 public surface is:

```ts
interface BrowserLivePreviewPlaybackControllerV1 {
  getSnapshot(): BrowserLivePreviewPlaybackSnapshotV1;
  subscribe(listener: () => void): () => void;
  setDocument(
    template: TemplateV1,
    runtimeContext: TemplateRuntimeContextV1,
  ): BrowserLivePreviewCommandResultV1;
  play(): BrowserLivePreviewCommandResultV1;
  pause(): BrowserLivePreviewCommandResultV1;
  replay(): BrowserLivePreviewCommandResultV1;
  seek(timeMs: number): BrowserLivePreviewCommandResultV1;
  dispose(): BrowserLivePreviewCommandResultV1;
}

type CreateBrowserLivePreviewPlaybackControllerInputV1 =
  CreateBrowserLivePreviewControllerInputV1 & {
    readonly schedulerEnvironment:
      BrowserLivePreviewPlaybackSchedulerEnvironmentV1;
  };

declare function createBrowserLivePreviewPlaybackControllerV1(
  input: CreateBrowserLivePreviewPlaybackControllerInputV1,
): BrowserLivePreviewPlaybackControllerV1;
```

Do not expose Task 5 `requestRenderAtTime()` or `retry()` through this wrapper.
The scheduler environment is required injection; do not add an optional clock,
ambient-global overload or second factory.

---

# 49. Rejected Playback Command

Synchronous rejection:

```text
does not create new playback generation
does not schedule RAF
does not cancel current valid playback unless canonical command semantics say
the operation itself is accepted
does not publish duplicate diagnostics
```

---

# DISPOSAL

# 50. Playback Controller Disposal

Disposal must:

```text
be terminal and idempotent
cancel outstanding RAF
remove visibility listener
unsubscribe from Task 5 observation
cancel auto-resume intent
dispose the always-owned Task 5 controller exactly once
read Task 5's terminal disposed snapshot synchronously
if playing, set playbackState = paused; otherwise retain paused/ended
publish exactly one terminal Task 6 snapshot
notify the current Task 6 listener batch once, then clear subscribers
```

There is no borrowed Task 5 branch. Task 6 creates exactly one Task 5
controller, owns exactly one subscription to it, and does not request a second
initial time-zero render during wrapping.

Repeated disposal performs no Task 5 call, cleanup, publication, or
notification. Subscription after disposal returns an idempotent no-op
unsubscribe without invoking the listener. Other post-dispose commands return
the canonical synchronous `disposed` rejection and do not mutate the terminal
Task 6 snapshot.

---

# 51. Dispose While Playing

No further RAF callback may advance logical time.

Task 5 disposal semantics remain authoritative for active renderer work.

---

# 52. Dispose While Hidden

No visible-event auto-resume after disposal.

Visibility listener removed.

---

# 53. Repeated Dispose

No duplicate:

```text
RAF cancellation side effects
listener removal
Task 5 disposal
snapshot publication
subscriber notification
```

beyond canonical idempotent behavior.

---

# TASK 7 BOUNDARY

# 54. Quality Not Implemented

Do NOT implement:

```text
Auto
Low
Medium
High
15Hz
30Hz
hardwareConcurrency
quality change
```

Task 7 owns continuous playback sampling cadence.

---

# 55. Reduced Motion Not Implemented

Do NOT query or own:

```text
prefers-reduced-motion
matchMedia
```

Task 7 owns reduced-motion policy.

Task 6 may expose a clean internal/public pause mechanism Task 7 can call later.

---

# 56. Viewport Not Implemented

No contain CSS calculation changes.

No DPR behavior changes.

No resize policy changes.

Task 7 owns viewport/presentation behavior.

---

# 57. No React Integration

Task 8 remains future scope.

---

# TESTS

# 58. Initial State

Verify:

```text
paused
time 0
autoplay off
no RAF scheduled solely by construction
no duplicate initial render
```

---

# 59. Play From Paused

Play continues from current logical time with fresh anchor.

Exactly one RAF outstanding.

---

# 60. First RAF

Create the anchor from `nowMonotonicMs()` at play/resume time. Use the first
same-origin RAF timestamp against that preexisting anchor. Verify fractional
elapsed time and no unrelated-origin jump.

---

# 61. 1x Progression

Controlled RAF timestamps produce exact logical-time progression.

No frame-count accumulation.

---

# 62. Multiple RAF Frames

Each eligible RAF requests the newest exact logical time through Task 5.

No Task 6 FIFO.

---

# 63. Task 5 Backpressure

With Task 5 render active:

```text
new RAF intents coalesce through Task 5 newest-pending behavior
```

Task 6 does not wait for every frame.

---

# 64. Pause

While playing:

```text
read nowMonotonicMs once
capture exact between-RAF anchored time
cancel RAF
state paused immediately
exact paused frame requested
```

If capture reaches endpoint, endpoint/ended semantics win. No later stale RAF
changes time.

---

# 65. Repeated Pause

No duplicate scheduler/render work beyond canonical behavior.

---

# 66. Play From Ended

Restarts exact time 0 and plays.

No modulo loop.

---

# 67. Replay From Paused

Time 0 exact frame + playing.

Fresh anchor.

---

# 68. Replay From Playing

Old RAF generation invalidated.

Time 0 supersedes obsolete playback frame intents.

---

# 69. Replay From Ended

Time 0 + playing.

---

# 70. Seek Paused Below Endpoint

Exact render.

Remain paused.

---

# 71. Seek Paused To Endpoint

Exact endpoint render.

State ended.

---

# 72. Seek Playing Below Endpoint

Exact render.

Remain playing.

Fresh anchor.

Old RAF generation stale.

---

# 73. Seek Playing To Endpoint

Exact endpoint render.

RAF stops.

State ended.

---

# 74. Invalid Seek

Verify Task 5 command rejection propagation.

Playback state unchanged.

No new RAF generation.

---

# 75. Endpoint Crossing

Candidate below endpoint:

```text
playing
```

First candidate at/above endpoint:

```text
request exact endpoint only
stop RAF
ended
```

Never request above endpoint.

---

# 76. No Automatic Loop

No RAF/render restart after ended without explicit play/replay.

---

# 77. Visibility Hidden While Playing

Consume the same-realm `visibilitychange` `Event.timeStamp`; do not read
handler-time `nowMonotonicMs()`. Delay the fake handler clock to prove the event
creation timestamp wins, and capture the exact-relative-to-environment
between-RAF event time.

Cancel RAF.

No logical progression while hidden.

Below endpoint retain `playing + hidden`; at endpoint become `ended + hidden`.

---

# 78. Long Hidden Interval

Visible after large wall-clock gap resumes from captured time, not catch-up time.

---

# 79. Visibility Resume

Only canonical eligible suspension resumes.

Fresh anchor from the visible event's timestamp, not handler-time
`nowMonotonicMs()`.

---

# 80. Pause While Hidden

Cancels pending auto-resume.

Visible does not restart playback.

---

# 81. End/Seek Endpoint While Hidden

Cancels auto-resume.

Visible does not restart playback.

---

# 82. Replay While Hidden

Use exact canonical hidden replay behavior from docs.

Test newest intent and resume policy.

---

# 83. Hidden Explicit Seek

Test exact immediate behavior, no progression anchor and no hidden queue.

---

# 84. Visibility From Paused

Hidden→visible does not autoplay.

---

# 85. Visibility From Ended

Hidden→visible does not autoplay.

---

# 86. One Visibility Listener

No duplicate listener through repeated interactions.

---

# 87. One RAF Outstanding

At every point:

```text
outstanding RAF <= 1
```

---

# 88. Stale RAF

Old callback after pause/seek/replay/visibility/dispose produces no state/time
change. Verify generation/state/visibility checks occur before callback
timestamp consumption.

---

# 88A. Same-Origin Fake Clock

The deterministic scheduler fake controls independently:

```text
nowMonotonicMs()
next RAF callback timestamp
visibility state and event timestamp
```

Test pause between RAF callbacks with fractional milliseconds, hidden capture
between RAF callbacks, first-RAF same-origin delta, endpoint reached between
RAFs, hidden no-catch-up, visible resume, timer-coarsened equal timestamps, and
clock-origin comparability. Make handler-time `nowMonotonicMs()` differ from
`Event.timeStamp` to prove visibility uses event creation time. Verify the
zero-elapsed floor when an earlier visibility listener creates a newer command
anchor before Task 6 consumes a hide event. For show events, invoke accepted
hidden play/replay/seek from an earlier listener and verify the resume anchor
uses the later command watermark rather than accruing pre-command visible time.
Verify the
adapter binds one Window/Document realm, accesses globals lazily, preserves
fractional values and has no `Date.now()` or `setTimeout` playback fallback.
Use no real wall-clock sleeps.

---

# 88B. Visible-Playing Document Replacement Timing

With a visible-playing anchor, advance fake `nowMonotonicMs()` between RAFs and
call `setDocument()`. Verify Task 6 first synchronizes the exact captured time
through accepted Task 5 `requestRenderAtTime`, then Task 5 `setDocument()`
preserves/clamps it. Verify replacement async latency does not advance playback
and successful continuation creates a fresh resume-time anchor. Hidden-playing
replacement performs no event-time read and creates no anchor.

Also verify first-call rejection skips replacement and preserves the old
anchor/RAF; second-call rejection leaves the accepted captured time on the old
document and re-anchors with the same command timestamp; endpoint capture wins;
repeated replacement while Wait performs no additional clock read; and
pause/visibility/replay/seek during Wait follow Sections 33–36. A re-entrant
newer command during nested publication wins and prevents every stale remaining
call/anchor/RAF from the outer command.

---

# 88C. Exhaustive State/Event Matrix

Table-drive all 78 cells in Section 41A, including each documented sub-branch.
For every cell assert command result, timestamp source, Task 5 call sequence,
logical/playback/visibility result, anchor/RAF ownership, snapshot publication
and diagnostic channel. Impossible and terminal cells must be asserted as such,
not omitted.

---

# 88D. Task 5 Async-State Matrix

Table-drive all 24 cells in Section 41B. Separately exercise ordinary
time-update versus replacement/unknown-duration Wait branches, endpoint-frame
failure versus replacement failure, stale snapshot suppression and Task 5
terminal disposal.

---

# 89. Render Error While Playing

Test exact canonical Task 6 behavior verified during preflight.

---

# 90. Task 5 Async Snapshot Propagation

Task 6 observation reflects Task 5 accepted-intent success/error without
duplicating diagnostics.

---

# 91. Task 5 Sync Rejection

Playback command returns canonical rejection and does not publish duplicate
snapshot error.

---

# 92. Snapshot Referential Stability

Same object reference until observable change.

---

# 93. Subscription

Test:

```text
subscribe
unsubscribe
listener insertion order
listener throw isolation
re-entrant playback command
```

according to canonical observation model.

---

# 94. Internal Task 5 Subscription

Exactly one internal subscription.

Released exactly once on Task 6 disposal.

---

# 95. Dispose Paused

Terminal/idempotent.

No future work.

---

# 96. Dispose Playing

RAF cancelled.

Task 5 ownership behavior exact.

No stale callback.

---

# 97. Dispose Hidden

Visibility listener removed.

No auto-resume.

---

# 98. Repeated Dispose

No duplicate cleanup/notification.

---

# 99. Boundary Tests

Production Task 6 source must not contain Task 7/8 behavior such as:

```text
hardwareConcurrency
15Hz
30Hz
Auto/Low/Medium/High quality selection
React
Next
CSS contain policy
DPR scaling
```

If reduced-motion detection is Task 7 canonical, also forbid:

```text
matchMedia
prefers-reduced-motion
```

---

# 100. Public Export Boundary

Expose only minimum Task 6 contracts required for later Task 7/8, including the
single scheduler-environment type when construction requires injected timing.

Do not export:

```text
RAF handles
anchor timestamps
scheduler generation
visibility-listener internals
Task 5 pending internals
direct clock helper separate from the scheduler environment
```

---

# QUALITY GATES

# 101. Browser Live Preview Package

Run:

```text
lint
typecheck
test
build
```

---

# 102. Repository-Wide

Run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

---

# 103. Regression Gates

Keep green:

```text
Browser Live Preview Task 3/4/5 tests
Scene Renderer tests
Scene Renderer read-only visual gate
Template Engine tests
Template Schema tests
```

---

# 104. Security / Boundary

Run repository-standard:

```text
secret scan
dependency audit
package/import boundary
public-export boundary
```

---

# 105. Dependencies

Expected:

```text
new external dependencies: none
```

Use browser APIs through local abstractions.

Report manifest/lockfile changes exactly.

---

# 106. Documentation / Status

After all gates pass:

```text
Phase 4 Task 6 — Complete

Next:
Task 7 — Preview Quality, Capability & Viewport Behavior
```

Update:

```text
docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md
docs/plans/CURRENT_STATE.md
```

Do NOT change `LIVE_PREVIEW.md` semantics to fit implementation.

If implementation exposes a previously missing canonical ambiguity:

```text
STOP
do not patch architecture silently
report blocker
```

---

# Completion Gate

Task 6 is complete only if:

```text
[ ] mandatory preflight passed
[ ] Task 6 vs Task 7 ownership exact
[ ] Task 5 controller reused, not duplicated
[ ] framework-independent playback layer
[ ] initial paused/time0/autoplay-off exact
[ ] 1x playback exact
[ ] exactly one injected scheduler environment with `nowMonotonicMs()`
[ ] `nowMonotonicMs()`, RAF timestamps and visibility Event timestamps share one relevant-global origin
[ ] fractional scheduler milliseconds preserved
[ ] earlier visibility-event timestamp cannot rewind a newer command anchor
[ ] core has no direct wall-clock or `performance.now()` reads
[ ] fresh anchor semantics exact
[ ] anchor created from accepted command time or visibility event creation time; first RAF uses it
[ ] max one RAF outstanding
[ ] no setInterval playback loop
[ ] play from paused exact
[ ] play from ended restarts time0
[ ] replay exact
[ ] pause captures exact between-RAF event time with one clock read
[ ] pause endpoint precedence exact
[ ] pause exact frame invalidation
[ ] seek paused exact
[ ] seek playing exact
[ ] endpoint seek becomes ended
[ ] exact endpoint final render
[ ] no automatic looping
[ ] no render request above endpoint
[ ] logical time based on anchor, not frame count
[ ] Task 5 backpressure reused
[ ] no Task 6 FIFO
[ ] hidden transition captures between-RAF time from `visibilitychange` `Event.timeStamp` with no handler-time clock read
[ ] hidden endpoint precedence exact
[ ] hidden suspends progression
[ ] no hidden wall-clock catch-up
[ ] visible resume conditions exact
[ ] stale auto-resume cancelled
[ ] hidden explicit-intent behavior exact
[ ] visible-playing replacement synchronizes exact event time into Task 5 before `setDocument`
[ ] replacement latency does not advance time; continuation uses a fresh resume-time anchor
[ ] first/second replacement-call rejection and repeated-Wait replacement exact
[ ] all 78 event/state cells and all 24 Task 5 async-state cells covered
[ ] re-entrant newest accepted command wins without stale outer work
[ ] one visibility listener
[ ] stale RAF suppressed before callback timestamp consumption
[ ] render-error while playing behavior canonical
[ ] Task 5 sync rejection propagation exact
[ ] async Task 5 failure observation exact
[ ] playback snapshot immutable/stable
[ ] subscription behavior exact
[ ] Task 5 internal subscription exactly once
[ ] disposal idempotent
[ ] dispose cancels RAF
[ ] dispose removes visibility listener
[ ] Task 5 ownership on disposal exact
[ ] no Task 7 quality implementation
[ ] no reduced-motion detector if Task 7-owned
[ ] no viewport/DPR implementation
[ ] no React/Next
[ ] no external dependency
[ ] deterministic fake-clock tests cover Event.timeStamp, handler-delay, between-RAF, same-origin and replacement timing
[ ] no real wall-clock sleeps in scheduler tests
[ ] all package/repository/regression/security gates pass
[ ] Task 6 marked Complete
[ ] Task 7 not started
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

List source/test/package/docs files changed.

## Preflight

Confirm Task 6 ownership, Task 5 composition model, scheduler environment,
visibility semantics, render-error playback behavior and Task 7 boundary.

## Playback API / State

Report public playback commands, state union, command-result model and
observation model.

## Scheduler / Anchor

Report the same-origin scheduler environment, event-time versus RAF clock ownership, RAF ownership,
1x anchor formula, first-frame anchoring, stale RAF suppression and backpressure behavior.

## Play / Pause / Replay

Report exact transitions including play-from-ended and replay behavior.

## Seek / Endpoint

Report paused/playing seek semantics, exact endpoint, final frame and no-loop
behavior.

## Visibility Lifecycle

Report hidden capture, no catch-up, resume eligibility, resume cancellation,
hidden explicit-intent behavior and listener cleanup.

## Task 5 Integration

Report render-controller reuse, sync command rejection propagation, async
snapshot propagation and absence of duplicated compile/render logic.

## Observation

Report immutable/referentially-stable playback snapshot, internal Task 5
subscription and external subscriber behavior.

## Disposal

Report RAF cancellation, visibility listener cleanup, Task 5 ownership and
idempotence.

## Public Package Boundary

List intended Task 6 exports and confirm scheduler internals and Task 7/8 APIs
are absent.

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

and report manifest/lockfile status.

## Scope Check

Confirm quality cadence, hardwareConcurrency, reduced-motion policy,
viewport/DPR policy and React/Next integration were not implemented.

## Documentation

Confirm Phase 4 plan Task 6 status, CURRENT_STATE next task and unchanged
canonical LIVE_PREVIEW semantics.

## Known Issues

For successful Task 6:

```text
None within Task 6 scope.
```

## Final Decision

Use exactly one:

**Phase 4 Task 6 complete. Task 7 may begin.**

or:

**Phase 4 Task 6 incomplete. Do not begin Task 7.**

Do not begin Task 7 automatically.

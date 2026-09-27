# Codex Task — Phase 4 Task 7 Final Contract Freeze
## Public API, Owned Task 6, Cadence Seam, Reduced Motion, Viewport, Capability & Observation Closure

Phase 4 Task 7 full preflight correctly stopped before implementation.

The first complete audit found ALL seven implementation-significant blocker
groups together:

```text
B1 — Task 7 public API / snapshot contract undefined
B2 — Task 7 → Task 6 ownership / disposal undefined
B3 — quality cadence integration seam + reset matrix undefined
B4 — reduced-motion environment / public state / rejection ordering undefined
B5 — viewport ownership / logical-size source / invalid-input mapping undefined
B6 — capability inspection / failure publication incomplete
B7 — Task 7 observation / exhaustive event matrix incomplete
```

This task resolves B1–B7 in ONE documentation-only contract-freeze pass.

Do NOT implement Task 7 in this task.

Do NOT begin Task 8.

After the edits, perform a second full audit from scratch. Only a PASS permits
the canonical Task 7 implementation task to be re-run.

---

# 1. Current Canonical Checkpoint

```text
Phase 4 Task 1 — Complete
Phase 4 Task 2 — Complete
Phase 4 Task 3 — Complete
Phase 4 Task 4 — Complete
Phase 4 Task 5 — Complete
Phase 4 Task 6 — Complete
Phase 4 Task 7 — Incomplete / documentation blocked
Phase 4 Task 8 — Not Started
```

Verified baseline before Task 7 implementation remains:

```text
Browser Live Preview: 8 files / 192 tests
Scene Renderer: 21 files / 344 tests
Scene Renderer visual: 21 assertions
Template Engine: 33 files / 422 tests
Template Schema: 22 files / 470 tests
Repository: 101 files / 1523 tests
Workspaces: 18
```

Use actual repository state as source of truth.

---

# 2. Required Reading Order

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
11. all current Browser Live Preview source
12. all current Browser Live Preview tests
13. Task 3 Canvas helpers / capability contracts
14. Task 5 render-controller public contracts
15. Task 6 playback-controller public contracts
16. Task 6 scheduler-environment public contracts
17. Browser Live Preview package root exports
18. canonical Task 7 task file:
    `docs/tasks/phase-4/PHASE_4_TASK_7_PREVIEW_QUALITY_CAPABILITY_VIEWPORT.md`

---

# 3. Frozen Lower-Layer Contracts

Do NOT change:

```text
Template Schema
Template Engine
getCompiledTemplateDurationMsV1
Scene Graph 1.1
Scene Renderer
Task 3 Canvas foundation
Task 4 resource session
Task 5 render controller
Task 5 command-result semantics
Task 5 setDocument preserve+clamp semantics
Task 6 playback controller
Task 6 monotonic clock / RAF / visibility semantics
Task 6 ownership of Task 5
Task 6 snapshot contract
Task 6 disposal semantics
```

Task 7 wraps/composes Task 6.

No lower-layer workaround.

---

# 4. Web-Platform Facts

The contract must remain consistent with:

```text
matchMedia("(prefers-reduced-motion: reduce)")
→ MediaQueryList
→ .matches
→ "change" event

navigator.hardwareConcurrency
→ browser/user-agent reported logical processor hint
→ may be lower than physical/logical machine count

Canvas CSS display sizing
→ presentation-only scaling
→ does not redefine Canvas drawing-buffer width/height
```

Do NOT poll reduced motion.

Do NOT benchmark CPU/GPU.

Do NOT infer hardware capability from user-agent strings.

Do NOT use DPR to change preview backing resolution.

---

# B1 — EXACT TASK 7 PUBLIC API

# 5. Canonical Controller Name

Freeze the high-level non-React Task 7 controller as:

```ts
BrowserLivePreviewHostControllerV1
```

Factory:

```ts
createBrowserLivePreviewHostControllerV1(...)
```

Input:

```ts
BrowserLivePreviewHostControllerInputV1
```

Snapshot:

```ts
BrowserLivePreviewHostSnapshotV1
```

Create result:

```ts
BrowserLivePreviewHostCreateResultV1
```

If any of these exact symbols ALREADY exist with a conflicting meaning:

```text
STOP after completing the entire audit.
Report the collision with all other blockers.
Do not create a duplicate.
```

Do not silently rename them.

---

# 6. Quality Types

Freeze:

```ts
type BrowserLivePreviewQualityV1 =
  | "auto"
  | "low"
  | "medium"
  | "high";

type BrowserLivePreviewEffectiveQualityV1 =
  | "low"
  | "medium"
  | "high";
```

No fifth tier.

---

# 7. Reduced-Motion Type

Freeze:

```ts
type BrowserLivePreviewReducedMotionPreferenceV1 =
  | "reduce"
  | "no-preference";
```

No third state.

---

# 8. Viewport / Presentation Types

Freeze equivalent public readonly contracts:

```ts
interface BrowserLivePreviewViewportV1 {
  readonly width: number;
  readonly height: number;
}

interface BrowserLivePreviewPresentationV1 {
  readonly viewportWidth: number;
  readonly viewportHeight: number;

  readonly logicalWidth: number | null;
  readonly logicalHeight: number | null;

  readonly displayWidth: number;
  readonly displayHeight: number;
  readonly scale: number;
}
```

---

# 9. Host Snapshot

Freeze:

```ts
interface BrowserLivePreviewHostSnapshotV1 {
  readonly selectedQuality: BrowserLivePreviewQualityV1;
  readonly effectiveQuality: BrowserLivePreviewEffectiveQualityV1;

  readonly reducedMotion:
    BrowserLivePreviewReducedMotionPreferenceV1;

  readonly presentation:
    BrowserLivePreviewPresentationV1;

  readonly playbackSnapshot:
    BrowserLivePreviewPlaybackSnapshotV1;
}
```

Do NOT duplicate Task 5/6 fields at the top level.

No separate public Task 7 capability-state field.

Reason:

```text
Task-7-owned hard capability failure is a creation failure.
Lower-layer runtime capability/error state remains authoritative inside
playbackSnapshot/renderSnapshot.
```

---

# 10. Host Input

Freeze equivalent input:

```ts
interface BrowserLivePreviewHostControllerInputV1 {
  readonly playback:
    BrowserLivePreviewPlaybackControllerInputV1;

  readonly environment:
    BrowserLivePreviewHostEnvironmentV1;

  readonly initialViewport:
    BrowserLivePreviewViewportV1;

  readonly initialQuality?:
    BrowserLivePreviewQualityV1;
}
```

Default:

```text
initialQuality omitted → "auto"
```

Use the exact actual Task 6 construction-input type name.

Do not duplicate Task 6 construction fields one by one if its public input type
can be embedded/reused.

---

# 11. Creation Result

Freeze:

```ts
type BrowserLivePreviewHostCreateResultV1 =
  | {
      readonly ok: true;
      readonly controller:
        BrowserLivePreviewHostControllerV1;
    }
  | {
      readonly ok: false;
      readonly diagnostic:
        BrowserLivePreviewDiagnosticV1;
    };
```

Creation failure returns no partially usable controller.

---

# 12. Host Commands

Task 7 controller exposes:

```text
play()
pause()
replay()
seek(timeMs)
setDocument(...)
setQuality(quality)
setViewportSize(viewport)
getSnapshot()
subscribe(listener)
dispose()
```

Playback/document commands delegate to owned Task 6.

Use the existing:

```text
BrowserLivePreviewCommandResultV1
```

for synchronous command acceptance/rejection.

Do NOT create structurally duplicate command-result types.

---

# B2 — TASK 7 ALWAYS OWNS TASK 6

# 13. Owned-Only Model

Task 7 ALWAYS creates and owns exactly ONE private Task 6 playback controller.

No borrowed mode.

No ownership flag.

No public mutable Task 6 handle.

---

# 14. Construction Sequence

Canonical high-level sequence:

```text
1. validate Task-7-owned synchronous construction input
2. inspect Task-7-owned required capability
3. resolve initial quality / Auto effective quality
4. create reduced-motion observation object/listener
5. create cadence-decorated Task 6 scheduler input
6. create exactly one Task 6 controller
7. create exactly one internal Task 6 subscription
8. build initial immutable Task 7 snapshot
9. return ok:true controller
```

If any pre-Task-6 Task 7 construction step fails:

```text
return ok:false
create no Task 6 controller
leave no Task 7 listener/subscription behind
```

If the actual frozen Task 6 constructor/factory can synchronously reject:

```text
propagate its safe diagnostic
cleanup Task-7-owned listener/state
return ok:false
```

Do not invent fallback construction.

---

# 15. One Internal Task 6 Subscription

Exactly one.

No duplicate Task 6 observer.

Every Task 6 snapshot publication is composed into Task 7's snapshot according
to B7.

---

# 16. Disposal Order

First `dispose()`:

```text
1. mark Task 7 terminal internally so re-entrant commands reject
2. disable/invalidate Task 7 cadence state
3. remove reduced-motion listener exactly once
4. unsubscribe Task 6 subscription exactly once
5. dispose owned Task 6 exactly once
6. read Task 6 final snapshot
7. publish exactly one final Task 7 snapshot if the composed public snapshot
   reference/fields changed
8. notify the subscriber batch
9. clear Task 7 subscribers
```

Repeated dispose:

```text
no new snapshot
no new notification
no duplicate cleanup
returns canonical idempotent success if dispose has a result
```

---

# 17. Post-Dispose Commands

All commands except repeated idempotent `dispose()`:

```text
ok:false
diagnostic.domain = disposed
```

No Task 6 call.

No quality mutation.

No viewport mutation.

No notification.

Final snapshot reference remains stable.

---

# B3 — QUALITY CADENCE SEAM

# 18. No Task 6 Public Contract Change

Task 6 public API remains frozen.

Task 7 integrates cadence by DECORATING the scheduler environment supplied to
the private Task 6 controller.

No new Task 6 public cadence hook.

No Task 6 source modification in this documentation task.

---

# 19. Cadence Scheduler Decorator

Task 7 wraps ONLY Task 6 scheduler RAF scheduling behavior.

Pass through unchanged:

```text
nowMonotonicMs
visibility state
visibility event timestamps
```

Wrap:

```text
requestAnimationFrame
cancelAnimationFrame
```

The wrapper may consume/skips underlying browser/fake RAF callbacks until the
current quality interval is eligible.

Task 6 receives only eligible continuous-playback RAF callbacks.

---

# 20. One Underlying RAF

Even when Low/Medium skips samples:

```text
at most one underlying RAF callback is outstanding
```

On a skipped native/fake RAF sample:

```text
do not invoke Task 6 callback
schedule one replacement underlying RAF
```

On eligible sample:

```text
invoke Task 6 callback once with the ORIGINAL current RAF timestamp
```

Task 6 then schedules its next RAF normally.

No setInterval.

No setTimeout playback loop.

No second frame queue.

---

# 21. Cadence State

Private Task 7 cadence state:

```text
lastContinuousSampleTimestampMs:
  number | null
```

Initial:

```text
null
```

Never public.

---

# 22. Eligibility Algorithm

High:

```text
every current eligible RAF passes
```

Low:

```text
interval = 1000 / 15
```

Medium:

```text
interval = 1000 / 30
```

For Low/Medium:

```text
last == null
→ eligible

otherwise:
delta =
  currentRafTimestamp
  - lastContinuousSampleTimestamp

eligible iff:
delta >= interval
```

Exact equality is ELIGIBLE.

If eligible:

```text
lastContinuousSampleTimestamp =
  currentRafTimestamp
```

If skipped:

```text
last remains unchanged
```

Fractional timestamps preserved.

---

# 23. Logical Time

Cadence changes sampling only.

Task 6 anchor clock remains authoritative.

Skipped quality samples DO NOT freeze or quantize logical time.

Next eligible Task 6 callback receives the current RAF timestamp and therefore
renders current logical time.

---

# 24. Static Invalidations Automatically Bypass Cadence

The decorator intercepts only Task 6 RAF callbacks.

Task 5/6 explicit/static render intents do NOT flow through the quality filter.

Therefore these remain immediate under all tiers:

```text
initial render
explicit seek
pause exact final frame
replay/start exact frame
play-from-ended time zero
visibility hidden capture
setDocument/replacement
resource replacement
logical dimension change
endpoint final frame
```

No special duplicate Task 7 render path is added.

---

# 25. Cadence Reset Rule

Set:

```text
lastContinuousSampleTimestampMs = null
```

when any of these occurs:

```text
Task 6 calls scheduler cancelAnimationFrame()
selectedQuality changes
effectiveQuality changes
Task 7 disposal
```

Because Task 6 already cancels/restarts RAF across:

```text
pause
replay
playing seek
visible→hidden
replacement start
render error
endpoint
dispose
```

the scheduler-decorator reset naturally covers those transitions.

Visibility resume / successful replacement resume / new play starts after a
cancelled sequence and therefore sees `last = null`.

---

# 26. Quality Change

`setQuality(...)` NEVER directly renders.

Never changes logical time.

Never compiles/resolves.

Never restarts playback.

If selected or effective quality actually changes:

```text
publish Task 7 snapshot
reset cadence history to null
```

Future RAF decisions use the new effective quality.

---

# 27. Same Quality Selection

For non-Auto:

```text
setQuality(currentSelectedQuality)
```

returns accepted success but:

```text
no snapshot publication
no cadence reset
no render
```

---

# 28. Explicit Auto Reselection

Every explicit:

```text
setQuality("auto")
```

re-reads current hardwareConcurrency.

If:

```text
selectedQuality already auto
AND
new effectiveQuality == old effectiveQuality
```

then:

```text
accepted no-op
no publication
no cadence reset
```

If effective quality changes:

```text
publish
reset cadence history
```

If selected quality changes to auto but effective tier equals previous tier:

```text
publish because selectedQuality changed
reset cadence history
```

---

# 29. Auto Mapping

Only valid POSITIVE INTEGER hardwareConcurrency values participate.

Canonical:

```text
1..4 → low
5..7 → medium
8+ → high

missing
inaccessible
throw
NaN
Infinity
-Infinity
0
negative
positive non-integer
→ medium
```

Do NOT floor/round.

Do NOT benchmark.

---

# B4 — REDUCED MOTION CONTRACT

# 30. Host Environment

Freeze equivalent testable environment:

```ts
interface BrowserLivePreviewHostEnvironmentV1 {
  getHardwareConcurrency():
    number | undefined;

  createReducedMotionQuery():
    BrowserLivePreviewReducedMotionQueryV1 | null;
}
```

Where:

```ts
interface BrowserLivePreviewReducedMotionQueryV1 {
  getPreference():
    BrowserLivePreviewReducedMotionPreferenceV1;

  subscribe(
    listener: (
      preference:
        BrowserLivePreviewReducedMotionPreferenceV1
    ) => void
  ): () => void;
}
```

Use repository naming style.

The query object represents exactly one live:

```text
(prefers-reduced-motion: reduce)
```

observation source.

---

# 31. Default Browser Adapter

If Task 7 exposes a browser adapter, it must use:

```text
window.matchMedia(
  "(prefers-reduced-motion: reduce)"
)
```

Initial:

```text
mql.matches
```

Changes:

```text
mql.addEventListener("change", ...)
mql.removeEventListener("change", ...)
```

Map:

```text
matches=true → reduce
matches=false → no-preference
```

Do not poll.

Do not use experimental `navigator.preferences`.

---

# 32. Missing Reduced-Motion Observation

If Task 7 cannot establish the required reduced-motion query + change
observation:

```text
hard Task-7 capability failure
```

Factory:

```text
ok:false
diagnostic.domain = capability
```

No Task 6 controller is created.

No silent no-preference fallback.

---

# 33. Initial Preference

Read exactly once during Task 7 construction after capability establishment.

Initial reduced motion NEVER autoplays.

Task 6 initial playback remains paused.

---

# 34. Change To Reduce

On a REAL preference transition:

```text
no-preference → reduce
```

First update Task 7 internal/public reduced-motion value.

If current Task 6 playback state is:

```text
playing
```

call canonical:

```text
Task6.pause()
```

exactly once.

Do not implement custom pause.

---

# 35. Pause Acceptance / Rejection Ordering

Preference change is real OS/browser state and is NOT rolled back if Task 6
pause rejects.

Canonical sequence:

```text
1. accept new preference = reduce
2. update internal reduced-motion value
3. if Task 6 is playing, call Task6.pause()
```

If pause returns `ok:true`:

```text
compose resulting Task 6 snapshot
publish one final Task 7 snapshot per synchronous re-entrant publication rules
```

If pause returns:

```text
ok:false / disposed
```

Task 7 immediately enters its terminal disposal path because its owned Task 6
is no longer usable.

Do NOT publish a second "pause failed" diagnostic.

Any other pause rejection is a lower-layer invariant violation:

```text
do not invent a public policy fallback;
report/fail tests as invariant violation
```

No raw error exposure.

---

# 36. Hidden + Playing Reduce

Task 6 pause while hidden is authoritative.

Result:

```text
playbackState = paused
```

therefore future visibility does not auto-resume.

No second Task 7 resume flag.

---

# 37. Reduce While Paused / Ended

Preference snapshot changes.

No Task 6 pause call needed.

No render solely due to preference change.

No autoplay.

---

# 38. Return To No-Preference

```text
reduce → no-preference
```

updates Task 7 preference state only.

No autoplay.

No implicit `play()`.

No render solely due to preference change.

---

# 39. Duplicate Preference Event

If query reports the same preference already stored:

```text
ignore as no-op
no Task 6 command
no snapshot publication
```

---

# 40. Explicit Commands While Reduce

User/controller explicit:

```text
play
replay
seek
```

remain allowed and delegate normally to Task 6.

Do not immediately auto-pause merely because current preference is already
`reduce`.

Only a TRANSITION into reduce triggers forced pause.

Do not modify Template Engine animation semantics.

---

# B5 — VIEWPORT / LOGICAL SIZE

# 41. Viewport Ownership

Task 7 viewport input is CALLER-OWNED and explicit.

No ResizeObserver.

No window resize listener.

No DOM measurement in Task 7 core.

Task 8 later supplies actual web-container measurements.

---

# 42. Initial Viewport

Construction REQUIRES:

```text
initialViewport
```

Both values must be finite.

Finite zero/negative values are allowed and produce zero display size.

Non-finite initial viewport:

```text
factory ok:false
domain = controller_input
code = invalid_viewport
```

No Task 6 controller created.

---

# 43. Viewport Command

Freeze:

```text
setViewportSize(
  viewport: BrowserLivePreviewViewportV1
): BrowserLivePreviewCommandResultV1
```

Post-dispose:

```text
disposed rejection
```

Non-finite:

```text
controller_input rejection
```

Finite:

```text
accepted
```

---

# 44. Invalid Viewport Diagnostic

Freeze deterministic diagnostic:

```text
domain = controller_input
code = "invalid_viewport"
```

Validate:

```text
width first
then height
```

Path:

```text
["viewport", "width"]
or
["viewport", "height"]
```

Message is stable/sanitized and states the selected dimension must be finite.

Do not expose raw JS errors.

---

# 45. Same Viewport

Exact numeric equality of width + height:

```text
accepted no-op
no snapshot publication
no render
```

---

# 46. Authoritative Logical Size

Task 7 presentation logical dimensions come ONLY from:

```text
playbackSnapshot.renderSnapshot
  .lastRenderedFrame
  ?.receipt.width / height
```

Do NOT read:

```text
target.canvas.width/height
template dimensions directly
compiled Engine internals
Scene Graph internals
```

Reason:

```text
lastRenderedFrame receipt is the canonical metadata for the frame Task 5 knows
to be successfully committed/visible.
```

---

# 47. Before First Successful Frame

If:

```text
lastRenderedFrame == null
```

presentation:

```text
logicalWidth = null
logicalHeight = null
displayWidth = 0
displayHeight = 0
scale = 0
```

even if the backing Canvas already has nonzero dimensions.

Do not claim successful content size before a successful frame receipt.

---

# 48. Last-Good Previous Revision

If Task 5 retains a last-rendered frame from an older document revision while a
new revision updates:

```text
Task 7 continues using that frame's receipt dimensions
```

because it is still the canonical visible last-good frame.

---

# 49. Backing Resize / Cleared Frame

Task 5 already clears:

```text
lastRenderedFrame = null
```

when its backing resize semantics mean old visible frame metadata no longer
applies.

Task 7 therefore automatically falls to zero presentation until next successful
frame.

No Canvas inspection required.

---

# 50. Contain Math

Reuse:

```text
resolveBrowserContainSizeV1
```

Do not duplicate.

For positive viewport + valid logical size:

```text
scale =
min(
  viewportWidth / logicalWidth,
  viewportHeight / logicalHeight
)

displayWidth = logicalWidth * scale
displayHeight = logicalHeight * scale
```

Centered by presentation consumer.

No crop.

No stretch.

---

# 51. Finite Nonpositive Viewport

If:

```text
viewportWidth <= 0
OR
viewportHeight <= 0
```

presentation:

```text
displayWidth = 0
displayHeight = 0
scale = 0
```

No error.

No render.

No backing mutation.

Logical dimensions may remain exposed from lastRenderedFrame.

---

# 52. Pure Viewport Change

Never:

```text
compile
resolve
render
change Task 6 logical time
change Canvas backing
touch DPR
```

Only Task 7 presentation snapshot changes.

---

# 53. Logical Size Change

When owned Task 6 publishes a playback snapshot whose canonical
`lastRenderedFrame.receipt` dimensions change:

```text
recompute presentation contain sizing
```

No extra render.

---

# B6 — CAPABILITY OWNERSHIP / PUBLICATION

# 54. No Duplicate Lower-Layer Probing

Task 7 MUST NOT re-probe completed lower-layer capabilities already owned by:

```text
Task 3 / Task 5 / Task 6
```

Specifically Task 7 does NOT independently revalidate:

```text
AbortController
Intl.Segmenter
Scene Renderer filter/text/path semantics
Task 6 RAF time-origin invariants
Task 6 visibility event-time invariants
```

Those failures remain in their established lower-layer diagnostic channels.

---

# 55. Task-7-Owned Required Capability

Task 7 owns only NEW capability needed by Task 7 policy:

```text
reduced-motion query + live change observation
```

This is required.

Failure is synchronous Task 7 factory failure:

```text
domain = capability
```

before Task 6 creation.

---

# 56. hardwareConcurrency

Optional.

Missing/inaccessible/invalid:

```text
effective quality = medium
```

Never a capability error.

---

# 57. Existing Canvas Capability

Task 7 does NOT introduce a second Canvas capability state.

Canvas capability remains owned by the existing Canvas/Task 5/6 construction
path.

Any existing canonical Canvas capability failure propagates through its already
established safe lower-layer diagnostic/result path.

Task 7 only COMPOSES that nested state if a Task 6 controller exists.

Do not map the same Canvas error twice.

---

# 58. Capability Creation Ordering

Task 7-owned synchronous preflight order:

```text
1. validate initial viewport
2. establish reduced-motion query + live-observation capability
3. read initial reduced-motion preference
4. read/normalize hardwareConcurrency
5. construct cadence decorator
6. create Task 6
```

If step 1 fails:

```text
controller_input
```

If step 2/3 fails:

```text
capability
```

Cleanup anything already acquired.

No Task 6 on Task-7-owned failure.

---

# 59. Capability Diagnostic Safety

Task-7 capability diagnostics are sanitized.

No raw:

```text
MediaQueryList
Window
Navigator
DOMException
Error stack
event listener object
```

---

# B7 — OBSERVATION / EVENT MATRIX

# 60. Snapshot Referential Stability

Task 7 current snapshot object reference remains identical until one public
field changes:

```text
selectedQuality
effectiveQuality
reducedMotion
presentation values
playbackSnapshot reference
```

No publication for internal cadence timestamp change alone.

---

# 61. Task 6 Nested Publication

On Task 6 snapshot callback:

```text
read new Task 6 snapshot
recompute logical size + presentation
compose candidate Task 7 snapshot
publish ONCE only if public Task 7 snapshot changes
```

Task 6 may publish synchronously during a Task 7 command.

Task 7 must handle nested publication deterministically.

---

# 62. Command Publication Rule

For Task 7 commands forwarding to Task 6:

```text
Task 6 synchronous publication may occur before the command returns
```

Task 7 must not publish a duplicate second snapshot merely because the wrapper
command then returns.

Compose actual latest Task 6 reference once per observable change.

---

# 63. Subscriber Model

Same external-store discipline as Task 5/6:

```text
subscribe(listener) → idempotent unsubscribe
no immediate callback
snapshot published before notification
listener insertion order
listener exceptions isolated
stable listener batch per publication
re-entrant commands allowed
```

No React.

---

# 64. Re-Entrant Newest Command

If listener A issues another Task 7 command during notification:

```text
the nested command executes against current already-published state
```

Any resulting snapshot gets its own later/nested publication batch.

The original notification batch continues deterministically.

Do not rollback.

Do not duplicate listener calls inside one publication.

---

# 65. Same Quality Matrix

```text
same low/medium/high
→ accepted
→ no public change
→ no notify
→ no cadence reset

same auto + same re-resolved effective
→ accepted
→ no public change
→ no notify
→ no cadence reset

auto reselection + changed effective
→ publish once
→ cadence reset
```

---

# 66. Viewport Matrix

```text
same finite viewport
→ accepted no-op

different finite viewport
→ accepted
→ recompute presentation
→ publish only if snapshot changes

finite nonpositive
→ accepted
→ zero display
→ publish if values changed

nonfinite
→ synchronous rejection
→ no snapshot change
→ no notification
```

---

# 67. Reduced-Motion Matrix

```text
duplicate preference event
→ no-op

no-preference→reduce + playing
→ update pref + Task6.pause
→ compose synchronous Task6 publication
→ final observable snapshot(s) only as required by actual ordered changes

no-preference→reduce + paused/ended
→ preference change only

reduce→no-preference
→ preference change only
→ no autoplay
```

Document exact synchronous publication order in LIVE_PREVIEW.

---

# 68. Capability Matrix

Task 7 creation:

```text
invalid initial viewport
→ no controller / controller_input

no reduced-motion live observation
→ no controller / capability

invalid hardwareConcurrency only
→ controller / medium

lower-layer Task6/Task5 runtime error after creation
→ nested playback/render snapshot
→ no duplicate Task7 diagnostic
```

---

# 69. Dispose Matrix

First dispose:

```text
terminal internal flag
remove Task7 listener
unsubscribe Task6
dispose Task6
compose final Task6 snapshot
publish at most one final Task7 snapshot
notify once
clear listeners
```

After dispose:

```text
all commands reject disposed
subscribe() returns no-op unsubscribe and does not notify
getSnapshot() returns stable terminal snapshot
repeated dispose does not republish
```

---

# 70. Full Event Audit

Before marking this documentation freeze complete, audit EVERY event:

```text
CONSTRUCT
SET_QUALITY_AUTO
SET_QUALITY_LOW
SET_QUALITY_MEDIUM
SET_QUALITY_HIGH
RESELECT_AUTO
PLAY
PAUSE
REPLAY
SEEK
SET_DOCUMENT
SET_VIEWPORT_SAME
SET_VIEWPORT_POSITIVE
SET_VIEWPORT_NONPOSITIVE
SET_VIEWPORT_NONFINITE
TASK6_SNAPSHOT_UPDATE
REDUCED_MOTION_REDUCE
REDUCED_MOTION_NO_PREFERENCE
DUPLICATE_REDUCED_MOTION_EVENT
DISPOSE
REPEATED_DISPOSE
POST_DISPOSE_COMMAND
```

Across relevant:

```text
playback paused/playing/ended
visibility visible/hidden
render updating/ready/error/disposed
selected/effective quality states
reduced-motion states
viewport state
```

Do not stop on first new ambiguity.

Collect ALL remaining blockers.

---

# 71. Cadence Reset Audit

Explicitly verify reset/preserve behavior for:

| Event | Cadence history |
|---|---|
| construction | null |
| first play | null |
| Task6 cancelAnimationFrame | reset null |
| pause | reset via Task6 cancel |
| replay | reset via Task6 cancel/restart |
| playing seek | reset via Task6 cancel/restart |
| visible→hidden | reset via Task6 cancel |
| hidden→visible | remains null until first eligible RAF |
| replacement start | reset via Task6 cancel |
| replacement resume | null |
| render error | reset via Task6 cancel |
| endpoint | reset via Task6 cancel/end |
| selected quality changes | reset |
| effective quality changes | reset |
| same quality no-op | preserve |
| same Auto/effective no-op | preserve |
| reduced-motion forced pause | reset via Task6 pause/cancel |
| explicit play after reduce | null |
| dispose | reset/terminal |

No cell may remain implementation-defined.

---

# 72. Static Invalidation Audit

Verify every static Task 5/6 render intent bypasses cadence solely because it
does not flow through the RAF decorator.

Do NOT create explicit Task 7 render calls to "force bypass".

This is critical to avoid duplicate renders.

---

# 73. Logical-Size Audit

Verify all presentation sizing comes from:

```text
lastRenderedFrame.receipt
```

only.

Audit:

```text
before first success
same document render
old last-good during new revision updating
backing resize clears lastRenderedFrame
new successful dimensions
render error preserving last good
disposed final snapshot
```

---

# 74. Browser Adapter Audit

If a browser HostEnvironment adapter is implemented later, canonical:

```text
hardwareConcurrency read from same browser realm's navigator
reduced motion from same realm's window.matchMedia
one MediaQueryList instance per Task 7 controller
change event-driven
```

No polling.

No experimental preference API.

---

# 75. Task Ownership Audit

Confirm:

```text
Task 6:
playback / RAF / clock / visibility

Task 7:
cadence decorator / quality / reduced motion / viewport / new Task7 capability

Task 8:
React/Next/container measurement integration
```

Task 8 may use ResizeObserver or DOM layout integration later.

Task 7 core remains explicit-viewport and framework-independent.

---

# 76. Public Export Audit

Future Task 7 implementation may export ONLY minimum:

```text
BrowserLivePreviewHostControllerV1
BrowserLivePreviewHostControllerInputV1
BrowserLivePreviewHostSnapshotV1
BrowserLivePreviewHostCreateResultV1
BrowserLivePreviewQualityV1
BrowserLivePreviewEffectiveQualityV1
BrowserLivePreviewReducedMotionPreferenceV1
BrowserLivePreviewViewportV1
BrowserLivePreviewPresentationV1
BrowserLivePreviewHostEnvironmentV1
BrowserLivePreviewReducedMotionQueryV1
createBrowserLivePreviewHostControllerV1
```

Plus a browser environment adapter only if LIVE_PREVIEW explicitly freezes one.

Do not export:

```text
Task 6 private controller
cadence last-sample timestamp
wrapped RAF handle internals
MediaQueryList
hardwareConcurrency cache internals
listener collections
```

---

# 77. Documentation Synchronization

Update:

```text
docs/architecture/LIVE_PREVIEW.md
docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md
docs/plans/PHASE_4_PREVIEW_DOCUMENTATION_REVIEW.md
docs/plans/CURRENT_STATE.md
docs/tasks/phase-4/PHASE_4_TASK_7_PREVIEW_QUALITY_CAPABILITY_VIEWPORT.md
```

Update `docs/index.md` only if references/status require it.

Append review amendments.

Do NOT erase historical review findings.

---

# 78. Phase 4 Plan Status

Record:

```text
Task 7 full preflight found B1–B7 together.
B1–B7 canonical documentation contracts resolved.
Task 7 remains incomplete.
Implementation may be re-run only after second full contract-freeze PASS.
Task 8 remains not started.
```

---

# 79. CURRENT_STATE

Record:

```text
Phase 4 Task 7 first full audit found seven documentation/public-contract
blocker groups.

A final documentation-only contract freeze resolved:
- exact Task 7 public API
- owned Task 6 model
- scheduler-decorator cadence seam
- reduced-motion environment/policy
- explicit viewport + receipt-owned logical dimensions
- Task-7 capability ownership
- observation/event matrices

Task 7 remains incomplete.
Next action: re-run Task 7 implementation after final freeze PASS.
Task 8 not started.
```

---

# 80. No Production Changes

This task MUST NOT change:

```text
packages/*/src/*
packages/*/test/*
apps/*
package.json
pnpm-lock.yaml
migrations
```

Documentation only.

---

# 81. Web-Standards Verification

Verify against current authoritative/MDN-compatible browser behavior:

```text
matchMedia returns MediaQueryList
MediaQueryList.matches is immediate state
MediaQueryList change is event-driven observation
hardwareConcurrency is a browser-reported logical-processor hint
Canvas CSS presentation sizing is distinct from drawing-buffer size
```

Do not copy large external text.

Record only concise verification in the completion report.

---

# 82. SECOND FULL PASS — REQUIRED

After edits, perform a completely new audit.

Answer:

```text
Can Task 7 now be implemented without choosing ANY undocumented behavior?
```

Second pass must include:

```text
B1 public API
B2 ownership/disposal
B3 cadence seam/reset
B4 reduced motion
B5 viewport/logical size
B6 capability
B7 observation
web API assumptions
Task 6 integration
Task 8 boundary
public exports
acceptance tests
```

If ANY blocker remains:

```text
FAIL
list ALL blockers together
do not implement
```

If none:

```text
PASS — Task 7 implementation contract is fully frozen.
```

Do NOT mark Task 7 Complete.

---

# 83. Documentation Gates

Run:

```text
pnpm format:check
pnpm lint
pnpm security:secrets
docs/index AVAILABLE-target consistency
local documentation-link consistency
canonical Task 7 filename audit
```

Run any repository-native docs consistency gate.

---

# Completion Gate

Complete only if:

```text
[ ] B1–B7 independently re-verified
[ ] exact Task7 controller/factory names frozen
[ ] exact create-result frozen
[ ] exact snapshot frozen
[ ] quality/effective quality types frozen
[ ] reduced-motion type frozen
[ ] viewport/presentation types frozen
[ ] Task7 commands frozen
[ ] Task7 owns exactly one Task6
[ ] borrowed Task6 mode forbidden
[ ] construction order exact
[ ] disposal order exact
[ ] post-dispose exact
[ ] no Task6 public change required for cadence
[ ] scheduler decorator seam exact
[ ] one underlying RAF max
[ ] low/medium/high eligibility exact
[ ] equality uses delta >= interval
[ ] logical time not quantized
[ ] static invalidations bypass decorator
[ ] reset matrix complete
[ ] same-quality no-op exact
[ ] Auto reselection exact
[ ] Auto mapping includes non-integer→medium
[ ] reduced-motion environment exact
[ ] MQL event-driven, no polling
[ ] missing MQL observation hard capability failure
[ ] change-to-reduce ordering exact
[ ] pause rejection behavior exact
[ ] hidden reduce cancels resume through Task6 pause
[ ] no-preference no autoplay
[ ] explicit play/replay/seek allowed under reduce
[ ] viewport is explicit caller-owned input
[ ] no ResizeObserver in Task7
[ ] initial viewport exact
[ ] invalid_viewport code/path exact
[ ] logical size only from lastRenderedFrame receipt
[ ] no-frame presentation zero exact
[ ] old last-good size behavior exact
[ ] contain helper reused
[ ] pure viewport resize no render/backing change
[ ] Task7 required capability scope exact
[ ] no duplicate lower-layer probing
[ ] hardwareConcurrency optional
[ ] capability creation ordering exact
[ ] snapshot referential stability exact
[ ] Task6 nested publication exact
[ ] same-quality/viewport/duplicate-MQL no-op publication exact
[ ] listener/re-entry model exact
[ ] dispose terminal publication exact
[ ] full event audit completed
[ ] cadence reset audit completed
[ ] static invalidation audit completed
[ ] logical-size audit completed
[ ] task ownership audit completed
[ ] public export audit completed
[ ] web standards verified
[ ] LIVE_PREVIEW synchronized
[ ] Phase4 plan synchronized
[ ] review amendment added
[ ] Task7 instruction synchronized
[ ] CURRENT_STATE synchronized
[ ] second full pass completed
[ ] no implementation-significant ambiguity remains
[ ] docs gates pass
[ ] no production/test/manifest/lockfile changes
[ ] Task7 remains incomplete
[ ] Task8 remains not started
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

## Preflight Re-Verification

Confirm B1–B7.

## Public API Freeze

Report exact controller/factory/input/create-result/snapshot/types/commands.

## Task 6 Ownership / Disposal

## Cadence Integration

Report:

- scheduler-decoration seam
- Low/Medium/High algorithm
- `delta >= interval`
- reset matrix
- quality-change behavior
- static-invalidation bypass
- no Task 6 public change.

## Reduced Motion

Report environment, query capability, state type, listener lifecycle,
change-to-reduce ordering, Task6 pause rejection and explicit command behavior.

## Viewport / Presentation

Report explicit viewport ownership, invalid mapping, authoritative logical-size
source, contain helper, zero behavior and no Canvas/DPR mutation.

## Capability Contract

Report Task-7-owned required capability vs lower-layer capabilities, creation
order and hardwareConcurrency optional behavior.

## Observation Matrix

Report same-quality, Auto reselection, same viewport, duplicate preference,
nested Task6 publication, re-entry and terminal disposal behavior.

## Web-Standards Verification

Report concise verification of matchMedia/MQL, hardwareConcurrency and Canvas
presentation sizing.

## Full Event / Reset / Logical-Size Audits

Report results.

## Public Export Audit

## Frozen Contracts

Confirm completed lower layers unchanged.

## Code / Dependencies

State exactly:

```text
No production code, tests, dependencies, manifests, lockfiles or migrations were changed.
```

## Documentation Status

## Gates

## Second Full Pass

Use exactly one:

**PASS — Task 7 implementation contract is fully frozen.**

or:

**FAIL — Task 7 implementation contract still has blockers.**

If FAIL, list ALL blockers together.

## Final Decision

Use exactly one:

**Phase 4 Task 7 final contract freeze passed. Re-run Task 7 implementation.**

or:

**Phase 4 Task 7 final contract freeze failed. Do not implement Task 7 yet.**

Do not implement Task 7 automatically.

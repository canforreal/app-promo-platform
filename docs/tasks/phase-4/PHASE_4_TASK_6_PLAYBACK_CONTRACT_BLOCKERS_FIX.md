# Codex Task — Phase 4 Task 6 Playback Contract Blockers Fix
## Playback Snapshot, Hidden Intents, Render Errors, Document Replacement, Ownership & Reduced-Motion Boundary

Phase 4 Task 6 mandatory preflight correctly stopped before implementation.

No production code was changed.

Verified blockers:

```text
B1 — playback state / visibility / observation contract is ambiguous.
B2 — hidden explicit-intent rendering policy is ambiguous.
B3 — current Task 5 render error while playing has no canonical scheduler policy.
B4 — document replacement while playing has no canonical playback/anchor policy.
B5 — Task 6 ownership of the Task 5 controller is ambiguous.
B6 — reduced-motion ownership conflicts across Phase 4 canonical documents.
```

This task resolves ONLY B1–B6.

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

Task 5 remains frozen and complete.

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
11. all current Task 5 Browser Live Preview public controller contracts
12. all current Task 5 controller tests relevant to command/snapshot/disposal
13. canonical Task 6 file:
    `docs/tasks/phase-4/PHASE_4_TASK_6_VISUAL_PLAYBACK_SCHEDULER_INTERACTION_LIFECYCLE.md`

Do not load unrelated Task 7/8 implementation areas.

---

# 0. Mandatory Preflight

Independently re-verify B1–B6.

If any active canonical document already contains a non-conflicting exact rule:

```text
preserve it;
do not create a competing rule.
```

If any decision below directly conflicts with a frozen completed Task 5 public
contract:

```text
STOP.
Report the exact conflict.
Do not modify Task 5 code/contracts in this documentation fix.
```

---

# Files This Fix May Change

Synchronize only the minimum relevant documentation:

```text
docs/architecture/LIVE_PREVIEW.md
docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md
docs/plans/PHASE_4_PREVIEW_DOCUMENTATION_REVIEW.md
docs/plans/CURRENT_STATE.md
docs/tasks/phase-4/PHASE_4_TASK_6_VISUAL_PLAYBACK_SCHEDULER_INTERACTION_LIFECYCLE.md
```

If `docs/index.md` contains ownership/status wording that becomes stale, update
only those references.

Do NOT modify:

```text
packages/*
apps/*
package.json
pnpm-lock.yaml
migrations
```

---

# B1 — PLAYBACK STATE + OBSERVATION CONTRACT

# 1. Public Playback State

The public Task 6 playback state union is EXACTLY:

```ts
type BrowserLivePreviewPlaybackStateV1 =
  | "paused"
  | "playing"
  | "ended";
```

Do NOT add:

```text
visibility_suspended
```

to this union.

---

# 2. Visibility Is Orthogonal

Visibility is a separate public axis:

```ts
type BrowserLivePreviewVisibilityStateV1 =
  | "visible"
  | "hidden";
```

Meaning:

```text
playbackState = playing
visibilityState = hidden
```

means:

> Play intent is still active, but continuous logical-time progression is
> suspended because the document is hidden.

This combination is the canonical replacement for a fourth
`visibility_suspended` playback state.

---

# 3. Task 6 Snapshot

Define one canonical immutable Task 6 snapshot equivalent to:

```ts
interface BrowserLivePreviewPlaybackSnapshotV1 {
  readonly playbackState: BrowserLivePreviewPlaybackStateV1;
  readonly visibilityState: BrowserLivePreviewVisibilityStateV1;
  readonly renderSnapshot: BrowserLivePreviewRenderSnapshotV1;
}
```

Use the exact current Task 5 snapshot type name.

Do NOT duplicate these Task 5 fields at the Task 6 top level:

```text
documentRevision
intendedTimeMs
totalDurationMs
lastRenderedFrame
diagnostic
```

They remain authoritative inside:

```text
renderSnapshot
```

---

# 4. Current Logical Time Source

The canonical current logical-time intent is:

```text
snapshot.renderSnapshot.intendedTimeMs
```

Task 6 does NOT add a competing `currentTimeMs`.

---

# 5. Duration Source

The canonical current duration is:

```text
snapshot.renderSnapshot.totalDurationMs
```

Task 6 does not recalculate duration.

---

# 6. Snapshot Publication

Task 6 publishes a new snapshot when ANY of these observable references/values
change:

```text
playbackState
visibilityState
Task 5 renderSnapshot object reference
```

No other internal scheduler event requires publication.

---

# 7. Referential Stability

`getSnapshot()` returns the same Task 6 snapshot object until one of the three
observable components in Section 6 changes.

Then:

```text
create new immutable Task 6 snapshot
publish it
notify subscribers
```

No fresh allocation per `getSnapshot()` call.

---

# 8. Task 5 Observation Composition

Task 6 owns exactly ONE subscription to its private Task 5 controller.

When Task 5 publishes a new render snapshot reference:

```text
Task 6 replaces renderSnapshot in its own snapshot
```

and publishes once if the Task 6 public snapshot changed.

No duplicate Task 5 subscription.

---

# 9. Task 6 Subscription Semantics

Reuse the Task 5 external-store discipline:

```text
subscribe(listener) → idempotent unsubscribe
no immediate listener invocation
publish snapshot before notifying
listener insertion order
listener exceptions isolated
re-entrant commands allowed
```

No React hook.

---

# 10. Initial Task 6 Snapshot

After Task 6 construction:

```text
playbackState = paused
visibilityState = current environment visibility
renderSnapshot = Task 5 controller's current snapshot
```

Autoplay remains off.

Task 6 MUST NOT create a duplicate time-zero render solely during wrapping.

---

# B2 — HIDDEN EXPLICIT INTENT POLICY

# 11. Core Hidden Rule

Hidden visibility suspends ONLY continuous RAF progression.

It does NOT block explicit static user/controller intents.

Canonical:

```text
hidden
→ no continuous RAF progression
→ no hidden wall-clock catch-up
→ explicit seek/replay/play-from-ended/setDocument static invalidations execute
   immediately through Task 5
```

There is NO hidden deferred-render queue in Task 6.

---

# 12. Why No Hidden Deferred Queue

Task 5 already owns:

```text
one active render
one newest pending render intent
```

Task 6 MUST NOT create a second render-intent queue merely because the page is
hidden.

Explicit hidden commands use Task 5 backpressure exactly as visible commands do.

---

# 13. Hidden Seek While Paused

```text
visibilityState = hidden
playbackState = paused
seek(t below endpoint)
```

Canonical:

```text
Task 5 exact render intent is issued immediately
playbackState remains paused
visibilityState remains hidden
```

---

# 14. Hidden Seek While Playing

```text
visibilityState = hidden
playbackState = playing
seek(t below endpoint)
```

Canonical:

```text
Task 5 exact render intent is issued immediately
playbackState remains playing
no RAF runs while hidden
visible resume later uses a fresh anchor from the current Task 5 intendedTimeMs
```

---

# 15. Hidden Seek To Endpoint

For paused OR playing:

```text
seek(exact endpoint)
→ issue exact endpoint render immediately
→ playbackState = ended
→ visibilityState remains hidden
→ no auto-resume when visible
```

---

# 16. Hidden Replay

```text
replay()
→ issue exact time-0 render immediately
→ playbackState = playing
→ visibilityState remains hidden
→ no RAF while hidden
→ visible resume later creates a fresh anchor from time 0/current Task 5 intent
```

---

# 17. Hidden Play From Paused

```text
play()
→ playbackState = playing
→ no continuous RAF while hidden
→ no mandatory duplicate static render if current Task 5 intended frame is
   already the correct current position
```

Visible transition later starts with a fresh anchor.

---

# 18. Hidden Play From Ended

Canonical play-from-ended semantics still apply:

```text
→ issue exact time-0 render immediately
→ playbackState = playing
→ no RAF until visible
```

---

# 19. Hidden Pause

```text
pause()
→ playbackState = paused
→ no future auto-resume on visibility change
```

Use current exact Task 5 intended time.

If canonical pause requires an exact static render at the captured/current time,
issue it immediately through Task 5.

---

# 20. Hidden setDocument

`setDocument(...)` is forwarded to Task 5 immediately.

Do NOT defer document replacement until visible.

Task 5 remains authoritative for:

```text
documentRevision
compiled-cache invalidation
duration discovery
preserve + clamp of intendedTimeMs
render orchestration
```

Task 6 only applies the playback policy defined under B4.

---

# B3 — CURRENT RENDER ERROR WHILE PLAYING

# 21. Current Async Task 5 Error

If Task 5 publishes for the CURRENT document/intent:

```text
renderSnapshot.status = error
```

while:

```text
playbackState = playing
```

Task 6 canonical behavior is:

```text
cancel outstanding RAF
invalidate old playback anchor/generation
playbackState = paused
do not automatically retry
do not issue a duplicate render solely because the error occurred
```

---

# 22. Error Diagnostic Ownership

The error diagnostic remains in:

```text
renderSnapshot.diagnostic
```

Task 6 does NOT duplicate it into a separate playback diagnostic.

Task 6 state change to `paused` is behavioral only.

---

# 23. No Automatic Retry Loop

After a current Task 5 error:

```text
no automatic RAF retry
no timeout retry
no automatic replay
no automatic document recompile
```

Recovery requires a later accepted command such as:

```text
play
replay
seek
setDocument
```

subject to normal Task 5 command acceptance.

---

# 24. Stale Task 5 Error

Task 5 already suppresses stale generation errors.

Task 6 reacts only to a Task 5 snapshot that actually becomes current.

No extra stale-error system is needed.

---

# 25. Error While Hidden + Playing

If:

```text
playbackState = playing
visibilityState = hidden
Task 5 current renderSnapshot becomes error
```

then:

```text
playbackState = paused
visibilityState = hidden
```

Therefore becoming visible does NOT auto-resume.

---

# 26. Task 5 Disposed Snapshot

If Task 5 becomes:

```text
renderSnapshot.status = disposed
```

Task 6 must transition to its own terminal disposal path according to its
ownership contract.

Do not treat Task 5 disposed as an ordinary recoverable render error.

---

# B4 — DOCUMENT REPLACEMENT DURING PLAYBACK

# 27. Replacement Principle

Task 5 owns document replacement.

Task 6 owns whether a prior PLAY intent survives the replacement.

Canonical policy:

```text
preserve play intent across a successful document replacement
```

unless the new normalized time becomes the new exact endpoint or the new
accepted intent fails.

---

# 28. Visible Replacement While Playing

When:

```text
playbackState = playing
visibilityState = visible
setDocument(newDocument)
```

Task 6 MUST:

```text
1. cancel current RAF
2. invalidate current playback anchor
3. remember that play intent was active
4. forward setDocument immediately to Task 5
5. wait for the new Task 5 revision to establish canonical duration/time
6. do not run continuous RAF while the new revision is updating
```

---

# 29. Successful Replacement Below Endpoint

For the NEW document revision, once Task 5 has canonical:

```text
totalDurationMs != null
intendedTimeMs < totalDurationMs
```

and the current replacement render succeeds:

```text
playbackState remains/becomes playing
create fresh playback anchor from new intendedTimeMs
resume RAF only if visibilityState = visible
```

Do not reuse the old document anchor.

---

# 30. Replacement Clamped To Endpoint

If Task 5 preserves/clamps the old intended time and the NEW revision results in:

```text
intendedTimeMs == totalDurationMs
```

then:

```text
playbackState = ended
no RAF
no auto-resume
```

This is true even if the old document was playing.

---

# 31. Replacement Compile / Resolve / Render Error

If the NEW current Task 5 revision ends in:

```text
status = error
```

then B3 applies:

```text
playbackState = paused
no automatic retry
```

Old document play intent does not survive a failed current replacement.

---

# 32. Replacement While Paused

```text
old playbackState = paused
```

After replacement:

```text
if new intendedTimeMs == new totalDurationMs
→ ended

else
→ paused
```

Never auto-play.

---

# 33. Replacement While Ended

Old `ended` does not force new document to remain ended.

After Task 5 obtains the NEW duration:

```text
if new intendedTimeMs == new totalDurationMs
→ ended

else
→ paused
```

Do NOT transition to playing because old state was ended.

---

# 34. Hidden Replacement While Playing

When hidden + playing:

```text
cancelled RAF is already absent
preserve play intent
forward setDocument immediately to Task 5
```

After successful new revision:

```text
if normalized intendedTimeMs == new endpoint
→ ended

else
→ playing
```

Still no RAF while hidden.

When visible later:

```text
playing
→ fresh anchor
→ resume
```

No hidden catch-up.

---

# 35. Hidden Replacement While Paused / Ended

Use the same state recomputation as Sections 32–33.

No auto-resume is created.

---

# 36. Replacement Does Not Reuse Old Anchor

Every successful document revision that continues playing requires a fresh
anchor based on:

```text
new Task 5 intendedTimeMs
```

Old wall-clock anchor is permanently invalid.

---

# B5 — TASK 5 OWNERSHIP

# 37. Single Canonical Ownership Model

Task 6 ALWAYS OWNS its Task 5 render controller.

No borrowed mode.

No ownership flag.

No dual behavior.

---

# 38. Task 6 Factory Construction

Task 6 factory receives the canonical Task 5 controller construction inputs
rather than an externally owned live Task 5 controller instance.

Conceptually:

```ts
createBrowserLivePreviewPlaybackControllerV1({
  ...task5ControllerConstructionInputs,
  schedulerEnvironment
})
```

Task 6 internally creates exactly ONE Task 5 controller using the completed
Task 5 factory.

Use existing Task 5 option/input types where possible rather than duplicating
their field definitions.

---

# 39. No Duplicate Initial Render

Task 6 creates Task 5 exactly once.

Task 5 performs its existing initial time-zero render.

Task 6 wrapping/construction MUST NOT request another initial render.

---

# 40. Private Task 5 Instance

The internally created Task 5 controller is not exposed as a mutable public
controller handle.

Task 6 exposes:

```text
Task 6 commands
Task 6 snapshot
Task 6 subscription
```

The Task 5 snapshot is observable only through:

```text
Task 6 snapshot.renderSnapshot
```

unless an already-canonical read-only helper exists.

---

# 41. Task 6 Disposal

First Task 6 `dispose()` MUST:

```text
cancel RAF
remove visibility listener
unsubscribe internal Task 5 subscription
clear Task 6 subscribers according to canonical disposal semantics
dispose owned Task 5 controller exactly once
publish terminal Task 6 disposal state according to canonical Task 6 contract
```

There is no "leave borrowed Task 5 alive" branch.

---

# 42. Repeated Dispose

No second Task 5 dispose side effect.

No duplicate visibility cleanup.

No duplicate RAF cleanup/publication.

---

# B6 — REDUCED-MOTION OWNERSHIP

# 43. Canonical Owner

Reduced-motion detection and policy belong to:

```text
Phase 4 Task 7 — Preview Quality, Capability & Viewport Behavior
```

NOT Task 6.

---

# 44. Task 6 Must Not Detect Reduced Motion

Task 6 production source MUST NOT own/query:

```text
matchMedia
prefers-reduced-motion
reduced-motion change listener
```

unless these are introduced later by Task 7 integration.

---

# 45. Task 6 Provides Reusable Playback Commands

Task 7 may later enforce reduced-motion behavior by invoking canonical Task 6
commands/policy entry points.

Task 6 does not need reduced-motion-specific API names.

At minimum existing canonical:

```text
pause()
play()
replay()
seek(...)
```

must remain sufficient for Task 7 orchestration.

---

# 46. Required Ownership Synchronization

Synchronize these sources to Task 7 ownership:

```text
docs/architecture/LIVE_PREVIEW.md
docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md
docs/plans/PHASE_4_PREVIEW_DOCUMENTATION_REVIEW.md
canonical Task 6 instruction
CURRENT_STATE if it mentions ownership
```

For the independent review document:

```text
preserve historical review findings
append/record a Phase 4 ownership amendment
do not rewrite history as though the earlier wording never existed
```

---

# 47. Existing Reduced-Motion Semantics Remain Frozen

This fix changes OWNER/TASK placement only.

Do NOT change the already-approved product behavior itself.

The future Task 7 must still honor canonical behavior such as:

```text
reduced motion changes host autoplay/scheduling policy only
explicit user play/replay/seek may still request full-animation exact frames
preference becoming reduce while playing causes canonical pause
returning to no-preference does not autoplay
hidden auto-resume must remain cancelled when reduced-motion policy pauses
```

If active canonical docs contain these semantics, preserve them verbatim in
meaning.

Do NOT implement them now.

---

# VISIBILITY SCHEDULER CLARIFICATIONS

# 48. Hidden Transition While Playing

When visibility changes:

```text
visible → hidden
```

and:

```text
playbackState = playing
```

Task 6:

```text
captures exact anchored logical time
cancels outstanding RAF
invalidates old anchor generation
sets visibilityState = hidden
keeps playbackState = playing
issues/retains exact Task 5 intent for captured time according to canonical
pause/static-invalidation semantics
```

No wall-clock progression while hidden.

---

# 49. Hidden From Paused / Ended

Visibility changes only:

```text
visibilityState
```

Playback state remains:

```text
paused
or
ended
```

No autoplay intent is created.

---

# 50. Visible Resume

On:

```text
hidden → visible
```

if:

```text
playbackState = playing
```

then:

```text
create fresh anchor from renderSnapshot.intendedTimeMs
schedule RAF
```

provided Task 5 current snapshot is not:

```text
error
disposed
```

and the current intended time is below endpoint.

If exact endpoint:

```text
playbackState = ended
no RAF
```

---

# 51. Resume Eligibility Has No Separate Public Flag

Because:

```text
playbackState = playing
visibilityState = hidden
```

already completely expresses suspended play intent, no public:

```text
resumeOnVisible
wasPlayingBeforeHidden
```

field is needed.

Internal generation bookkeeping may exist but must not be public.

---

# 52. Pause / Endpoint / Error Cancel Resume

While hidden:

```text
pause
seek endpoint
replacement clamped endpoint
current Task 5 error
dispose
```

all result in playbackState no longer being `playing`.

Therefore visible transition cannot auto-resume.

This replaces an extra boolean resume flag.

---

# RENDER ERROR / COMMAND INTERACTION

# 53. Synchronous Task 5 Rejection

If a Task 6 command calls Task 5 and receives:

```text
ok = false
```

then:

```text
Task 6 command returns/propagates the synchronous rejection
no accepted Task 6 transition that depends on that Task 5 intent is committed
```

Do not duplicate the diagnostic in Task 6 snapshot.

---

# 54. Async Task 5 Error After Accepted Command

If Task 5 accepted the command:

```text
ok = true
```

but later publishes:

```text
status = error
```

Task 6 applies B3.

No retroactive synchronous result mutation.

---

# DOCUMENT SYNCHRONIZATION

# 55. LIVE_PREVIEW.md

Add/clarify exact sections for:

```text
playbackState union = paused|playing|ended
visibilityState = visible|hidden
Task 6 snapshot shape
snapshot publication granularity
hidden explicit-intent immediate policy
render-error → paused/no retry
document replacement playback behavior
Task 5 ownership = always owned internally
Task 6 disposal responsibility
reduced motion owned by Task 7
```

Remove/replace any active statement that makes `visibility_suspended` a public
playback state.

---

# 56. Phase 4 Plan

Record:

```text
Task 6 preflight correctly stopped on B1–B6.
B1–B6 canonical contract fixes completed.
Task 6 remains incomplete.
Next action: re-run Task 6.
Task 7 remains not started.
```

Ensure ownership table places reduced motion in Task 7.

---

# 57. Independent Review Amendment

Append a concise amendment to:

```text
docs/plans/PHASE_4_PREVIEW_DOCUMENTATION_REVIEW.md
```

State that later Task 6 preflight identified an ownership conflict and canonical
ownership was clarified:

```text
Task 6 = playback/RAF/visibility lifecycle
Task 7 = reduced-motion detection/policy + quality/capability/viewport
```

Do not erase historical review content.

---

# 58. Canonical Task 6 Instruction

Update:

```text
docs/tasks/phase-4/PHASE_4_TASK_6_VISUAL_PLAYBACK_SCHEDULER_INTERACTION_LIFECYCLE.md
```

so implementation consumes B1–B6 directly.

Remove wording that:

```text
allows visibility_suspended as a public playback state
allows hidden explicit render deferral choice
leaves render-error playback behavior open
leaves setDocument play intent open
allows owned OR borrowed Task 5 controller
assigns reduced motion to Task 6
```

---

# 59. CURRENT_STATE

Record:

```text
Phase 4 Task 6 preflight stopped correctly.

Documentation blockers:
B1 playback/visibility observation shape
B2 hidden explicit intent policy
B3 render-error scheduler behavior
B4 document replacement playback intent
B5 Task 5 controller ownership
B6 reduced-motion task ownership

B1–B6 resolved.
Task 6 remains incomplete.
Next action: re-run Phase 4 Task 6.
Task 7 remains not started.
```

---

# 60. No Production Changes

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

# 61. Frozen Completed Contracts

Do NOT modify completed lower-layer public behavior:

```text
Template Engine
Scene Graph 1.1
Scene Renderer
Task 3 Canvas foundation
Task 4 resource session
Task 5 render controller
Task 5 command-result contract
Task 5 render snapshot contract
Task 5 setDocument preserve+clamp semantics
```

Task 6 documentation composes these contracts.

---

# DOCUMENTATION SELF-AUDIT

# 62. Required Single Answers

After edits, there must be exactly one canonical answer for:

```text
public playback-state union
visibility representation
meaning of playing+hidden
Task 6 snapshot exact fields
current time source
duration source
snapshot publication granularity
hidden seek behavior
hidden replay behavior
hidden play behavior
hidden setDocument behavior
render error while playing
automatic retry policy
visible replacement while playing
hidden replacement while playing
replacement clamp to endpoint
replacement from paused
replacement from ended
Task 5 ownership
Task 6 dispose responsibility
reduced-motion owner
visible resume eligibility
whether a separate resume flag exists
```

No implementation-significant ambiguity may remain.

---

# 63. Documentation Gates

Run at minimum:

```text
pnpm format:check
pnpm lint
pnpm security:secrets
docs/index AVAILABLE-target consistency
local documentation-link consistency
```

If repository policy requires additional docs validation, run it.

---

# Completion Gate

Complete only if:

```text
[ ] B1 independently re-verified
[ ] playback state exactly paused|playing|ended
[ ] visibility exactly visible|hidden
[ ] visibility_suspended removed as public playback state
[ ] playing+hidden meaning exact
[ ] Task 6 snapshot exact
[ ] current logical time source exact
[ ] duration source exact
[ ] snapshot publication granularity exact
[ ] one internal Task 5 subscription documented
[ ] B2 independently re-verified
[ ] hidden explicit seek immediate
[ ] hidden replay immediate
[ ] hidden setDocument immediate
[ ] no hidden render queue
[ ] no hidden wall-clock progression
[ ] B3 independently re-verified
[ ] current Task 5 error → paused
[ ] RAF cancelled
[ ] no automatic retry
[ ] no duplicate diagnostic
[ ] B4 independently re-verified
[ ] playing replacement suspends RAF during update
[ ] successful below-endpoint replacement resumes with fresh anchor
[ ] clamped endpoint becomes ended
[ ] failed replacement becomes paused
[ ] paused replacement never autoplays
[ ] ended replacement recomputed against new endpoint
[ ] hidden replacement exact
[ ] old anchor never reused
[ ] B5 independently re-verified
[ ] Task 6 always owns Task 5
[ ] no borrowed mode
[ ] Task 6 creates exactly one Task 5 controller
[ ] no duplicate initial render
[ ] Task 6 disposal disposes Task 5 exactly once
[ ] B6 independently re-verified
[ ] reduced motion owned by Task 7
[ ] Task 6 owns no matchMedia/prefers-reduced-motion policy
[ ] historical review amended without rewriting history
[ ] existing reduced-motion product semantics preserved
[ ] LIVE_PREVIEW synchronized
[ ] Phase 4 plan synchronized
[ ] review amendment added
[ ] Task 6 instruction synchronized
[ ] CURRENT_STATE synchronized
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

Confirm B1–B6 were independently re-verified.

## Playback / Visibility State

Report:

- exact playback-state union,
- exact visibility-state union,
- meaning of playing+hidden,
- exact Task 6 snapshot shape,
- observation/publication granularity.

## Hidden Explicit Intents

Report immediate behavior for:

- seek,
- replay,
- play,
- setDocument,
- endpoint intent.

Confirm no hidden deferred render queue exists.

## Render Error Policy

Report current Task 5 error behavior, RAF cancellation, pause transition,
diagnostic ownership and no-retry policy.

## Document Replacement Policy

Report visible/hidden behavior for:

- playing,
- paused,
- ended,
- shorter-duration clamp,
- successful resume anchor,
- failed replacement.

## Task 5 Ownership

Confirm Task 6 always owns and internally creates exactly one Task 5 controller,
does not expose borrowed mode and disposes it exactly once.

## Reduced-Motion Ownership

Confirm:

```text
Task 6 = playback/RAF/visibility
Task 7 = reduced-motion detection/policy + quality/capability/viewport
```

and confirm existing reduced-motion product semantics were not changed.

## Frozen Contracts

Confirm Task 5 and all completed lower-layer public contracts remain unchanged.

## Code / Dependencies

State exactly:

```text
No production code, tests, dependencies, manifests, lockfiles or migrations were changed.
```

## Documentation Status

Report LIVE_PREVIEW, Phase 4 plan, review amendment, canonical Task 6
instruction and CURRENT_STATE updates.

## Gates

Report documentation gate results.

## Known Issues

List any remaining implementation-blocking Task 6 ambiguity.

## Final Decision

Use exactly one:

**Phase 4 Task 6 playback contract blockers fixed. Re-run Phase 4 Task 6.**

or:

**Phase 4 Task 6 playback contract blockers remain unresolved. Do not re-run Task 6 yet.**

Do not begin Task 6 implementation automatically.

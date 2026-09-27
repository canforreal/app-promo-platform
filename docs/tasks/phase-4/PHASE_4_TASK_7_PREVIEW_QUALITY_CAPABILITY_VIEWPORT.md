# Codex Task — Phase 4 / Task 7
## Preview Quality, Capability, Reduced Motion & Viewport Behavior

Phase 4 Task 1 — COMPLETE
Phase 4 Task 2 — COMPLETE
Phase 4 Task 3 — COMPLETE
Phase 4 Task 4 — COMPLETE
Phase 4 Task 5 — COMPLETE
Phase 4 Task 6 — COMPLETE

Current canonical checkpoint:

```text
Phase 4 — Browser Live Preview
Status: IN PROGRESS

Next:
Task 7 — Preview Quality, Capability & Viewport Behavior
```

Final documentation-freeze status:

```text
PASS — Task 7 implementation contract is fully frozen.
```

The earlier full preflight found B1–B7 together. The canonical contract is now exact:

- Public family: `BrowserLivePreviewHostControllerV1`,
  `BrowserLivePreviewHostControllerInputV1`, `BrowserLivePreviewHostSnapshotV1`,
  `BrowserLivePreviewHostCreateResultV1`, and `createBrowserLivePreviewHostControllerV1`.
- Input embeds the actual `CreateBrowserLivePreviewPlaybackControllerInputV1`, requires
  `environment` plus `initialViewport`, and defaults omitted `initialQuality` to `auto`.
- Snapshot contains selected/effective quality, reduced-motion preference, presentation, and the
  nested Task 6 playback snapshot only.
- Task 7 always creates, subscribes to, owns, and disposes exactly one private Task 6 controller;
  there is no borrowed mode.
- Cadence decorates only the private Task 6 scheduler's RAF request/cancel functions. Low uses
  `1000/15`, Medium `1000/30`, High every current RAF, and equality is eligible via
  `delta >= interval`. At most one underlying RAF is outstanding.
- Task 6 cancellation and actual selected/effective quality changes reset cadence to null. Same
  non-Auto quality and unchanged Auto reselection are accepted no-ops. Static lower-layer intents
  never pass through the RAF filter and receive no duplicate Task 7 render.
- Reduced motion uses one required event-driven query. A real transition into reduce updates the
  preference then delegates exactly one Task 6 pause when playing. No-preference does not autoplay;
  explicit play/replay/seek remain allowed.
- Viewport is explicit caller-owned input. Non-finite input is
  `controller_input/invalid_viewport` with width-before-height path validation. Presentation logical
  dimensions come only from `lastRenderedFrame.receipt`; contain math reuses
  `resolveBrowserContainSizeV1`.
- Task 7 owns only reduced-motion observation as a new hard capability. Hardware concurrency is an
  optional hint; invalid/missing/non-integer access resolves Auto to Medium. Lower-layer capability
  probes are not duplicated.
- Snapshot stability, same-value no-ops, nested Task 6 publications, subscriber ordering,
  re-entry, terminal disposal, post-dispose rejection, full event matrix, reset matrix, and
  logical-size matrix follow `LIVE_PREVIEW.md` Sections 4.3 and 9–13.

These decisions supersede every conditional “collect blocker if unspecified” instruction below.
Do not reinterpret them or change completed Task 3–6 public contracts.

Task 7 owns ONLY:

```text
quality policy
Auto / Low / Medium / High
continuous-playback sampling cadence
hardwareConcurrency-based Auto resolution
reduced-motion detection + host policy
viewport contain/presentation behavior
Task 7 capability inspection/policy
Task 6 integration for quality/reduced-motion
```

Do NOT begin Task 8.

---

# 1. Verified Baseline

Expected pre-Task-7 baseline:

```text
Browser Live Preview:
8 test files
192 tests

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
101 test files
1523 tests

Workspaces:
18
```

Use actual repository state as source of truth.

Task 6 completed:

```text
play / pause / replay / seek
1x same-realm monotonic playback clock
RAF scheduling
Page Visibility lifecycle
hidden no-catch-up
exact endpoint behavior
document replacement playback policy
Task 5 composition
immutable playback snapshot
playback subscription
Task 6-owned Task 5 disposal
deterministic scheduler tests
```

Do not reimplement Task 6.

---

# 2. Authoritative Browser Facts

Task 7 browser adapters must preserve these facts.

## Reduced motion

Canonical browser API:

```text
window.matchMedia("(prefers-reduced-motion: reduce)")
```

The resulting `MediaQueryList` supports:

```text
.matches
change event
```

Task 7 must use event-driven observation.

Do NOT poll the reduced-motion preference.

## hardwareConcurrency

```text
navigator.hardwareConcurrency
```

is a user-agent-reported number of logical processors available to the browser.

The browser may report a lower value than the machine's physical/logical core
count.

Therefore Task 7 treats it ONLY as the frozen Auto-quality heuristic input.

Do NOT interpret it as benchmark truth.

Do NOT benchmark CPU/GPU.

## Presentation scaling

CSS transform/scale changes visual presentation.

Task 7 viewport scaling must remain a presentation concern.

Do NOT change logical Canvas backing dimensions merely because CSS display size
changes.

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
11. all current Browser Live Preview source
12. all current Browser Live Preview tests
13. Task 3 Canvas/public helpers
14. Task 5 render-controller public API
15. Task 6 playback-controller public API
16. Task 6 deterministic scheduler/browser-environment contracts
17. current Browser Live Preview package exports
18. Phase 4 Task 7 plan section

---

# 4. FINAL TASK-7 PRE-IMPLEMENTATION AUDIT

IMPORTANT:

```text
Do NOT stop at the first documentation ambiguity.
```

First audit the ENTIRE Task 7 surface.

Collect ALL implementation-significant blockers together.

Only after the full audit:

```text
if zero blockers:
    implement Task 7
else:
    do not implement
    report ALL blockers together
```

Do not create code workarounds for documentation gaps.

---

# 5. Ownership Audit

Verify exactly:

```text
Task 6:
playback clock / RAF / visibility / interactions

Task 7:
quality / sampling cadence
reduced-motion detection + policy
capability policy
viewport contain/presentation

Task 8:
React / Next integration
```

No active canonical doc may assign:

```text
reduced motion
quality cadence
viewport policy
```

back to Task 6.

---

# 6. Public API Audit

Before code, verify canonical public operations/types exist or are fully
specified for:

```text
quality selection
Auto quality selection
current effective quality
reduced-motion observation state
viewport size update/input
Task 7 snapshot or composed snapshot
capability inspection/result
disposal
```

Do not invent names/shape silently.

If architecture allows Task 7 to extend the Task 6 playback controller rather
than create a wrapper, verify that exact composition model.

If ambiguous:

```text
record blocker
continue full audit
```

---

# 7. Quality Tiers

Canonical user-selectable quality values EXACTLY:

```ts
type BrowserLivePreviewQualityV1 =
  | "auto"
  | "low"
  | "medium"
  | "high";
```

Use repository naming style if casing differs.

No additional quality tier.

---

# 8. Effective Quality

`auto` is a selected policy value.

Continuous playback needs one effective tier:

```text
low
medium
high
```

Do not treat Auto as a fourth cadence algorithm.

Canonical:

```text
selectedQuality = auto
effectiveQuality = resolve Auto once
```

---

# 9. Auto Resolution

Frozen policy:

```text
hardwareConcurrency <= 4
→ low

hardwareConcurrency 5..7
→ medium

hardwareConcurrency >= 8
→ high

missing / non-finite / invalid / <= 0
→ medium
```

Read hardwareConcurrency:

```text
at controller creation
or
when user explicitly re-selects Auto
```

Do NOT:

```text
poll hardwareConcurrency
benchmark machine
benchmark renderer
change Auto automatically during session
```

unless canonical docs explicitly say otherwise.

---

# 10. hardwareConcurrency Normalization Audit

Before implementation, verify canonical behavior for:

```text
undefined
NaN
Infinity
fractional positive
zero
negative
very large
```

Expected:

```text
invalid/non-finite/non-positive → medium
finite positive values compared to thresholds
```

Do not floor/round unless canonical docs require it.

If fractional behavior is undocumented:

record it as a blocker during the full audit instead of choosing silently.

---

# 11. Continuous Playback Cadence

Quality affects ONLY continuous playback sampling.

Canonical:

```text
Low:
max 15 Hz
minimum interval = 1000 / 15 ms

Medium:
max 30 Hz
minimum interval = 1000 / 30 ms

High:
every eligible RAF
no artificial 60 Hz cap
```

RAF remains Task 6's scheduler mechanism.

Task 7 must not introduce:

```text
setInterval
setTimeout playback loop
```

---

# 12. Cadence Sampling Rule

For Low/Medium:

Task 7 decides whether a current Task 6 RAF sample is eligible to issue a
continuous playback render intent.

Use monotonic RAF timestamps already provided by Task 6.

Do NOT create a competing playback clock.

Do NOT adjust logical time to the cadence interval.

If a frame is skipped for quality:

```text
logical playback time still advances according to Task 6 anchor
```

Next eligible frame renders the current canonical logical time.

---

# 13. Cadence Threshold Comparison

Canonical threshold must be explicit.

Use the docs' exact comparison semantics for:

```text
rafTimestamp - lastContinuousSampleTimestamp
```

versus interval.

If equality behavior is not documented:

collect as blocker during full audit.

Do not choose `<` vs `<=` silently.

---

# 14. Initial Cadence State

When continuous playback begins/resumes:

the first eligible playback frame after a static invalidation MUST NOT be
arbitrarily delayed by old cadence history.

Verify exact canonical reset rule for the cadence timestamp across:

```text
play
replay
seek while playing
visibility resume
document replacement resume
quality change
reduced-motion pause/play
```

If any reset case is undefined:

collect all such cases before stopping.

---

# 15. Static Invalidations Bypass Quality Cadence

The following render intents MUST bypass Low/Medium sampling throttling:

```text
initial render
template/runtime/document invalidation
explicit seek
pause final exact frame
replay/start exact frame
play-from-ended time-zero frame
visibility hide capture static frame
visibility resume retained-time frame
logical dimension change
resource replacement
exact endpoint final frame
```

Use exact Task 5/6 behavior.

Quality may throttle ONLY continuous playback frame sampling.

---

# 16. Quality Change

Canonical:

```text
quality change alone:
- does not change logical time
- does not compile
- does not resolve/render immediately
- does not restart playback
```

It only affects future continuous-playback sampling.

If selected quality changes while playing:

```text
new cadence policy applies to future RAF decisions
```

Verify whether cadence history resets immediately or is translated.

If canonical docs do not specify:

collect as blocker.

---

# 17. Explicit Auto Reselection

When user selects:

```text
auto
```

Task 7 re-reads current hardwareConcurrency and resolves a new effective tier.

Selecting Auto again explicitly may recompute effective quality.

No polling occurs between selections.

---

# REDUCED MOTION

# 18. Reduced-Motion Source

Canonical browser query:

```text
(prefers-reduced-motion: reduce)
```

Use:

```text
MediaQueryList.matches
MediaQueryList change event
```

One listener per Task 7 controller.

No polling.

No experimental preference API.

---

# 19. Reduced-Motion Public State

Verify canonical representation.

Expected conceptual state:

```text
reduce
no-preference
```

or a boolean equivalent if already frozen.

Do not invent a third user-preference state.

If API naming/shape is unspecified:

collect as blocker.

---

# 20. Initial Reduced Motion

At construction:

```text
read current match
```

Canonical initial preview behavior remains:

```text
autoplay off
```

Reduced motion does NOT trigger any automatic play.

---

# 21. Preference Becomes Reduce While Playing

Frozen behavior:

```text
if preference changes to reduce while playbackState = playing:
→ invoke canonical Task 6 pause behavior
```

This must result in the Task 6 exact paused-frame semantics.

No custom Task 7 pause implementation.

Do NOT alter Engine/Scene animation semantics.

---

# 22. Preference Becomes Reduce While Hidden + Playing

Reduced-motion forced pause must cancel future visibility auto-resume.

Use Task 6 canonical pause while hidden.

Do not create a second auto-resume flag.

---

# 23. Preference Becomes Reduce While Paused / Ended

No playback start.

No forced render solely because the preference changed.

Task 7 state/snapshot may publish the preference change.

---

# 24. Preference Returns To No-Preference

Canonical:

```text
no autoplay
```

If pause was caused by reduced motion:

```text
remain paused
```

User must explicitly play/replay/seek according to normal Task 6 commands.

---

# 25. Explicit Commands Under Reduced Motion

Reduced motion changes host scheduling/autoplay policy only.

Explicit user/controller:

```text
play
replay
seek
```

remain allowed.

They use full canonical Template Engine animations.

Do NOT:

```text
zero animation durations
strip transitions
force static Scene Graph
alter easing
rewrite TemplateV1
```

---

# 26. Reduced Motion During Explicit Play

If current preference is `reduce` and user explicitly calls `play()`:

canonical explicit play is allowed.

Task 7 MUST NOT immediately auto-pause the accepted explicit play merely because
the preference is already reduce.

The pause-on-reduce rule is for a preference CHANGE to reduce during active
playback.

Verify this exact interpretation against active canonical docs.

If active docs say otherwise:

collect conflict as blocker.

---

# 27. Reduced-Motion Listener Disposal

Dispose:

```text
remove MediaQueryList change listener exactly once
```

No callback after dispose.

Repeated dispose safe.

---

# VIEWPORT / PRESENTATION

# 28. Logical vs Display Dimensions

Frozen:

```text
Canvas backing dimensions
= exact Scene Graph logical dimensions
```

Task 7 viewport presentation MUST NOT change them.

No DPR scaling.

No quality scaling.

---

# 29. Contain Formula

For:

```text
viewportWidth
viewportHeight
logicalWidth
logicalHeight
```

canonical display scale:

```text
scale =
  min(
    viewportWidth / logicalWidth,
    viewportHeight / logicalHeight
  )
```

Display:

```text
displayWidth = logicalWidth * scale
displayHeight = logicalHeight * scale
```

centered.

No crop.

No stretch.

Letterbox/pillarbox allowed.

Reuse Task 3 pure helper if already canonical:

```text
resolveBrowserContainSizeV1
```

Do not duplicate math.

---

# 30. Viewport Validation

Frozen:

```text
finite positive viewport
→ normal contain

finite nonpositive viewport dimension
→ display size 0
→ not an error

non-finite viewport dimension
→ controller_input
```

Verify exact command-result/observation behavior for invalid viewport update.

If not canonical:

collect as blocker.

---

# 31. Pure Presentation Resize

Viewport size change alone:

```text
does not compile
does not resolve
does not render
does not mutate Canvas backing
does not change logical time
```

Only presentation dimensions/scale change.

---

# 32. Logical Scene Dimension Change

If Task 5/Renderer later produces a Scene Graph with new logical dimensions:

Task 5/Task 3 backing behavior remains authoritative.

Task 7 recalculates presentation contain sizing against the new logical
dimensions.

Do not preserve old display scale blindly.

---

# 33. Last-Good Frame Across Viewport Resize

Pure presentation viewport resize does not clear Canvas.

It must not affect Task 5 `lastRenderedFrame`.

Logical backing resize remains Task 5 semantics.

---

# 34. Viewport Observation

Viewport dimensions enter Task 7 only through:

```text
initialViewport
explicit setViewportSize(...)
```

Task 7 core is framework-independent and caller-owned. Do not use
ResizeObserver, window.resize, DOM measurement, or an environment observer.
Task 8 owns later container measurement integration.

---

# 35. Presentation Snapshot

Expose exactly these public snapshot fields:

```text
viewport size
display size
scale
selected/effective quality
reduced-motion preference
Task 6 playback snapshot
```

Do not add a separate capability-state field or duplicate Task 6/5 fields.

---

# CAPABILITY POLICY

# 36. Desktop Browser Support Policy

Canonical support target:

```text
current stable + previous 2 major versions
of:
Chrome
Edge
Firefox
Safari
```

Runtime capability detection remains authoritative.

Do not browser-sniff by user-agent version to decide core capability.

---

# 37. Existing Canvas Capability

Reuse Task 3:

```text
inspectBrowserCanvasCapabilityV1
```

Do not reimplement Canvas feature probing.

---

# 38. Task 7 Required Capabilities

Before implementation, enumerate the exact runtime capabilities Task 7 requires,
including where applicable:

```text
Task 3 Canvas capability
Task 6 scheduler environment
Task 6 visibility environment
matchMedia + MediaQueryList change observation
hardwareConcurrency optional hint
```

Do not convert optional hardwareConcurrency absence into capability failure.

---

# 39. Capability Failure Domain

Use canonical:

```text
capability
```

diagnostic domain where a required browser capability is missing.

Do not expose raw DOM errors.

Do not silently fall back to behavior that changes frozen semantics.

---

# 40. Reduced-Motion Capability

If `matchMedia` / required MediaQueryList observation capability is unavailable,
the canonical policy is:

```text
hard capability failure
```

Return the sanitized Task-7-owned `capability` creation failure before creating
Task 6. There is no no-preference fallback.

---

# 41. hardwareConcurrency Absence

Not a capability failure.

Canonical Auto fallback:

```text
medium
```

---

# 42. Presentation Capability

Task 7 presentation math is pure.

Do not require browser layout APIs merely to calculate contain size if caller
provides viewport dimensions.

---

# COMPOSITION / OWNERSHIP

# 43. Task 6 Ownership

Task 7:

```text
always owns one private Task 6 controller
```

analogous to Task 6 owning Task 5. No borrowed mode or ownership flag exists.

---

# 44. Construction

Task 7 construction consumes Task 6 construction inputs plus Task 7
environment/policy inputs.

Do not require callers to construct or pass a live Task 6 controller.

---

# 45. Disposal

Task 7 disposal must define exactly:

```text
remove reduced-motion listener
remove any Task 7 environment listeners
unsubscribe internal Task 6 subscription
dispose owned Task 6 exactly once
clear Task 7 subscribers
publish at most one terminal Task 7 snapshot when the composed public snapshot changes
```

No ownership ambiguity.

---

# 46. Observation Composition

At most one internal Task 6 subscription.

Task 7 snapshot is immutable and referentially stable.

Do not mutate Task 6 snapshot.

No React hooks.

---

# FULL STATE / EVENT AUDIT

# 47. Do Not Stop At First Blocker

Audit ALL events before deciding pass/fail.

At minimum:

```text
CONSTRUCT
SET_QUALITY(auto/low/medium/high)
RESELECT_AUTO
PLAY
PAUSE
REPLAY
SEEK
SET_DOCUMENT
TASK6_SNAPSHOT_UPDATE
REDUCED_MOTION_TO_REDUCE
REDUCED_MOTION_TO_NO_PREFERENCE
SET_VIEWPORT_VALID
SET_VIEWPORT_ZERO
SET_VIEWPORT_NONFINITE
DISPOSE
REPEATED_DISPOSE
```

Cross-check against relevant Task 6 states:

```text
paused/playing/ended
visible/hidden
```

and Task 6 render statuses where behavior differs.

---

# 48. Quality Matrix Audit

For each:

```text
selected quality
effective quality
playback visible/hidden
playing/not playing
static invalidation vs continuous RAF
```

define:

```text
render throttled?
cadence timestamp reset?
render immediate?
logical time changed?
snapshot publication?
```

No implementation choice left open.

---

# 49. Reduced-Motion Matrix Audit

Audit transitions for:

```text
reduce/no-preference
×
paused/playing/ended
×
visible/hidden
```

Define exactly:

```text
pause called?
render issued?
auto-resume cancelled?
autoplay?
snapshot publication?
```

---

# 50. Viewport Matrix Audit

Audit:

```text
positive finite
zero width
zero height
negative finite
NaN
Infinity
logical dimension change
pure viewport change
```

Define:

```text
command accepted/rejected
display dimensions
Canvas backing mutation?
render?
diagnostic channel?
snapshot publication?
```

---

# 51. Capability Matrix Audit

Audit:

```text
Canvas supported/unsupported
matchMedia present/missing
MediaQueryList change observation present/missing
hardwareConcurrency valid/invalid/missing
browser scheduler valid/invalid
```

No fallback ambiguity.

---

# WEB-STANDARDS AUDIT

# 52. Reduced Motion API Audit

Verify implementation plan uses:

```text
matchMedia("(prefers-reduced-motion: reduce)")
MediaQueryList.matches
MediaQueryList.addEventListener("change", ...)
removeEventListener
```

unless canonical browser support requires an explicit compatibility adapter.

Do not poll.

Do not use experimental `navigator.preferences`.

---

# 53. Hardware Concurrency Audit

Verify Auto quality logic treats hardwareConcurrency as a hint only.

No:

```text
Worker benchmark
CPU benchmark
GPU benchmark
deviceMemory coupling
UA-based tiering
```

---

# 54. Presentation Audit

Verify display scaling is presentation-only.

No:

```text
devicePixelRatio
Canvas backing multiplication
renderer resolution changes
Scene Graph dimension rewriting
```

---

# TEST PLAN

# 55. Auto Quality Tests

Deterministically test at minimum:

```text
missing → medium
NaN → medium
Infinity → medium
0 → medium
negative → medium
4 → low
5 → medium
7 → medium
8 → high
large finite → high
```

If fractional canonical semantics allow them, test boundary fractions.

---

# 56. Cadence Tests

Fake RAF timestamps.

Verify:

```text
Low max 15Hz
Medium max 30Hz
High every eligible RAF
no artificial 60Hz cap
logical time continues across skipped frames
```

No real sleep.

---

# 57. Cadence Boundary Tests

Test exact interval equality and just-below/just-above values according to
canonical comparison rule.

---

# 58. Static Invalidation Bypass Tests

Each canonical static invalidation must bypass Low/Medium cadence.

At minimum cover:

```text
seek
pause final frame
replay/start
endpoint
document replacement
visibility transition/resume case
```

Use Task 6 canonical behavior.

---

# 59. Quality Change Tests

Verify:

```text
no immediate render
no logical-time change
no compile/resolve
future cadence changes
Auto explicit reselection re-reads hardwareConcurrency
```

---

# 60. Reduced-Motion Tests

Deterministically fake MediaQueryList.

Test:

```text
initial reduce
initial no-preference
change to reduce while visible playing
change to reduce while hidden playing
change to reduce paused
change to reduce ended
change back to no-preference
explicit play while already reduce
explicit replay while reduce
explicit seek while reduce
listener cleanup
stale change after dispose
```

No real OS preference dependency.

---

# 61. Viewport Tests

Pure deterministic tests:

```text
contain landscape
contain portrait
exact aspect
letterbox
pillarbox
zero width
zero height
negative finite
NaN
Infinity
viewport resize no render
viewport resize no backing mutation
logical backing dimension change recomputes contain
```

---

# 62. Capability Tests

Test required capability failures map to canonical capability diagnostic.

Test hardwareConcurrency missing does NOT fail capability.

---

# 63. Observation Tests

Verify Task 7 snapshot:

```text
immutable
referentially stable
one internal Task 6 subscription
subscriber ordering
listener throw isolation
re-entrant commands
no duplicate publication when observable fields unchanged
```

---

# 64. Disposal Tests

Verify:

```text
reduced-motion listener removed
Task 6 subscription removed
Task 6 disposed exactly once if owned
no callback after dispose
repeated dispose idempotent
```

---

# 65. Boundary Tests

Production Task 7 source must NOT contain:

```text
React
Next
Template Engine compile/resolve logic
Scene Renderer invocation
Task 5 render queue logic
custom Task 6 playback clock
setInterval playback loop
Worker benchmark
GPU benchmark
devicePixelRatio scaling
```

---

# FINAL PRE-SUBMISSION SECOND PASS

# 66. Second Full Audit Before Coding

After the first full audit:

if blockers exist:

```text
DO NOT implement.
Report ALL blockers together.
```

If zero blockers:

perform a SECOND pass from scratch covering:

```text
ownership
public API
quality tiers
Auto
cadence
cadence reset
static invalidations
reduced motion
viewport
capability
observation
disposal
Task 6 integration
Task 8 boundary
```

Only if the second pass also finds zero blockers:

```text
implementation may begin
```

---

# IMPLEMENTATION

# 67. Package Placement

Extend:

```text
packages/browser-live-preview/
```

Do not create a new package.

---

# 68. No External Dependencies

Expected:

```text
new external dependencies: none
```

---

# 69. Framework Independence

No React/Next.

---

# 70. Reuse Existing Helpers

Reuse:

```text
Task 3 contain helper
existing lower-layer Canvas capability result/diagnostic channel without re-probing it
Task 6 playback controller
Task 6 scheduler environment
```

Do not duplicate.

---

# 71. Public Boundary

Expose only minimum Task 7 contracts:

```text
Task 7 controller/factory
Task 7 snapshot
quality types
effective-quality type
viewport/presentation type
Task 7 environment/reduced-motion query inputs
```

Do not export cadence timestamps, internal MQL object, hardwareConcurrency cache
internals or Task 6 private controller handle.

---

# QUALITY / SECURITY GATES

# 72. Browser Live Preview Package

Run:

```text
lint
typecheck
test
build
```

---

# 73. Repository-Wide

Run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

---

# 74. Regression Gates

Keep green:

```text
Browser Live Preview Tasks 3–6
Scene Renderer tests
Scene Renderer read-only visual gate
Template Engine tests
Template Schema tests
```

---

# 75. Security / Boundary

Run:

```text
secret scan
dependency audit
package/import boundary
public-export boundary
```

---

# 76. Documentation / Status

After all implementation and gates pass:

```text
Phase 4 Task 7 — Complete

Next:
Task 8 — Minimal Web Preview Integration & Functional Fixtures
```

Update:

```text
docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md
docs/plans/CURRENT_STATE.md
```

Do NOT silently change `LIVE_PREVIEW.md` semantics to fit code.

If implementation discovers a contract contradiction:

```text
stop
rollback unsafe partial implementation
report ALL newly discovered blockers together
```

---

# Completion Gate

Task 7 is complete only if:

```text
[ ] first full audit completed before implementation
[ ] all blockers collected together
[ ] second full audit passed
[ ] Task 6/7/8 ownership exact
[ ] public Task 7 API unambiguous
[ ] Auto/Low/Medium/High exact
[ ] effective quality exact
[ ] hardwareConcurrency policy exact
[ ] hardwareConcurrency optional hint only
[ ] Auto no polling/benchmarking
[ ] Low max15Hz exact
[ ] Medium max30Hz exact
[ ] High every eligible RAF
[ ] no artificial 60Hz cap
[ ] cadence boundary comparison exact
[ ] cadence reset rules exact
[ ] static invalidations bypass cadence
[ ] quality change no immediate render
[ ] explicit Auto reselection behavior exact
[ ] matchMedia reduced-motion detection
[ ] MQL change listener exact
[ ] no preference polling
[ ] reduce change while playing → Task 6 pause
[ ] hidden playing reduce cancels resume
[ ] no-preference return no autoplay
[ ] explicit play/replay/seek remain allowed under reduce
[ ] Engine animations unchanged
[ ] viewport contain formula exact
[ ] finite nonpositive viewport → zero display
[ ] nonfinite viewport → controller_input
[ ] viewport resize no compile/resolve/render
[ ] viewport resize no Canvas backing change
[ ] no DPR scaling
[ ] logical dimension change recalculates contain
[ ] lower-layer Canvas capability result composed without a new Task 7 probe
[ ] optional hardwareConcurrency absence not capability failure
[ ] required capability policy exact
[ ] Task 7 ownership/disposal exact
[ ] one Task 6 internal subscription
[ ] Task 7 snapshot immutable/stable
[ ] no React/Next
[ ] no external dependency
[ ] all tests/gates pass
[ ] Task 7 marked Complete
[ ] Task 8 not started
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

## Preflight Full Audit

Report ALL blockers found in first pass.

If zero, say:

```text
No implementation-significant Task 7 blocker found.
```

## Second Full Pass

Use exactly one:

**PASS — Task 7 implementation contract is fully frozen.**

or:

**FAIL — Task 7 still has implementation blockers.**

## Public API / Ownership

## Quality / Auto Policy

Report selected/effective quality and hardwareConcurrency mapping.

## Cadence

Report Low/Medium/High behavior, interval comparison, cadence reset and static
bypass rules.

## Reduced Motion

Report API source, listener behavior, playback policy and explicit command
behavior.

## Viewport / Presentation

Report contain math, zero/nonfinite behavior, Canvas backing and DPR behavior.

## Capability Policy

Report required/optional capabilities and diagnostic mapping.

## Task 6 Integration

Confirm playback clock, visibility and render pipeline were not duplicated.

## Observation / Disposal

## Public Package Boundary

## Tests

Report Browser Live Preview, Scene Renderer, Template Engine, Template Schema
and repository totals.

## Quality / Security Gates

## Dependencies

State:

```text
new external dependencies: none
```

and report manifest/lockfile status.

## Scope Check

Confirm Task 8 React/Next integration was not implemented.

## Documentation

Confirm Task 7 status and CURRENT_STATE next task.

## Known Issues

For successful Task 7:

```text
None within Task 7 scope.
```

## Final Decision

Use exactly one:

**Phase 4 Task 7 complete. Task 8 may begin.**

or:

**Phase 4 Task 7 incomplete. Do not begin Task 8.**

Do not begin Task 8 automatically.

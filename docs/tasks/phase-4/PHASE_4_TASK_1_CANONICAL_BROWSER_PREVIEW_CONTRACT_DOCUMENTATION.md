# Codex Task — Phase 4 / Task 1
## Canonical Browser Preview Contract Documentation

Phase 3 — Scene Renderer is COMPLETE and CLOSED.

Phase 4 planning is complete.

Canonical Phase 4:

```text
Title:
Phase 4 — Browser Live Preview

Objective:
Combine the completed Template Engine and Scene Renderer contracts through a
browser-owned preview host/controller without reopening Phase 1–3 semantics.

Status:
PLANNED / NOT STARTED
```

Canonical Phase 4 plan:

```text
docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md
```

Phase 4 Task 1 owns DOCUMENTATION ONLY:

```text
Canonical Browser Preview Contract Documentation
```

Primary deliverable:

```text
docs/architecture/LIVE_PREVIEW.md
```

Do NOT implement browser preview code in this task.

Do NOT begin Task 2 automatically.

---

# Verified Baseline

Phase 3 final baseline:

```text
Scene Graph:
1.1

Scene Renderer:
21 test files
344 tests passed

Template Engine:
419 tests passed

Template Schema:
470 tests passed

Repository:
1328 tests passed

Visual Regression:
10 fixtures
10 JSON goldens
21 assertions

Typecheck:
17/17 workspaces

Build:
17/17 workspaces

Phase 3 final unresolved findings:
Blocker: 0
High:    0
Medium:  0
Low:     0
```

Frozen Phase 3 public renderer boundary includes:

```text
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
SceneRendererResourceProviderV1
SceneRendererSurfaceFactoryV1
ResolvedSceneGraphV1
Scene Graph version 1.1
```

Frozen Template Engine boundary includes:

```text
compileTemplateV1(...)
resolveSceneGraphAtTime(...)
```

Use the exact signatures/types from repository source/docs.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `ARCHITECTURE.md`
4. `docs/product/PRODUCT_SPEC.md`
5. `docs/plans/CURRENT_STATE.md`
6. `docs/plans/PHASE_3_COMPLETION_AUDIT.md`
7. `docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md`
8. `docs/architecture/TEMPLATE_SCHEMA_V1.md`
9. `docs/architecture/SCENE_ENGINE.md`
10. `docs/architecture/SCENE_RENDERER.md`
11. `docs/architecture/PROVIDERS.md`
12. `docs/security/SECURITY.md`
13. `packages/template-engine/src/index.ts`
14. current Template Engine public Scene Graph/runtime contracts
15. `packages/scene-renderer/src/index.ts`
16. Scene Renderer public contracts
17. Phase 3 completion audit evidence relevant to browser integration

Do not load unrelated persistence, billing, export-worker, queue or admin code.

---

# 0. Mandatory Preflight

Before editing documentation, independently verify:

```text
A. Phase 4 title is Browser Live Preview.
B. LIVE_PREVIEW.md does not already exist as a competing completed contract.
C. Phase 4 Task 1 is documentation-only.
D. Scene Graph 1.1 and Phase 3 renderer public contracts are frozen.
E. Browser Live Preview is before Template Studio and production render/export infrastructure.
F. React may own presentation/interaction only; orchestration/lifecycle remains framework-independent.
```

Also locate all currently documented requirements for:

```text
live preview
instant preview update
local media preview
preview quality mode
play/pause/seek/replay/end
reduced motion
viewport sizing
browser resource handling
private media
object URL lifecycle
capability handling
stale async work
```

If CURRENT canonical sources contradict one another on an implementation-significant rule:

```text
STOP.
Do not invent a resolution.
Report a Documentation Blocker with exact sources.
```

If a required rule is genuinely absent and cannot be derived from existing
architecture/product constraints:

```text
STOP.
Report the missing decision.
```

The goal is to leave Task 2 with zero implementation-blocking ambiguity.

---

# 0A. Canonical P1–P5 Policy Inputs

The earlier Task 1 preflight correctly stopped because five implementation-significant preview
policies were absent. The active Product Spec and Phase 4 plan now resolve them. Treat the following
as mandatory canonical inputs; stop only for a NEW contradiction or a different missing decision.

## P1 — Playback

```text
initial logicalTimeMs = 0
initial state = paused
autoplay = off
automatic loop = off
playback rate = 1x
valid time = finite 0..totalDurationMs inclusive
```

`play()` from paused below the endpoint keeps time, establishes a fresh RAF/browser timestamp
anchor, and plays. `play()` from `ended` equals `replay()`: supersede current work, set time to zero,
request the exact start frame, enter playing, and continue forward.

Paused `seek(t)` renders exact `t` and remains paused, except the endpoint becomes `ended`. Playing
`seek(t)` below the endpoint establishes a fresh anchor and continues playing; endpoint seek becomes
`ended`. No wrap, modulo, or epsilon is allowed.

`pause()` captures anchored logical time, stops RAF, increments generation, supersedes in-flight
playback work, requests/coalesces one exact paused-time frame, and enters paused immediately. It is
idempotent when already paused; at ended it retains ended.

When a playback candidate first reaches/exceeds the endpoint, clamp to exact `totalDurationMs`,
retain one endpoint intent, stop RAF, and enter `ended`. Endpoint failure never loops. The anchor
formula is:

```text
candidateLogicalTime =
  playbackAnchorLogicalMs
  + (rafTimestamp - playbackAnchorBrowserTimestampMs)
```

## P2 — Hidden Tab

Hidden means logical playback suspended: capture anchored time, stop RAF, supersede in-flight
playback work where possible, and accumulate no hidden wall time. On visibility return, resume from
retained time with a fresh anchor only when playback was active and the user did not pause, end, or
dispose. Pause while hidden cancels auto-resume. Hidden seek/invalidation retains only the newest
intent; expensive work may be deferred. Paused, ended, and disposed never start on visibility
change.

## P3 — Reduced Motion

`prefers-reduced-motion: reduce` affects host autoplay/scheduling only and never rewrites template,
Scene Graph, Engine, Renderer, animation, easing, transition, typewriter, or video-time semantics.
Initial preview is paused at zero. Explicit play/replay/seek remains allowed with full canonical
animation. A transition to `reduce` while playing invokes canonical pause and cancels hidden-tab
auto-resume; returning to no-preference never autoplays. Preference change alone does not recompile.

## P4 — Viewport

The outer viewport uses centered CSS `contain`: entire Canvas visible, no stretch/crop, unused space
is presentation-owned letterbox/pillarbox. For positive viewport dimensions:

```text
scale = min(
  viewportCssWidth / logicalCanvasWidth,
  viewportCssHeight / logicalCanvasHeight
)
displayCssWidth  = logicalCanvasWidth  * scale
displayCssHeight = logicalCanvasHeight * scale
```

Zero/non-positive viewport means zero displayed layout size. CSS-only resize recalculates layout
without compile/resolve/render. Backing dimensions remain exact graph dimensions; DPR and quality
never scale them. A current logical-dimension change resizes the host Canvas before render and
clears it, so last-good preservation is not guaranteed across that resize. Without resize, Phase 3
target-preservation semantics remain authoritative.

## P5 — Quality

Quality affects only continuous RAF-driven playback intent cadence:

| Mode | Canonical behavior |
| --- | --- |
| Low | maximum 15 Hz; interval `1000 / 15` RAF timestamp milliseconds |
| Medium | maximum 30 Hz; interval `1000 / 30` RAF timestamp milliseconds |
| High | every eligible RAF callback may propose newest intent; no separate 60 Hz cap |
| Auto | resolve once from `navigator.hardwareConcurrency`: integer `<=4` Low, `5..7` Medium, `>=8` High, missing/zero/invalid/inaccessible Medium |

Auto resolves at controller creation or explicit Auto reselection and remains stable until another
selection. No polling, benchmark, render-duration heuristic, or browser sniffing.

Initial frame, template/runtime invalidation, seek, pause final frame, replay/start frame,
visibility-resume retained frame, logical-dimension change, and resource replacement bypass cadence.
Quality change affects later playback sampling only and never recompiles, changes time, forces a
paused render, downscales resources, changes decode semantics, backing dimensions, CSS fit, Scene
Graph, or export FPS. Hidden produces no samples; visibility resume uses a fresh cadence anchor.
Explicit reduced-motion playback uses the selected/resolved tier.

Scheduling precedence is:

```text
disposed
→ ended / explicit paused
→ reduced-motion forced pause after preference transition
→ visibility suspension
→ playing
→ quality cadence
→ single-flight/latest-intent coalescing
```

One active render plus at most one newest pending intent remains authoritative.

---

# 1. Primary Deliverable

Create:

```text
docs/architecture/LIVE_PREVIEW.md
```

This becomes the canonical Phase 4 Browser Live Preview architecture contract.

It must be implementation-ready and must define:

```text
scope
ownership
inputs
outputs
controller state
compile/resolve/render orchestration
invalidation
single-flight/stale-work behavior
logical time
playback scheduler
canvas/backing-store behavior
viewport/CSS sizing
quality behavior
resource mapping
image/video/font/device readiness
local media/object URL lifecycle
cancellation/disposal
capability behavior
reduced-motion behavior
React boundary
error/status behavior
security
determinism
bounded work
test strategy
Task 3–9 ownership boundaries
non-goals
```

---

# 2. Phase 4 Ownership

`LIVE_PREVIEW.md` must state that Phase 4 owns:

```text
browser preview host
browser Canvas adapters
browser resource adapter/provider implementation
preview controller
logical-time preview orchestration
playback scheduler
preview invalidation/coalescing
browser resource lifecycle
preview viewport/CSS behavior
preview quality/capability behavior
minimal technical web integration
browser-preview hardening
```

Phase 4 does NOT own:

```text
Template Schema semantics
Template Engine semantics
Scene Renderer semantics
Scene Graph changes
Template Studio/editor feature system
project persistence
Brand Kit persistence
production export
PNG/JPG/WebP artifact export
MP4 encoding
FFmpeg
production Headless Chromium host
render queue/worker
RenderJob/CreditReservation
billing
artifact storage
Store Validator
audio playback/mixing
```

---

# 3. Frozen Dependency Direction

Document exact dependency direction:

```text
TemplateV1
+ TemplateRuntimeContextV1
        ↓
compileTemplateV1(...)
        ↓
Compiled Template Engine state
        ↓
resolveSceneGraphAtTime(...)
        ↓
ResolvedSceneGraphV1 / Scene Graph 1.1
        ↓
renderSceneGraphToCanvasV1(...)
        ↓
Browser Canvas preview frame
```

Browser Preview MUST NOT bypass or replace any layer.

---

# 4. Engine / Renderer Semantic Ownership

Browser Preview MUST NOT recompute:

```text
bindings
theme resolution
responsive/aspect variant selection
duration variant selection
font fallback
scene selection
activeRange
group flattening
layer order
animation interpolation
easing
typewriter text
transition progress
video requestedPlaybackMs
Device requestedPlaybackMs
audio timing
```

Those remain Engine-owned.

Browser Preview may only:

```text
choose an explicit logical time
invoke compile/resolve
prepare browser resources
invoke renderer
manage browser lifecycle
```

---

# 5. Browser Preview Controller

Define one framework-independent controller concept.

Use a canonical name in documentation, for example:

```text
BrowserLivePreviewControllerV1
```

ONLY if Phase 4 plan already allows introducing an internal Phase 4 contract.

This documentation task may define the conceptual contract.

Do NOT add a public package API yet.

The controller must remain independent of:

```text
React
Next.js
DOM component lifecycle implementation
application persistence
```

---

# 6. Controller Inputs

Document exact logical inputs.

At minimum:

```text
TemplateV1
TemplateRuntimeContextV1
logical timeMs
browser Canvas target/host
authorized browser resource mappings
preview quality/capability configuration if canonical
```

Use exact repository type names.

Do NOT accept:

```text
raw Template Engine internals
raw Scene Renderer internals
arbitrary network URL list
database IDs requiring direct fetch
billing state
render job state
```

---

# 7. Controller Outputs / Observable State

Define preview-owned observable state without inventing product UI.

The contract must distinguish at least:

```text
idle/uninitialized
ready
rendering/updating
playing
paused
ended if canonical
error/diagnostic
disposed
```

Exact state names may follow repository conventions.

Do NOT make React state the canonical architecture.

---

# 8. Compile / Resolve / Render Pipeline

Document exact canonical orchestration.

Expected high-level flow:

```text
template/runtime invalidation
→ compileTemplateV1

explicit logical time
→ resolveSceneGraphAtTime

resolved graph
→ browser resource scope/provider
→ renderSceneGraphToCanvasV1

success
→ preview state reflects rendered logical time
```

Use exact Engine/Renderer result types and error behavior.

---

# 9. Compile Invalidation

A change that can affect compiled Engine output MUST invalidate compiled state.

At minimum independently verify whether the following require compile:

```text
TemplateV1 change
inputValues change
themeOverrides change
fontSelections change
aspectVariantId change
durationVariantId change
```

Because `compileTemplateV1` currently receives runtime context, do NOT assume runtime-context changes can bypass compile.

Document exact result from current Engine contract.

---

# 10. Time-Only Invalidation

A change to only:

```text
timeMs
```

must NOT recompile when the compiled input identity is otherwise unchanged.

Canonical flow:

```text
existing compiled result
→ resolveSceneGraphAtTime(new timeMs)
→ render
```

provided current Engine contract supports this exactly.

---

# 11. Compiled State Cache Scope

Define cache ownership narrowly:

```text
one preview-controller/session instance
```

No module-global Template/Compiled cache.

No cross-user cache.

No persistent cache.

Cache invalidates when compile inputs change.

---

# 12. No Engine Object Mutation

Controller MUST NOT mutate:

```text
TemplateV1
runtimeContext
compiled engine result
ResolvedSceneGraphV1
```

Use immutable ownership.

---

# 13. Single-Flight Render Rule

Canonical Phase 4 preview orchestration MUST prevent overlapping renderer commits to the same preview target.

Document a single-flight rule:

```text
at most one renderSceneGraphToCanvasV1 call may be active
for one controller/target at one time
```

No parallel renderer calls targeting the same preview Canvas.

---

# 14. Latest-Intent Coalescing

When new preview intent arrives while a render is in flight:

```text
increment preview generation/revision
abort current render where possible
store only the newest pending intent
wait for current render promise to settle
start the newest pending intent
```

Intermediate superseded intents may be coalesced.

Do NOT queue an unbounded frame backlog.

---

# 15. Generation / Revision Rule

Every preview render intent must be associated with a monotonically increasing controller-local generation/revision.

The generation is controller-owned and is NOT:

```text
Scene Graph version
template version
project version
render job ID
```

It exists only to detect superseded preview work.

---

# 16. Stale Completion Rule

A stale render/result MUST NOT become the controller's current observable preview state.

If an older render was aborted but already passed the Scene Renderer final cancellation checkpoint and enters its synchronous commit:

```text
that commit may finish according to Phase 3 contract
```

The controller MUST then process the newest pending generation.

Canonical guarantee:

> No stale generation may commit after a newer generation has already committed
> on the same controller/target.

Single-flight serialization provides this guarantee.

Do not claim an already-started Phase 3 synchronous commit can be interrupted.

---

# 17. No Unbounded Preview Queue

Preview invalidation queue size is bounded:

```text
one active render
+
at most one newest pending intent
```

or the exact equivalent state machine.

No FIFO queue of every RAF/editor change.

---

# 18. Compile / Resolve Error Behavior

If Engine compile or resolve fails:

```text
do not call Scene Renderer
do not start resource preparation
surface a safe preview diagnostic state
```

Document whether the last successfully rendered Canvas frame remains visible.

Use existing Engine/Renderer target-mutation guarantees.

If target dimensions must be changed before this point, document that exception explicitly.

Do not invent automatic fallback content.

---

# 19. Renderer Error Behavior

Renderer failure behavior is governed by Phase 3.

Preview controller MUST preserve renderer result/error taxonomy.

It MUST NOT transform every renderer error into a generic success/blank preview.

Superseded cancellation may be treated as non-user-facing control flow, but the rule must be explicit.

---

# 20. Unexpected Browser Adapter Errors

Browser-host/provider errors outside Scene Renderer public errors must be:

```text
caught
sanitized
classified as preview diagnostic failure
```

No raw DOM exception, object URL, private path or resource object in user-facing state.

Do NOT add new Scene Renderer error codes.

---

# LOGICAL TIME / PLAYBACK

# 21. Logical Time Authority

Scene Engine logical time remains authoritative.

Browser wall-clock/RAF timestamps are only used to propose the next:

```text
timeMs
```

during playback.

For any explicit:

```text
TemplateV1
runtimeContext
timeMs
resources
```

the resolved/rendered scene behavior must not depend on browser callback timing.

---

# 22. Scheduler Primitive

Use browser:

```text
requestAnimationFrame
```

for visual playback scheduling unless current canonical docs define another primitive.

Do NOT use:

```text
setInterval
```

as the primary visual frame clock.

If canonical docs explicitly differ, use them.

---

# 23. Playback Anchor Model

Document a non-drifting playback model.

Conceptually:

```text
playbackAnchorLogicalMs
playbackAnchorBrowserTimestampMs
```

For a RAF timestamp:

```text
candidateLogicalTime =
playbackAnchorLogicalMs
+
(rafTimestamp - playbackAnchorBrowserTimestampMs)
```

unless current product contract defines another playback-rate model.

Do NOT accumulate logical time by repeatedly adding last-frame deltas if the anchor model is canonical.

---

# 24. Playback Rate

Do NOT introduce variable playback speed unless it already exists in product requirements.

If playback rate is not a V1 feature:

```text
rate = 1x only
```

and no public speed control contract is created.

---

# 25. Timeline Bounds

Read the exact Engine duration/time-domain contract.

`LIVE_PREVIEW.md` must define:

```text
minimum valid preview time
maximum/end behavior
clamp behavior
whether end time itself is resolvable
```

using Engine semantics.

Do NOT invent epsilon logic.

If Engine docs do not define a safe exact endpoint:

```text
STOP with Documentation Blocker.
```

---

# 26. Seek

Seeking must:

```text
set explicit logical time
invalidate current generation
abort/coalesce stale work
resolve/render requested logical time
```

Seeking while playing uses canonical P1:

```text
seek below endpoint → continue playing from seeked time with fresh anchor
seek to endpoint → ended
```

---

# 27. Play

Document canonical P1 behavior when `play()` occurs from:

```text
paused middle state
initial state
ended state
```

Paused-middle and initial playback continue from the retained time. From ended, `play()` restarts at
zero and plays exactly like `replay()`. Autoplay and automatic looping are off.

---

# 28. End

Document the canonical duration-end behavior:

```text
final render behavior
scheduler stops
state becomes ended
logical time remains exact totalDurationMs
```

The endpoint frame is requested once, scheduler stops, and no automatic repeat occurs.

---

# 29. Replay

Canonical replay:

```text
sets logical time to 0
requests the exact start frame
enters playing and continues forward
```

No ambiguity may remain for Task 6.

---

# 30. Pause

Canonical pause must:

```text
capture current anchored logical time
cancel future RAF scheduling
increment generation and supersede in-flight playback work
request/coalesce the exact paused-time frame
enter paused immediately without resetting time
```

Use single-flight/generation rules.

---

# 31. Manual Time While Paused

Explicit time/seek changes while paused must render a fresh preview frame without starting playback.

---

# 32. Scheduler vs Render Throughput

If RAF callbacks occur faster than rendering:

```text
do not accumulate frames
```

Only newest logical-time intent remains pending.

Skipped preview frames are allowed.

Logical time remains based on playback anchor, not number of rendered frames.

---

# 33. Visibility / Background Tab

Use canonical P2 behavior for:

```text
document.visibilityState
```

from Phase 4/product requirements.

The contract must state:

```text
logical progression is suspended while hidden
no hidden-time catch-up occurs
eligible prior playback resumes from retained time with a fresh anchor
```

Do not leave this implementation-defined.

---

# 34. Reduced Motion

Document exact behavior for:

```text
prefers-reduced-motion
```

without modifying Scene Engine animation semantics.

Reduced-motion handling belongs to preview scheduling/interaction, NOT Engine rewriting.

It must NOT:

```text
remove animations from Scene Graph
change easing
rewrite transition types
modify template data
```

Apply canonical P3: initial preview stays paused; explicit playback remains allowed; a transition to
reduce while playing invokes canonical pause; returning to no-preference never autoplays.

---

# CANVAS / VIEWPORT

# 35. Renderer Backing Dimensions

Scene Renderer target backing dimensions must remain exactly:

```text
ResolvedSceneGraphV1.canvas.width
ResolvedSceneGraphV1.canvas.height
```

No DPR multiplication.

No arbitrary preview-resolution mutation of Scene Graph.

---

# 36. CSS Sizing Is Separate

Browser preview viewport scaling is presentation-only.

Use CSS/container layout to fit the logical Canvas in the web UI.

CSS sizing MUST NOT alter Scene Engine/Scene Renderer logical geometry.

---

# 37. DPR Rule

Phase 4 preview host MUST NOT change Canvas backing size to:

```text
logicalSize * devicePixelRatio
```

because this violates Phase 3 target-dimension contract.

High-DPI/pixel-output concerns belong to later export/browser-host work unless canonical docs define a compatible adapter.

---

# 38. Aspect Preservation

Preview viewport must preserve the graph Canvas aspect ratio.

No stretch.

Use the canonical P4 CSS fit behavior:

```text
centered contain
no outer crop or stretch
letterbox/pillarbox unused space
```

---

# 39. Backing-Size Change

When a newly resolved graph requires different Canvas backing dimensions:

document exact host behavior.

Canvas width/height mutation clears the backing store.

The contract must specify:

- when resize occurs,
- how it interacts with single-flight,
- whether old frame preservation is possible/required,
- how failure after resize is represented.

Do not leave this implicit.

---

# 40. Preview Target Ownership

Clarify who owns the display Canvas:

```text
Browser preview host
```

Scene Renderer borrows it only for each render call.

React/presentation code must not concurrently draw into the same Canvas.

---

# PREVIEW QUALITY

# 41. Quality Modes

Document the exact canonical V1 preview quality modes from:

```text
PRODUCT_SPEC.md
PHASE_4_BROWSER_LIVE_PREVIEW.md
```

Use canonical P5: Low is maximum 15 Hz, Medium is maximum 30 Hz, High accepts every eligible RAF,
and Auto maps `navigator.hardwareConcurrency` (`<=4` Low, `5..7` Medium, `>=8` High, invalid or
missing Medium). For each mode preserve the exact effect on:

```text
render scheduling cadence
resource preparation/decoding
media frame quality
Canvas logical/backing dimensions
CSS viewport behavior
```

---

# 42. Quality Must Not Rewrite Scene Semantics

No preview quality mode may rewrite:

```text
Scene Graph geometry
animation math
transition progress
text layout
effect parameters
node count
layer order
```

unless an already-canonical preview-specific contract explicitly requires it.

---

# 43. Quality and Backing Resolution

Phase 3 requires exact target dimensions and canonical P5 resolves this exactly:

```text
preview quality MUST NOT alter Scene Renderer backing dimensions
```

Quality operates only through continuous playback cadence.

Do not silently invent scaled Scene Graphs.

---

# 44. Quality Selection

Quality selection is both explicit and automatic:

```text
explicit Low / Medium / High
Auto resolved once at creation or explicit Auto reselection
```

Auto uses only `navigator.hardwareConcurrency` and falls back to Medium for missing, zero, invalid,
or inaccessible values.

No device performance guessing based on render milliseconds unless already canonical.

---

# BROWSER RESOURCE CONTRACT

# 45. No Arbitrary Network Fetch in Controller

Browser preview controller MUST NOT accept arbitrary URL strings and fetch them directly.

Resource access occurs through an authorized browser resource mapping/adapter.

No Scene Graph URL resolution.

---

# 46. Managed Resource Identity

Preserve Phase 3 managed identity:

```text
mediaId
mediaType
font dependency identity
device dependency identity
```

Do not put raw object URLs/file paths into Scene Graph.

---

# 47. Authorized Resource Mapping

Define a Browser Preview-specific resource mapping concept.

It may contain safe browser-owned handles such as:

```text
Blob/File supplied by application
already-authorized in-memory resource handle
bundled/trusted Device asset handle
approved font source/FontFace handle
```

Use exact supported categories from existing product/security docs.

Do NOT expose arbitrary filesystem path access.

---

# 48. Raw URL Policy

Document exact policy for:

```text
http:
https:
file:
data:
blob:
```

The preview controller/provider must not turn arbitrary user strings into fetches.

If application-provided `blob:` URLs are allowed, ownership/revocation must be explicit.

Prefer provider-owned object URLs created from authorized Blob/File inputs.

---

# 49. HTML / SVG Safety

Browser Preview MUST NOT execute:

```text
HTML
script
active embedded content
```

through resource loading.

Determine SVG policy from existing upload/security requirements.

If SVG is not already a supported safe image type:

do not add it in Phase 4.

---

# 50. Image Preparation

Define browser image readiness:

```text
authorized source
→ decode/load
→ intrinsic dimensions known
→ origin-clean requirement satisfied
→ PreparedImageV1
```

Exact browser primitive may remain implementation-owned if multiple equivalent safe choices exist.

But readiness/error/lifecycle behavior must be canonical.

---

# 51. Origin Clean

Prepared resources passed to Scene Renderer must satisfy:

```text
originClean = true
```

as required by Task 2.

Cross-origin tainted browser sources must fail safely.

No CSP/CORS bypass.

---

# 52. Video Frame Stability

This is mandatory.

Because Task 9 prepares all resources before scene drawing, a prepared video frame MUST remain visually stable for the requested playback time until the renderer finishes using it.

Do NOT return a shared mutable `<video>` element that may seek to a different time before rendering.

Canonical requirement:

```text
prepareVideoFrame(request)
→ immutable/stable frame snapshot drawable for that request
```

The implementation may use a safe browser snapshot primitive chosen in Task 4, provided the prepared result obeys Phase 3 contracts.

---

# 53. Video Requested Time

Browser provider MUST consume the exact renderer request:

```text
requestedPlaybackMs
loop
muted
```

It MUST NOT recompute Engine timing.

If media duration/loop semantics require frame-time normalization, define exactly whether Task 2 request already owns the final requested time.

Preserve Phase 3 provider contract.

Do not reintroduce modulo unless canonical provider contract explicitly requires it.

---

# 54. Video Decode / Seek Readiness

Define exact readiness event/condition required before snapshotting.

Do not leave:

```text
wait until video looks ready
```

as implementation-defined.

Use standard browser media readiness semantics supported by current architecture.

If exact event strategy is not yet canonical, document the required observable guarantee rather than a browser-specific API sequence:

> snapshot must correspond to the requested frame time before provider success.

---

# 55. Video Failure

Decode/seek/snapshot failures must map through existing Scene Renderer provider result semantics.

No raw DOM exception.

---

# 56. Font Preparation

Define:

```text
approved font source
→ browser font registration/readiness
→ deterministic cssFamily
→ PreparedFontV1 ready=true
```

Do not rely on arbitrary system-font fallback beyond existing Phase 3 font contract.

---

# 57. Font Readiness

Renderer must not receive:

```text
ready=false
```

as a successful prepared font.

Browser provider waits for the requested approved font to become ready or returns canonical provider failure.

Use exact Task 2 mapping.

---

# 58. Device Preparation

Device assets are trusted/managed resources.

Define:

```text
device dependency
→ frame drawable
→ canonical screen geometry ratios
→ PreparedDeviceAssetV1
```

Browser preview does not invent Device geometry.

---

# 59. Per-Render Resource Scope

Define ownership of transient prepared browser resources.

At minimum, video frame snapshots and other render-scoped temporary drawables must have a bounded owner.

Recommended canonical model:

```text
preview session cache
+
per-render transient resource scope
```

but ONLY document this split if supported by existing architecture.

The crucial invariant:

> No transient browser resource may leak after its owning preview generation/session is disposed.

---

# 60. Provider Ownership vs Renderer Ownership

Scene Renderer borrows prepared resources and does NOT dispose them.

Therefore Browser Preview/resource adapter owns cleanup.

Document exactly when provider-owned transient resources are released:

```text
after render promise settles
after superseded render settles
on controller disposal
on resource replacement
```

as applicable.

---

# 61. Resource Cache

If Phase 4 uses a preview-session cache for reusable decoded images/fonts/device assets:

define:

```text
cache scope
key identity
replacement behavior
disposal
```

No global cross-user cache.

No unbounded cache.

If caching is not required for V1:

state that explicitly.

---

# 62. Object URL Creation

If Blob/File preview uses:

```text
URL.createObjectURL
```

the owner must be explicit.

Object URL creation must be bounded to authorized local resource handles.

---

# 63. Object URL Revocation

Every preview-owned object URL must be revoked exactly once when:

```text
resource replaced
preview session disposed
resource entry removed
```

or exact canonical lifecycle.

Never revoke while an active in-flight preparation/render still requires it.

---

# 64. Object URL Replacement

Replacing a media mapping must not immediately invalidate an object URL still borrowed by an active generation.

Use generation/resource-scope ownership.

Old URL/resource is retired only when no active preview work can use it.

---

# 65. Private Media

Private media identifiers or object URLs must not be exposed through:

```text
Scene Graph
public renderer errors
logs
DOM text
analytics
```

unless existing app policy explicitly permits it.

---

# 66. Local Media Preview

Document exact supported source categories for local unsaved media.

No upload/persistence requirement.

Local preview must work without production storage where product spec requires it.

---

# CAPABILITY CONTRACT

# 67. Required Browser Capabilities

Document the minimum required browser APIs based on actual implementation needs.

Likely categories include:

```text
Canvas 2D
requestAnimationFrame
AbortController/AbortSignal
URL.createObjectURL/revokeObjectURL if local Blob preview is canonical
image decode/load capability
video seek/decode/snapshot capability
font readiness capability
Intl.Segmenter through Engine compatibility
```

Do not require WebGL.

---

# 68. Optional Capabilities / Fallback

If:

```text
OffscreenCanvas
createImageBitmap
```

are useful but not universally required, document whether they are:

```text
optional optimization
or
hard requirement
```

and define the safe fallback.

Do not silently make an optional API mandatory.

---

# 69. Capability Failure

Unsupported required capability must produce a deterministic preview capability state/diagnostic.

Do NOT:

```text
crash
silently render wrong output
fall back to different Scene semantics
```

---

# 70. No UA Sniffing

Prefer capability detection.

No browser-name/version conditionals unless an existing canonical compatibility policy requires them.

---

# LIFECYCLE / DISPOSAL

# 71. Controller Disposal

`dispose()` or repository-equivalent terminal lifecycle must:

```text
stop RAF scheduling
abort active render/preparation
discard pending intent
release preview-owned transient resources
retire/revoke object URLs when safe
detach listeners
mark controller disposed
```

No future render may start after disposal.

---

# 72. Idempotent Disposal

Calling disposal more than once must be safe.

No double object-URL revocation or double resource disposal where harmful.

---

# 73. Replace Template / Runtime

Define whether replacing template/runtime in an existing controller:

```text
invalidates generation
recompiles
retains reusable resource cache if identities remain valid
```

Use bounded safe behavior.

---

# 74. React Component Unmount

Later React integration MUST call controller disposal.

But React unmount is NOT the canonical controller lifecycle itself.

---

# 75. No Global Listener Leak

If visibility/media-query/container listeners are used:

```text
owner
registration
removal
```

must be documented.

No module-global event listeners.

---

# REDUCED MOTION / QUALITY / VIEWPORT OWNERSHIP

# 76. Presentation vs Semantic Boundary

Reduced-motion, preview quality and CSS viewport policies MUST NOT mutate template data or Engine semantics.

They are preview-host/controller concerns only.

---

# 77. React Boundary

Document exact rule:

```text
React:
presentation
controls
user interaction wiring
status display

non-React Phase 4 modules:
compile/resolve/render orchestration
generation/single-flight
scheduler
resource lifecycle
Canvas adapters
capability detection
```

React hooks/components must not become the sole source of lifecycle semantics.

---

# 78. Minimal Web Integration

Task 8 later may prove browser integration in a minimal technical page/component.

It is NOT Template Studio.

No production editor architecture is introduced in Phase 4.

---

# SECURITY CONTRACT

# 79. Security Threat Model

`LIVE_PREVIEW.md` must include Phase 4-specific threats:

```text
arbitrary URL fetch / SSRF-like browser access
local file/path exposure
private media leakage
object URL leaks
active HTML/SVG execution
cross-origin tainted Canvas
stale async commits
resource exhaustion
unbounded RAF/render queues
listener/resource leaks
hostile media decode failure
hostile browser getters/events
```

---

# 80. Browser Network Boundary

Preview core/controller must not fetch arbitrary resources.

Any application/network adapter remains separately authorized and policy-controlled.

No CORS weakening.

No CSP weakening.

---

# 81. CSP

Phase 4 implementation must work within existing CSP policy.

Do not require:

```text
unsafe-eval
unsafe-inline
wildcard connect-src
wildcard media-src
```

unless already canonical.

If current CSP would block required Blob media/font behavior, Task 1 must identify the exact policy interaction.

Do NOT silently weaken policy.

---

# 82. Resource Size / Exhaustion

Phase 4 plan already requires bounded work.

`LIVE_PREVIEW.md` must define or reference existing canonical limits for:

```text
media dimensions
media size
preview duration
Canvas dimensions
number of active resources
```

where available.

If required limits are absent but implementation would otherwise be unbounded:

STOP with Documentation Blocker rather than inventing numbers.

---

# DETERMINISM CONTRACT

# 83. Deterministic Frame Semantics

For the same:

```text
TemplateV1
TemplateRuntimeContextV1
logical timeMs
prepared browser resources
capability/quality mode
```

the preview controller must request the same Engine/Renderer logical result.

Browser rasterization itself is not Phase 4 pixel-golden proof unless Phase 4 plan explicitly adds one.

---

# 84. RAF Is Not Semantic Input

RAF callback frequency must not change:

```text
Engine animation formulas
Scene Graph transition progress
video requestedPlaybackMs
```

Only the selected logical time changes.

---

# 85. No Clock in Explicit Seek Render

An explicit paused seek/render at `timeMs = X` must not depend on:

```text
Date.now
performance.now
current RAF timestamp
```

except for scheduling when it executes.

---

# 86. No Randomness

No `Math.random` for preview lifecycle or resource identity.

---

# 87. No Render-Time Performance Heuristic

Do not choose quality/correctness semantics based on:

```text
last render took 18ms
device benchmark
wall-clock threshold
```

unless Phase 4 plan explicitly defines such a feature.

---

# PERFORMANCE / BOUNDED WORK CONTRACT

# 88. One Active Render

Per controller/target:

```text
max active renderer calls = 1
```

---

# 89. One Pending Intent

At most newest pending intent retained.

No unbounded frame queue.

---

# 90. Resource Lifecycle Bounded

Transient render resources must be released after their lifecycle.

Preview-session caches, if canonical, require explicit bounded replacement/disposal.

---

# 91. No Per-RAF Recompile Without Need

Playback with unchanged template/runtime must reuse compiled Engine state.

Only resolve/render per logical frame.

---

# 92. No Unnecessary Resource Re-decode

If resource caching is canonical, reuse stable decoded static resources safely.

Video frame snapshot remains per requested time where required.

Do not mandate caching if existing plan intentionally defers it.

---

# 93. No Wall-Clock SLA

Do not define:

```text
must render in 16ms
must maintain 60fps
```

as correctness gates without existing product requirement.

Quality/scheduler behavior must degrade structurally through coalescing, not semantic corruption.

---

# ERROR / STATUS CONTRACT

# 94. Error Domains

`LIVE_PREVIEW.md` must distinguish:

```text
Template Engine validation/resolve failure
Scene Renderer failure
browser resource preparation failure
browser capability failure
superseded/cancelled work
controller disposed state
```

Do not collapse all domains into one opaque string.

---

# 95. Safe Diagnostics

Preview diagnostics may carry:

```text
domain/category
safe code
safe message
safe canonical path if available
generation/time context if non-sensitive
```

but MUST NOT expose raw browser/provider objects or private media locators.

Do not create a new package public error API in this documentation task.

---

# 96. Cancellation Is Not Always User Error

A render cancelled because a newer generation superseded it is normal control flow.

It should not surface as a persistent user-facing error state.

Cancellation not caused by superseding/disposal must follow canonical controller status policy.

---

# 97. Last Good Frame

Define exact behavior for:

```text
compile failure
resolve failure
resource failure
pre-commit render failure
commit failure
capability failure
```

with respect to the currently visible Canvas.

Use Phase 3 guarantees:

```text
pre-commit renderer failure → target unchanged
commit/release-only failure → renderer may clear target according to canonical behavior
```

Do not promise last-good preservation when Canvas backing dimension is resized or renderer commit failure clears target.

---

# TEST CONTRACT

# 98. Task 2 Review Gate

Task 1 is not implementation-ready merely because the document exists.

Task 2 performs an independent documentation review.

Task 2 closure requirement:

```text
Blocker: 0
High:    0
Medium:  0
Low:     0
```

before Task 3 implementation begins.

---

# 99. Future Unit Tests

`LIVE_PREVIEW.md` must require later tests for at least:

```text
compile invalidation
time-only resolve
single-flight
latest-intent coalescing
stale completion
play
pause
seek
replay
end
hidden-tab policy
reduced-motion policy
quality policy
Canvas dimension changes
resource replacement
object URL lifecycle
video-frame stability
font readiness
capability failure
dispose idempotence
React-independent controller
```

only where canonical behavior exists.

---

# 100. Future Integration Tests

Require integration proving:

```text
TemplateV1
→ compile
→ resolve
→ browser provider
→ renderSceneGraphToCanvasV1
→ Canvas
```

without Template Studio.

---

# 101. Regression Gates

Every Phase 4 implementation task must preserve:

```text
Template Schema tests
Template Engine tests
Scene Renderer tests
Scene Renderer command-trace goldens
repository format
lint
typecheck
test
build
secret scan
dependency audit
package/import boundaries
public-export boundaries
```

---

# 102. Browser Functional Tests

Define what Phase 4 means by browser-functional smoke test.

Do NOT introduce a pinned browser dependency in Task 1.

If Phase 4 plan says browser-functional test infrastructure is allowed/required later, document the expected behavior but defer tool selection to the correct task unless already canonical.

---

# 103. Pixel Regression Boundary

Phase 3 already deferred browser PNG/pixel-hash regression.

Phase 4 planning report also keeps pinned-browser pixel oracle out of scope.

`LIVE_PREVIEW.md` must preserve that:

```text
Phase 4 does NOT establish production/browser pixel-golden baseline
```

unless Phase 4 plan explicitly says otherwise.

Canvas command-trace regression remains Phase 3's renderer oracle.

---

# TASK OWNERSHIP MAP

# 104. Task 3

Document that Task 3 later owns:

```text
Browser Preview Host Foundation & Canvas Adapters
```

It does NOT own resource media lifecycle/controller scheduler.

---

# 105. Task 4

Task 4 later owns:

```text
Browser Resource Provider & Media Lifecycle
```

including canonical:

```text
image
stable video-frame snapshot
font
Device
object URL/resource lifecycle
```

---

# 106. Task 5

Task 5 later owns:

```text
Compile / Resolve / Render Preview Controller
```

including:

```text
compile invalidation
time-only resolve
single-flight
generation/coalescing
renderer orchestration
error/status plumbing
```

---

# 107. Task 6

Task 6 later owns:

```text
Visual Playback Scheduler & Interaction Lifecycle
```

including:

```text
play
pause
seek
replay/end
RAF
visibility behavior
controller playback lifecycle
```

---

# 108. Task 7

Task 7 later owns:

```text
Preview Quality, Capability & Viewport Behavior
```

including exact canonical:

```text
quality modes
capability detection/fallback
CSS sizing/aspect fit
backing dimension rules
reduced motion
```

---

# 109. Task 8

Task 8 later owns:

```text
Minimal Web Preview Integration & Functional Fixtures
```

No Template Studio.

---

# 110. Task 9

Task 9 later owns:

```text
Determinism, Security, Performance & Browser Integration Hardening
```

No new features.

---

# 111. Task 10

Task 10 later owns:

```text
Final Audit & Phase Closure
```

Independent audit, zero unresolved severity required.

---

# NON-GOALS

# 112. Explicit Non-Goals

`LIVE_PREVIEW.md` must explicitly exclude:

```text
Template Studio
editor panels
timeline editor UI
project persistence
database writes
media persistence/upload pipeline
Brand Kit persistence
production image export
production video export
FFmpeg
Headless Chromium production rendering
queue/worker
RenderJob
CreditReservation
billing
artifact storage
Store Validator
audio playback/mixing
new Scene Graph version
new renderer API
new node/effect/transition type
3D
```

---

# DOCUMENTATION STATUS UPDATES

# 113. PHASE_4_BROWSER_LIVE_PREVIEW.md

After `LIVE_PREVIEW.md` is complete and documentation checks pass:

update Task 1 status to:

```text
Complete
```

Task 2 remains not started.

Do not rewrite the Phase 4 plan architecture unless necessary for a cross-reference/status update.

If Task 1 reveals a real contradiction with the phase plan:

STOP instead of silently changing scope.

---

# 114. CURRENT_STATE.md

Update to record:

```text
Phase 4 — Browser Live Preview
Status: IN PROGRESS

Task 1 — Complete
Task 2 — Next
```

Use exact repository style and exact Task 2 title:

```text
Independent Preview Documentation Review & Implementation Gate
```

Do not mark Task 2 started.

---

# 115. docs/index.md

Change `LIVE_PREVIEW.md` from:

```text
REQUIRED BEFORE PHASE
```

to repository-equivalent:

```text
AVAILABLE
```

Add correct description and canonical reading order if needed.

Do not disturb unrelated index entries.

---

# 116. Documentation Cross-References

Add only necessary links among:

```text
LIVE_PREVIEW.md
SCENE_ENGINE.md
SCENE_RENDERER.md
PHASE_4_BROWSER_LIVE_PREVIEW.md
SECURITY.md
PROVIDERS.md
```

No duplicate canonical definitions.

`LIVE_PREVIEW.md` should reference frozen lower-layer contracts rather than copy entire documents.

---

# 117. No Implementation Changes

This task MUST NOT modify:

```text
apps/*
packages/*/src/*
packages/*/test/*
workers/*
services/*
migrations/*
package.json
pnpm-lock.yaml
```

Expected:

```text
documentation only
```

---

# 118. No Dependency Changes

Expected:

```text
new dependencies: none
```

---

# 119. Documentation Quality Gates

Run repository-supported documentation checks.

At minimum:

```text
format check
lint if documentation is included
secret scan
docs/index target/reference consistency
```

If normal repository gates are standard and inexpensive, run them.

Report actual results.

---

# 120. Documentation Self-Audit

Before marking Task 1 complete, independently search `LIVE_PREVIEW.md` for implementation-significant ambiguity around:

```text
compile invalidation
time-only resolve
timeline end
seek while playing
replay
hidden tab behavior
reduced motion
quality mode
Canvas backing dimensions
CSS aspect fit
resource source authorization
video frame stability
object URL ownership
resource disposal
single-flight
stale commit
error/last-good-frame behavior
capability fallback
React ownership
```

Every item must have exactly one canonical answer or be proven irrelevant.

If any remains ambiguous:

Task 1 is incomplete.

---

# 121. Frozen Contract Self-Audit

Verify Task 1 did NOT modify/redefine:

```text
Scene Graph 1.1
compileTemplateV1 public semantics
resolveSceneGraphAtTime public semantics
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
SceneRendererResourceProviderV1
SceneRendererSurfaceFactoryV1
Phase 3 command-trace oracle
```

---

# 122. Phase 4 Scope Self-Audit

Verify `LIVE_PREVIEW.md` did not accidentally pull in:

```text
Template Studio
production export
Headless Chromium production host
FFmpeg
queue
storage
billing
audio playback
```

---

# Completion Gate

Phase 4 Task 1 is complete only if:

```text
[ ] mandatory preflight passed
[ ] LIVE_PREVIEW.md created
[ ] Phase 4 ownership exact
[ ] Phase 4 non-goals exact
[ ] dependency direction exact
[ ] frozen Phase 3 contracts referenced, not redefined
[ ] controller boundary defined
[ ] controller inputs defined
[ ] observable preview state defined
[ ] compile/resolve/render pipeline exact
[ ] compile invalidation exact
[ ] time-only invalidation exact
[ ] compiled cache scope exact
[ ] single-flight exact
[ ] latest-intent coalescing exact
[ ] generation/revision semantics exact
[ ] stale completion semantics exact
[ ] max pending intent bounded
[ ] Engine failure behavior exact
[ ] Renderer failure behavior exact
[ ] logical time authority exact
[ ] RAF scheduler ownership exact
[ ] playback anchor model exact
[ ] timeline bounds exact
[ ] seek behavior exact
[ ] play behavior exact
[ ] pause behavior exact
[ ] replay/end behavior exact
[ ] hidden-tab behavior exact
[ ] reduced-motion behavior exact
[ ] Canvas backing dimensions exact
[ ] DPR rule exact
[ ] CSS sizing/aspect fit exact
[ ] backing-size change behavior exact
[ ] preview quality modes exact
[ ] quality does not rewrite Scene semantics
[ ] arbitrary URL fetch prohibited
[ ] authorized resource mapping defined
[ ] image readiness defined
[ ] origin-clean rule defined
[ ] stable video-frame snapshot required
[ ] font readiness defined
[ ] Device preparation defined
[ ] resource ownership/cleanup defined
[ ] object URL lifecycle exact
[ ] private media handling exact
[ ] local media preview boundary exact
[ ] required/optional browser capabilities exact
[ ] capability failure exact
[ ] controller disposal exact
[ ] disposal idempotent
[ ] listener ownership exact
[ ] React boundary exact
[ ] security threat model included
[ ] determinism contract included
[ ] bounded-work contract included
[ ] error/status domains defined
[ ] last-good-frame behavior exact
[ ] future test contract included
[ ] Task 3–10 ownership map included
[ ] no production code changed
[ ] no tests changed
[ ] no dependencies/manifests/lockfile changed
[ ] Phase 4 plan Task 1 marked complete
[ ] CURRENT_STATE updated
[ ] docs/index updated
[ ] documentation gates pass
[ ] Task 2 not started
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

List all documentation files created/changed.

## Preflight

Confirm no implementation-significant contradiction remained.

## LIVE_PREVIEW Contract

Report the created path and summarize its canonical ownership.

## Compile / Resolve / Render

Report:

- compile invalidation,
- time-only resolve,
- single-flight,
- generation/coalescing,
- stale completion behavior.

## Playback / Logical Time

Report:

- time authority,
- RAF model,
- play,
- pause,
- seek,
- replay/end,
- hidden-tab policy,
- reduced-motion policy.

## Canvas / Viewport / Quality

Report:

- backing dimensions,
- DPR behavior,
- CSS/aspect fit,
- dimension-change behavior,
- exact quality modes and semantics.

## Browser Resources

Report:

- authorized resource mapping,
- image readiness,
- stable video-frame snapshot rule,
- font readiness,
- Device preparation,
- object URL lifecycle,
- local/private media policy.

## Lifecycle / Cancellation

Report:

- controller disposal,
- active/pending bounds,
- cancellation,
- stale work,
- listener/resource cleanup.

## Security / Determinism / Performance

Summarize the canonical guarantees.

## React / Web Boundary

Confirm orchestration remains non-React and minimal web integration is not Template Studio.

## Phase 3 Contract Status

Confirm frozen Scene Graph 1.1 and Engine/Renderer public contracts are unchanged.

## Code / Dependencies

State exactly if true:

```text
No production code, tests, dependencies, manifests, lockfiles or migrations were changed.
```

## Documentation / Gates

Report:

- `LIVE_PREVIEW.md` status,
- Phase 4 plan status,
- CURRENT_STATE,
- docs/index,
- format/lint/secret/docs consistency results.

## Known Issues

For successful Task 1 state exactly:

```text
No implementation-blocking documentation ambiguity remains for Task 2 review.
```

If any ambiguity remains, Task 1 is incomplete.

## Final Decision

Use exactly one:

**Phase 4 Task 1 complete. Task 2 documentation review may begin.**

or:

**Phase 4 Task 1 incomplete. Do not begin Task 2.**

Do not begin Task 2 automatically.

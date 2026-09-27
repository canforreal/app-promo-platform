# Codex Task — Phase 4 / Task 2
## Independent Preview Documentation Review & Implementation Gate

Phase 4 Task 1 is COMPLETE.

Canonical Browser Live Preview contract now exists:

```text
docs/architecture/LIVE_PREVIEW.md
```

Canonical Phase 4 plan:

```text
docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md
```

Current status:

```text
Phase 4 — Browser Live Preview
Status: IN PROGRESS

Task 1 — Complete
Task 2 — Next
```

Task 2 owns:

```text
Independent Preview Documentation Review & Implementation Gate
```

This task is DOCUMENTATION REVIEW ONLY.

Do NOT implement Browser Live Preview code.

Do NOT begin Task 3 automatically.

---

# Verified Baseline

Phase 3 remains frozen and closed:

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

Phase 3 unresolved findings:
Blocker: 0
High:    0
Medium:  0
Low:     0
```

Phase 4 Task 1 created a canonical contract covering:

```text
compile invalidation
time-only resolve
single-flight
generation/coalescing
stale-result suppression
play/pause/seek/replay/end
hidden-tab suspension
reduced-motion host behavior
viewport centered-contain
Canvas backing dimensions
DPR boundary
Auto/Low/Medium/High preview cadence
authorized browser resource mapping
stable video-frame snapshots
font readiness
Device preparation
object URL lifecycle
private/local media
capabilities
idempotent disposal
React presentation boundary
Task 3–10 ownership
```

Task 2 must verify all of that independently.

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
8. `docs/architecture/LIVE_PREVIEW.md`
9. `docs/architecture/TEMPLATE_SCHEMA_V1.md`
10. `docs/architecture/SCENE_ENGINE.md`
11. `docs/architecture/SCENE_RENDERER.md`
12. `docs/architecture/PROVIDERS.md`
13. `docs/security/SECURITY.md`
14. Template Engine public exports/contracts
15. Scene Renderer public exports/contracts
16. Phase 4 Task 1 instruction
17. Phase 4 Task 1 policy-blocker fix instruction

Do not load unrelated application implementation unless a documentation cross-reference requires it.

---

# 0. Mandatory Preflight

Before reviewing content, verify:

```text
A. LIVE_PREVIEW.md exists.
B. It is indexed as AVAILABLE.
C. Phase 4 Task 1 is marked Complete.
D. Task 2 is documentation review only.
E. Phase 3 public contracts remain frozen.
F. Task 3 has not started.
```

If any status/source contradiction exists:

classify it as a finding.

Do not silently normalize statuses.

---

# 1. Review Philosophy

Audit `LIVE_PREVIEW.md` as if it were written by another team.

Do NOT assume the Task 1 completion report is correct.

Every implementation-significant statement must be checked against:

```text
PRODUCT_SPEC
ARCHITECTURE
Phase 4 plan
SCENE_ENGINE
SCENE_RENDERER
PROVIDERS
SECURITY
actual public TypeScript contracts where relevant
```

Completion reports are evidence only.

Canonical repository files are authority.

---

# 2. Severity Model

Classify every finding as exactly one:

```text
Blocker
High
Medium
Low
```

## Blocker

Task 3 cannot safely start.

Examples:

```text
controller ownership contradictory
compile invalidation ambiguous
timeline endpoint ambiguous
resource lifecycle leak by design
stale render can overwrite newer intent
quality mode changes Scene semantics
viewport contract violates renderer backing dimensions
missing security boundary
```

## High

Serious correctness/security/determinism issue.

Examples:

```text
object URL lifecycle can revoke too early
video frame stability not guaranteed
private media leakage possible
hidden-tab policy conflicts with scheduler
dispose semantics can leak listeners/resources
reduced motion can mutate Scene semantics
```

## Medium

Meaningful implementation or test ambiguity.

Examples:

```text
capability fallback incomplete
error-domain mapping underdefined
Task ownership overlaps
React boundary unclear
last-good-frame exception incomplete
cache bounds not implementation-ready
```

## Low

Non-functional but real documentation inconsistency.

Examples:

```text
stale wording
wrong task number
duplicate terminology
index/status drift
minor cross-reference issue
```

---

# 3. Implementation Gate

Task 3 may begin ONLY if final unresolved findings are:

```text
Blocker: 0
High:    0
Medium:  0
Low:     0
```

No known issue may be deferred merely to begin implementation.

---

# 4. Fix Policy

Task 2 MAY make minimal documentation-only fixes when the correct behavior is already clearly canonical from existing sources.

Examples:

```text
status correction
cross-reference correction
wording alignment
duplicate-definition removal
missing explicit statement already implied by frozen contract
```

Task 2 MUST STOP instead of inventing a resolution if a finding requires:

```text
new product behavior
new Engine semantic
new Renderer semantic
new Scene Graph field/version
new public API
new dependency
new browser feature requirement
new security policy
new quality threshold
new cache/retention number not already canonical
```

Such a finding remains unresolved and Task 3 must not begin.

---

# SECTION A — PHASE / SCOPE CONSISTENCY

# 5. Phase Title / Objective

Verify all active docs agree:

```text
Phase 4 — Browser Live Preview
```

Objective must remain:

```text
browser-owned preview host/controller consuming frozen Engine/Renderer contracts
```

No drift into:

```text
Template Studio
production export
Headless Chromium production host
FFmpeg
queue/worker
storage/billing
```

---

# 6. Task Ownership

Verify `LIVE_PREVIEW.md` agrees with Phase 4 plan:

```text
Task 3 — Browser Preview Host Foundation & Canvas Adapters
Task 4 — Browser Resource Provider & Media Lifecycle
Task 5 — Compile / Resolve / Render Preview Controller
Task 6 — Visual Playback Scheduler & Interaction Lifecycle
Task 7 — Preview Quality, Capability & Viewport Behavior
Task 8 — Minimal Web Preview Integration & Functional Fixtures
Task 9 — Determinism, Security, Performance & Browser Integration Hardening
Task 10 — Final Audit & Phase Closure
```

No task may own the same implementation concern ambiguously.

---

# 7. Explicit Non-Goals

Verify all active docs consistently exclude:

```text
Template Studio
advanced editor UI
project persistence
Brand Kit persistence
production PNG/JPG/WebP export
MP4 export
FFmpeg
production Headless Chromium
render queue/worker
RenderJob
CreditReservation
billing
artifact storage
Store Validator
audio playback/mixing
new node/effect/transition
new Scene Graph version
3D
```

---

# SECTION B — FROZEN LOWER-LAYER CONTRACTS

# 8. Scene Graph

Verify:

```text
Scene Graph version = 1.1
```

No Phase 4 document proposes a version change.

---

# 9. Template Engine Boundary

Verify exact public flow remains:

```text
compileTemplateV1(...)
resolveSceneGraphAtTime(...)
```

`LIVE_PREVIEW.md` must not redefine:

```text
binding resolution
theme resolution
responsive variants
font fallback
scene selection
activeRange
animation interpolation
easing
typewriter
transition progress
video requestedPlaybackMs
Device requestedPlaybackMs
audio timing
```

---

# 10. Scene Renderer Boundary

Verify exact renderer operation remains:

```text
renderSceneGraphToCanvasV1(...)
```

and existing contracts remain frozen:

```text
SceneRendererRenderInputV1
SceneRendererResourceProviderV1
SceneRendererSurfaceFactoryV1
```

No Phase 4 doc may redefine renderer commit/cancellation semantics.

---

# 11. Dependency Direction

Verify:

```text
Template Schema
→ Template Engine
→ Scene Renderer
→ Browser Live Preview
```

No reverse dependency.

---

# SECTION C — COMPILE / RESOLVE / RENDER ORCHESTRATION

# 12. Compile Invalidation

Verify the exact compile invalidation set agrees with the actual Template Engine signature/contracts.

At minimum inspect:

```text
TemplateV1
inputValues
themeOverrides
fontSelections
aspectVariantId
durationVariantId
```

If any compile input can change without invalidating compiled state:

High or Blocker depending on impact.

---

# 13. Time-Only Resolve

Verify:

```text
timeMs-only change
→ reuse compiled state
→ resolveSceneGraphAtTime
→ render
```

No unnecessary recompile.

---

# 14. Compiled Cache Scope

Verify cache is:

```text
controller/session local
```

No:

```text
module-global
cross-user
persistent
unbounded
```

cache.

---

# 15. Input Immutability

Verify preview contract does not mutate:

```text
TemplateV1
TemplateRuntimeContextV1
compiled Engine result
ResolvedSceneGraphV1
```

---

# 16. Single-Flight

Verify exact invariant:

```text
max active render = 1
```

for one controller/target.

No overlapping renderer commit attempts.

---

# 17. Pending Intent Bound

Verify:

```text
max pending intent = 1 newest
```

No FIFO backlog.

---

# 18. Generation / Revision

Verify generation is:

```text
controller-local
monotonic
not Scene Graph version
not template version
not project version
```

and stale completions cannot become current observable state.

---

# 19. Stale Commit Ordering

Verify contract correctly respects frozen Phase 3 rule:

```text
a render already inside final synchronous commit cannot be interrupted
```

But single-flight must guarantee:

```text
older generation cannot commit after a newer generation has already committed
```

No impossible promise that an in-progress synchronous commit can be rolled back.

---

# SECTION D — TIMELINE / PLAYBACK

# 20. Time Domain

Verify exact Engine domain:

```text
0 <= timeMs <= totalDurationMs
```

Exact endpoint valid.

No epsilon/modulo.

---

# 21. Initial State

Verify:

```text
time = 0
paused
initial frame requested/rendered
autoplay off
```

---

# 22. Looping

Verify:

```text
automatic timeline loop = off
```

No hidden alternate wording implying auto-repeat.

---

# 23. `play()`

Verify:

```text
paused-middle → continue from current time
ended → reset to 0 and play
```

---

# 24. `replay()`

Verify exact:

```text
supersede old work
time = 0
request time-0 frame
enter playing
continue from 0
```

---

# 25. Seek Paused

Verify:

```text
seek(t)
→ exact t render
→ remain paused
```

except endpoint:

```text
ended
```

---

# 26. Seek Playing

Verify:

```text
t < end → continue playback from fresh anchor
t == end → ended
```

No forced pause below endpoint.

---

# 27. Pause

Verify pause:

```text
captures anchored logical time
stops future RAF
supersedes stale playback render
requests/coalesces exact paused frame
controller becomes paused immediately
```

No reset.

---

# 28. End

Verify:

```text
candidate >= totalDurationMs
→ logical time = exact endpoint
→ endpoint render intent
→ scheduler stops
→ ended
→ no auto-loop
```

---

# 29. End Failure

Verify exact diagnostic behavior if endpoint render fails.

No accidental restart.

---

# SECTION E — VISIBILITY / REDUCED MOTION

# 30. Hidden Tab

Verify:

```text
hidden → logical playback suspended
```

No hidden wall-clock accumulation.

---

# 31. Visibility Resume

Only auto-resume if:

```text
was playing before hidden
AND
user did not pause/end/dispose
AND
reduced-motion transition did not cancel resume
```

Resume from retained logical time with fresh anchor.

---

# 32. Hidden Seek / Invalidation

Verify no hidden work backlog.

Newest intent only.

---

# 33. Reduced Motion

Verify reduced-motion changes scheduling/auto-play policy only.

It MUST NOT modify:

```text
Template
Scene Graph
Engine animation
transition type
easing
renderer behavior
```

---

# 34. Reduced Motion During Playback

Verify:

```text
preference becomes reduce
→ canonical pause
```

No auto-resume merely because preference later returns.

---

# 35. Explicit Playback Under Reduced Motion

Verify user can explicitly:

```text
play
replay
seek
```

and full canonical animation semantics remain.

---

# SECTION F — VIEWPORT / CANVAS

# 36. Backing Dimensions

Verify backing size exactly equals Scene Graph Canvas logical dimensions.

No:

```text
DPR multiplication
quality scaling
CSS-derived backing dimensions
```

---

# 37. CSS Fit

Verify outer preview viewport uses:

```text
centered contain
```

No stretch.

No crop.

---

# 38. Fit Formula

Verify exact:

```text
scale =
min(
  viewportCssWidth / logicalCanvasWidth,
  viewportCssHeight / logicalCanvasHeight
)
```

with displayed size derived from logical dimensions.

---

# 39. Zero Viewport

Verify zero/non-positive CSS viewport dimensions do not alter renderer backing dimensions.

---

# 40. Pure CSS Resize

Verify pure presentation resize:

```text
does not compile
does not resolve
does not rerender solely for geometry
```

---

# 41. Logical Canvas Dimension Change

Verify host resize occurs only for the current generation and before new-dimension renderer call.

Check last-good-frame exception is explicit:

```text
backing resize clears old frame
```

---

# 42. React / Canvas Ownership

Verify Browser Preview host owns Canvas drawing.

React/presentation layer must not concurrently draw into it.

---

# SECTION G — QUALITY

# 43. Modes

Exactly:

```text
Auto
Low
Medium
High
```

---

# 44. Quality Scope

Verify quality affects ONLY:

```text
continuous RAF-driven playback sampling cadence
```

not:

```text
Scene Graph
Canvas backing size
resource decode quality
image/video dimensions
text layout
effect parameters
export FPS
```

---

# 45. Low

Verify:

```text
max 15 Hz
```

using RAF timestamps.

---

# 46. Medium

Verify:

```text
max 30 Hz
```

using RAF timestamps.

---

# 47. High

Verify:

```text
every eligible RAF callback
```

with no separate 60-Hz semantic cap.

Single-flight still bounds actual render pressure.

---

# 48. Static / Explicit Invalidations

Verify these bypass playback cadence gating:

```text
initial frame
template/runtime invalidation
explicit seek
pause final frame
replay/start frame
visibility-resume retained frame
logical Canvas dimension change
resource replacement
```

---

# 49. Auto

Verify exact mapping:

```text
hardwareConcurrency <= 4  → Low
5..7                      → Medium
>= 8                      → High
missing/zero/invalid      → Medium
```

No:

```text
render-time benchmark
continuous polling
browser sniffing
adaptive wall-clock downgrade
```

---

# 50. Quality Change

Verify switching quality:

```text
does not recompile
does not alter time
does not force rerender solely for label change
```

---

# SECTION H — RESOURCE SECURITY / LIFECYCLE

# 51. Authorized Resource Mapping

Verify controller/provider accepts only authorized browser-owned mappings.

No arbitrary Scene Graph URL fetch.

---

# 52. Managed Identity

Scene Graph continues using managed identity.

No raw:

```text
file path
object URL
network URL
Blob reference
DOM node
```

embedded into Scene Graph.

---

# 53. Raw URL Policy

Review exact policy for:

```text
http:
https:
file:
data:
blob:
```

No arbitrary user string may trigger fetch/navigation/resource load.

If application-owned blob URLs are supported, ownership must be explicit.

---

# 54. Image Readiness

Verify success requires:

```text
authorized source
loaded/decoded
intrinsic dimensions known
origin-clean
```

before `PreparedImageV1`.

---

# 55. Video Frame Stability

This is a critical audit item.

Verify `prepareVideoFrame` contract guarantees:

```text
stable immutable/snapshot drawable
for the requested playback time
until renderer finishes using it
```

A shared seek-mutating `<video>` element alone is NOT sufficient if it can change before render use.

Any ambiguity here is at least High.

---

# 56. Video Timing Ownership

Verify provider does NOT recompute Engine timeline semantics.

It consumes exact renderer request.

No unapproved modulo.

---

# 57. Font Readiness

Verify success requires approved font fully ready.

No silent system fallback.

---

# 58. Device

Verify Device adapter consumes managed/trusted frame asset plus canonical prepared screen geometry.

No new geometry semantics.

---

# 59. Static Resource Cache

Audit exact cache policy.

The contract must define:

```text
scope
key identity
replacement
boundedness
disposal
```

or explicitly define no reusable session cache.

No unbounded session cache.

For reusable session resources, verify current/retired state and active-borrow accounting. A render
increments the borrow count; settlement of that exact renderer Promise decrements it. Replacement,
eviction, removal, or disposal may physically destroy a resource only when it is retired and its
borrow count is zero.

---

# 60. Per-Render Transients

Verify video frame snapshots and other transient resources have an exact owner and release point.

Renderer borrows; Preview owns cleanup.

`SceneRendererResourceProviderV1` has no prepared-resource release callback. Verify each renderer
generation owns an internal resource scope, registers a transient immediately after successful
creation, and releases it only after the corresponding `renderSceneGraphToCanvasV1` Promise settles.
The same settlement ends reusable-resource borrows. Failure, cancellation, staleness, and disposal
must not abandon scope cleanup. Do not confuse this with renderer-owned temporary-surface release.

---

# 61. Object URL Creation

Verify only authorized Blob/File input can produce preview-owned object URL.

---

# 62. Object URL Revocation

Verify exact-once safe revocation and no premature revoke while an active generation still borrows the URL/resource.

---

# 63. Resource Replacement

Verify old mapping/resource retirement waits until no active generation can use it.

No stale URL/resource use.

---

# 64. Private Media

Verify private identifiers/object URLs are not exposed via:

```text
Scene Graph
public errors
logs
analytics
DOM text
```

unless existing security policy explicitly allows something.

---

# 65. Local Unsaved Media

Verify live preview can consume authorized local unsaved media without requiring persistence/upload when product requirements demand it.

---

# 66. Active HTML / SVG

Verify Phase 4 does not introduce execution of:

```text
HTML
script
active SVG content
```

If SVG remains unsupported or sanitization is not canonical, document that accurately.

---

# SECTION I — CAPABILITIES

# 67. Required Browser Capabilities

Verify required APIs are explicitly listed and tied to actual ownership.

At minimum inspect:

```text
Canvas 2D
requestAnimationFrame
AbortController/AbortSignal
object URL APIs if local Blob preview is canonical
image readiness
video seek/decode/snapshot capability
font readiness
Intl.Segmenter compatibility through Engine
```

---

# 68. Optional Capabilities

Verify optional APIs such as:

```text
OffscreenCanvas
createImageBitmap
```

are clearly optional or required.

No accidental hard requirement.

---

# 69. Fallback

Every optional capability used by later implementation must have:

```text
safe fallback
or
explicit unsupported diagnostic
```

No semantic degradation.

---

# 70. No UA Sniffing

Verify capability detection is preferred over browser-name/version branching.

Also verify the desktop support policy is current stable plus the previous two major releases of
Google Chrome, Microsoft Edge, Mozilla Firefox, and Apple Safari. The matrix is a support policy;
feature/capability detection remains authoritative.

---

# SECTION J — CONTROLLER LIFECYCLE

# 71. Disposal

Verify dispose is terminal and performs:

```text
stop RAF
abort active work
drop pending intent
release transient resources
retire/revoke owned URLs when safe
remove listeners
mark disposed
```

---

# 72. Idempotence

Second disposal must be safe.

No double destructive cleanup.

---

# 73. No Work After Dispose

No render, scheduler callback or resource preparation may start after disposal.

---

# 74. Template / Runtime Replacement

Verify exact invalidation semantics on replacement.

No stale compiled snapshot reuse.

---

# 75. Listener Ownership

Every:

```text
visibility listener
media-query listener
viewport/container listener
```

must have explicit owner and removal lifecycle.

No module-global leak.

---

# SECTION K — ERROR / DIAGNOSTIC CONTRACT

# 76. Error Domains

Verify exact distinction among:

```text
Engine compile/resolve
Scene Renderer
browser resource preparation
capability
superseded/cancelled control flow
disposed
```

---

# 77. Safe Diagnostics

No raw:

```text
DOMException
provider object
Blob URL
private locator
File path
Canvas object
resource handle
```

in user-facing diagnostic state.

Verify the exact diagnostic domains are `engine_compile`, `engine_resolve`, `renderer`,
`browser_resource`, `capability`, `controller_input`, and `disposed`; superseded cancellation is
control flow. Redaction must additionally exclude Error stack/cause, provider/resource objects,
`Blob`/`File`, blob/private-media URLs, Canvas/context, image/video/font/device handles, and
authorization material from observable diagnostics, production logs, and analytics.

---

# 78. Superseded Cancellation

Verify superseded work is normal control flow, not persistent user-visible error.

---

# 79. Last Good Frame

Audit every domain:

```text
compile failure
resolve failure
resource failure
pre-commit renderer failure
commit renderer failure
capability failure
Canvas dimension resize
```

The contract must not overpromise last-good preservation.

---

# SECTION L — SECURITY

# 80. Arbitrary Network Access

No core/controller arbitrary fetch.

No CORS/CSP weakening.

---

# 81. CSP

Review whether canonical Browser Preview behavior requires:

```text
blob:
font-src
img-src
media-src
```

or other CSP sources.

If existing SECURITY/CSP policy conflicts with required local preview behavior:

Blocker.

Do not silently weaken CSP.

---

# 82. Local File Safety

No arbitrary filesystem path access.

Browser File/Blob handles must remain explicitly user/application-authorized.

---

# 83. Object URL Leakage

No URL stored in persistent app state/Scene Graph/logs unless explicitly allowed.

---

# 84. Resource Exhaustion

Review documented bounds for:

```text
active render count
pending intent count
resource cache
Canvas dimensions
media dimensions/size
duration
```

If implementation can otherwise grow unbounded and no bound exists:

finding.

Do not invent numeric limits during review.

Audit the canonical Browser Live Preview V1 acceptance limits:

| Resource | Encoded bytes | Dimensions / pixels | Duration | FPS |
| --- | ---: | --- | ---: | ---: |
| Image | `<= 25 MiB` | each axis `<= 8192`; total `<= 40,000,000 px` | n/a | n/a |
| Video | `<= 256 MiB` | width `<= 3840`; height `<= 2160`; total `<= 8,294,400 px` | `<= 300,000 ms` | `<= 60` when reliable metadata exists |
| Font | `<= 10 MiB` | n/a | n/a | n/a |

Current local `Blob`/`File` mappings must total `<= 512 MiB` encoded bytes per preview session.
Verify byte checks precede decode, metadata checks precede prepared-resource success, missing reliable
video FPS alone is not rejection, no FPS is estimated from wall-clock playback, and over-limit
resources are rejected without silent downscale/transcode/trim/FPS change/compression.

---

# SECTION M — DETERMINISM / PERFORMANCE

# 85. Logical Determinism

Verify same:

```text
Template
runtime context
logical time
authorized prepared resources
quality/capability state
```

produces same logical Engine/Renderer intent.

---

# 86. RAF

RAF timing only selects logical time during playback.

It does not change Engine math.

---

# 87. Explicit Seek

Paused explicit seek must not depend semantically on:

```text
Date.now
performance.now
current RAF timestamp
```

---

# 88. Randomness

No randomness in lifecycle/resource identity.

---

# 89. Quality Performance Heuristics

No wall-clock benchmark or render-duration-based semantic quality choice.

---

# 90. Structural Bounds

Verify:

```text
active render <= 1
pending intent <= 1
resource lifecycle bounded
no per-RAF compile
no frame backlog
```

---

# 91. No Correctness FPS SLA

No requirement such as:

```text
must finish in 16ms
must sustain 60fps
```

as a correctness gate.

---

# SECTION N — REACT / WEB BOUNDARY

# 92. Non-React Core

Verify canonical orchestration remains testable without React.

---

# 93. React Responsibilities

React may own:

```text
Canvas mount
viewport measurement
control events
status rendering
```

but not canonical:

```text
compile cache
generation
single-flight
scheduler logic
resource lifecycle
```

---

# 94. Minimal Web Integration

Verify Phase 4 minimal web harness is explicitly NOT Template Studio.

No editor architecture leak.

---

# SECTION O — TESTABILITY / TASK READINESS

# 95. Task 3 Readiness

Verify Task 3 can implement:

```text
Browser Preview Host Foundation & Canvas Adapters
```

without needing Task 4/5/6 decisions that remain unresolved.

Task 3's inputs/outputs must be clear.

---

# 96. Task 4 Readiness

Verify resource-provider/media-lifecycle decisions are sufficient to start later Task 4.

---

# 97. Task 5 Readiness

Verify controller contract has no missing generation/invalidation/error behavior.

---

# 98. Task 6 Readiness

Verify scheduler/playback decisions are complete.

---

# 99. Task 7 Readiness

Verify viewport/quality/capability/reduced-motion behavior is complete.

---

# 100. Task 8–10 Boundaries

Verify:

```text
Task 8 = minimal integration
Task 9 = hardening only
Task 10 = final audit
```

No hidden feature work.

---

# SECTION P — DOCUMENT QUALITY

# 101. Single Canonical Definition

Avoid duplicating entire lower-layer contracts.

`LIVE_PREVIEW.md` should reference:

```text
SCENE_ENGINE.md
SCENE_RENDERER.md
PROVIDERS.md
SECURITY.md
```

where appropriate.

If duplicate text conflicts:

finding.

---

# 102. Terminology

Verify consistent use of:

```text
logical time
generation/revision
active render
pending intent
visibility-suspended
ended
preview quality
authorized resource mapping
transient resource
session cache
```

No conflicting synonyms with different meanings.

---

# 103. Status

Verify:

```text
Task 1 = Complete
Task 2 = In review / Next as repository style permits
Task 3 = Not Started
```

Phase 4 remains:

```text
IN PROGRESS
```

---

# 104. docs/index

Verify `LIVE_PREVIEW.md` is AVAILABLE and references resolve.

---

# 105. No Implementation Code

Task 2 MUST NOT modify:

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
documentation-only review/fixes
```

---

# 106. Documentation Fixes

If Task 2 makes documentation fixes, modify only the minimum relevant canonical docs.

Possible:

```text
LIVE_PREVIEW.md
PHASE_4_BROWSER_LIVE_PREVIEW.md
PRODUCT_SPEC.md
CURRENT_STATE.md
docs/index.md
```

Do not create implementation task code.

---

# 107. Review Audit Document

After all findings are resolved, create:

```text
docs/plans/PHASE_4_PREVIEW_DOCUMENTATION_REVIEW.md
```

This becomes the independent implementation gate evidence.

If repository convention prefers another exact title already defined in Phase 4 plan, use that canonical path instead.

Do not create duplicates.

---

# 108. Review Document Required Sections

Include at least:

```text
Title
Review date
Phase / task
Scope
Sources reviewed
Methodology
Findings by severity
Frozen-contract audit
Controller/orchestration audit
Playback/visibility/reduced-motion audit
Viewport/quality audit
Resource/security/lifecycle audit
Capability/disposal audit
Determinism/performance audit
React/web boundary audit
Task-readiness audit
Documentation consistency audit
Final unresolved findings
Implementation gate decision
```

---

# 109. Findings History

If findings are discovered and fixed during Task 2:

record concise:

```text
finding
severity
canonical source
fix
verification
```

Do not hide resolved findings.

---

# 110. Review Date

Use actual current local date available to repository workflow.

---

# 111. Final Severity Table

The review document MUST contain:

```text
Blocker: 0
High:    0
Medium:  0
Low:     0
```

before implementation gate can open.

---

# 112. Phase Plan Status

Only after zero unresolved findings:

update Phase 4 plan so:

```text
Task 1 — Complete
Task 2 — Complete
Task 3 — Next
```

Use repository style.

---

# 113. CURRENT_STATE

Only after zero findings:

record:

```text
Phase 4 — Browser Live Preview
Status: IN PROGRESS

Task 1 — Complete
Task 2 — Complete
Next:
Task 3 — Browser Preview Host Foundation & Canvas Adapters
```

Do not mark Task 3 started.

---

# 114. docs/index

Add the Task 2 review document as:

```text
AVAILABLE
```

if repository convention indexes review/audit docs.

---

# 115. Documentation Gates

Run at minimum:

```text
format check
lint
secret scan
docs/index AVAILABLE-target consistency
local documentation link consistency
```

If repository standard includes other cheap doc gates, run them.

---

# 116. Frozen Contract Check

Before final decision, re-check that no Task 2 documentation fix changed:

```text
Scene Graph 1.1
Template Engine public semantics
Scene Renderer public semantics
Phase 3 command-trace oracle
```

---

# 117. No Dependency Change

Expected:

```text
new dependencies: none
package dependency fields unchanged
pnpm-lock.yaml unchanged
```

---

# 118. Final Independent Re-Read

After all fixes and status updates, re-read:

```text
LIVE_PREVIEW.md
PHASE_4_BROWSER_LIVE_PREVIEW.md
PRODUCT_SPEC.md relevant sections
CURRENT_STATE.md
PHASE_4_PREVIEW_DOCUMENTATION_REVIEW.md
```

and compare them against actual Engine/Renderer public contracts once more.

If any discrepancy remains:

do NOT open Task 3.

---

# Completion Gate

Task 2 is complete only if ALL are true:

```text
[ ] mandatory preflight passed
[ ] independent review performed
[ ] Phase 4 scope consistent
[ ] Task ownership non-overlapping
[ ] non-goals consistent
[ ] Scene Graph remains 1.1
[ ] Engine boundary exact
[ ] Renderer boundary exact
[ ] dependency direction exact
[ ] compile invalidation exact
[ ] time-only resolve exact
[ ] cache scope exact
[ ] input immutability exact
[ ] single-flight exact
[ ] pending intent bound exact
[ ] generation/stale behavior exact
[ ] playback time domain exact
[ ] initial/autoplay/loop exact
[ ] play/replay exact
[ ] seek paused/playing exact
[ ] pause exact
[ ] endpoint/end exact
[ ] hidden suspension exact
[ ] visibility resume exact
[ ] reduced-motion exact
[ ] backing dimensions exact
[ ] DPR exact
[ ] centered contain exact
[ ] resize/last-good exception exact
[ ] quality modes exact
[ ] Low/Medium/High cadence exact
[ ] Auto mapping exact
[ ] quality scope exact
[ ] authorized resource mapping exact
[ ] image readiness exact
[ ] stable video frame exact
[ ] font readiness exact
[ ] Device preparation exact
[ ] cache/transient ownership exact
[ ] object URL lifecycle exact
[ ] private/local media policy exact
[ ] active content policy exact
[ ] required/optional capabilities exact
[ ] disposal exact
[ ] listener lifecycle exact
[ ] error domains exact
[ ] safe diagnostics exact
[ ] last-good-frame semantics exact
[ ] CSP/security boundary exact
[ ] no arbitrary fetch/path access
[ ] resource exhaustion bounded/adequately specified
[ ] determinism exact
[ ] no wall-clock semantic heuristic
[ ] structural work bounds exact
[ ] React boundary exact
[ ] minimal web integration boundary exact
[ ] Task 3 implementation-ready
[ ] Task 4 implementation-ready
[ ] Task 5 implementation-ready
[ ] Task 6 implementation-ready
[ ] Task 7 implementation-ready
[ ] Task 8–10 ownership clear
[ ] LIVE_PREVIEW terminology consistent
[ ] docs/index consistent
[ ] no production/test/dependency/manifest/lockfile changes
[ ] review audit document created
[ ] documentation gates pass
[ ] final Blocker = 0
[ ] final High = 0
[ ] final Medium = 0
[ ] final Low = 0
[ ] Task 2 marked complete
[ ] Task 3 identified but not started
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

List documentation files created/changed and classify each as:

```text
review audit
canonical contract fix
plan/status fix
index/cross-reference fix
```

## Preflight

Confirm Task 2 independent review scope was canonical.

## Initial Findings

Report:

```text
Blocker:
High:
Medium:
Low:
```

List every nonzero initial finding with concise explanation.

## Resolved Findings

For every initial finding:

```text
severity
source
resolution
verification
```

## Final Findings

Report exactly:

```text
Blocker: 0
High: 0
Medium: 0
Low: 0
```

if implementation gate opens.

## Frozen Contracts

Confirm:

- Scene Graph 1.1,
- Template Engine public APIs,
- Scene Renderer public APIs,
- Phase 3 command-trace oracle

remain unchanged.

## Controller / Orchestration Review

Report compile invalidation, single-flight, generation/coalescing and stale-result audit.

## Playback / Visibility / Reduced Motion Review

Report audit result.

## Viewport / Quality Review

Report audit result.

## Resources / Security / Lifecycle Review

Report:

- authorized mapping,
- image/video/font/Device readiness,
- stable video snapshot,
- object URLs,
- private/local media,
- cache/transients,
- CSP/security.

## Capability / Disposal Review

Report capability/fallback and disposal/listener audit.

## Determinism / Performance Review

Report logical determinism and bounded-work audit.

## React / Web Boundary Review

Confirm non-React orchestration and non-Template-Studio integration boundary.

## Task Readiness

State whether Tasks 3–10 have implementation-ready ownership boundaries.

## Review Audit

Confirm path:

```text
docs/plans/PHASE_4_PREVIEW_DOCUMENTATION_REVIEW.md
```

or actual canonical equivalent.

## Code / Dependencies

State exactly if true:

```text
No production code, tests, dependencies, manifests, lockfiles or migrations were changed.
```

## Documentation / Gates

Report:

- Phase 4 plan status,
- CURRENT_STATE,
- docs/index,
- format,
- lint,
- secret scan,
- documentation reference/link checks.

## Known Issues

For successful review state exactly:

```text
None. No implementation-blocking Browser Live Preview documentation issue remains.
```

Any remaining issue means Task 3 must not begin.

## Final Decision

Use exactly one:

**Phase 4 Task 2 complete. Browser Live Preview implementation gate is open. Task 3 may begin.**

or:

**Phase 4 Task 2 review failed. Do not begin Task 3.**

Do not begin Task 3 automatically.

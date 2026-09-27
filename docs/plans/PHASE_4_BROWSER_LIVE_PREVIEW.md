# Phase 4 — Browser Live Preview Plan

## Status

COMPLETE AND CLOSED — TASKS 1–10 COMPLETE

Phase 3 — Scene Renderer remains COMPLETE and CLOSED. Phase 4 documentation gates, implementation
Tasks 3–9, and Task 10's independent final audit are complete. Final unresolved Blocker, High,
Medium, and Low findings are `0/0/0/0`; the evidence is recorded in
`docs/plans/PHASE_4_COMPLETION_AUDIT.md`.

Task 8's first complete implementation preflight found B1 route/exposure, B2 viewport/
`ResizeObserver`, and B3 browser-functional proof ambiguity together. The final documentation-only
integration freeze resolves all three without changing Tasks 3–7: `/dev/live-preview` is a
development-only App Router route; the outer content box plus one required `ResizeObserver` is the
sole viewport source; and existing Node/Vitest lifecycle-equivalence, focused React boundary tests,
and Next build/typecheck/lint form the no-new-dependency automated proof. The implementation now
passes that proof and all repository gates. Task 9's two complete hardening preflight passes found
no implementation-significant blocker; its deterministic stress, security, lifecycle, browser
smoke, and repository gates pass. Task 10 independently reconfirmed the final repository state and
closed Phase 4 without beginning a later phase.

## 1. Objective

Build the browser-owned Live Preview host that connects the completed Template Engine and Scene
Renderer boundaries so authorized template/runtime input changes can be compiled, resolved at a
logical time, and rendered immediately in the web browser without a server render.

Phase 4 proves this dependency chain:

```text
TemplateV1 + TemplateRuntimeContextV1
                ↓
        compileTemplateV1
                ↓
        CompiledTemplateV1
                ↓ logical timeMs
    resolveSceneGraphAtTime
                ↓
      ResolvedSceneGraphV1 1.1
                ↓
 renderSceneGraphToCanvasV1
                ↓
       Browser Live Preview
```

This phase consumes the completed core. It does not reopen Template Schema, Template Engine, Scene
Graph, or Scene Renderer semantics.

## 2. Roadmap Evidence

The repository contained no canonical Phase 4 title or plan before Task 0. The next phase is fixed
by existing sources rather than inferred from candidate export work:

- `AGENTS.md` orders Live Preview after Scene Engine and before Template Studio and export work.
- `ARCHITECTURE.md` Section 1 places Live Preview between Scene Engine and Render Pipeline.
- `ARCHITECTURE.md` Sections 9A and 11 define Browser Live Preview as a consumer of the shared
  Template Engine + Scene Renderer model and require ordinary edits to avoid server rendering.
- `ARCHITECTURE.md` Section 70 orders Step 4 Browser Live Preview before local/test image-render
  validation, Template Studio, and production queue/worker infrastructure.
- `PRODUCT_SPEC.md` Sections 16–20 require immediate browser preview updates, safe local media
  preview, and preview-quality modes that never alter final export quality.
- `PRODUCT_SPEC.md` Section 181 names `Template Schema → Scene Engine → Live Preview` as the first
  technical milestone before image and video export.
- `PHASE_3_COMPLETION_AUDIT.md` closes the renderer while explicitly leaving browser/headless
  orchestration, audio playback, export workers, FFmpeg, queue, storage, billing, and UI integration
  outside Phase 3.

Production rendering remains later work. Its existence does not override the explicit Browser Live
Preview ordering.

## 3. Dependency Graph

```text
COMPLETE
Template Schema v1
        ↓
Template Engine / Resolved Scene Graph 1.1
        ↓
Scene Renderer V1
        ↓

PHASE 4
Browser preview host/controller
  ├─ browser Canvas target + temporary surfaces
  ├─ browser resource preparation
  ├─ compile/resolve/render orchestration
  ├─ visual playback scheduling
  └─ capability, lifecycle, error and quality handling
        ↓

LATER CANONICAL WORK
local/test image-output validation as required by the roadmap
        ↓
Template Studio / project integration
        ↓
production queue + render worker
        ↓
image export / video-frame sequence
        ↓
FFmpeg video encoding
        ↓
StorageProvider output artifacts
        ↓
API, entitlement, billing and credit integration
```

The later branches remain subject to their own canonical documentation and phase planning. This
diagram describes dependency order, not Phase 4 ownership of those systems.

## 4. Inputs

Phase 4 consumes:

- validated `TemplateV1`;
- validated, caller-authorized `TemplateRuntimeContextV1`;
- logical preview time in milliseconds;
- a browser Canvas target;
- authorized browser-resolvable image, video, font, and Device resources;
- preview lifecycle commands such as initial render, input refresh, play, pause, seek, resize, and
  disposal as precisely fixed by Task 1 documentation;
- the existing supported-browser and capability-detection requirements.

Project persistence, Brand Kit inheritance, authorization, entitlement, and upload validation stay
outside the preview core. Their future application layer must convert approved values to the
existing runtime context and resource inputs before calling it.

## 5. Outputs

Phase 4 produces:

- a browser-rendered visual frame using the existing renderer operation;
- deterministic preview state derived from explicit template/runtime data and logical time;
- normalized browser-preview lifecycle and compatibility states;
- explicit cancellation/disposal of superseded preview work and browser-owned resources;
- test evidence that ordinary supported edits can update preview without a server render;
- a documented host boundary reusable by later Template Studio integration.

It does not produce persisted projects, downloadable files, image/video exports, queue jobs, stored
artifacts, billing records, or credit reservations.

## 6. Frozen Phase 3 Contracts

The following are inputs and MUST remain unchanged during normal Phase 4 work:

```text
SCENE_GRAPH_VERSION = "1.1"
compileTemplateV1
resolveSceneGraphAtTime
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
SceneRendererResourceProviderV1
SceneRendererSurfaceFactoryV1
Deterministic Canvas Command-Trace Golden
```

Phase 4 must not add Scene Graph fields, renderer error codes, node/effect/transition types, or a
competing rendering path. Any genuine need to change a frozen contract is an Architecture Blocker:
stop the affected task and require an explicit versioned amendment and prior-phase regressions.

## 7. Architecture Boundary

The browser preview host belongs to the web/application integration side of the architecture. React
components may own presentation and interaction, but compile/resolve/render orchestration,
cancellation, resource lifecycle, and deterministic logical-time behavior must live in testable
non-React modules rather than being embedded in UI components.

The host:

- compiles only through `compileTemplateV1`;
- resolves only through `resolveSceneGraphAtTime`;
- renders only through `renderSceneGraphToCanvasV1`;
- implements the existing resource-provider and surface-factory interfaces through browser
  adapters;
- uses the Scene Graph exactly as returned and never recomputes bindings, variants, timing,
  animation, transitions, video playback position, or node semantics;
- keeps CSS display scaling outside logical Scene Graph and renderer dimensions;
- treats the renderer result as authoritative for frame success/failure.

No new backend or public product API is part of this phase. Task 1 must document the exact internal
preview-controller lifecycle before implementation. It may not redesign any frozen public API.

## 8. Resource and Surface Ownership

Browser adapters implement, rather than alter:

```text
SceneRendererResourceProviderV1
SceneRendererSurfaceFactoryV1
```

The resource adapter may prepare decoded, origin-clean image/video drawables, loaded approved fonts,
and Device assets from caller-authorized browser resource mappings. It must not turn untrusted graph
identities into arbitrary URLs, filesystem paths, or unrestricted network requests.

Local object URLs may be used for safe pre-upload media preview. Their creation, replacement,
cancellation, and revocation are host/application responsibilities and must be deterministic and
leak-free. The Scene Renderer never revokes or disposes provider resources.

Temporary Canvas ownership remains with the injected surface factory. Every acquired surface must
continue to satisfy the Phase 3 lifecycle contract.

## 9. Preview Time and Update Ownership

The preview host owns the browser playback clock and converts it to explicit logical `timeMs`. The
Template Engine remains time-based and receives no FPS, frame index, wall clock, or browser object.

Task 1 must make the following host rules exact before production code begins:

- initial frame, play, pause, seek, replay/end behavior, and visual loop behavior;
- logical-time clamping and the relation between browser scheduling and template duration;
- invalidation rules for template, input, theme, font, media, aspect, and duration changes;
- when a compiled snapshot is reused versus replaced;
- superseded compile/resource/render cancellation and stale-result rejection;
- interaction between video-frame preparation and the visual playback scheduler;
- preview-quality mode behavior without changing export semantics;
- reduced-motion and unsupported-capability behavior;
- user-visible versus diagnostic-only preview error states.

This is a required documentation gate, not permission to invent product features.

## 10. Preview Quality and Browser Compatibility

Phase 4 owns browser-preview quality behavior only. `Auto`, `Low`, `Medium`, and `High` must remain
preview concerns and must never change stored templates or final export quality. Task 1 must use the
exact policy below and preserve existing Canvas/Renderer invariants.

Current and approximately the last two major Chrome, Edge, Safari, and Firefox versions remain the
product target. Required capabilities include the existing Scene Renderer baseline. Unsupported
capabilities must produce an explanatory compatibility state; security controls must not be
disabled for compatibility.

### 10.1 Canonical Playback Policy

Browser Live Preview starts paused at exact logical time `0` and requests the time-zero frame. It
does not autoplay and does not automatically loop.

- `play()` from a paused time below `totalDurationMs` keeps that time, establishes a fresh
  browser-time anchor, and starts RAF playback.
- `play()` from `ended` is semantically identical to `replay()`: supersede current work, set time to
  `0`, request the time-zero frame, enter playing, and continue forward.
- `seek(t)` accepts only finite `0 <= t <= totalDurationMs`. While paused it renders exact `t` and
  remains paused, except the endpoint becomes `ended`. While playing, a seek below the endpoint
  renders exact `t`, establishes a fresh anchor, and continues playing; seeking to the endpoint
  becomes `ended`.
- `pause()` captures logical time from the current anchor and requests/coalesces one exact paused-
  time frame. Only synchronous Task 5 acceptance stops future RAF scheduling, increments the
  generation, supersedes active playback work, and enters paused (or ended at the endpoint);
  rejection preserves the old playing state/anchor/RAF. Repeated pause is idempotent. Pause at
  `ended` retains `ended`.
- On the first playback candidate at or beyond `totalDurationMs`, time becomes the exact endpoint,
  one endpoint intent is retained, RAF stops, and state becomes `ended`. There is no modulo,
  epsilon, or automatic restart. Endpoint failure remains an error at endpoint and never loops.

Task 6 uses one injected scheduler environment whose `nowMonotonicMs()` values, RAF callback
timestamps, and visibility-change timestamps are finite millisecond values from the same relevant-
global monotonic time origin; fractional milliseconds are preserved. Eligible
visible programmatic command captures/anchors read `nowMonotonicMs()` exactly once, current RAF
callbacks use their callback timestamp, and visibility transitions use the same document's
`visibilitychange` `Event.timeStamp`. Accepted hidden play/replay/seek takes one ordering-watermark
read but creates no progression anchor; idempotent/no-op branches perform no clock read. The
playback core does not read `Date.now()`, `new Date()`, or `performance.now()` directly. A thin
browser scheduler adapter binds `performance.now()`, RAF, document visibility, and the visibility
event from one Window/Document realm; it does not replace event creation time with a later handler-
time reading. Task 7 remains the owner of browser capability policy.

Visible progression uses a logical/monotonic anchor pair created at the command or resume event,
not at the first RAF callback:

```text
candidateLogicalTime =
  anchorLogicalTimeMs
  + (tMs - anchorMonotonicMs)
```

For programmatic commands, `tMs` is the single `nowMonotonicMs()` reading. For RAF sampling, `tMs`
is the same-origin callback timestamp; for visibility transitions it is the same-origin event
timestamp. A stale callback is rejected before its timestamp is consumed. If any calculation
reaches or passes the current endpoint, the exact endpoint is requested, playback becomes `ended`,
and the anchor/RAF are invalidated; endpoint semantics take precedence even between RAF callbacks.
Browser timer coarsening is permitted, so exactness is relative to the environment timestamp rather
than a claim of physically exact time.

Because `Event.timeStamp` represents event occurrence rather than handler execution, an earlier
visibility listener can create a newer command anchor before Task 6's listener runs. Visibility
elapsed time is therefore `max(0, eventTimestampMs - anchorMonotonicMs)`: the event timestamp
remains the source, handler-time `performance.now()` is not substituted, and logical time never
rewinds.

Playback rate is fixed at `1x` in Phase 4. RAF cadence may skip preview frames but never changes
Engine time semantics.

### 10.2 Canonical Hidden-Tab Policy

When visible playback receives a hidden event, the host consumes that event's same-realm
`Event.timeStamp`, captures and endpoint-normalizes the anchored event time, invalidates the old
anchor/RAF, sets the orthogonal public visibility state to `hidden`, and requests the corresponding
static Task 5 time.
Below the endpoint, playback remains `playing` as suspended play intent; at the endpoint it becomes
`ended`. `visibility_suspended` is not a public playback state, and hidden duration never advances
logical time.

Accepted hidden play/replay/seek records one command-time ordering watermark but creates no
progression anchor. On visibility return, eligible `playing` plus `hidden` resumes from the current
Task 5 intended time with a fresh anchor whose monotonic component is the greater of that visible
event's same-realm `Event.timeStamp` and the later hidden-command watermark, when one exists.
Pause,
endpoint intent/clamp, current render error, and disposal remove that eligibility. Explicit hidden
seek, replay/play-from-ended, and `setDocument` intents are sent to Task 5 immediately without a
progression anchor; Task 6 creates no hidden deferred-render queue and no hidden catch-up. Paused,
ended, and disposed states never start merely because visibility changes.

### 10.3 Canonical Reduced-Motion Policy

`prefers-reduced-motion: reduce` affects host autoplay/scheduling only. It never rewrites template,
Scene Graph, animation, easing, transition, typewriter, video-time, Engine, or Renderer semantics.

Preview already starts paused at time zero. Explicit `play()`, `replay()`, and `seek()` remain
available and show full canonical animation. If the preference changes to `reduce` while playing,
the host performs canonical pause and requires explicit play to resume. Returning to
`no-preference` never autoplays. If the change occurs while hidden, visibility auto-resume is
cancelled. Reduced-motion changes alone do not recompile.

### 10.4 Canonical Viewport Policy

The outer preview viewport uses centered CSS `contain` semantics: the complete logical Canvas is
visible, never stretched or cropped, and unused area is presentation-owned letterbox/pillarbox
space. For positive viewport dimensions:

```text
scale = min(
  viewportCssWidth / logicalCanvasWidth,
  viewportCssHeight / logicalCanvasHeight
)

displayCssWidth  = logicalCanvasWidth  * scale
displayCssHeight = logicalCanvasHeight * scale
```

A zero/non-positive viewport produces zero displayed layout size until positive dimensions return.
CSS-only resize recalculates contain sizing and does not compile, resolve, or render solely for
geometry.

Canvas backing dimensions always equal the resolved logical Canvas dimensions. DPR and quality do
not multiply or reduce them. When a current new graph changes logical dimensions, the host sets
Canvas width/height before rendering; that resize clears the backing store. Last-good-frame
preservation is therefore not guaranteed across this resize, and a subsequent pre-commit failure
may leave a clear Canvas at the new dimensions. Without a dimension change, Phase 3 target-
preservation rules remain authoritative.

### 10.5 Canonical Preview-Quality Policy

Phase 4 supports exactly `Auto`, `Low`, `Medium`, and `High`. Quality affects only continuous
RAF-driven playback render-intent cadence:

| Mode | Canonical scheduling behavior |
| --- | --- |
| Low | accept at most one playback sample per `1000 / 15` RAF-timestamp milliseconds |
| Medium | accept at most one playback sample per `1000 / 30` RAF-timestamp milliseconds |
| High | every eligible RAF callback may propose the newest logical-time intent; there is no separate 60 Hz cap |
| Auto | resolve once from `navigator.hardwareConcurrency`: finite integer `<=4` → Low, `5..7` → Medium, `>=8` → High, missing/zero/invalid/inaccessible → Medium |

Auto resolves at controller creation or when Auto is explicitly selected and remains stable until
another selection. It is not continuously polled and uses no wall-clock benchmark, render-duration
heuristic, or browser sniffing.

Initial frame, template/runtime invalidation, explicit seek, pause final frame, replay/start frame,
visibility-resume retained frame, logical-dimension change, and resource replacement bypass quality
cadence and render as soon as single-flight/coalescing allows. Quality changes affect subsequent
playback sampling only; they do not recompile, change current time, or force a paused-frame rerender.

All modes preserve identical Scene Graph, backing dimensions, CSS fit, resources, decode semantics,
text/effect/node behavior, transitions, and requested media time. There is no quality-specific
resource downsampling. Hidden state produces no samples. After visibility resume cadence uses a
fresh sampling anchor. Under reduced motion, explicit playback uses the selected/resolved tier.

Quality cadence is not Scene Engine FPS or export FPS and is not a render-throughput SLA. If
rendering is slower, the single-flight newest-intent rule drops intermediate preview samples.

### 10.6 Cross-Policy Precedence

Playback scheduling applies this conceptual precedence:

```text
disposed
→ ended / explicit paused
→ reduced-motion forced pause after preference transition
→ visibility suspension
→ playing
→ quality cadence eligibility
→ single-flight/latest-intent coalescing
```

None of these policies changes the limit of one active render and at most one newest pending intent.
P1–P5 were added after the initial Task 1 preflight correctly identified their absence. Task 1 is
complete. The first Task 2 review found documentation issues, which were remediated and then closed
by the successful independent re-review recorded in the Phase 4 preview documentation review.

### 10.7 Task 7 Final Contract Freeze

Task 7 exposes the exact non-React `BrowserLivePreviewHostControllerV1` family and always creates,
subscribes to, and owns one private Task 6 playback controller. Its factory returns an explicit
success/controller or safe diagnostic result; initial quality defaults to Auto, initial viewport is
required, and hard Task-7-owned capability failure returns no partial controller.

Quality cadence is implemented only by decorating the Task 6 scheduler supplied during private
construction. Low and Medium pass a RAF timestamp when cadence history is null or
`delta >= 1000/15` or `delta >= 1000/30`; High passes every current RAF. Task 6 cancellation and
selected/effective quality changes reset history. Same-quality and unchanged Auto reselection are
no-ops. Static Task 5/6 intents bypass the decorator without a duplicate Task 7 render path.

The required Task-7-owned capability is one event-driven reduced-motion query. Hardware concurrency
is an optional Auto hint; invalid access resolves to Medium. A real transition to reduce updates the
host preference and delegates one canonical Task 6 pause when playing; returning to no-preference
does not autoplay, and explicit playback remains available. Viewport is explicit caller input;
presentation uses only the current last-successful-frame receipt and the Task 3 contain helper,
never Canvas inspection, DPR, DOM measurement, or a render side effect.

The immutable host snapshot composes selected/effective quality, reduced motion, presentation, and
the nested Task 6 snapshot. Same-value operations do not publish. Nested Task 6 publication,
listener re-entry, terminal owned disposal, post-disposal rejection, cadence reset, logical-size,
capability, and the full Task 7 event matrices are frozen in `LIVE_PREVIEW.md` Section 4.3 and
Sections 9–13. No completed lower-layer public contract changes.

## 11. Browser Pixel Regression Decision

Phase 4 includes real-browser functional integration and visual smoke verification for the preview
host. The deterministic Phase 3 command-trace goldens remain the canonical automated renderer-
semantics regression gate.

Automated PNG/pixel-hash goldens and a pinned Headless Chromium oracle are deferred to the later
canonical headless/export-host layer. The repository does not currently define a pinned browser,
font/media fixture bundle, tolerance policy, or approved browser-automation dependency. Phase 4
must not silently introduce those decisions or claim cross-browser pixel identity.

No new dependency is approved by this plan. If an implementation task demonstrates that a new
browser-testing dependency is necessary, it must be proposed with maintenance, license, security,
pinning, and determinism evidence and receive task-level approval before installation.

## 12. Explicit Non-Goals

Phase 4 does not include:

- Template Studio editing panels, timeline/keyframe authoring, project save/load, or advanced editor
  UI;
- project, Brand Kit, media-library, authentication, authorization, or entitlement implementation;
- production render API, `RenderJob`, `CreditReservation`, billing, credit ledger, or cache logic;
- queue publication, worker execution, distributed cancellation, retry, reconciliation, or
  scheduling;
- image encoding/download, PNG/JPG/WebP artifact generation, video frame export, MP4, FFmpeg,
  storage output, signed URLs, or retention cleanup;
- Store Validator behavior;
- audio playback, mixing, synchronization, or export;
- Headless Chromium production hosting;
- new Template Schema fields, Scene Graph fields/version, renderer contracts, node types, effects,
  transitions, fonts, codecs, formats, or product features;
- public/share preview, SEO preview, template-card preview loops, or marketing UI;
- automated cross-browser pixel/PNG golden infrastructure.

## 13. Task Sequence

### Task 1 — Canonical Browser Preview Contract Documentation

Create `docs/architecture/LIVE_PREVIEW.md`, fixing the exact controller, logical-time, invalidation,
quality, capability, resource/object-URL, lifecycle, cancellation, error, and test contracts listed
by this plan. This task changes documentation only.

**Status: Complete.** The mandatory preflight was repeated after P1–P5 were made canonical and found
no remaining implementation-blocking contradiction. `docs/architecture/LIVE_PREVIEW.md` now fixes
the complete host/controller contract. Task 2 subsequently completed its remediation and
independent re-review.

### Task 2 — Independent Preview Documentation Review & Implementation Gate

Audit the new Live Preview architecture against every canonical input to this plan, resolve only
documented findings through explicit follow-up documentation tasks, and open implementation only at
unresolved Blocker/High/Medium/Low counts of `0/0/0/0`.

**Status: Complete.** The independent re-review compared the remediated contract with canonical
product, architecture, security, provider, Engine, Renderer, and actual TypeScript contracts. Three
additional Medium transcription findings were resolved from existing canonical sources. Final
unresolved counts are `0/0/0/0`; the evidence is recorded in
`docs/plans/PHASE_4_PREVIEW_DOCUMENTATION_REVIEW.md`. That review opened the Task 3 implementation
gate.

### Task 3 — Browser Preview Host Foundation & Canvas Adapters

Establish the testable non-React host boundary plus browser target and temporary-surface adapters
that satisfy the frozen Scene Renderer contracts without adding another rendering implementation.

**Status: Complete.** The new `@app-promo/browser-live-preview` package owns the non-React browser
host foundation. It provides caller-owned display-Canvas adaptation, exact logical backing-size and
pure CSS-contain helpers, an injected synchronous `SceneRendererSurfaceFactoryV1` browser adapter,
and a foundational Canvas capability probe. Task 3 adds no resource provider, controller,
scheduler, React integration, rendering implementation, external dependency, or canonical semantic
change. Package, Phase 3 regression, repository quality, security, import, and public-boundary gates
pass. Task 4 follows; its first preflight later stopped on B1–B3 as recorded below.

### Task 4 — Browser Resource Provider & Media Lifecycle

Implement browser preparation for authorized image, video-frame, font, and Device resources,
including origin-clean validation, readiness, replacement, cancellation, object-URL ownership, and
deterministic cleanup.

**Status: Complete.** The repeated mandatory preflight confirmed that the exact media/font
allowlist, provider-owned video source-time formula, browser-provider failure matrix, borrow-safe
retirement, and object-URL lifecycle are canonical and mutually consistent. The browser package now
owns a typed authorized-resource registry, exact local-source admission limits, atomic replacement
and removal, bounded reusable preparation, renderer-Promise resource scopes, borrow tracking,
stable per-render video snapshots, font readiness, trusted Device mappings, and idempotent session
cleanup. Browser failures are sanitized into the frozen provider reasons, cancellation retains
renderer precedence, and object URLs are created lazily and revoked exactly once only after
retirement and final operation/borrow settlement. Phase 3 contracts and dependencies are unchanged;
At that checkpoint, Task 5 was not started.

### Task 5 — Compile / Resolve / Render Preview Controller

Implement the exact Template Engine-to-Scene Renderer orchestration, compiled-snapshot invalidation,
immediate edit refresh, stale-result suppression, and normalized preview state defined by Task 1.

**Status: Complete.** The repeated mandatory preflight confirmed that public
`getCompiledTemplateDurationMsV1(compiled)` supplies the exact inclusive Engine-owned endpoint;
document replacement, diagnostic mapping, render-scope settlement, observation, command-result,
and disposal contracts are canonical and mutually consistent. The framework-independent browser
controller now owns compile/cache invalidation, exact-time resolve/render orchestration,
deterministic revision/generation state, one-active/one-newest-pending single-flight work, active
abort and stale-result suppression, Task 3 backing/surface integration, and one Task 4 resource
scope per renderer invocation. It publishes immutable synchronous snapshots, preserves
last-good-frame metadata except after target-clearing failures, separates immediate command
rejections from asynchronous pipeline diagnostics, and disposes its owned resource session
idempotently. Package, repository, regression, visual, security, dependency, import, and public
boundary gates pass. At that checkpoint, Task 6 had not started.

### Task 6 — Visual Playback Scheduler & Interaction Lifecycle

Implement the documented play, pause, seek, replay/end, logical-time, visibility, cancellation, and
disposal behavior without adding audio playback or changing engine timing semantics.

**Status: Complete.** Its endpoint
source is the current compiled snapshot through
`getCompiledTemplateDurationMsV1`; Task 6 must not recompute Engine duration semantics. Its first
mandatory preflight stopped correctly on B1–B6. The canonical playback/visibility snapshot, hidden
explicit-intent policy, render-error pause behavior, replacement playback policy, owned Task 5
composition, and Task 7 reduced-motion ownership are now fixed. A later mandatory preflight stopped
correctly on M1 because RAF timestamps alone could not capture exact command/visibility event time
between callbacks. The canonical Task 6 scheduler now supplies same-origin `nowMonotonicMs()` and
RAF timestamps, exact endpoint-normalized event capture, visible-playing `setDocument` time
synchronization through Task 5's synchronous accepted-intent publication, and fresh resume anchors.
The final Web-standards contract freeze additionally fixes the same-realm visibility event
timestamp payload, exact Task 6 controller/factory surface, all 78 event/state cells, all 24 Task 5
async-state cells, accepted-only scheduler mutation, replacement Wait/interruption behavior,
two-call rejection fallback, re-entrant newest-command precedence, and deterministic acceptance
coverage. The framework-independent playback controller now composes exactly one private Task 5
controller through the required injected scheduler environment. It implements accepted-only
play/pause/replay/seek/replacement transitions, same-origin event and RAF anchoring, hidden-time
suspension, stale-work suppression, exact endpoint behavior, immutable observation, and terminal
owned disposal without duplicating compile/resolve/render logic. Deterministic tests cover all 78
state/event cells and all 24 Task 5 async-state cells. Package, repository, regression, visual,
security, dependency, import, and public-export gates pass. At that checkpoint Task 7 had not
started.

### Task 7 — Preview Quality, Capability & Viewport Behavior

Implement the documented Auto/Low/Medium/High preview behavior, CSS/display sizing, capability
detection, reduced-motion handling, and safe unsupported-browser state without affecting exports.

**Status: Complete.** The final frozen `BrowserLivePreviewHostControllerV1` family is implemented as
a framework-independent owner of exactly one private Task 6 controller. It composes immutable
snapshots, decorates only the injected scheduler RAF seam for Low/Medium/High cadence, resolves Auto
from the optional hardware hint, observes one required reduced-motion query, and derives explicit
caller-owned viewport presentation only from committed frame receipts. Endpoint, cancellation,
quality-change, reduced-motion, ownership, re-entry, and disposal behavior are covered by
deterministic tests. Task 3–6 public contracts and render/playback logic remain unchanged.

### Task 8 — Minimal Web Preview Integration & Functional Fixtures

Integrate the preview host into a minimal browser test/demo boundary that proves immediate supported
document/input/theme updates and error/compatibility states without beginning Template Studio or
project persistence. Media/Device fixture coverage is included only when current construction-time
trusted resources support it deterministically without a new dependency or network reliance. This
is non-product technical validation, not public/authenticated product UI; it must not bypass the
future `UI_UX_RULES.md` gate.

**Status: Complete.** The exact surface is the internal,
development-only `apps/web` App Router route `/dev/live-preview`; non-development runtime resolves
through server-side `notFound()` and creates no preview tree. A client component owns one Task 7
host and one outer-content-box observer per mount, derives every adapter from the mounted Canvas
realm, applies Task 7 presentation only through Canvas CSS, and performs the frozen cleanup order.
The initial content box is border-box minus borders and padding; later updates use
`contentBoxSize` with `contentRect` fallback. Existing Node/Vitest lifecycle-equivalence tests,
focused source boundaries, and Next lint/typecheck/build are the complete Task 8 automated proof;
real-browser evidence was deferred to Task 9. Static, animated, and responsive/aspect fixtures compile
through the public Template Engine and use no network or resource mappings. Fixture changes use
`setDocument()` on the existing host; playback, quality, reduced-motion, presentation, and render
work remain delegated to Tasks 3–7. B1–B3 are closed. At that checkpoint, Task 9 had not started.

### Task 9 — Determinism, Security, Performance & Browser Integration Hardening

Audit hostile browser/resource boundaries, lifecycle leaks, stale async results, bounded scheduling,
real-browser functional behavior, renderer parity, and all prior regression gates.

Status: **Complete.** Two independent full preflight passes found no implementation-significant
blocker and no canonical numeric timing budget. Hardening therefore uses deterministic operation
counts, bounded-growth invariants, and small repeatable churn sets rather than wall-clock
thresholds. Resource retirement, Task 5 latest-intent single-flight behavior, Task 6 RAF/visibility,
Task 7 cadence/reduced-motion/viewport, and Task 8 mount/resize/fixture lifecycles are stress-tested.
One hostile same-realm getter regression now maps to the frozen sanitized host-creation failure
without changing any public API. Interactive browser smoke covers all three fixtures, seek,
quality, reduced-motion observation, and the production-route 404; repository-installed browser
automation remains absent and no dependency was added. At that checkpoint, Task 10 had not
started.

### Task 10 — Final Audit & Phase Closure

Independently audit Tasks 1–9 from canonical documentation, source, tests, package exports,
browser-functional evidence, and quality/security gates; close Phase 4 only at unresolved
Blocker/High/Medium/Low counts of `0/0/0/0`.

**Status: Complete.** Two independent full passes over canonical documentation, source, tests,
public declarations, manifests, lockfile, web integration, generated artifacts, and quality/
security boundaries found no unresolved findings. The completion evidence is recorded in
`docs/plans/PHASE_4_COMPLETION_AUDIT.md`. No production source, tests, public contracts,
dependencies, manifests, lockfile, migrations, or later-phase implementation changed in Task 10.

Tasks are ordered. A later task must not be pulled into an earlier task merely because its adapter
or test would be convenient.

## 14. Security Strategy

Phase 4 tests and reviews must prove:

- browser, template/runtime, and resource inputs are untrusted;
- resource identities cannot trigger arbitrary URL fetching, SSRF-like proxy behavior, local-file
  access, path traversal, script execution, or active HTML/SVG execution;
- private media contents and browser object URLs are not logged, placed in analytics, or exposed as
  public URLs;
- only explicitly public configuration enters the browser bundle;
- decoded resources are origin-clean and Canvas-safe before rendering;
- CSP is not weakened merely to make previews work;
- stale async completions cannot replace a newer preview;
- object URLs, media handles, scheduled callbacks, and listeners are released on replacement and
  disposal;
- hostile provider/Canvas/browser failures produce safe states without raw stacks, paths, tokens,
  or media details.

## 15. Determinism Strategy

For the same validated template, runtime context, logical time, authorized resource content, and
preview configuration, the host must invoke the existing engine/renderer chain predictably.

Browser scheduling determines when a frame is requested, not the logical semantics of that frame.
Wall-clock timing, callback count, decode completion order, object identity, device-pixel ratio,
locale, and resource arrival order must not become hidden Template Engine or Scene Renderer inputs.
Stale work must be rejected by explicit generation/ownership rules defined in Task 1.

## 16. Performance and Bounded Work

No wall-clock FPS or latency SLA is introduced. Structural gates must cover:

- at most one current preview generation owning committed state;
- bounded scheduled callbacks and cancellation of obsolete work;
- reuse of compiled state when Task 1 says inputs affecting compilation are unchanged;
- no overlapping unbounded decode/render loops;
- no full Canvas allocation per rendered node outside the existing surface contract;
- bounded resource caches, if any are later justified and documented;
- capability-based preview-quality behavior without mutating export data;
- cleanup on unmount, replacement, error, cancellation, and unsupported capability.

## 17. Failure and Cancellation Ownership

Browser capability, compile, resolve, resource-readiness, frame-render, scheduling, and lifecycle
failures belong to the preview host and must be normalized as documented preview states. This plan
does not invent public error codes.

The renderer's `AbortSignal` remains local to a single render call. The host owns cancellation of
superseded browser work and stale-result rejection. Distributed render-job cancellation and retry
do not belong to Phase 4.

## 18. Test Strategy

Phase 4 tasks must add only tests relevant to the browser-preview boundary:

- unit tests for controller state, invalidation, logical time, scheduling, generation ownership,
  cancellation, disposal, quality selection, and capability handling;
- contract tests for browser resource-provider and surface-factory adapters;
- integration tests for `compileTemplateV1 → resolveSceneGraphAtTime → renderSceneGraphToCanvasV1`;
- deterministic tests with controlled logical time and stable resources;
- security tests for hostile URLs/identities, unsafe media, stale async results, object-URL leaks,
  capability failures, and secret/private-data exposure;
- resource/process-lifecycle tests for replacement, error, cancellation, and teardown;
- browser-functional smoke tests for immediate supported edits, playback controls, compatibility
  states, and CSS/display scaling;
- explicit evidence that no server render, queue, worker, storage, billing, or export path is used.

Automated PNG/pixel-hash comparison is not a Phase 4 gate. Existing Scene Renderer command-trace
goldens remain mandatory.

## 19. Regression and Quality Gates

Every implementation task must preserve:

```text
Template Schema tests
Template Engine tests
Scene Renderer tests
Scene Renderer deterministic command-trace goldens
repository format
repository lint
repository typecheck
repository tests
repository build
secret scan
dependency audit
package/import boundaries
public-export/declaration boundaries
```

Task-specific preview tests supplement these gates; they do not replace them.

## 20. Canonical Decisions Reused

- V1 feature scope is frozen.
- Browser Live Preview precedes production rendering and ordinary edits require no server render.
- Template Engine owns compile, input/theme/font resolution, variants, timing, and animation.
- Scene Renderer owns visual realization and is shared by browser preview and later export hosts.
- Scene Graph 1.1 and Phase 3 renderer contracts are frozen.
- Application/project layers own authorization, Brand Kit/project state, and runtime-context
  construction.
- Preview may use safe local object URLs, while private media remains private.
- Preview quality never changes final export quality.
- Browser support uses capability detection and safe compatibility messaging.
- React owns presentation/interaction, not reusable orchestration/business rules.

## 21. New Decisions Introduced by This Plan

- The evidence-backed Phase 4 title is **Browser Live Preview**.
- Phase 4 owns only the browser preview host/controller and adapters; production export remains a
  later phase.
- Tasks 1–2 are mandatory documentation and independent-review gates that establish the canonical
  Live Preview architecture contract before production implementation.
- Visual preview scheduling is in scope; audio playback is not.
- Real-browser functional smoke verification is in scope; automated pinned-browser PNG/pixel-hash
  regression is deferred to the later headless/export-host layer.

These are scope and ownership decisions derived from existing roadmap order. They do not change a
product or Phase 3 public contract.

## 22. Planning Risks

| Risk | Required control |
| --- | --- |
| Browser callback/decode order causes stale frames | Task 1 exact generation model; Tasks 5–6 stale-result and cancellation tests |
| Object URL, media, listener, or callback leak | Task 4 lifecycle ownership; Tasks 6 and 9 teardown tests |
| Browser capability or font/media drift | Tasks 1, 4, 7, and 9 capability/readiness gates |
| Hidden renderer fork in UI code | Tasks 3, 5, and 10 package/import and single-renderer audits |
| Resource exhaustion from repeated edits/playback | Tasks 5–7 bounded scheduling and cleanup; Task 9 adversarial tests |
| Private media or secrets enter logs/analytics/bundles | Tasks 4, 8, and 9 security scans and negative tests |
| Preview quality mutates export semantics | Task 1 contract, Task 7 tests, Task 10 independent audit |

## 23. Open Questions

Implementation-blocking open questions: 0.

Tasks 1–2 are intentionally documentation-first gates for exact internal host behavior already
bounded by this plan. They are not permission to reopen the roadmap, V1 scope, or frozen Phase 3
contracts.

Non-blocking later-phase decisions remain deferred to their owning phases: production Headless
Chromium pinning, pixel-golden tolerance, image encoding, FFmpeg/codec settings, render jobs,
distributed cancellation/retry, artifact storage, retention execution, Store Validator integration,
and credit/billing orchestration.

## 24. Entry Gate

Task 1 may begin only from the completed Phase 3 baseline. No Phase 4 production implementation may
begin until Task 1 creates `docs/architecture/LIVE_PREVIEW.md` and Task 2's independent
documentation review reports zero unresolved findings.

## 25. Completion Gate

Phase 4 closes only when:

- Tasks 1–9 are complete in order;
- Task 10's independent audit passes;
- browser preview uses the existing Template Engine and Scene Renderer operations exclusively;
- immediate supported input/theme/media refresh works without server rendering;
- lifecycle, cancellation, capability, quality, security, determinism, and bounded-work gates pass;
- all prior regression and repository gates pass;
- a Phase 4 completion audit records actual evidence;
- final unresolved findings are exactly:

```text
Blocker: 0
High:    0
Medium:  0
Low:     0
```

Task 10 alone may mark Phase 4 COMPLETE. No later phase begins automatically.

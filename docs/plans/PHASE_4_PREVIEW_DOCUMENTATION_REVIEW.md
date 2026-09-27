# Phase 4 Browser Live Preview — Independent Documentation Review

## Review Date

2026-09-25 (Europe/Istanbul)

## Phase / Task

Phase 4 — Browser Live Preview
Task 2 — Independent Preview Documentation Review & Implementation Gate

## Scope

This review independently compared the Browser Live Preview architecture with the frozen product,
architecture, security, provider, Template Engine, Scene Renderer, and actual TypeScript public
contracts. The prior remediation report was not treated as proof. No production implementation,
test, dependency, manifest, lockfile, migration, Scene Graph, or Phase 3 public-contract change was
made.

## Sources Reviewed

- `AGENTS.md`
- `docs/index.md`
- `ARCHITECTURE.md`
- `docs/product/PRODUCT_SPEC.md`
- `docs/plans/CURRENT_STATE.md`
- `docs/plans/PHASE_3_COMPLETION_AUDIT.md`
- `docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md`
- `docs/architecture/LIVE_PREVIEW.md`
- `docs/architecture/TEMPLATE_SCHEMA_V1.md`
- `docs/architecture/SCENE_ENGINE.md`
- `docs/architecture/SCENE_RENDERER.md`
- `docs/architecture/PROVIDERS.md`
- `docs/security/SECURITY.md`
- Template Engine package-root exports, compile/resolve inputs, runtime context, and Scene Graph version
- Scene Renderer package-root exports, render input, prepared resources, provider, surface, result, and error contracts
- Phase 4 Task 1 instruction, policy-blocker fix, Task 2 instruction, and findings-remediation instruction

## Methodology

The review traced each implementation-significant Live Preview rule back to an active canonical
source or actual public TypeScript declaration. It separately audited phase scope, ownership,
compile/resolve/render orchestration, logical time, playback, visibility, reduced motion, Canvas,
quality, resources, browser capabilities, disposal, diagnostics, security, determinism, bounded
work, React boundaries, task readiness, status, and documentation references. Completion reports
were treated only as historical evidence.

## Initial Findings by Severity

```text
Blocker: 0
High:    0
Medium:  3
Low:     0
```

### M1 — Video provider source-time ownership was incomplete

- Severity: Medium
- Source: `SCENE_RENDERER.md` and `PreparedVideoFrameRequestV1` / `PreparedVideoFrameV1`
- Finding: `LIVE_PREVIEW.md` required a stable requested-time snapshot but did not state that the
  provider consumes `requestedPlaybackMs`, `loop`, and `muted` unchanged, owns source-duration and
  loop-aware normalization, and reports `resolvedPlaybackMs` without recomputing Engine time.
- Resolution: The existing Phase 3 provider behavior was added without changing the public API.
- Verification: The final wording matches the TypeScript request/result shapes and Scene Renderer
  provider ownership.

### M2 — Low/Medium cadence interval source was incomplete

- Severity: Medium
- Source: Phase 4 plan and Task 1 P5 policy
- Finding: `LIVE_PREVIEW.md` stated 15 Hz and 30 Hz caps but omitted their exact
  `1000 / 15` and `1000 / 30` RAF-timestamp eligibility intervals.
- Resolution: Both modes now use the exact canonical RAF-timestamp intervals.
- Verification: Quality remains host sampling only and does not change logical time, resources,
  graph semantics, backing dimensions, or export behavior.

### M3 — Hidden/reduced-motion interaction was incomplete

- Severity: Medium
- Source: Phase 4 plan P2/P3 and Task 1 policy-blocker fix
- Finding: Hidden entry said “last eligible” rather than current anchored logical time, and a
  reduced-motion transition while visibility-suspended did not explicitly cancel auto-resume.
- Resolution: Hidden entry now captures current anchored time; a hidden reduced-motion transition
  cancels visibility auto-resume; explicit reduced-motion playback uses the selected quality tier.
- Verification: Hidden time never accumulates, visibility uses fresh anchors, and Scene semantics
  remain unchanged.

## Resolved Findings

All three initial findings were documentation-only omissions whose behavior was already canonical.
They were corrected only in `docs/architecture/LIVE_PREVIEW.md`. No finding required a new product,
security, architecture, Engine, Renderer, Scene Graph, dependency, or public-API decision.

## Frozen-Contract Audit

- `SCENE_GRAPH_VERSION` remains exactly `"1.1"`.
- Template Engine still exposes `compileTemplateV1` and `resolveSceneGraphAtTime` with the actual
  `TemplateV1`, `TemplateRuntimeContextV1`, opaque `CompiledTemplateV1`, and `timeMs` boundaries.
- Scene Renderer still exposes `renderSceneGraphToCanvasV1`, `SceneRendererRenderInputV1`,
  `SceneRendererResourceProviderV1`, and `SceneRendererSurfaceFactoryV1` unchanged.
- The provider still has exactly `prepareImage`, `prepareVideoFrame`, `prepareFont`, and
  `prepareDevice`; it has no prepared-resource release callback.
- Phase 3 prepare-then-commit, synchronous final commit, cancellation checkpoints, temporary-surface
  lifecycle, provider ownership, error taxonomy, and command-trace oracle remain unchanged.

## Controller / Orchestration Audit

Any template content or runtime-context change recompiles; time-only changes reuse the current
controller-local compiled snapshot. Inputs and compiled/graph results remain immutable. One
controller has at most one active renderer call and one newest pending intent. Controller-local
monotonic generations, abort, Promise settlement, and stale-result checks prevent an older result
from becoming current while respecting a final synchronous commit that has already begun.

## Playback / Visibility / Reduced-Motion Audit

Initialization is paused at exact zero and requests the time-zero frame. Playback is fixed at 1x,
does not autoplay or loop, and defines exact play, replay, pause, paused/playing seek, endpoint, and
endpoint-failure behavior. Hidden time is suspended with no catch-up or FIFO backlog. Resume occurs
only from retained anchored time when still eligible. Reduced motion pauses active/suspended
playback scheduling, cancels hidden auto-resume, never rewrites Scene semantics, and never resumes
automatically merely because the preference returns.

## Viewport / Quality Audit

Canvas backing dimensions equal resolved graph dimensions and are never multiplied by DPR or
quality. CSS presentation is centered contain. Finite non-positive viewport dimensions yield zero
display size without changing backing dimensions or suppressing unrelated logical work. Low uses
`1000 / 15`, Medium uses `1000 / 30`, and High uses every eligible RAF callback. Auto uses the
canonical one-time `hardwareConcurrency` mapping at creation/reselection. Explicit invalidations
bypass cadence, and a quality-label change alone does not recompile, alter time, or rerender.

## Resource / Security / Lifecycle Audit

The preview accepts only authorized managed mappings and performs no arbitrary URL fetch or local
path access. Image, video, font, and Device readiness match the prepared-resource contracts. Video
frames are immutable per-render snapshots. Renderer Promise settlement ends its borrow; the
generation scope cleans transients, while reusable session entries retire only after borrow count
reaches zero. Object URLs follow the same exactly-once borrow-safe retirement rule.

Browser Preview limits are consistent across Live Preview, Product Spec, Security, and the Task 2
gate: image `25 MiB` / `8192` per axis / `40,000,000` pixels; video `256 MiB` / `3840 x 2160` /
`8,294,400` pixels / `300,000 ms` / at most 60 FPS when reliable metadata exists; font `10 MiB`;
current local mappings `512 MiB` per session. Missing reliable FPS metadata alone does not reject,
and wall-clock FPS estimation or silent conversion is prohibited. Private media, CSP/CORS,
origin-clean, active-content, diagnostic-redaction, and object-URL rules are mutually consistent.

## Capability / Disposal Audit

Required Canvas, RAF, Abort, visibility, reduced-motion, Engine segmentation, and resource-specific
capabilities are explicit. `OffscreenCanvas`, `createImageBitmap`, and `ResizeObserver` remain
optional with safe fallbacks; WebGL is not required and UA sniffing does not select semantics.
Disposal is terminal and idempotent, cancels scheduling, aborts active work, drops pending work,
removes listeners, retires resources, waits for safe settlement, revokes URLs exactly once, and
permits no later work or observable callback.

## Determinism / Performance Audit

Logical time, graph resolution, and renderer inputs do not depend on frame count, DPR, locale,
decode order, or quality heuristics. Explicit paused seeks do not depend on wall-clock time. Work is
structurally bounded by one active render, one newest pending intent, one compiled snapshot,
current-mapping-only cache, generation-owned transients, schema bounds, and preview media limits.
No correctness FPS/latency SLA, frame backlog, adaptive render-duration heuristic, or uncontrolled
randomness is introduced.

## React / Web Boundary Audit

The controller remains non-React and independently testable. React may mount the Canvas, measure
CSS viewport, wire controls, and present state/diagnostics; it does not own compilation,
generations, scheduling, resources, object URLs, or drawing semantics. Minimal Phase 4 web
integration is explicitly not Template Studio.

## Task-Readiness Audit

- Task 3 owns only the non-React host foundation and Canvas adapters.
- Task 4 owns the browser provider and media/resource lifecycle.
- Task 5 owns compile/resolve/render orchestration and diagnostics.
- Task 6 owns playback, logical time, visibility, and reduced motion.
- Task 7 owns quality, capabilities, and viewport behavior.
- Task 8 owns minimal non-Studio integration and browser fixtures.
- Task 9 owns hardening of already-defined behavior.
- Task 10 owns independent final audit and Phase closure.

The boundaries are implementation-ready and non-overlapping. Task 3 is next but remains not started.

## Documentation Consistency Audit

`LIVE_PREVIEW.md`, Product Spec, Security, Providers, Scene Engine, Scene Renderer, the Phase 4 plan,
CURRENT_STATE, docs index, and actual package-root declarations agree. The canonical desktop
browser matrix is current stable plus the previous two major Chrome, Edge, Firefox, and Safari
releases, with capability detection authoritative. No missing AVAILABLE target or broken local
documentation link remains.

## Final Unresolved Findings

```text
Blocker: 0
High:    0
Medium:  0
Low:     0
```

## Implementation Gate Decision

The Phase 4 Browser Live Preview documentation gate is open. Task 3 may begin when explicitly
requested; this review did not start it.

## Post-Review Task 6 Ownership Amendment

The later Task 6 mandatory preflight identified an ownership conflict that was not visible at the
Task 2 checkpoint. Canonical ownership is now clarified without rewriting the historical review:

- Task 6 owns playback state, RAF anchors/scheduling, visibility lifecycle, and composition of its
  private Task 5 controller.
- Task 7 owns reduced-motion detection and policy together with preview quality, capability, and
  viewport behavior.

The existing reduced-motion product semantics are unchanged. This amendment changes only task
placement and removes the former overlap between Tasks 6 and 7.

## Post-Review Task 6 Monotonic Clock Amendment

A later Task 6 implementation preflight found M1: RAF callback timestamps alone were insufficient
to capture the exact logical time of pause, visibility, and document-replacement events occurring
between callbacks. Canonical Task 6 scheduling now uses one injected environment in which
`nowMonotonicMs()` and RAF callback timestamps are millisecond values from the same monotonic time
origin. At that checkpoint, commands/events used exactly one `nowMonotonicMs()` reading and current
RAF callbacks used their own timestamp after stale-generation checks. The later final freeze below
supersedes only the visibility-event source while preserving programmatic command timing.

The completed Task 5 contract and tests independently confirm the required replacement bridge: an
accepted exact-time command publishes its `intendedTimeMs` synchronously before returning, and the
immediately following `setDocument()` provisionally preserves that current intended time. Visible
playing replacement therefore captures event time, synchronizes it through the public Task 5
command, and later resumes from a fresh resume-time anchor; hidden duration and replacement latency
do not advance logical time.

This amendment does not change product playback behavior or reopen the historical Task 2 gate. It
makes the existing exact-time semantics implementable and deterministically testable. Task 6
remains incomplete pending re-run; Task 7 remains not started.

## Post-Review Task 6 Final Web-Standards Contract Freeze

The final pre-implementation audit reviewed the complete Task 6 event/state machine before making
any correction. It found six implementation-significant documentation groups: the visibility
listener lacked its event timestamp payload; the same-realm browser clock boundary was incomplete;
the exhaustive event/state matrix and exact Task 6 public surface were not fixed; the Task 5 async
state matrix was absent; replacement Wait/interruption behavior was incomplete; and accepted-only
command mutation, two-call replacement rejection, plus re-entrant command ordering were not fully
specified. All six were documentation-only and required no completed lower-layer public-contract
change.

This amendment supersedes only the visibility-timing sentence in the preceding M1 amendment:
programmatic commands use `nowMonotonicMs()`, RAF sampling uses the RAF callback timestamp, and
visibility transitions use the same Document's `visibilitychange` `Event.timeStamp`, not a later
handler-time clock read. All values belong to one Window/Document relevant-global time origin;
fractional milliseconds are preserved, while browser timer coarsening/jitter remains permitted.
If an earlier listener creates a newer command anchor before Task 6 consumes that same event,
visibility elapsed time is floored at zero against the anchor so occurrence-time delivery cannot
rewind logical time. Accepted hidden play/replay/seek similarly records one command-time ordering
watermark without creating a progression anchor; a later-delivered visible event anchors at the
greater of its occurrence timestamp and that watermark.
The active contract now includes all 78 event/state cells and all 24 Task 5 async-state cells,
exact accepted/rejected command ordering, replacement Wait behavior, terminal disposal, and a
deterministic acceptance-test obligation for every branch.

The timing model follows the W3C High Resolution Time, WHATWG DOM Event timestamp, and WHATWG HTML
animation-frame definitions:

- <https://w3c.github.io/hr-time/>
- <https://dom.spec.whatwg.org/#dom-event-timestamp>
- <https://html.spec.whatwg.org/multipage/imagebitmap-and-animations.html#animation-frames>

The completed Task 5 source/tests were rechecked: accepted `requestRenderAtTime(t)` synchronously
publishes `intendedTimeMs = t`, and an immediately following `setDocument()` provisionally
preserves that value. Task 6 remains incomplete; its implementation contract is frozen and may be
re-run. Task 7 remains not started.

## Post-Review Task 7 Final Contract Freeze

The first complete Task 7 preflight audited the entire quality, cadence, reduced-motion, viewport,
capability, ownership, observation, and disposal surface before stopping. It found seven
implementation-significant documentation/public-contract groups together: B1 exact public API and
snapshot; B2 Task 7 ownership/disposal of Task 6; B3 scheduler-decoration cadence seam and reset
matrix; B4 reduced-motion environment/state/rejection ordering; B5 explicit viewport and
receipt-owned logical size; B6 Task-7-owned capability scope/publication; and B7 observation plus
the exhaustive event matrix.

The final documentation-only freeze closes B1–B7 without changing completed lower-layer code or
contracts. Task 7 is the exact `BrowserLivePreviewHostControllerV1` family, owns one private Task 6
controller, decorates only its injected scheduler RAF functions, and uses `delta >= interval` with
one underlying RAF and the complete reset matrix. Auto accepts only positive integer hardware
values; reduced motion is one required event-driven query; viewport is explicit caller input; and
logical presentation size comes only from the last successful renderer receipt. Capability
creation order, immutable observation, same-value no-ops, nested Task 6 publication, re-entry,
terminal disposal, public exports, and all Task 7 events are now exact.

A second full pass was performed from scratch across the seven groups, current Task 3–6 public
contracts, browser facts, acceptance tests, and Task 8 boundary. It found no remaining
implementation-significant ambiguity. Task 7 remains incomplete but its implementation task may be
re-run. Task 8 has not started.

## Post-Review Task 8 Final Integration Contract Freeze

The later complete Task 8 implementation preflight found all three integration blocker groups
together: B1 left the internal route and exposure policy undefined; B2 left the initial viewport,
observed box, `ResizeObserver`, dedupe, and failure behavior undefined; and B3 required React/DOM
functional proof that the installed Node-only test stack could not provide while new external
dependencies were forbidden.

The final documentation-only freeze closes B1–B3 without changing completed Task 3–7 public
contracts. The exact surface is the development-only `apps/web` App Router route
`/dev/live-preview`, guarded server-side with non-development `notFound()` and absent from product
navigation. The outer container content box is authoritative: initial size is the finite border
box minus borders and padding, one required observer uses `contentBoxSize` first and `contentRect`
as fallback, equal tuples are suppressed, and Task 7 presentation changes only inner Canvas CSS.

Task 8 uses no new browser-test dependency. Deterministic Node/Vitest lifecycle and DOM-adapter
harnesses, focused React source/import boundaries, and web lint/typecheck/Next build are the
canonical three-layer proof. Strict Mode is proven by mount-A/cleanup-A/mount-B lifecycle
equivalence, not claimed as a real-browser run. Real-browser automation and stress remain Task 9.
Task 8 remains incomplete pending an explicit implementation re-run; Task 9 has not started.

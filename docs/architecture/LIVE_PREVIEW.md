# Browser Live Preview Architecture

## Status

AVAILABLE — canonical Phase 4 Browser Live Preview contract; Phase 4 is COMPLETE and CLOSED.

This document is the source of truth for the Phase 4 browser Live Preview host. It does not change
Template Schema, Scene Graph 1.1, Template Engine, or Scene Renderer public contracts. The
independent Task 2 documentation gate and Phase 4 Tasks 3–10 are complete.

Canonical lower-layer and policy references are [Scene Engine](./SCENE_ENGINE.md),
[Scene Renderer](./SCENE_RENDERER.md), [Phase 4 Browser Live Preview plan](../plans/PHASE_4_BROWSER_LIVE_PREVIEW.md),
[Security](../security/SECURITY.md), and [Providers](./PROVIDERS.md). Those documents retain
ownership of their respective contracts; this document defines only the browser preview host.

## 1. Purpose and Scope

Browser Live Preview connects the existing deterministic pipeline to one browser-owned Canvas:

```text
authorized TemplateV1 + RuntimeContextV1
  -> compileTemplateV1
  -> resolveSceneGraphAtTime
  -> renderSceneGraphToCanvasV1
  -> preview Canvas
```

The host owns orchestration, logical playback time, browser resources, viewport presentation,
quality cadence, cancellation, diagnostics, and disposal. It MUST NOT reimplement layout,
animation, transitions, effects, node drawing, or Scene Graph validation.

The following remain outside Phase 4: Template Studio, persistence, public/share previews, audio
playback or mixing, production image/video export, queue/worker/storage/credit paths, FFmpeg,
headless-browser export, new schema or graph fields, and new renderer error codes.

## 2. Frozen Dependencies

The host consumes, without wrapping them in competing semantic APIs:

- `compileTemplateV1({ template, runtimeContext })`;
- `resolveSceneGraphAtTime({ compiled, timeMs })`;
- `SceneRendererRenderInputV1`;
- `SceneRendererResourceProviderV1`;
- `renderSceneGraphToCanvasV1(input)`;
- Scene Graph version `1.1` and the current renderer error/result taxonomy.

`compileTemplateV1` is the only compile boundary. `resolveSceneGraphAtTime` is the only logical-time
evaluation boundary. `renderSceneGraphToCanvasV1` is the only visual realization boundary. The
preview never edits a resolved graph or converts it to another rendering model.

## 3. Ownership Boundaries

The browser preview host owns:

- immutable input snapshots and one current compiled snapshot;
- logical time and playback controls;
- generation, pending intent, and one active render controller;
- the final HTML Canvas target and browser temporary-surface factory;
- the browser implementation of `SceneRendererResourceProviderV1`;
- authorized resource mappings, readiness, cache entries, object URLs, and cleanup;
- CSS viewport fit and preview-only cadence quality;
- capability detection and normalized preview state/diagnostics.

Template Engine owns compilation and time resolution. Scene Renderer owns validation, resource
preparation ordering, scratch/scene surfaces, drawing, transitions, and final-target commit.
React owns presentation and event wiring only. It MUST NOT own clocks, generations, resource
lifetimes, compile caches, or rendering semantics.

## 4. Conceptual Controller Contract

Phase 4 may implement this contract internally; Task 1 does not create a new public package API.
One controller instance owns exactly one preview session and one final Canvas target.

Required inputs are:

- a validated/authorized `TemplateV1` snapshot;
- a complete `RuntimeContextV1` snapshot;
- one final HTML Canvas and its 2D context;
- CSS viewport width and height in finite CSS pixels, with non-positive values following the
  zero-presentation policy in Section 10;
- an authorized resource mapping snapshot;
- preview quality: `Auto | Low | Medium | High`;
- current reduced-motion preference and document visibility.

Required commands are conceptually `setDocument`, `setResources`, `setViewport`, `setQuality`,
`play`, `pause`, `seek`, `replay`, `retry`, and `dispose`. Implementations may choose names, but MUST
preserve the behavior in this document.

### 4.1 Command Acceptance and Rejection

Task 5 controller commands use one synchronous acceptance/rejection result:

```ts
type BrowserLivePreviewCommandResultV1 =
  | { readonly ok: true }
  | {
      readonly ok: false;
      readonly diagnostic: BrowserLivePreviewDiagnosticV1;
    };
```

`ok: true` means only that the controller accepted the command as a valid intent or lifecycle
operation. It does not mean that compilation, resolution, resource preparation, rendering, or frame
commit succeeded. Those asynchronous outcomes are published only through `getSnapshot()` and
`subscribe()`.

`ok: false` means the command was rejected synchronously before it became an intent. Rejection does
not increment generation or document revision, replace pending work, abort active work, compile,
resolve, create a resource scope, invoke the renderer, mutate Canvas, replace the current snapshot,
or notify subscribers. Command-result diagnostics use the same safe shape and redaction rules as
snapshot diagnostics.

Immediate rejection is limited to information available at call time:

- a command other than idempotent `dispose()` after terminal disposal returns `ok: false` with
  domain `disposed`;
- non-finite, negative, or otherwise malformed Task 5-owned command arguments return `ok: false`
  with domain `controller_input`;
- when the current revision already has `totalDurationMs`, a requested time above it returns
  `ok: false` with domain `controller_input`; exact endpoint time remains accepted;
- when duration is still `null`, a finite nonnegative time is accepted. If compilation later proves
  it above the endpoint, the accepted intent publishes an asynchronous `controller_input` snapshot
  error instead of retroactively changing its synchronous success result.

For Task 5, `setDocument(...)`, `requestRenderAtTime(...)`, and `retry()` return this result.
`dispose()` also returns it: first and repeated disposal return `ok: true`, because repeated disposal
is an accepted idempotent lifecycle operation. The first call alone publishes the terminal
snapshot. A rejected command reports through its return value only; an accepted command that later
fails reports through the snapshot only. The same diagnostic is never duplicated across both
channels.

State is orthogonal rather than one error-prone combined enum:

- lifecycle: `uninitialized | ready | disposed`;
- work: `idle | updating`;
- playback: `paused | playing | ended`;
- diagnostic: absent or the latest normalized compile, resolve, renderer, resource, capability, or
  host diagnostic;
- last-good frame: available or unavailable.

Valid initialization sets logical time to exact `0`, enters `paused`, and requests/renders the exact
time-zero frame. Before that first successful frame the lifecycle is `uninitialized`. A successful
final-target commit makes it `ready`. `updating` may coexist with any non-disposed playback state. A
recoverable failure records a diagnostic; it does not invent a separate rendering engine state.
`disposed` is terminal and rejects or ignores later commands without starting work.

### 4.2 Task 6 Playback Observation

Task 6 composes, and does not alter, the Task 5 controller contract. Its public state is exactly:

```ts
type BrowserLivePreviewPlaybackStateV1 = "paused" | "playing" | "ended";

type BrowserLivePreviewVisibilityStateV1 = "visible" | "hidden";

interface BrowserLivePreviewPlaybackSnapshotV1 {
  readonly playbackState: BrowserLivePreviewPlaybackStateV1;
  readonly visibilityState: BrowserLivePreviewVisibilityStateV1;
  readonly renderSnapshot: BrowserLivePreviewRenderSnapshotV1;
}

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

These names and methods are the complete Task 6 public command surface.
`requestRenderAtTime()` and `retry()` remain private Task 5 composition details;
Task 6 exposes `seek()` and play/replay recovery instead. The scheduler
environment is required injection; Task 6 does not add an optional second clock
or an ambient-global factory overload. A browser host adapter that supplies it
must obey the one-realm binding in Section 8.

`visibility_suspended` is not a public playback state. `playing` plus `hidden` means that play intent
remains active while continuous logical-time progression is suspended. The current logical-time
intent and duration remain exclusively `renderSnapshot.intendedTimeMs` and
`renderSnapshot.totalDurationMs`; Task 6 adds no competing time or duration field.

Task 6 owns exactly one subscription to its private Task 5 controller. `getSnapshot()` returns the
same immutable Task 6 snapshot object until `playbackState`, `visibilityState`, or the Task 5
`renderSnapshot` object reference changes. A change to any of those three components creates and
publishes one new snapshot before listeners are notified. Internal RAF callbacks, anchors, handles,
generations, or resume bookkeeping do not publish by themselves. Subscription order, exception
isolation, re-entrancy, and idempotent unsubscribe follow Section 7.1; registration does not invoke
the listener. Construction starts `paused`, reflects the current environment visibility, and wraps
Task 5's current snapshot without requesting a duplicate time-zero render.

### 4.3 Task 7 Host Public Contract

Task 7 is one framework-independent host wrapper around exactly one private Task 6 controller. Its
public contract is exactly:

```ts
type BrowserLivePreviewQualityV1 = "auto" | "low" | "medium" | "high";
type BrowserLivePreviewEffectiveQualityV1 = "low" | "medium" | "high";
type BrowserLivePreviewReducedMotionPreferenceV1 = "reduce" | "no-preference";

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

interface BrowserLivePreviewReducedMotionQueryV1 {
  getPreference(): BrowserLivePreviewReducedMotionPreferenceV1;
  subscribe(
    listener: (preference: BrowserLivePreviewReducedMotionPreferenceV1) => void,
  ): () => void;
}

interface BrowserLivePreviewHostEnvironmentV1 {
  getHardwareConcurrency(): number | undefined;
  createReducedMotionQuery(): BrowserLivePreviewReducedMotionQueryV1 | null;
}

interface BrowserLivePreviewHostControllerInputV1 {
  readonly playback: CreateBrowserLivePreviewPlaybackControllerInputV1;
  readonly environment: BrowserLivePreviewHostEnvironmentV1;
  readonly initialViewport: BrowserLivePreviewViewportV1;
  readonly initialQuality?: BrowserLivePreviewQualityV1;
}

interface BrowserLivePreviewHostSnapshotV1 {
  readonly selectedQuality: BrowserLivePreviewQualityV1;
  readonly effectiveQuality: BrowserLivePreviewEffectiveQualityV1;
  readonly reducedMotion: BrowserLivePreviewReducedMotionPreferenceV1;
  readonly presentation: BrowserLivePreviewPresentationV1;
  readonly playbackSnapshot: BrowserLivePreviewPlaybackSnapshotV1;
}

interface BrowserLivePreviewHostControllerV1 {
  getSnapshot(): BrowserLivePreviewHostSnapshotV1;
  subscribe(listener: () => void): () => void;
  setDocument(
    template: TemplateV1,
    runtimeContext: TemplateRuntimeContextV1,
  ): BrowserLivePreviewCommandResultV1;
  setQuality(quality: BrowserLivePreviewQualityV1): BrowserLivePreviewCommandResultV1;
  setViewportSize(
    viewport: BrowserLivePreviewViewportV1,
  ): BrowserLivePreviewCommandResultV1;
  play(): BrowserLivePreviewCommandResultV1;
  pause(): BrowserLivePreviewCommandResultV1;
  replay(): BrowserLivePreviewCommandResultV1;
  seek(timeMs: number): BrowserLivePreviewCommandResultV1;
  dispose(): BrowserLivePreviewCommandResultV1;
}

type BrowserLivePreviewHostCreateResultV1 =
  | { readonly ok: true; readonly controller: BrowserLivePreviewHostControllerV1 }
  | { readonly ok: false; readonly diagnostic: BrowserLivePreviewDiagnosticV1 };

declare function createBrowserLivePreviewHostControllerV1(
  input: BrowserLivePreviewHostControllerInputV1,
): BrowserLivePreviewHostCreateResultV1;
```

Omitted `initialQuality` means `auto`. Task-7-owned hard capability failure is a creation failure,
so the snapshot has no separate capability field. Runtime lower-layer state remains nested in
`playbackSnapshot.renderSnapshot`. The factory validates the initial viewport, establishes the
required reduced-motion observation, reads the initial preference, resolves quality, constructs a
cadence-decorated scheduler, creates exactly one Task 6 controller, subscribes to it exactly once,
and only then returns the host. Failure before Task 6 construction returns no partial controller
and leaves no listener behind. There is no borrowed Task 6 mode or ownership flag.

The current host snapshot is immutable and referentially stable until selected/effective quality,
reduced motion, presentation values, or the nested Task 6 snapshot reference changes. Registration
does not invoke a subscriber. Notifications use insertion order, a stable listener batch,
exception isolation, and synchronous re-entrant command semantics. A nested Task 6 publication is
composed before notification and is not republished merely because the forwarding command returns.

First disposal marks Task 7 terminal, invalidates cadence, removes its reduced-motion listener,
unsubscribes from Task 6, disposes the owned Task 6 exactly once, reads its terminal snapshot,
publishes at most one changed final host snapshot, notifies the current batch, and clears host
subscribers. Repeated disposal is accepted without cleanup/publication. Subscription after disposal
returns an idempotent no-op; every other command returns the canonical `disposed` rejection without
calling Task 6 or changing the final snapshot.

The exhaustive Task 7 event contract is:

| Event | Canonical result |
| --- | --- |
| `CONSTRUCT` | Validate viewport, establish reduced-motion capability, resolve quality, decorate scheduler, create/subscribe one Task 6, then publish the initial host snapshot; any Task-7-owned failure returns no controller. |
| `SET_QUALITY_LOW/MEDIUM/HIGH` | Valid different selected/effective value publishes once and resets cadence; the same non-Auto selection is an accepted no-op. |
| `SET_QUALITY_AUTO` / `RESELECT_AUTO` | Re-read hardware hint every time; publish/reset only if selected or effective value changes. |
| `PLAY`, `PAUSE`, `REPLAY`, `SEEK`, `SET_DOCUMENT` | Delegate once to Task 6; compose each synchronous nested publication and do not duplicate it after return. Rejection preserves Task 7-owned state. |
| `SET_VIEWPORT_SAME` | Accepted no-op. |
| `SET_VIEWPORT_POSITIVE/NONPOSITIVE` | Accept, recompute presentation, and publish only if a public presentation value changes; never render. |
| `SET_VIEWPORT_NONFINITE` | Synchronous `controller_input/invalid_viewport`; no state or notification. |
| `TASK6_SNAPSHOT_UPDATE` | Replace nested reference, recompute receipt-owned presentation, and publish once iff a public field changes. |
| `REDUCED_MOTION_REDUCE` | Ignore duplicate; otherwise store preference, call Task 6 pause once only when playing, and compose ordered nested state. |
| `REDUCED_MOTION_NO_PREFERENCE` | Ignore duplicate; otherwise publish preference only, without autoplay/render. |
| `DISPOSE` | Execute the owned terminal sequence and publish at most one changed final snapshot. |
| `REPEATED_DISPOSE` | Accepted no-op. |
| `POST_DISPOSE_COMMAND` | Canonical `disposed` rejection with stable terminal snapshot. |

These rules apply across paused/playing/ended, visible/hidden, updating/ready/error/disposed,
selected/effective quality, reduced-motion, and viewport combinations. A public snapshot is
published only when one of its five components changes. Same-quality, unchanged Auto resolution,
same viewport, duplicate preference, and private cadence-history changes never notify. A re-entrant
newer command operates on the already-published current snapshot, receives its own later batch,
and is never rolled back by outer work.

## 5. Compile, Resolve, and Render

For an accepted document intent the host MUST:

1. snapshot the full template and full runtime context;
2. compile through `compileTemplateV1`;
3. if compilation succeeds, retain that exact opaque compiled result;
4. read the Engine-owned endpoint through `getCompiledTemplateDurationMsV1(compiled)`;
5. validate the exact logical time against that endpoint before resolution;
6. resolve the current exact logical time through `resolveSceneGraphAtTime`;
7. when the generation is still current, set backing dimensions to the resolved graph canvas;
8. render through `renderSceneGraphToCanvasV1` with the final target, browser resource provider,
   temporary-surface factory, and the generation's `AbortSignal`;
9. publish state only if that generation remains current.

The controller MUST NOT round, quantize, or derive Scene Engine time from preview quality. Valid
time is finite and inclusive: `0 <= timeMs <= totalDurationMs`. Template Engine owns duration and
duration-variant semantics; Browser Preview owns controller/user time validation against the
Engine-owned value returned for the current compiled snapshot. It MUST NOT inspect compiled
internals, derive duration from `TemplateV1`, or call resolve only to discover the endpoint.

Non-finite or negative time is rejected as `controller_input` before compilation. For finite
nonnegative time without a current compiled snapshot, the controller compiles first, obtains the
endpoint through `getCompiledTemplateDurationMsV1`, and then performs the upper-bound check. Exact
endpoint time is valid; above-endpoint time produces `controller_input` without resolve, resource
scope creation, renderer invocation, or Canvas backing mutation. A new compile-input revision
invalidates both its prior compiled snapshot and the duration associated with that snapshot.

| Input condition at command call | Accepted? | Compile needed? | Resolve called? | Result/channel |
| --- | ---: | ---: | ---: | --- |
| non-finite time | no | no | no | synchronous command `controller_input` |
| negative time | no | no | no | synchronous command `controller_input` |
| finite nonnegative with duration unknown | yes | yes | only after duration check | snapshot success or asynchronous `controller_input` |
| known `timeMs == totalDurationMs` | yes | no | yes | valid |
| known `timeMs > totalDurationMs` | no | no | no | synchronous command `controller_input` |

### 5.1 Compile Cache and Invalidation

The compile cache is controller-local and contains at most the current successful compiled
snapshot. Every accepted change to any `TemplateV1` field or any `RuntimeContextV1` field invalidates
it and requires recompilation because runtime context is a compile input. The caller MUST submit
immutable snapshots; in-place mutation is unsupported.

Time-only, viewport-only, quality-only, visibility-only, reduced-motion-only, or resource-mapping-
only changes do not recompile. They resolve/render from the current compiled snapshot when one
exists. A failed replacement compile does not relabel the preceding compiled snapshot as current;
subsequent retry requires the current document snapshot to compile successfully.

Resource mapping changes invalidate affected prepared browser resources and request a new render,
but do not alter Template Engine inputs. A Canvas aspect or duration selection is part of runtime
context and therefore does recompile.

### 5.2 Document Replacement and Logical Time

The initial controller intent is exact `0`. An accepted `setDocument(newTemplate,
newRuntimeContext)` increments `documentRevision` exactly once, creates a newer internal render
generation, aborts/supersedes older work where possible, keeps only the newest pending intent, and
immediately invalidates the prior compiled snapshot and its duration. The current
`intendedTimeMs` is preserved provisionally; document replacement does not reset it to zero.

An accepted `requestRenderAtTime(t)` makes `t` the current observable `intendedTimeMs`
synchronously before that command returns, even though compile/resolve/render completion remains
asynchronous. A following `setDocument()` therefore preserves that current value. Task 6 relies on
this frozen Task 5 behavior to synchronize a visible-playing event-time capture before forwarding
document replacement; it does not mutate Task 5 internals or add a replacement-time parameter.

After the new revision compiles, the controller reads `newTotalDurationMs` through
`getCompiledTemplateDurationMsV1`. If the preserved time is within the new inclusive endpoint, it
is retained exactly. If it exceeds the endpoint, it is clamped to exact `newTotalDurationMs`. This
replacement normalization is not a `controller_input` failure. A longer document never causes
proportional scaling, and replacement never uses a lower clamp, modulo, or wrap behavior.

If the replacement compile fails, the accepted document revision remains current,
`intendedTimeMs` remains provisionally preserved, `totalDurationMs` remains `null`, the diagnostic
domain is `engine_compile`, and the old compiled snapshot is not reused. An old frame may remain
visible only if the Canvas was not mutated; its frame metadata continues to name its old
`documentRevision`. A later valid replacement again preserves the current intended time
provisionally and applies only the same upper-endpoint clamp after compilation.

No old-revision completion may publish current state. Backing dimensions may change only after the
new compile succeeds, replacement time normalization is complete, resolve succeeds, and the
generation is still fresh. Task 6 owns whether playback is playing or paused across replacement;
it consumes this Task 5 normalized time and MUST NOT duplicate its normalization.

## 6. Latest-Intent, Single-Flight, and Stale Work

Each work-producing intent increments a monotonically increasing controller-local generation. This
generation is not the Scene Graph version, template version, or project version. At most one
`renderSceneGraphToCanvasV1` call may be active per controller.

When a newer intent arrives, the controller MUST:

1. record only the newest complete pending intent, replacing any older pending intent;
2. abort the active generation's controller;
3. wait for the active render promise and all provider cleanup for that generation to settle;
4. start the newest pending intent only if the session is not disposed.

Compile and resolve are synchronous, but their results are accepted only while their generation is
current. Renderer/provider completion, errors, diagnostics, readiness callbacks, media callbacks,
and state notifications from an older generation MUST NOT mutate observable current state.

The Scene Renderer uses prepare-then-commit. If a synchronous final commit already completed before
the newer intent arrived, that frame may have been observable; the newest generation must then
replace it. No two renderer calls overlap, and no older generation may commit after a newer
generation has begun rendering.

Supersession cancellation is control flow, not a user-visible persistent error. Disposal aborts
active work and discards pending work.

## 7. Errors, Diagnostics, and Last-Good Frame

Preview diagnostics distinguish exactly these domains: `engine_compile`, `engine_resolve`,
`renderer`, `browser_resource`, `capability`, `controller_input`, and `disposed`. Superseded
generation cancellation is control flow, not a persistent diagnostic domain or state.

```ts
type BrowserLivePreviewDiagnosticDomainV1 =
  | "engine_compile"
  | "engine_resolve"
  | "renderer"
  | "browser_resource"
  | "capability"
  | "controller_input"
  | "disposed";

interface BrowserLivePreviewDiagnosticV1 {
  readonly domain: BrowserLivePreviewDiagnosticDomainV1;
  readonly code: string;
  readonly path: readonly (string | number)[] | null;
  readonly message: string;
}
```

A diagnostic contains only its domain, a safe fixed code/category, a safe message, a canonical path
when available. Renderer diagnostics preserve the Scene Renderer public `code`, `path`, and safe
`message`; Engine diagnostics preserve their existing safe code/path information when available.

Observable diagnostics, production logs, and analytics MUST NOT expose raw `DOMException`, Error
stack/cause, provider object, `Blob`, `File`, blob/private-media URL, filesystem path, Canvas/context,
`ImageBitmap`, image/video element, `FontFace`, Device drawable, prepared-resource handle,
authorization token/header, source media, or internal exception text.

The controller maps lower-layer failures as follows:

- `compileTemplateV1` failures are `engine_compile`; `resolveSceneGraphAtTime` failures are
  `engine_resolve`. Their safe public code, path, and message are preserved when available.
- Task 5-owned command/input failures are `controller_input`, including non-finite or negative
  requested time, requested time above the current compiled endpoint, and another invalid Task 5
  command argument. Replacement-time clamping is not such a failure.
- A command rejected after terminal controller disposal returns a command diagnostic in domain
  `disposed`; it does not publish that diagnostic into the terminal snapshot. Failure to create a
  Task 4 render scope while the controller remains active is `browser_resource`; controller
  disposal has precedence when both conditions apply.
- Task 3 Canvas target/environment capability failures are `capability`.

Every current `SceneRendererErrorCodeV1` literal has exactly one mapping:

| Scene Renderer error code | Task 5 classification |
| --- | --- |
| `invalid_scene_graph` | `renderer` |
| `invalid_render_target` | `capability` |
| `resource_unavailable` | `browser_resource` |
| `resource_type_mismatch` | `browser_resource` |
| `font_unavailable` | `browser_resource` |
| `video_frame_unavailable` | `browser_resource` |
| `unsafe_canvas_resource` | `browser_resource` |
| `unsupported_canvas_environment` | `capability` |
| `render_cancelled` | control flow; no persistent diagnostic for supersession or disposal |
| `effect_complexity_exceeded` | `renderer` |
| `renderer_invariant_violation` | `renderer` |

Task 5 owns the renderer `AbortSignal`, so it introduces no third user-owned cancellation source.
If the renderer union changes, this exhaustive table must change with it.

- Compile or resolve failure starts no renderer work and leaves an existing same-size last-good
  frame untouched.
- Provider or renderer failure before final commit follows the renderer's prepare-then-commit
  guarantee and leaves the current target unchanged, unless the host already changed its backing
  dimensions.
- When graph dimensions change, the host sets exact backing dimensions before rendering. Browser
  Canvas resize clears the target; until the new frame succeeds, last-good is unavailable by
  definition.
- A renderer final-commit or release failure follows the canonical Scene Renderer target-clear and
  error rules; the host MUST NOT restore an unverified frame.
- A missing capability produces a deterministic capability/renderer diagnostic and no silent
  lower-fidelity semantic fallback.
- `retry` creates a new generation from the current snapshots and current logical time.

### 7.1 Task 5 Render Observation

Task 5 exposes one synchronous external-store-style render snapshot and one subscription model:

```ts
type BrowserLivePreviewRenderStatusV1 = "updating" | "ready" | "error" | "disposed";

interface BrowserLivePreviewRenderedFrameV1 {
  readonly documentRevision: number;
  readonly timeMs: number;
  readonly receipt: SceneRendererRenderReceiptV1;
}

interface BrowserLivePreviewRenderSnapshotV1 {
  readonly status: BrowserLivePreviewRenderStatusV1;
  readonly documentRevision: number;
  readonly intendedTimeMs: number;
  readonly totalDurationMs: number | null;
  readonly lastRenderedFrame: BrowserLivePreviewRenderedFrameV1 | null;
  readonly diagnostic: BrowserLivePreviewDiagnosticV1 | null;
}

getSnapshot(): BrowserLivePreviewRenderSnapshotV1
subscribe(listener: () => void): () => void
```

The snapshot exposes no compiled object, resolved graph, abort controller, resource scope, pending
intent, resource-session internals, or Task 6/7 playback, visibility, reduced-motion, quality, or
RAF state. `documentRevision` starts at `1` and increments exactly once per accepted document
replacement; the internal render generation is distinct and unexposed. `intendedTimeMs` belongs to
the newest current revision and may differ from `lastRenderedFrame.timeMs` while work is pending.
`totalDurationMs` is `null` until that revision compiles and becomes the public Engine accessor
value thereafter; an old revision's duration is never exposed as the new revision's duration.

The initial synchronous snapshot is `updating`, revision `1`, intended time `0`, duration `null`,
no last frame, and no diagnostic. Construction is synchronous; successful compilation later
publishes duration while status remains `updating`. A newly accepted render intent publishes
`updating`, its canonical intended time, and `diagnostic = null`, retaining the last frame unless a
canonical lower-layer event clears it. Current render success publishes `ready`, clears the
diagnostic, and records the current revision, rendered logical time, and receipt. Current failure
publishes `error` with the mapped safe diagnostic and retains or clears the last frame under the
rules below. Disposal publishes `disposed` with a null diagnostic while retaining the final
non-sensitive revision, intended time, duration, and last-frame metadata.

When a backing resize succeeds, `lastRenderedFrame` becomes `null` before renderer invocation; a
later failure leaves it null. A known renderer commit failure that clears the target also makes it
null. Same-dimension compile, resolve, resource, or pre-commit failures preserve it under the
lower-layer target-preservation guarantee. Thus a preserved old-document frame always carries its
own old `documentRevision`.

`getSnapshot()` returns the same object reference until an observable field changes. Publication
creates a new read-only snapshot, defensively copies mutable nested data such as diagnostic paths,
replaces the current object, and then synchronously notifies a stable snapshot of current listeners
in subscription insertion order. Registration does not invoke the listener. One publication calls
each listener at most once; no observable change and stale work cause no notification. Listener
exceptions are contained, do not become diagnostics, and do not stop remaining listeners.
Unsubscribing is idempotent and affects later publications, not an already-created notification
batch. Re-entrant commands use the normal generation/single-flight path and create their own later
publication without corrupting the current batch.

First disposal creates exactly one terminal snapshot, notifies the current listener batch once,
then clears the registry. Later `getSnapshot()` returns that same terminal object; subscription
after disposal does not invoke and returns an idempotent no-op unsubscribe. Repeated disposal does
not publish or notify again. Rejected post-dispose commands return their synchronous `disposed`
command diagnostic without changing this snapshot reference or notifying subscribers. A rejected
re-entrant listener command likewise returns only its command result and causes no nested snapshot
publication; an accepted re-entrant command follows the normal generation/single-flight path.

A later successful current-generation commit clears the prior diagnostic and establishes a new
last-good frame.

## 8. Playback, Scheduler Clock, and Logical Time

Initial state is `paused` at exact `0` and requests/renders the exact time-zero frame; there is no
autoplay and no automatic loop. Playback rate is fixed at `1x`. The scheduler obtains its endpoint
only through Task 5's current `renderSnapshot.totalDurationMs`; it never recalculates Engine
duration semantics.

Task 6 core receives exactly one scheduler environment contract:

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

`nowMonotonicMs()`, every RAF `timestampMs`, and every visibility-change `timestampMs` are finite,
fractional-millisecond-preserving values in milliseconds from the same relevant-global monotonic
time origin. Task 6 may compare them directly. A visibility event reports occurrence time, so
delayed dispatch or an earlier listener can make its timestamp lower than a newer command anchor
without violating the monotonic clock. Browser privacy controls may coarsen or jitter timer
precision; “exact” below therefore means exact relative to the timestamp supplied by this
environment, not a physically exact instant.

The default adapter, when supplied, binds `window.performance.now()`,
`window.requestAnimationFrame()`, `window.cancelAnimationFrame()`,
`window.document.visibilityState`, and the same document's `visibilitychange` listener from one
Window/Document realm. The listener forwards that event's `Event.timeStamp`; it does not substitute
a later handler-time `performance.now()` reading. RAF timestamps are frame samples and need not
equal a `performance.now()` reading made inside the callback. Core playback code calls neither
`Date.now()` nor `performance.now()` directly, never mixes another Window/Worker timeline, and has
no `setTimeout` playback fallback. Browser globals are accessed only at adapter construction/use,
not eagerly at module import. Missing required APIs use the existing capability boundary. Task 7
still owns capability policy.

Visible progression holds the private pair `anchorLogicalTimeMs` and `anchorMonotonicMs`.
Visible programmatic play, replay, seek, and replacement-resume decisions create a fresh anchor
with one `nowMonotonicMs()` read. Hidden play/replay/seek reads the same clock once only as a private
ordering watermark and creates no anchor. A hidden-to-visible transition creates its anchor from
`max(visibilityEventTimestampMs, hiddenExplicitIntentTimestampMs)` when that watermark exists, or
from the visibility event timestamp alone otherwise. For any comparable monotonic time `tMs`:

```text
candidateTimeMs = anchorLogicalTimeMs + (tMs - anchorMonotonicMs)
logicalTimeMs = min(candidateTimeMs, totalDurationMs)
```

For a visibility event only, elapsed time is floored at zero before this formula:

```text
visibilityElapsedMs = max(0, eventTimestampMs - anchorMonotonicMs)
```

This handles an earlier visibility listener creating a newer command anchor before Task 6 receives
the same event. The source remains `Event.timeStamp`; handler-time `performance.now()` is never
substituted, and visibility can never rewind logical time.

The first RAF uses its callback timestamp with this already-created command/event-time anchor; it
does not establish a new origin. A stale RAF generation is rejected before its timestamp is read.
A current RAF below the endpoint sends that exact candidate to Task 5 and schedules at most one next
RAF. At or above the endpoint it sends the exact endpoint only, becomes `ended`, invalidates the
anchor, and schedules no next RAF. Quality may omit candidates but MUST NOT alter this arithmetic.

- Visible `play()` below the endpoint anchors from current `intendedTimeMs` at one
  `nowMonotonicMs()` read and schedules RAF. Hidden play records one command-time ordering
  watermark, retains `playing`, creates no progression anchor, and schedules no RAF. If current
  duration is unknown or document replacement is updating,
  accepted play intent is retained without an anchor/RAF until a current ready snapshot supplies an
  eligible duration.
- `play()` while playing is idempotent. `play()` from `ended` and `replay()` first issue exact time
  zero; when visible they anchor zero at one event-time read, and when hidden they record one
  ordering watermark but create no anchor.
- Visible-playing `pause()` reads `nowMonotonicMs()` once, computes and clamps the exact event-time
  candidate, and issues that exact Task 5 intent. Only acceptance invalidates RAF/anchor; below
  endpoint it becomes `paused`, and at endpoint it becomes `ended`. Rejection preserves the old
  playing anchor/RAF. Hidden pause uses the already-suspended Task 5 intended time and adds no
  hidden elapsed time.
- `seek(t)` accepts only finite inclusive time. Paused seek renders exact `t` and remains paused
  except at endpoint. Visible-playing seek below endpoint issues exact `t` and creates a fresh
  anchor pair of `anchorLogicalTimeMs = t` and `anchorMonotonicMs = nowMonotonicMs()` from one
  event-time read; hidden-playing seek records one command-time ordering watermark, issues exact
  `t` immediately, but creates no anchor. Endpoint seek becomes `ended`.
- Natural completion never loops. Endpoint state takes precedence whenever a command or visibility
  event proves the endpoint was reached between RAF callbacks.

If the endpoint render fails, logical intent remains exact `totalDurationMs`, playback remains
`ended`, the scheduler remains stopped, no automatic loop/restart occurs, and the lower-layer
diagnostic records the failure. A current non-endpoint Task 5 `error` while `playing` cancels RAF,
invalidates the anchor, and becomes `paused` without automatic retry or duplicate diagnostic. A
Task 5 `disposed` snapshot enters terminal disposal.

Visible-playing document replacement with an active anchor performs this exact sequence: read
`nowMonotonicMs()` once;
compute and normalize the current event-time candidate against the old endpoint; if the old
endpoint was reached, issue that exact endpoint and end the old play intent; otherwise issue
`requestRenderAtTime(capturedTimeMs)` and require synchronous acceptance, then immediately call
`setDocument()`. Only accepted lower-layer work supersedes the old anchor/RAF. An accepted
`setDocument()` cancels/invalidates them and enters replacement Wait. The accepted exact-time
command synchronously updates Task 5 `intendedTimeMs`, so `setDocument()` provisionally preserves
that value before its normal new-duration clamp. The intermediate render may be superseded; no
intermediate frame commit is required.

The two lower-layer calls are transactionally specified. If the synchronization request is
rejected, `setDocument()` is not called and the old playback anchor/state remain current. If
synchronization succeeds but `setDocument()` is rejected, the old document remains current at the
accepted captured time; below its endpoint, visible play continues from a fresh anchor using that
same command-time sample, while an endpoint capture remains `ended`. The rejection is returned only
through the command result. A visible `playing` controller that is already waiting without an
anchor for an earlier replacement performs no additional clock capture: a newer `setDocument()` is
forwarded immediately and replaces the pending revision while retaining the current intended time
and play intent only if that lower command is accepted.

If replacement began below the old endpoint, a successful new revision below its endpoint preserves
`playing` and, when visible, creates a fresh anchor from its normalized `intendedTimeMs` using one
`nowMonotonicMs()` read at resume time. Replacement compile/render latency never advances logical
time. A new exact endpoint becomes `ended`; failure becomes `paused`. If the old endpoint was
already reached, the new revision recomputes to `ended` only at its new endpoint, otherwise
`paused`. Hidden replacement needs no event-time clock read, forwards immediately with the already-
suspended intended time, creates no anchor, and anchors freshly only on a later eligible visible
resume.

While a playing replacement is updating, pause uses the already-frozen Task 5 intended time and
becomes paused without a clock read; a visibility event only changes visibility and creates no
extra render intent because no progression anchor exists. Play/replay/seek may replace the current
intent under the command rules below, but continuous RAF starts only when a duration is known and
the current revision is eligible.

Pause, endpoint, visible-to-hidden, seek/replay before replacement anchors are created, document
replacement start, current Task 5 error, and disposal permanently invalidate the old anchor.

| Transition | Event-time read / anchor | RAF and canonical time | Endpoint precedence |
| --- | --- | --- | --- |
| construction | none | paused at Task 5 time `0`; no RAF | initial endpoint handled by Task 5 |
| visible play | one `nowMonotonicMs()`; fresh current-time anchor | schedule one RAF | endpoint uses play-from-ended |
| hidden play | one ordering watermark; no anchor | playing; no RAF; current intended time retained | exact endpoint remains ended |
| visible pause | one event-time read; then invalidate | cancel RAF; exact captured intent | endpoint becomes ended |
| hidden pause | no read/anchor | no RAF; suspended intended time | endpoint remains ended |
| visible replay/play-from-ended | time-zero intent, then one fresh read | playing; schedule one RAF | starts below endpoint at zero |
| hidden replay/play-from-ended | one ordering watermark; no anchor | immediate time-zero intent; no RAF | evaluated on later resume |
| visible-playing seek | exact seek plus one fresh read below endpoint | replace anchor; one RAF | endpoint ends |
| hidden-playing seek | one ordering watermark; no anchor | immediate exact intent; no RAF | endpoint ends |
| visible to hidden | consume visibility `Event.timeStamp`; invalidate | exact captured static intent; no RAF | endpoint ends, no resume |
| hidden to visible | consume visibility `Event.timeStamp`; floor against a later hidden-command watermark | anchor current intended time; one RAF | endpoint ends without RAF |
| visible-playing setDocument | one read; sync Task 5 intended time; invalidate | no RAF while replacement updates | old endpoint ends prior play intent |
| hidden-playing setDocument | no read/anchor | forward immediately; no RAF | new normalized endpoint ends |
| replacement ready visible | one resume-time read if play intent survived | fresh new-revision anchor; one RAF | new endpoint ends |
| replacement ready hidden | no anchor | retain playing; no RAF | new endpoint ends |
| current render error | invalidate | paused; no RAF/retry | endpoint error stays ended |
| endpoint | invalidate | exact endpoint intent; no RAF | ended |
| dispose | invalidate | no RAF or later work | terminal nested Task 5 snapshot |

### 8.1 Exhaustive State/Event Matrix

The six live state pairs are abbreviated `Pa/V`, `Pa/H`, `Pl/V`, `Pl/H`, `En/V`, and `En/H` for
paused, playing, or ended crossed with visible or hidden. `R(t)` means Task 5
`requestRenderAtTime(t)`; `D` means Task 5 `setDocument(...)`. “Wait” means play intent exists but
there is no anchor or RAF because duration is unknown or a replacement revision is updating. Every
accepted lower-layer call publishes its Task 5 snapshot synchronously before returning; Task 6
forwards that nested snapshot before publishing any subsequent playback-state change.

| Event | `Pa/V` | `Pa/H` | `Pl/V` | `Pl/H` | `En/V` | `En/H` |
| --- | --- | --- | --- | --- | --- | --- |
| `CONSTRUCT` | not an input state; construction alone yields `Pa/V` or `Pa/H` from `getVisibilityState()`, wraps Task 5, and schedules no RAF | same | impossible before construction | impossible before construction | impossible before construction | impossible before construction |
| `PLAY` | accepted; recover an error with `R(current)` when needed; become `Pl/V`; anchor with one command-time sample when duration is known, otherwise Wait | accepted; recover an error when needed; become `Pl/H`; record one ordering watermark, no anchor/RAF | accepted idempotent; retain current anchor/Wait | accepted idempotent; no clock/anchor/RAF | `R(0)`; on acceptance become `Pl/V` and anchor when duration is known, otherwise Wait; rejection retains `En/V` | `R(0)`; on acceptance record one ordering watermark and become `Pl/H`; no anchor/RAF; rejection retains `En/H` |
| `PAUSE` | accepted idempotent; no clock/lower call | same | with anchor: one command-time sample, endpoint-normalize, then `R(captured)`; acceptance cancels/invalidate RAF and yields `Pa/V` or `En/V`; while Wait: no clock/lower call and yield `Pa/V` | no clock/lower call; use frozen intended time and yield `Pa/H` or `En/H` at endpoint | accepted idempotent; remain ended | same |
| `REPLAY` | `R(0)`; on acceptance `Pl/V` plus command-time anchor when duration known, otherwise Wait | `R(0)`; on acceptance record one ordering watermark and become `Pl/H`, no anchor | same as `Pa/V`, replacing old generation | same as `Pa/H` | same as `Pa/V` | same as `Pa/H` |
| `SEEK(t)` | `R(t)`; accepted below endpoint stays `Pa/V`, endpoint becomes `En/V` | accepted intent records one ordering watermark; otherwise same with hidden visibility and no anchor | `R(t)`; accepted below endpoint replaces anchor using seek command time when duration known, otherwise Wait; endpoint becomes `En/V` | `R(t)` immediately; accepted intent records one ordering watermark; below endpoint remains `Pl/H` without anchor, endpoint becomes `En/H` | `R(t)`; accepted below endpoint becomes `Pa/V`, endpoint remains `En/V` | accepted intent records one ordering watermark; otherwise same with hidden visibility |
| `SET_DOCUMENT` | `D`; accepted replacement later recomputes paused/ended; rejection changes nothing | same | active anchor: command-time capture, `R(captured)`, then `D`; accepted below endpoint retains play intent in Wait; already-Wait forwards only `D`; detailed two-call rejection rule below | forward `D` immediately; accepted retains play intent in Wait; no clock/anchor | `D`; old ended state is not inherited; new ready state recomputes paused/ended | same |
| `RAF(timestamp)` | stale/unexpected callback ignored before timestamp consumption | same | current anchored generation alone consumes timestamp, requests normalized `R(candidate)`, schedules at most one next RAF, or becomes ended at endpoint; Wait has no scheduled RAF | ignored; hidden has no RAF | ignored | ignored |
| `VISIBILITY_HIDDEN(eventTimestamp)` | become `Pa/H`; no clock/lower call | duplicate notification is an observable no-op | with anchor: consume event timestamp, normalize, invalidate RAF/anchor, issue `R(captured)`, become `Pl/H` or `En/H`; while Wait only become `Pl/H` | duplicate no-op | become `En/H`; no lower call | duplicate no-op |
| `VISIBILITY_VISIBLE(eventTimestamp)` | duplicate no-op | become `Pa/V`; no autoplay | duplicate no-op | become `Pl/V`; if current Task 5 state is eligible with known below-endpoint duration, anchor with `max(eventTimestamp, hidden-command watermark)` and schedule RAF; otherwise Wait; endpoint becomes `En/V` | duplicate no-op | become `En/V`; no autoplay |
| `TASK5_SNAPSHOT_UPDATE` | apply the async matrix below | apply the async matrix below | apply the async matrix below | apply the async matrix below | apply the async matrix below | apply the async matrix below |
| `TASK5_SYNC_REJECTION` | the initiating command returns the rejection; no Task 6 state/anchor/RAF mutation | same | same, except the documented second-call replacement fallback after a successful synchronization | same | same | same |
| `DISPOSE` | retain paused, retain visibility, publish one terminal nested disposed snapshot | same | cancel/invalidate RAF; become paused; retain visibility; publish terminal snapshot | become paused; retain hidden; no resume | retain ended/visibility and publish terminal snapshot | same |
| `REPEATED_DISPOSE` | impossible before terminal disposal; after terminal disposal it is accepted idempotently with no call/publication/notification | same | same | same | same | same |

For an accepted command that invokes Task 5, synchronous Task 5 publication is observable first.
Task 6 commits the corresponding scheduler/playback change only after `ok: true`. A
`controller_input` or `disposed` rejection is returned only through the command-result channel and
does not create a Task 6 diagnostic. If a subscriber re-enters with a newer Task 6 command during
that nested publication, the newer command sequence wins and the older command MUST NOT install a
stale anchor or RAF afterward. The outer command returns `ok: true` when its first lower-layer
intent was accepted, skips every not-yet-issued lower-layer call, and is treated as accepted then
superseded by the newer intent; it never reports that skipped work became current.

For active visible-playing replacement, `R(captured)` rejection skips `D` and preserves the old
anchor/state. If `R(captured)` succeeds but `D` rejects, the accepted captured time remains current
on the old document and visible playback continues below endpoint from a fresh anchor using the
original command-time sample; endpoint capture remains ended. For every other lower-layer
rejection, the pre-command Task 6 state, anchor, RAF ownership, and visibility remain unchanged.
An internal visibility-driven `R(captured)` is constructed from finite normalized current data and
therefore cannot receive `controller_input`; a `disposed` result takes the terminal disposal path.

### 8.2 Task 5 Async-State Matrix

The following matrix applies to a current Task 5 snapshot reference. A stale Task 5 publication is
already suppressed below this layer and has no Task 6 effect. “Ordinary updating” means a time-only
render while a valid duration/anchor remains; “Wait” means initial/replacement work has no eligible
duration/anchor. Replacement origin is retained privately only as `playing` versus non-playing
continuation intent; it is not a fourth public playback state.

| Task 5 status | `Pa/V` | `Pa/H` | `Pl/V` | `Pl/H` | `En/V` | `En/H` |
| --- | --- | --- | --- | --- | --- | --- |
| `updating` | retain paused; no anchor/RAF | same, hidden | ordinary time-only update retains any existing anchor/RAF; initial/replacement or unknown-duration update remains Wait with no RAF | retain play intent without anchor/RAF | retain ended; no RAF | same, hidden |
| `ready` | retain paused, except a replacement recomputes exact endpoint to ended | same, hidden | existing ordinary anchor continues without re-anchoring; Wait below endpoint creates one fresh resume-time `nowMonotonicMs()` anchor and RAF; endpoint becomes ended | below endpoint retain playing without anchor; endpoint becomes ended | retain ended, except replacement from an ended/non-playing origin recomputes below endpoint to paused | same, hidden |
| `error` | retain paused and nested diagnostic; no retry | same, hidden | cancel/invalidate RAF/anchor, become paused, retain only nested diagnostic, no retry | become paused and cancel resume eligibility | retain ended for an endpoint-frame failure; a replacement failure recomputes paused | same, hidden |
| `disposed` | enter terminal Task 6 disposal, retaining paused/visibility | same | enter terminal disposal, cancel/invalidate RAF and become paused | same, hidden | enter terminal disposal retaining ended/visibility | same, hidden |

Task 5 `ready` after replacement applies its authoritative normalized intended time. A retained play
intent continues only below the new endpoint; a paused/ended origin never autoplays. A newer
accepted play/replay/seek during replacement replaces that continuation intent under the event
matrix. Async compile/resolve/resource/renderer failure never changes the original synchronous
command result retroactively.

## 9. Hidden Tabs and Reduced Motion

When the document becomes hidden during visible anchored playback, the same-realm browser adapter
forwards the `visibilitychange` event's `Event.timeStamp`. The host uses that supplied event-creation
timestamp—not a handler-time clock read—and floors elapsed at zero against a newer anchor before
capturing and endpoint-normalizing logical time, cancels
scheduling and the old anchor, aborts active preview work, sets visibility to `hidden`, and issues
that exact-relative-to-the-environment Task 5 static intent. Below endpoint it retains `playing`; at
endpoint it becomes `ended`. If visible play was already Wait without an anchor, hiding only changes
visibility and creates no duplicate render intent. Hidden time does not advance, produces no
continuous samples, and is never caught up. No separate public resume flag or
`visibility_suspended` playback state exists.

When visible again, `playing` plus `hidden` resumes from the current Task 5 intended time with a
fresh anchor whose monotonic component is the greater of the same-realm visibility event's
`Event.timeStamp` and any later accepted hidden-command ordering watermark,
provided Task 5 is neither `error` nor `disposed`, duration is known, and the time is below the
endpoint. If current work is still updating with unknown duration, play intent remains Wait until a
current ready snapshot creates a fresh resume-time `nowMonotonicMs()` anchor.
Pause, seek-to-end, endpoint clamp, current Task 5 error, or disposal changes playback out of
`playing` and therefore prevents resume. Otherwise the session remains paused or ended. Visibility
transitions never rewrite template animation, transition, or audio state.

Hidden visibility suspends only continuous RAF progression. Explicit static intents are forwarded
to Task 5 immediately and use its existing one-active/one-newest-pending backpressure; Task 6 owns
no hidden render queue. Hidden seek issues the exact requested render immediately, retains
`playing` or `paused` below the endpoint, and becomes `ended` at the endpoint. Hidden replay and
play-from-ended issue the exact time-zero render immediately and retain `playing` without RAF.
Hidden play from paused retains the current Task 5 intent and starts no duplicate render when that
intent already represents the correct position. Accepted hidden play/replay/seek records one
command-time ordering watermark without creating a progression anchor. Hidden `setDocument` is
forwarded immediately.
Resource replacement still follows borrow-safe retirement. No hidden FIFO queue or wall-clock
catch-up is permitted.

Correctness does not depend on whether a browser's monotonic clock advances during operating-system
sleep/freeze. Hidden entry freezes logical time, hidden duration is discarded, and visible entry
creates a new anchor. Duplicate visibility notifications carrying the already-current state are
observable no-ops.

Reduced motion is a host scheduling policy only. Explicit preview playback remains available and
Scene Engine semantics remain unchanged. If the preference changes to reduce while playing, the
host pauses at the current eligible time, aborts superseded work, and does not auto-resume if the
preference later changes back. If that transition occurs while `playing` plus `hidden`, it cancels
visibility auto-resume. Initial no-autoplay behavior already satisfies reduced motion. Explicit
playback under reduced motion uses the selected/resolved preview-quality tier. Task 7, not Task 6,
owns reduced-motion detection and this policy's integration; the product behavior itself remains
frozen.

Task 7 obtains exactly one live reduced-motion query from its injected host environment. The query
represents `matchMedia("(prefers-reduced-motion: reduce)")`, maps `matches` to `reduce` or
`no-preference`, and observes the `change` event without polling. Missing, throwing, malformed, or
non-observable query capability is a sanitized synchronous `capability` creation failure before
Task 6 exists; there is no no-preference fallback. The query subscription does not invoke its
listener during registration. Initial preference is read once and never starts playback.

For a real `no-preference` to `reduce` transition, Task 7 stores the new preference first. If the
current nested playback state is `playing`, it calls Task 6 `pause()` exactly once and composes the
synchronous Task 6 publication before completing the host publication. A `disposed` rejection
enters Task 7 terminal disposal; any other pause rejection is a lower-layer invariant failure and
must fail implementation tests rather than create a new public fallback or diagnostic. Paused and
ended states require no Task 6 call. Duplicate preference events are no-ops. Returning to
`no-preference` changes only the preference field and never autoplays. Explicit play, replay, and
seek remain available while the stored preference is `reduce`; only a transition into reduce
forces pause.

## 10. Canvas, Viewport, and Preview Quality

The final Canvas backing store MUST equal `graph.canvas.width x graph.canvas.height`. Device pixel
ratio, CSS scale, preview quality, and viewport size MUST NOT alter those backing dimensions.

For viewport `Vw x Vh` and graph canvas `Cw x Ch`, the presentation layer uses centered contain:

```text
scale = min(Vw / Cw, Vh / Ch)
displayWidth = Cw * scale
displayHeight = Ch * scale
```

The Canvas is centered in both axes, with no crop, stretch, or aspect mutation. When either viewport
dimension is non-positive, both displayed CSS dimensions are `0` until positive dimensions return.
This is not a capability diagnostic, does not alter Canvas backing dimensions or Scene Graph, and
does not prevent otherwise-required compile/resolve/render work. A return to positive dimensions
recomputes CSS contain size only unless another canonical render invalidation is pending. Viewport
changes do not by themselves compile, resolve, resize the backing store, or rerender.
Non-finite viewport input is invalid `controller_input`; it is distinct from a valid finite
zero/non-positive presentation size.

Quality affects only continuous playback sampling:

| Mode | Maximum sample cadence |
| --- | --- |
| Low | at most one accepted playback sample per `1000 / 15` RAF-timestamp milliseconds |
| Medium | at most one accepted playback sample per `1000 / 30` RAF-timestamp milliseconds |
| High | every eligible `requestAnimationFrame` callback, with no separate cap |

`Auto` resolves when selected at controller creation and whenever the user explicitly selects Auto
again, using `navigator.hardwareConcurrency`: `<= 4` is Low, `5..7` is Medium, `>= 8` is High, and
missing, inaccessible, throwing, non-finite, non-positive, or non-integer is Medium. The resolved tier remains
stable until another quality selection; there is no continuous polling.

Initial frame, template/runtime invalidation, explicit seek, pause final-frame intent,
replay/start-frame intent, visibility-resume retained-time frame, logical Canvas dimension change,
and resource replacement invalidation bypass cadence gating. A quality-label change alone does not
recompile, change logical time, or force rerender; it affects later continuous-playback sampling
only.

Quality MUST NOT change graph data, logical time, Canvas backing dimensions, resource resolution,
decode dimensions, effect quality, renderer options, persisted data, or final export quality.

Task 7 implements cadence by decorating only the scheduler environment passed to its private Task
6 controller; Task 6's public contract and clock/visibility logic remain unchanged. The decorator
passes `nowMonotonicMs`, visibility state, and visibility event timestamps through unchanged and
wraps only request/cancel animation frame. At most one underlying RAF is outstanding. A skipped
Low/Medium callback invokes no Task 6 callback and schedules one replacement RAF; an eligible
callback forwards its original timestamp once. There is no timer fallback or second frame queue.

The private `lastContinuousSampleTimestampMs` starts `null`. High accepts every current RAF. Low
uses `1000 / 15`, Medium uses `1000 / 30`; a `null` history is eligible, otherwise a sample is
eligible exactly when `currentTimestamp - lastTimestamp >= interval`. Equality is eligible,
fractional milliseconds are preserved, and skipped samples do not update history. Skipping does not
freeze logical time because the next accepted callback retains its current Task 6 RAF timestamp.

Task 6 cancellation resets cadence history to `null`, which covers pause, replay, playing seek,
hide, replacement start, current render error, endpoint, and disposal. New play, visible resume,
and replacement resume consequently begin with `null`. A selected or effective quality change also
resets history but does not render, change logical time, compile/resolve, or restart playback.
Selecting the current non-Auto tier is an accepted no-op. Every explicit Auto selection re-reads
hardware concurrency: unchanged selected/effective values are a no-op; any selected or effective
change publishes once and resets cadence. Static Task 5/6 intents bypass quality because only RAF
callbacks pass through the decorator; Task 7 never issues a duplicate render to force bypass.

Task 7 viewport input is explicit and caller-owned. Core Task 7 has no `ResizeObserver`, resize
listener, DOM measurement, or DPR policy; Task 8 later supplies container measurements. Initial
viewport is required. Width is validated before height. Non-finite input is rejected as
`controller_input` with code `invalid_viewport`, path `["viewport", "width"]` or
`["viewport", "height"]`, and a stable sanitized finite-dimension message. Finite non-positive
values are valid and yield display width, height, and scale zero. Equal width/height is an accepted
no-op. A different finite viewport changes presentation only and never renders or mutates Canvas.

Presentation logical dimensions come only from
`playbackSnapshot.renderSnapshot.lastRenderedFrame?.receipt.width/height`. With no successful
frame receipt, logical dimensions are `null` and display dimensions/scale are zero, even if the
backing Canvas is nonzero. A retained old last-good frame retains its receipt dimensions while a
new revision updates. Task 5 already clears that metadata when a backing resize invalidates it.
Every changed receipt dimension recomputes presentation through `resolveBrowserContainSizeV1`; no
Canvas/template/compiled/Scene-Graph inspection or duplicate contain math is allowed.

## 11. Browser Resource Contract

The browser provider receives renderer-managed resource requests and returns only canonical
prepared resource shapes. It MUST NOT fetch arbitrary URLs found in template or runtime data.

An authorized mapping binds a renderer resource identity to exactly one of:

- an authorized user `Blob` or `File` owned by the preview session;
- an already authorized, origin-clean browser drawable/media handle;
- a bundled approved Device asset;
- an approved font descriptor/handle whose family and readiness can be verified.

Raw `http:`, `https:`, `file:`, `data:`, or caller-supplied `blob:` strings are not accepted as
preview resource mappings. Any network authorization/fetching belongs to an application adapter
outside the preview core and must yield an authorized origin-clean handle or `Blob`. Active
HTML/SVG content is not executed; unsupported or unsafely sourced media fails preparation.

### 11.1 Readiness and Stable Resources

- Images must be fully decoded, have finite positive intrinsic dimensions, and be origin-clean
  before preparation succeeds.
- Each video-frame operation consumes the renderer's `requestedPlaybackMs`, `loop`, and `muted`
  request unchanged and never recomputes Engine timeline semantics. The provider owns source-duration
  probing and loop-aware source-time normalization, reports the resulting `resolvedPlaybackMs`, and
  copies that resolved frame to an immutable per-render Canvas/image snapshot. A live video element
  is never returned as the prepared frame.
- Fonts must be approved, loaded, and ready before `prepareFont` succeeds. Silent fallback fonts
  are prohibited.
- Device assets and screen geometry must come from the approved Device mapping and pass the frozen
  renderer prepared-resource validation.

Video source-time normalization is provider-owned and exact. Given finite
`requestedPlaybackMs >= 0`, finite `durationMs > 0`, and boolean `loop`:

```text
loop === false:
  resolvedPlaybackMs = min(requestedPlaybackMs, durationMs)

loop === true:
  resolvedPlaybackMs = requestedPlaybackMs % durationMs
```

No value is rounded. Fractional milliseconds are preserved. For non-loop media, a request at or
above the duration resolves to the exact duration endpoint. For looped media, a request at the
duration or any exact positive multiple wraps to `0`; there is no endpoint exception. Invalid,
non-positive, or non-finite duration metadata fails preparation as `unavailable`. The provider
seeks and snapshots at the normalized value, and `PreparedVideoFrameV1.resolvedPlaybackMs` MUST
equal the exact source time represented by the returned drawable. A browser that cannot produce a
stable non-loop frame at the exact endpoint fails preparation; epsilon substitution and previous-
frame fallback are forbidden. `muted` does not affect normalization and introduces no audio
playback.

Provider readiness is abort-aware. A late load/decode/seek/font callback from a retired generation
may perform cleanup but MUST NOT publish state or satisfy a newer request.

### 11.2 Preview Media Acceptance Limits

Browser Live Preview V1 uses an allowlist in addition to successful browser decode. For an
untrusted local `Blob`/`File`, the authorized mapping must supply a non-empty canonical MIME; an
application-authorized mapping may instead supply a separately trusted canonical MIME. Filename
extensions are never authoritative, MIME aliases are not guessed inside the preview core, and
trustworthy decoded metadata contradicting the declared kind/format rejects the mapping.

The exact image MIME allowlist is:

```text
image/png
image/jpeg
image/webp
```

`image/jpg` and `image/pjpeg` are accepted only if an application authorization layer normalizes
them to `image/jpeg` before this boundary. SVG is explicitly unsupported: the provider does not
load, parse, sanitize, inline, or execute `image/svg+xml`. GIF, AVIF, BMP, TIFF, ICO, and every
other non-allowlisted image type are rejected even when a browser could decode them.

The exact video container MIME allowlist is:

```text
video/mp4
video/webm
```

The provider does not parse codec strings or promise every codec within those containers;
metadata load and requested-frame decode must succeed in the supported browser. QuickTime, AVI,
MPEG, Ogg, 3GPP, and every other non-allowlisted container are rejected even when a browser could
decode them.

Custom/uploaded font mappings accept exactly these format/MIME pairs:

```text
woff2 -> font/woff2
woff  -> font/woff
ttf   -> font/ttf
otf   -> font/otf
```

Allowed sources are an approved application/catalog font, an application-bundled trusted font, or
an explicitly authorized local `Blob`/`File` custom font. Every source must resolve to one of the
four formats. The core does not accept arbitrary remote font URLs, CSS `@font-face` stylesheet
URLs, filesystem paths, data URLs, caller-provided blob-URL strings, or an arbitrary system family
name. Known legacy MIME aliases may be normalized only by the application authorization layer
before mapping creation; the preview core does not guess them. Browser registration/load and exact
requested-family readiness must still succeed, with no system-font fallback.

These Browser Live Preview V1 limits bound browser decoding and memory; they are not export,
storage, upload, or Scene Graph limits. `1 MiB` is `1,048,576` bytes.

| Resource | Encoded bytes | Dimensions / pixels | Duration | FPS |
| --- | ---: | --- | ---: | ---: |
| Image | `<= 25 MiB` | each axis `<= 8192`; total `<= 40,000,000 px` | n/a | n/a |
| Video | `<= 256 MiB` | width `<= 3840`; height `<= 2160`; total `<= 8,294,400 px` | `<= 300,000 ms` | `<= 60` when reliable metadata exists |
| Font | `<= 10 MiB` | n/a | n/a | n/a |

Current user/application-provided local `Blob`/`File` mappings total at most `512 MiB` encoded bytes
per preview session, counting each current mapping once. A retired mapping stops counting toward
logical admission when it is no longer current, although physical resources may remain until active
borrows settle. Bundled trusted Device assets do not consume this aggregate.

Image enforcement is authorization/mapping, encoded-size check, safe metadata acquisition,
intrinsic axis/pixel checks, origin-clean/readiness checks, then successful `PreparedImageV1`.
Video enforcement is authorization/mapping, encoded-size check, safe metadata load,
width/height/pixel and duration checks, reliable FPS check when available, seek/decode, stable
snapshot, then successful `PreparedVideoFrameV1`. Persisted/private mappings must provide trusted
metadata sufficient to enforce relevant limits before unsafe decode where possible.
Font enforcement is approved-source authorization, encoded-size check, browser registration/load,
readiness verification, then successful `PreparedFontV1`.

Reliable FPS metadata above 60 rejects the video. Missing reliable FPS metadata alone does not;
the provider MUST NOT estimate source FPS from wall-clock playback. A source over any applicable
limit fails in the `browser_resource` domain before prepared-resource success. Phase 4 does not
silently downscale, transcode, trim, change FPS, or compress it. Per-time video-frame caches are
forbidden; single-flight and generation cleanup bound simultaneously live snapshots.

### 11.3 Cache and Ownership

The preview has no global or cross-session resource cache. A session may retain at most one current
prepared static entry for each resource identity reachable from its current authorized mapping.
The key includes identity, exact mapping revision/fingerprint, and resource kind. Replacement
retires the old entry; it cannot satisfy new requests.

The mapping set MUST contain only resources reachable by the current template/runtime snapshot and
is therefore bounded by canonical Template Schema/runtime limits. Per-render video-frame snapshots
are not cached across logical times and are released when that render settles. Failed preparations
are not cached as successes.

`SceneRendererResourceProviderV1` has only its four `prepare*` operations and no prepared-resource
release callback. A resource returned for one `renderSceneGraphToCanvasV1` invocation is borrowed
by the renderer until that renderer Promise settles. Scene Renderer never closes, disposes,
revokes, or destroys provider resources; its temporary-surface `release()` contract is separate.
No Phase 3 Scene Renderer API change is required.

Each renderer generation owns an internal render-resource scope. A transient handle is registered
in that scope immediately after successful creation and before later work can fail. When the
renderer Promise settles—success, failure, or cancellation—the host disposes generation-scoped
transients such as stable video snapshots and ends that generation's reusable-resource borrows.
A stale generation must still settle, clean transients, and decrement borrows even though it cannot
publish current state.

Each reusable current session-cache entry has logically equivalent `current/retired` state and an
active borrow count. A render borrow increments it; renderer-Promise settlement decrements it but
does not destroy a still-current cached image, ready font, or trusted Device asset. Replacement,
eviction, resource removal, or controller disposal marks the entry retired. Physical disposal is
allowed only when retired and its borrow count is zero. Exact internal data structures remain
implementation-owned.

`BrowserPreviewRenderResourceScopeV1.settle(): void` is idempotent and no-throw at its public
boundary. Task 4 contains cleanup, finalizer, and object-URL revoke failures and performs
best-effort cleanup internally; settlement exposes no result, thrown error, provider result, or
Task 5 diagnostic. Renderer success therefore remains success, and a primary renderer error
remains authoritative. Task 5 still calls `settle()` exactly once after the renderer Promise
settles on success, failure, cancellation, or disposal, and before starting the newest pending
renderer invocation. A throwing settlement fake is not a valid Task 5 test double; such a throw
would be a Task 4 contract defect.

### 11.4 Object URLs

Only the provider may create an object URL, and only for an authorized `Blob`/`File` mapping that
requires one. A mapping revision has at most one live provider-owned object URL. It is revoked
exactly once after the entry is retired and its active borrow count reaches zero. Replacement,
resource removal, and session disposal all retire it. An object URL MUST NOT be revoked while an
active generation can still read it, retained after its final borrower settles, logged, persisted,
or exposed as a public URL.

Mapping replacement, staleness, or abort marks an object URL retired but never revokes it while a
provider operation or renderer call can still borrow it. The exact sequence is retire, wait for all
borrows to settle, then revoke exactly once.

### 11.5 Browser Provider Failure Classification

The browser adapter returns only the frozen provider reasons. When multiple defects are already
observable without additional unsafe work, precedence is: cancellation; disposed session or
missing mapping; kind/MIME/format mismatch; security/admission limit; external-handle not-ready;
browser hard failure. An already-known unsupported MIME is never decoded to discover a later
failure.

| Browser Preview failure class | Provider reason |
| --- | --- |
| mapping absent, removed before preparation, or resource session disposed | `unavailable` |
| object URL creation failure for an otherwise authorized source | `unavailable` |
| image load/decode hard failure | `unavailable` |
| video metadata, decode, seek, or snapshot hard failure | `unavailable` |
| invalid/non-positive/non-finite video duration | `unavailable` |
| font load/registration hard failure | `unavailable` |
| trusted Device asset missing | `unavailable` |
| authorized application-owned external handle explicitly not ready for borrowing | `not_ready` |
| reusable entry in an external canonical loading lifecycle and not yet borrowable | `not_ready` |
| mapping kind differs from the renderer-requested kind | `type_mismatch` |
| MIME/format is not allowlisted for the requested kind | `type_mismatch` |
| trustworthy decoded metadata contradicts declared kind/format | `type_mismatch` |
| encoded-byte, dimension, pixel, duration, reliable-FPS, or aggregate-local-byte limit exceeded | `unsafe_resource` |
| origin-clean/CORS safety cannot be guaranteed | `unsafe_resource` |
| active SVG/HTML/script-capable content or arbitrary URL/path/data source supplied | `unsafe_resource` |
| another Browser Preview security-policy violation, even if browser-decodable | `unsafe_resource` |

`not_ready` is deliberately narrow. Provider-owned asynchronous loading is awaited until success,
hard failure, or abort; it is not reported as `not_ready` merely because that same call is still
loading. Abort follows the frozen renderer cancellation precedence and is not converted into one
of the four provider reasons at a canonical cancellation boundary.

Object URL revoke failure belongs to browser-owned cleanup after provider/render settlement. It is
sanitized, attempted at most once for that URL, does not stop unrelated cleanup, never exposes the
URL, and is not retroactively returned as a provider failure. Replacement admission failure is
atomic: the rejected candidate never replaces the old current mapping.

## 12. Capabilities and Fallbacks

Detection is feature-based, never user-agent-based.

The desktop support policy is current stable plus the previous two major releases of Google Chrome,
Microsoft Edge, Mozilla Firefox, and Apple Safari. This is a support policy, not permission to
branch semantics by UA string/version; required capabilities are still checked directly.

Core preview requires:

- the frozen Scene Renderer Canvas 2D, `CanvasImageSource`, `drawImage`, `measureText`, path,
  clipping, text, `ctx.filter`, `Intl.Segmenter`, and `AbortSignal` capabilities;
- `requestAnimationFrame`/`cancelAnimationFrame` and a monotonic clock;
- `AbortController`;
- document visibility state/events;
- reduced-motion media-query observation.

Resource-specific capabilities are required only when the current graph needs that resource:
image decode and origin-clean drawing for images; deterministic seek/decode plus Canvas snapshot
for video; approved font loading/readiness for custom fonts; and `URL.createObjectURL` plus
`URL.revokeObjectURL` for Blob/File mappings that require object URLs. Missing a required
resource-specific capability fails that preparation deterministically.

`OffscreenCanvas` is optional because temporary-surface creation is injected; an in-document
Canvas is the canonical fallback. `createImageBitmap` is optional; an origin-clean decoded image or
Canvas snapshot is the fallback. `ResizeObserver` is optional because the presentation adapter may
supply measured viewport changes. WebGL is not required.

There is no lower-quality fallback for text measurement, blur/filter, transitions, resource
readiness, or Scene Engine semantics. A core capability failure leaves the controller
uninitialized/diagnostic or preserves its valid last-good frame according to Section 7.

Task 7 owns only the new reduced-motion query plus live-change observation capability. It does not
re-probe AbortController, `Intl.Segmenter`, Canvas/filter/text/path support, Task 6 RAF time origin,
or visibility event timing. Those remain in their existing lower-layer result/diagnostic channels.
Hardware concurrency is optional and invalid/missing access resolves Auto to Medium. Task 7 does
not introduce a second Canvas capability state or remap an existing Canvas error. Creation order is
initial viewport validation; reduced-motion capability establishment and initial read; hardware
hint normalization; cadence decorator creation; then Task 6 construction. Task-7-owned failure
creates no Task 6 controller and leaks no observer. Capability diagnostics expose no raw Window,
Navigator, MediaQueryList, DOMException, stack, or listener object.

## 13. Lifecycle, Listeners, and Disposal

Task 6 initialization installs one controller-owned set of scheduling and visibility callbacks.
Task 7 core owns only its reduced-motion callback. Task 8 may own optional viewport-observation
callbacks; any such replacement MUST detach old callbacks before installing new ones.

For the frozen Task 7 core, viewport updates are explicit caller input rather than an internal
callback; only the one reduced-motion subscription is Task-7-owned. Task 8 may add DOM measurement
and ResizeObserver wiring without moving that ownership into the core.

Task 6 always owns its Task 5 controller; there is no borrowed mode or ownership flag. Its factory
accepts the canonical Task 5 construction inputs, creates exactly one private Task 5 controller,
subscribes to it exactly once, and exposes its read-only snapshot only through
`BrowserLivePreviewPlaybackSnapshotV1.renderSnapshot`. Task 5 performs the existing initial
time-zero render; Task 6 does not duplicate it.

Task 6 `dispose()` is idempotent and terminal. On first disposal, `playing` becomes `paused` while
an existing `paused` or `ended` state is retained; terminality is represented by the nested Task 5
snapshot's `status = "disposed"`, not by adding a playback-state literal. It MUST:

1. mark the generation retired and lifecycle disposed;
2. cancel RAF/timers and clear pending intent;
3. abort active renderer/provider work;
4. detach every listener and observer;
5. wait for active work cleanup without starting another generation;
6. retire every resource/cache entry and revoke eligible object URLs exactly once;
7. unsubscribe its one Task 5 observation and dispose the owned Task 5 controller exactly once;
8. synchronously read that controller's terminal snapshot, publish one terminal Task 6 snapshot,
   notify the current Task 6 listener batch once, and clear the listener registry;
9. release controller references to Canvas, provider, document snapshots, and callbacks.

Repeated disposal performs no Task 5 call, cleanup, publication, or notification. Subscription
after disposal does not invoke and returns an idempotent no-op unsubscribe; other commands return
the canonical synchronous `disposed` rejection without changing the terminal Task 6 snapshot.

Unmount, target replacement, and preview-session replacement invoke the same disposal path. No
callback, promise settlement, or media event after disposal may mutate UI state or draw a frame.

## 14. Security, Privacy, Determinism, and Bounded Work

- Template and runtime data remain declarative; the preview executes no supplied code.
- Resource access is allowlisted by current authorized mappings and never inferred from raw paths
  or URLs.
- User media stays private, session-scoped, and absent from analytics/log payloads.
- Cross-origin-tainted sources fail before final rendering; the preview does not weaken browser
  origin protections.
- CSP remains restrictive and explicitly accounts for only the approved image/media/font resource
  sources required by preview. Provider-owned `blob:` resources never authorize script execution,
  and preview compatibility never disables CSP or bypasses CORS.
- The same immutable inputs, resource fingerprints, logical time, renderer contract, and Canvas
  capabilities produce the same logical request and renderer result.
- Random seed remains owned by canonical template/engine data; the host introduces no randomness.
- Single-flight rendering, one newest pending intent, one compiled snapshot, current-mapping-only
  static cache, per-render video snapshots, canonical schema limits, and Section 11.2 media limits
  bound work and memory.
- Hidden/disposed sessions schedule no rendering. Playback cadence is capped by quality and browser
  RAF eligibility. No busy loop or catch-up burst is permitted.

## 15. React and Web Boundary

React components may mount the Canvas, measure its CSS viewport, display normalized state and
diagnostics, and dispatch controller commands. Hooks/adapters may translate browser events into
controller inputs.

React renders MUST NOT call Template Engine or Scene Renderer directly, retain prepared resources,
own object URLs, advance logical time, or decide stale-generation acceptance. Component unmount
must dispose its controller. UI controls reflect controller state; they do not derive an
independent playback state machine.

## 16. Verification Strategy and Task Ownership

Later Phase 4 tasks MUST verify this contract with deterministic unit/integration tests covering:

- compile invalidation versus time-only reuse;
- exact paused seek, play/pause/replay/endpoint behavior;
- hidden-tab suspension and no catch-up;
- reduced-motion transitions;
- Low/Medium/High/Auto cadence without logical-time changes;
- latest-intent replacement, single-flight, stale callback suppression, and disposal;
- exact Canvas backing dimensions and CSS contain math;
- image/video/font/device readiness and provider error mapping;
- video-frame snapshot stability;
- resource replacement, borrow counts, cache bounds, and exactly-once object-URL revocation;
- core and resource-specific capability failures plus documented optional fallbacks;
- no server render, queue, worker, storage, billing, or export path usage.

Task 2 independently audits this documentation. Later ownership is non-overlapping:

| Task | Owned scope |
| --- | --- |
| 3 | Browser preview host foundation plus final-target and temporary-surface Canvas adapters |
| 4 | Authorized browser resource provider, readiness, cache, media, object-URL, and resource lifecycle |
| 5 | Compile/resolve/render controller, invalidation, generations, single-flight, and diagnostics |
| 6 | Visual playback scheduler, anchors, controls, hidden-tab behavior, and Task 5 composition |
| 7 | Reduced-motion detection/policy, preview quality cadence, capability policy, viewport contain behavior, and related tests |
| 8 | Minimal non-Studio web integration and browser-functional fixtures |
| 9 | Determinism, security, performance, stale-work, disposal, and browser-integration hardening |
| 10 | Independent final audit and Phase 4 closure only |

Each task implements only its Phase 4 plan allocation. Task 10 alone performs final audit/closure.
This document does not authorize any production implementation before Task 2 passes with all
finding counts at zero.

## 17. Phase 4 Task 8 Web Integration Contract

This section freezes only the minimal Phase 4 Task 8 web integration. It does not make Next.js or
React part of the framework-independent Browser Live Preview package and does not define product,
Template Studio, public-preview, or production-render architecture.

### 17.1 Route and Exposure

The integration lives in the existing `apps/web` App Router workspace at `/dev/live-preview`.
`apps/web/app/dev/live-preview/page.tsx` is a server-safe route boundary. It renders the client
fixture only when `process.env.NODE_ENV === "development"`; every other runtime calls the
repository-compatible Next.js `notFound()` path before any controller, browser environment, or
fixture resource can be created. The route is internal functional-verification infrastructure. It
MUST NOT appear in product navigation, marketing links, sitemap, public SEO metadata, or an
authenticated editor surface.

The browser-owned child is a `"use client"` component. Server and initial client rendering use the
same deterministic `initializing` shell. No browser capability, preview snapshot, `window`,
`document`, Canvas, `ResizeObserver`, media query, or navigator value is read during module import
or server rendering.

### 17.2 Content-Box Viewport Adapter

Task 8 owns exactly one outer viewport element per mounted preview. That element has
independently determined layout dimensions, uses `writing-mode: horizontal-tb`, and is the sole
observed element. The inner Canvas never determines the outer content-box size and MUST NOT be
observed. This establishes the one-way flow:

```text
outer content box
→ Task 7 setViewportSize
→ Task 7 presentation
→ inner Canvas CSS width/height
```

The Task 8 viewport is the outer element's content box in fractional CSS pixels. The initial helper
reads `getBoundingClientRect()` and computed style, subtracts left/right/top/bottom borders and
padding, rejects non-finite inputs, and clamps only the finite subtraction result to zero to absorb
layout floating-point noise. `clientWidth` and `clientHeight` are not canonical because they are
integer-rounded and include padding.

The development fixture requires one `ResizeObserver`. It observes the outer element with
`{ box: "content-box" }`. An update reads the first `contentBoxSize` fragment when the field is an
array, or the field itself when a browser exposes the legacy single-object shape, as
`width = inlineSize`, `height = blockSize`; if no usable content-box size is available it uses
`contentRect.width/height`. It never uses `borderBoxSize`, `devicePixelContentBoxSize`, Canvas
dimensions, DPR, or a `window.resize`/polling fallback. Finite zero sizes are forwarded unchanged.
The adapter stores only the last forwarded tuple and suppresses an equal tuple. A positive size
return invokes only `setViewportSize`; it does not recreate or render by itself.

Task 8 applies `snapshot.presentation.displayWidth` and `displayHeight` only as Canvas CSS pixel
dimensions. It does not recompute contain math and never writes `canvas.width`, `canvas.height`, or
DPR-scaled backing dimensions.

### 17.3 Integration Failure and Lifecycle

Task 8 may keep an app-local `initializing | ready | error` state. Its sanitized integration
diagnostic codes are exactly `resize_observer_unavailable`, `viewport_measurement_failed`, and
`host_controller_creation_failed`. A wrapped canonical host-creation diagnostic may display only
its safe `domain`, `code`, `path`, and `message`. No raw exception, stack, cause, DOM object, media
object, URL, authorization data, or private input is retained or rendered.

Missing or throwing `ResizeObserver` and failed `observe()` map to
`resize_observer_unavailable`. Failed/non-finite initial or callback measurement maps to
`viewport_measurement_failed`. Same-realm validation failure, a thrown host factory, or an
otherwise unclassifiable host-construction failure maps to `host_controller_creation_failed`; an
explicit Task 7 `ok: false` result retains and displays only its canonical safe diagnostic fields.
These failures produce a terminal app-local error for that mount with no automatic retry loop and
no partially live controller tree. Malformed non-finite observer updates are not forwarded. Finite
non-positive updates remain valid viewports.

Construction begins only after both outer-container and Canvas refs exist and initial measurement
succeeds. The integration derives `document = canvas.ownerDocument` and
`window = document.defaultView`, requires the outer container to have the same owner document, and
uses that Window/Document realm for every Canvas, resource, scheduler, visibility, performance,
RAF, navigator, and reduced-motion adapter. Task 8 reuses the existing document Canvas and browser
resource factories. Because Tasks 6–7 intentionally expose scheduler and host-environment
interfaces rather than default DOM factories, Task 8 constructs the minimal app-local scheduler,
visibility, hardware-concurrency, and media-query bindings from this same realm without changing
their policies. A null `defaultView` or realm mismatch fails safely; Task 8 performs no cross-realm
translation.

One mounted instance creates exactly one Task 7 host, subscribes once, and observes once. Ordinary
fixture/document changes call `Task7.setDocument`; quality, playback, seek, and viewport operations
delegate to Task 7. Construction-time resource changes may recreate only when the frozen public
resource boundary truly requires it; Task 8 creates no replacement API or React resource cache.

Cleanup order is exact: mark the mount inactive; disconnect its observer; detach the app-local
external-store bridge/subscription; dispose its Task 7 host exactly once; clear references. Every
partial-construction failure unwinds already acquired resources in that order. An inactive mount's
observer or subscription callback cannot reach a disposed or replacement host.

### 17.4 React Observation and Proof

The client uses `useSyncExternalStore` through one stable app-local bridge to preserve unconditional
Hook ordering. The bridge exposes a static server/initial `initializing` snapshot and
attaches the real Task 7 `getSnapshot`/`subscribe` source only after mount. It invents no quality,
reduced-motion, viewport, playback, or presentation value for SSR and detaches before host
disposal.

Task 8 adds no browser-test dependency. Its required automated proof has three layers:

1. Node/Vitest deterministic helpers and lifecycle harnesses cover content-box normalization,
   observer normalization/deduplication, one-host/one-observer ownership, command delegation,
   failure cleanup, stale-callback rejection, and the Strict-Mode-equivalent sequence mount A →
   cleanup A → mount B.
2. Focused source/import boundary tests cover the actual client binding and prohibit direct Task
   5/6, Template Engine, Scene Renderer, contain, backing-store, DPR, timer-playback, and arbitrary
   fetch ownership.
3. Web lint/typecheck plus the Next production build prove server import/render safety and route
   compatibility.

This is the complete automated Task 8 proof. It MUST be reported as lifecycle-equivalence plus
Next-build evidence, not as a real-browser Strict Mode run. A manual development check is
supplemental and is reported as not executed unless browser tooling actually performs it. Real
browser mounting, Playwright/browser-mode, resize churn, long-running playback, and cross-browser
hardening belong to Task 9 and require their own approval.

### 17.5 Fixture and Scope Boundary

The deterministic minimum is one static, one animated, and one responsive/aspect `TemplateV1`
fixture. They use repository-owned data with no network, remote/data/filesystem URL, current time,
randomness, or arbitrary system font. Media or Device fixtures are added only when existing
construction-time trusted resources support them without a new dependency or network reliance.

Controls are limited to play, pause, replay, seek, quality selection, and fixture selection.
Reduced motion remains browser-driven. Task 8 adds no editor, timeline, drag/drop, layer/property
inspector, persistence, auth, billing, export, worker, storage, or production render behavior.

# Scene Renderer V1 Architecture

## Status

AVAILABLE — IMPLEMENTED / PHASE 3 COMPLETE

This document fixes the browser-first Scene Renderer V1 boundary against Scene Graph 1.1. The
pre-Phase-3 V1.1 amendment closed the three renderer-readiness blockers recorded by the initial
documentation foundation. The required independent Phase 3 documentation review and its re-run
completed successfully with zero Blocker, High, Medium, or Low findings. Phase 3 implementation and
its independent final audit are complete; closure evidence is recorded in
`PHASE_3_COMPLETION_AUDIT.md`.

## 1. Scope and Dependency Direction

Scene Renderer V1 consumes only `ResolvedSceneGraphV1` plus a caller-owned Canvas target, resource
provider, and temporary-surface factory. It MUST NOT consume `TemplateV1`,
`TemplateRuntimeContextV1`, `CompiledTemplateV1` internals, project/user state, or Brand Kit state.

The dependency direction is exactly:

```text
@app-promo/template-schema
        ↓
@app-promo/template-engine
        ↓
@app-promo/scene-renderer
```

`scene-renderer` imports public resolved contracts and runtime schemas from
`@app-promo/template-engine`. It does not import `@app-promo/template-schema`, define a competing
Scene Graph, or depend on React, React DOM, Next.js, database, storage, queue, billing, FFmpeg, or
application packages.

The backend is Browser Canvas 2D. The same renderer implementation is the future browser-preview
and Headless Chromium frame-rendering implementation. Headless Chromium orchestration and export
are outside Phase 3.

## 2. Engine / Renderer Boundary

The renderer MUST NOT recompute input/default resolution, themes, font fallback selection, aspect
or duration variants, scene timing, active scenes, local time, animations, easing, active ranges,
typewriter state, group traversal, group transforms/opacity/blur, z-order, transition progress,
video playback position, or audio gain/fades. It uses resolved values exactly as supplied.

`activeScene.layers` is drawn in array order. It is never sorted again. No `group` node is
supported. A malformed or extended graph fails public boundary validation before any target is
cleared or drawn.

## 3. Exact Current Engine Contract

The package-root exports were cross-checked against the source schemas. The renderer-visible root
contains exactly:

```text
ResolvedSceneGraphV1 {
  sceneGraphVersion, templateId, templateVersion, timeMs, totalDurationMs,
  canvas, activeScenes, transition, audio
}

ResolvedActiveSceneV1 {
  sceneId, localTimeMs, globalStartMs, durationMs, layers
}

ResolvedTransitionV1 {
  type, fromSceneId, toSceneId, rawProgress, easedProgress
}
```

Every visual node contains `sceneId`, `layerId`, `type`, `width`, `height`, `worldTransform`,
`opacity`, and `blur`. The closed union contains exactly:

```text
text  image  video  shape  device  card  effect
```

Type-specific fields are exactly:

| Node | Additional fields |
| --- | --- |
| text | `fullText`, `visibleText`, `cursorVisible`, `font`, `fontSize`, `fontWeight`, `lineHeight`, `letterSpacing`, `textAlign`, `verticalAlign`, `color`, `overflow`, `maxLines`, `minFontSize` |
| image | `source`, `fit`, `borderRadius`, `mask` |
| video | `source`, `fit`, `requestedPlaybackMs`, `loop`, `muted` |
| shape | `shape`, `fill`, `stroke`, `strokeWidth`, `cornerRadius` |
| device | `device`, `screenSource`, `screenFit`, `screenPlayback` |
| card | `background`, `borderRadius`, `borderColor`, `borderWidth`, `shadowPreset` |
| effect | `effect` |

`ResolvedMediaSourceV1` is either a template-asset identity
`{source,dependencyId,resourceId,version,mediaType}` or runtime-media identity
`{source,media:{mediaId,mediaType}}`. The exact reference unions are:

```text
ResolvedFontRefV1 =
  | { source:"templateDependency", dependencyId, resourceId, version }
  | { source:"catalog", fontId, version }
  | { source:"projectCustom", fontId, assetId }

ResolvedDeviceRefV1 = { dependencyId, resourceId, version }

ResolvedDeviceScreenPlaybackV1 = {
  requestedPlaybackMs, loop, muted
}

ResolvedEffectV1 =
  | { type:"glow", color, intensity, blur }
  | { type:"grain", amount, seed }
  | { type:"dotPattern", color, spacing, radius, opacity }
  | { type:"gridPattern", color, spacing, lineWidth, opacity }
```

Video nodes have no `mask` or `borderRadius`. Renderer code MUST NOT invent either field.

## 4. Public API Family

The only Phase 3 rendering operation is:

```ts
async function renderSceneGraphToCanvasV1(
  input: SceneRendererRenderInputV1,
): Promise<SceneRendererResultV1<SceneRendererRenderReceiptV1>>;

interface SceneRendererRenderInputV1 {
  graph: ResolvedSceneGraphV1;
  target: SceneRendererCanvasSurfaceV1;
  resourceProvider: SceneRendererResourceProviderV1;
  surfaceFactory: SceneRendererSurfaceFactoryV1;
  signal?: AbortSignal;
}

interface SceneRendererRenderReceiptV1 {
  sceneGraphVersion: "1.1";
  renderedTimeMs: number;
  width: number;
  height: number;
}
```

There is no competing `renderScene`, `renderFrame`, stateful `createRenderer`, or API that accepts
raw template/runtime input. The function validates `graph` with the exported
`resolvedSceneGraphV1Schema` even though its static type is `ResolvedSceneGraphV1`.

Public Scene Graph validation has exactly two layers:

```text
1. parse with the Template Engine Scene Graph 1.1 runtime schema
2. apply the renderer-owned semantic cross-field validation defined in Section 13
```

Both layers validate public input. Failure in either layer returns `invalid_scene_graph` before
temporary-surface acquisition, resource preparation, scene population, or caller-target mutation.
`renderer_invariant_violation` is reserved for an impossible internal state reached only after
public graph validation has succeeded; it never reports a malformed public graph relationship.

The operation is asynchronous and uses a prepare-then-commit model. It validates the graph,
target, environment, and cancellation; acquires the required temporary surfaces; gathers every
resource required by the current graph; and renders the active scenes entirely on temporary
surfaces before touching the caller target. Graph, target, surface, resource, layout, renderer, or
cancellation failure before commit leaves the caller target unchanged.

After one final cancellation check, target commit is one uninterrupted synchronous critical
section with no `await` and no cancellation checkpoint. It clears the target and composites the
already-prepared scene surfaces. A Canvas exception or invariant failure after target clear has
begun triggers a best-effort target-state reset and full transparent clear, then returns
`renderer_invariant_violation`; a partial frame is never intentionally retained.

## 5. Canvas and Surface Contracts

```ts
type SceneRendererCanvasV1 = HTMLCanvasElement | OffscreenCanvas;
type SceneRendererContext2DV1 =
  | CanvasRenderingContext2D
  | OffscreenCanvasRenderingContext2D;

interface SceneRendererCanvasSurfaceV1 {
  canvas: SceneRendererCanvasV1;
  context: SceneRendererContext2DV1;
}

interface SceneRendererTemporarySurfaceV1 extends SceneRendererCanvasSurfaceV1 {
  release(): void;
}

interface SceneRendererSurfaceFactoryV1 {
  create(width: number, height: number): SceneRendererTemporarySurfaceV1;
}
```

`context.canvas` MUST be the supplied `canvas`. Canvas backing `width` and `height` MUST equal
`graph.canvas.width` and `graph.canvas.height`; mismatch returns `invalid_render_target`. CSS size,
device pixel ratio, DPI, and export scaling are outside the renderer.

Coordinates use top-left origin, +X right, +Y down, in graph logical pixels. The target is not
cleared at function entry or during preparation. Its first renderer mutation occurs only in the
commit critical section, where the full target `[0,width] × [0,height]` is cleared to transparent
before composition. No implicit background is painted.

Each active scene is drawn into its own cleared full-size temporary surface. The current Scene
Graph needs at most two scene surfaces. A reusable full-size node scratch surface isolates the
unblurred node draw; the scratch is cleared before every node. Every scene or scratch surface
request uses exactly `graph.canvas.width` and `graph.canvas.height`; DPR or export scaling is never
applied.

Task 9 acquires that bounded set in exactly this order:

```text
1. node scratch
2. scene surface A for activeScenes[0]
3. scene surface B for activeScenes[1], only when two active scenes exist
```

Every successfully acquired surface is registered for cleanup immediately, before the next
acquisition or later operation. Cleanup releases surfaces in exact reverse acquisition order
(LIFO): scene B, scene A, scratch for two active scenes; scene A, scratch for one active scene.
Partial acquisition failure releases only the surfaces already acquired, in the same LIFO order.
If one release fails, cleanup continues attempting every remaining release exactly once. Existing
primary-error precedence and release-only failure behavior remain as defined below.

For every value returned by `surfaceFactory.create`, the renderer validates before drawing that:

```text
surface is non-null and non-undefined
surface.canvas.width === requestedWidth
surface.canvas.height === requestedHeight
surface.context.canvas === surface.canvas
surface.context provides the required usable Canvas 2D API
surface.release is callable
```

The synchronous factory throwing, returning an invalid value, lacking a usable context, returning
wrong dimensions, returning a mismatched context/canvas pair, or returning a non-callable
`release` fails with `unsupported_canvas_environment` and `path:null`. A Promise/thenable return,
including one that rejects, violates the synchronous V1 factory contract, is consumed safely, and
maps to the same error. These failures are never mapped as resource-provider failures. Each
successfully acquired surface is reset and cleared to transparent before use; a pooled or newly
allocated surface is never assumed clean.

Each successfully acquired temporary surface has `release()` attempted exactly once through a
deterministic `finally`-equivalent lifecycle. The V1 `release()` contract is synchronous and must
return `undefined`; a thrown value or Promise/thenable return is a release failure, and any
thenable rejection is consumed without escaping. On the successful preparation path, release
occurs after target commit because scene-surface pixels are required by commit. On a pre-commit
failure or cancellation path, release occurs during cleanup after the primary result is fixed and
without touching the caller target. If release is the only failure, the render returns
`renderer_invariant_violation`; because commit has already happened, the renderer best-effort
resets and clears the caller target to transparent before returning failure. If a graph, target,
resource, Canvas, renderer, or cancellation error already exists, that primary error wins; a
release failure neither replaces it nor escapes. Raw factory/release exceptions never cross the
public boundary, and no acquired surface is released twice.

The renderer owns temporary surfaces only. The caller/provider owns the target and all prepared
resource handles; the renderer never closes, revokes, disposes, or unloads them.

## 6. Resource Provider Boundary

The provider contract is caller-supplied and contains exactly four resource operations:

```ts
interface SceneRendererResourceProviderV1 {
  prepareImage(
    source: ResolvedMediaSourceV1,
    signal?: AbortSignal,
  ): Promise<SceneRendererProviderResultV1<PreparedImageV1>>;

  prepareVideoFrame(
    request: PreparedVideoFrameRequestV1,
    signal?: AbortSignal,
  ): Promise<SceneRendererProviderResultV1<PreparedVideoFrameV1>>;

  prepareFont(
    font: ResolvedFontRefV1,
    signal?: AbortSignal,
  ): Promise<SceneRendererProviderResultV1<PreparedFontV1>>;

  prepareDevice(
    device: ResolvedDeviceRefV1,
    signal?: AbortSignal,
  ): Promise<SceneRendererProviderResultV1<PreparedDeviceAssetV1>>;
}

interface PreparedDrawableV1 {
  drawable: CanvasImageSource;
  intrinsicWidth: number;
  intrinsicHeight: number;
  originClean: true;
}

interface PreparedImageV1 extends PreparedDrawableV1 {
  mediaType: "image";
}

interface PreparedVideoFrameRequestV1 {
  source: ResolvedMediaSourceV1;
  requestedPlaybackMs: number;
  loop: boolean;
  muted: boolean;
}

interface PreparedVideoFrameV1 extends PreparedDrawableV1 {
  mediaType: "video";
  resolvedPlaybackMs: number;
}

interface PreparedFontV1 {
  cssFamily: string;
  ready: true;
}

interface PreparedDeviceScreenGeometryV1 {
  xRatio: number;
  yRatio: number;
  widthRatio: number;
  heightRatio: number;
  cornerRadiusRatio: number;
}

interface PreparedDeviceAssetV1 {
  frameDrawable: PreparedImageV1;
  screen: PreparedDeviceScreenGeometryV1;
}

type SceneRendererProviderResultV1<T> =
  | { ok: true; value: T }
  | {
      ok: false;
      reason: "unavailable" | "not_ready" | "type_mismatch" | "unsafe_resource";
    };
```

Intrinsic dimensions are finite positive numbers. `cssFamily` is a provider-created browser-safe
CSS family token for a fully loaded font; the renderer never turns a font ID into a family name.
The provider ensures drawables are decoded, canvas-compatible, authorization-safe, and origin
clean. It does not expose URLs, tokens, paths, bytes, or private errors through renderer results.

For a video node the request copies `requestedPlaybackMs`, `loop`, and `muted` unchanged. The
provider owns source-duration probing, seek readiness, decoding, and loop-aware frame acquisition.
The renderer never applies modulo arithmetic and never reuses a stale prior frame. A not-ready
frame fails with `video_frame_unavailable`.

Provider-owned source-time normalization is exact. With finite `requestedPlaybackMs >= 0` and
finite `durationMs > 0`, the provider computes:

```text
loop === false
  ? min(requestedPlaybackMs, durationMs)
  : requestedPlaybackMs % durationMs
```

The provider performs no rounding, so fractional milliseconds remain fractional. Non-loop requests
at or above the duration resolve to the exact duration endpoint. Looped requests at the duration
or an exact positive multiple wrap to `0`, with no endpoint exception. Invalid duration metadata
fails as provider reason `unavailable`. The provider seeks/snapshots at that exact result and sets
`PreparedVideoFrameV1.resolvedPlaybackMs` to the same value represented by the returned drawable.
It never substitutes epsilon, a previous frame, or a different seek time. If a browser cannot
produce the exact non-loop endpoint frame, preparation fails. `muted` is passed through but does
not participate in source-time normalization.

Prepared Device geometry is validated before drawing. All five ratios are finite;
`0 <= xRatio < 1`, `0 <= yRatio < 1`, `0 < widthRatio <= 1`,
`0 < heightRatio <= 1`, `xRatio + widthRatio <= 1`,
`yRatio + heightRatio <= 1`, and `0 <= cornerRadiusRatio <= 0.5`. Invalid geometry maps to
`resource_type_mismatch`; a missing frame maps to `resource_unavailable`; an unsafe/non-origin-clean
frame maps to `unsafe_canvas_resource`.

Task 9 prepares resources sequentially in exact `activeScenes[]` array order, then exact
`scene.layers[]` array order, then the node-specific operation order below. It never sorts by ID,
node type, resource identity, or provider operation, never interleaves active scenes, and does not
use parallel provider preparation. The first provider failure stops later provider traversal after
canonical cancellation precedence is applied.

| Node occurrence | Provider operations, in exact order |
|---|---|
| Text | `prepareFont` |
| Image | `prepareImage` |
| Video | `prepareVideoFrame` |
| Shape, Card, Effect | none |
| Device with image screen | `prepareDevice`, then `prepareImage` |
| Device with video screen | `prepareDevice`, then `prepareVideoFrame` |

If `prepareDevice` fails, the screen-resource operation for that Device occurrence is not called.
Phase 3 V1 performs no renderer-owned resource deduplication or memoization: duplicate resource
references or identical requests still cause one provider invocation per resource-bearing node
occurrence in canonical traversal order. Providers may cache internally because provider contracts
own acquisition and caching policy; such caching does not change the renderer-observable invocation
sequence.

The complete Task 9 orchestration order is therefore normative:

| Concern | Canonical rule |
|---|---|
| provider scene order | `activeScenes[]` order |
| provider layer order | `layers[]` order |
| Device provider order | `prepareDevice` then screen resource |
| provider concurrency | sequential |
| renderer resource dedup | none |
| surface acquire order | scratch → scene A → scene B |
| surface release order | reverse acquisition / LIFO |
| cancellation checkpoints | exact A–E model in Section 14 |
| surface-acquire cancellation checkpoint | none |

## 7. Canvas State and Common Node Pipeline

Every node is processed in array order through this exact sequence:

1. clear the full-size node scratch surface;
2. `save()` its context;
3. set transform with `setTransform(a,b,c,d,tx,ty)` from `node.worldTransform`;
4. render the type-specific node in local `[0,width] × [0,height]` coordinates at alpha 1 and with
   no common blur;
5. `restore()` the scratch context;
6. `save()` the scene context and reset transform to identity;
7. set `globalAlpha = node.opacity`, `globalCompositeOperation = "source-over"`, and
   `filter = node.blur === 0 ? "none" : "blur(<node.blur>px)"`;
8. draw the full scratch canvas at `(0,0)`;
9. `restore()` the scene context.

Common `node.blur` is therefore a Canvas filter radius in logical canvas pixels applied once to
the complete transformed node result. It is separate from glow-effect `effect.blur`. Opacity zero
is still processed in order. Each `save()` has one `restore()` in a `finally` path. Transform,
alpha, filter, clip, text state, shadows, and compositing cannot leak to the next node.

## 8. Text Layout and Rendering

The renderer draws only `visibleText`; `fullText` is not laid out or drawn. Text is glyph data sent
only to Canvas text APIs.

The canonical layout pipeline is:

```text
resolved visibleText
→ normalize CRLF and lone CR to LF for layout only
→ expand every TAB to four U+0020 SPACE characters for layout only
→ split on LF with JavaScript String.prototype.split semantics
→ segment each hard line into graphemes
→ soft-wrap each hard line independently
→ apply maxLines and overflow behavior
→ compute vertical placement
→ draw
```

Neither normalization nor TAB expansion mutates `fullText` or `visibleText` in the public graph.
No Unicode normalization is performed. LF (`"\n"`) is the only hard line-break character after
CR normalization, and trailing empty segments are retained exactly as by
`layoutText.split("\n")`:

```text
""       → [""]
"\nA"     → ["", "A"]
"A\n"     → ["A", ""]
"A\n\nB"   → ["A", "", "B"]
```

Empty text therefore creates one empty hard line, not zero lines. Every empty segment creates one
visual line with `text=""` and measured width zero, contributes to line count and block geometry,
and is never discarded or trimmed. Leading/trailing spaces, multiple spaces, and empty hard lines
are preserved. TAB (`"\t"`) expands to exactly four U+0020 SPACE characters before measurement
and wrapping; V1 has no variable tab stops.

After TAB expansion, each hard line is segmented with exactly
`Intl.Segmenter("und", {granularity:"grapheme"})`. U+0020 SPACE is the only soft-wrap delimiter.
Every other Unicode whitespace grapheme is ordinary non-breaking grapheme content. Browser or
locale word-breaking heuristics are forbidden. A legal break opportunity exists only immediately
after a maximal run of one or more U+0020 SPACE graphemes. Space runs are preserved and never
collapsed.

Each hard line is wrapped independently with this exact greedy algorithm; content never moves
across an LF boundary:

```text
1. Preserve the hard line's graphemes in order and start an empty current visual line.
2. Append the next grapheme only when the candidate line width is <= node.width.
3. While accepting graphemes, remember the latest legal break position immediately after a
   maximal U+0020 SPACE run already present in the current line.
4. If the next candidate width is > node.width and a remembered break exists:
   a. emit the current line through that break position, including the complete space run;
   b. move every already-accepted grapheme after that position, unchanged, to the next line;
   c. retry the overflowing next grapheme against that next line.
5. If no break exists and the current line is non-empty, emit it and retry the next grapheme on a
   new empty line.
6. If no break exists and the current line is empty, emit the single over-wide grapheme alone as a
   clipped visual line.
7. When the hard line is exhausted, emit the current line. An empty hard line emits exactly one
   empty visual line.
```

For example, `"A   B"` has one break opportunity after its maximal three-space run. When wrapping
uses that opportunity, all three spaces remain at the end of the preceding visual line. No space
is trimmed, collapsed, or transferred merely because it is visually unusual.

Measurement and placement rules are:

- Before any Task 4 `measureText` or text draw, set
  `font="<fontWeight> <fontSize>px <PreparedFontV1.cssFamily>"`, `textAlign="left"`,
  `textBaseline="alphabetic"`, and `direction="ltr"`. Normal font style is implicit; the font
  string contains no line-height component. Ambient Canvas text state and document locale are not
  used.
- When `letterSpacing===0`, measure a non-empty visual line once with
  `measureText(lineText).width` and draw it with exactly one `fillText(lineText,lineX,baselineY)`.
  An empty line issues no glyph `fillText` call.
- When `letterSpacing!==0`, measure and draw the canonical graphemes independently in resolved
  sequence order. Starting at `cursorX=lineX`, draw `fillText(g[i],cursorX,baselineY)`, measure
  `glyphWidth=measureText(g[i]).width`, then advance by `glyphWidth+letterSpacing` except after the
  final grapheme, which advances by `glyphWidth` only. Thus line width is the sum of grapheme widths
  plus `(n-1)*letterSpacing`, with no trailing spacing. Negative spacing is not clamped.
- Wrapping, ellipsis fitting, drawing advances, and caret X use the same applicable whole-line or
  grapheme measurement model. With nonzero manual spacing, cross-grapheme shaping/kerning is not
  preserved by design; with zero spacing, whole-line Canvas shaping/kerning is preserved.
- Every `fillText` call has exactly three arguments. Canvas `maxWidth` is never supplied; renderer
  wrap/ellipsis/shrink logic owns width fitting. V1 has no renderer-owned bidi engine: zero-spacing
  whole-line drawing delegates shaping/bidi to the pinned Canvas engine under fixed LTR paragraph
  direction, while nonzero-spacing graphemes are emitted in resolved sequence order.
- For each candidate font size, measure the fixed string `"Mg"` once with the prepared font.
  `ascentPx` is `actualBoundingBoxAscent` and `descentPx` is `actualBoundingBoxDescent`. Both must be
  finite and non-negative; unavailable metrics return `unsupported_canvas_environment` without a
  hard-coded fallback.
- `lineHeight` is dimensionless and `lineAdvancePx = fontSize * lineHeight` logical pixels.
- For a final displayed visual-line count `N>=1`,
  `textBlockHeightPx = ascentPx + descentPx + (N - 1) * lineAdvancePx`.
- After vertical alignment chooses `blockTopPx`, the first baseline is
  `blockTopPx + ascentPx`; baseline `i` is
  `firstBaselinePx + i * lineAdvancePx`.
- `maxLines:null` applies no line-count cap. A numeric `maxLines` applies after hard-line splitting
  and soft wrapping; empty hard lines count toward it.
- Horizontal origins are 0, `(width-lineWidth)/2`, and `width-lineWidth` for left, center, right.
- Vertical alignment sets `blockTopPx` to 0, `(height-textBlockHeightPx)/2`, or
  `height-textBlockHeightPx` for top, middle, bottom. Negative values are retained and clipped by
  the local node rectangle.
- Every text node clips to its local rectangle before glyph or caret drawing.

Overflow is exact:

- `clip`: keep the original `fontSize`; draw the ordered layout clipped to the node rectangle and
  stop after `maxLines` when non-null.
- `ellipsis`: keep the original `fontSize` and first produce the complete wrapped
  `allVisualLines`. Define `heightCapacity` as the largest integer `N>=1` for which
  `ascentPx+descentPx+(N-1)*lineAdvancePx<=node.height`; it is zero when even one line does not fit.
  Define `maxLinesCapacity` as infinity for null `maxLines`, otherwise `maxLines`, and
  `displayCapacity=min(heightCapacity,maxLinesCapacity)`. Empty visual lines consume capacity. If
  capacity is zero, display no lines, synthesize no ellipsis, and draw no caret. Otherwise initially
  retain the first `min(allVisualLines.length,displayCapacity)` lines. Truncation is required when
  `allVisualLines.length>displayCapacity` or the final retained line itself exceeds `node.width`.
  When truncation is required, change only the last retained line: starting from that line's
  complete grapheme prefix, remove one trailing grapheme at a time until `prefix+U+2026` fits under
  the canonical measurement model.
  Earlier retained lines are not rewrapped and hidden later text is not pulled forward. If U+2026
  alone exceeds width, draw U+2026 and let the node clip crop it. Empty input remains empty without
  ellipsis. Vertical block height/alignment uses only the final displayed lines; zero displayed
  lines have text block height zero.
- `shrink`: use `minFontSize` when non-null; when null use exactly `1` logical pixel. Let
  `startPx=fontSize`, `minPx=minimum`, and `STEP=1/64`. Candidates are start-anchored:
  `candidate(k)=startPx-k/64` for integer `k>=0` while the candidate is at least `minPx`. Compute
  each candidate from `k`, not cumulative subtraction. The lattice count, including `k=0`, is
  `floor((startPx-minPx)*64)+1`; append exact `minPx` once when the last lattice candidate is not
  equal to it. Evaluate candidates in descending order and select the first that fits. This always
  tests exact `startPx` and exact `minPx`, even when neither lies on a global `n/64` grid. Every
  comparison uses the computed JavaScript `number` values without decimal pre-rounding. For
  example, `startPx=20.01` and `minPx=19.98` produce `20.01`, `19.994375`, then the separately
  appended exact endpoint `19.98`; they do not snap to a global grid. Every candidate reruns
  normalization, TAB expansion, hard-line splitting, grapheme segmentation,
  wrapping, measurement, metrics, and the full width/height/maxLines fit test; shrink never uses
  ellipsis to make a candidate fit. The selected candidate is the exact effective size for font,
  metrics, line advance, drawing, and caret, with no further rounding. If no candidate fits, render
  at exact `minPx` using clip behavior.

Ellipsis removal and fitting operate on the canonical visual-line sequence and remove only whole
graphemes; whitespace is not implicitly trimmed. No overflow mode invokes DOM/browser line
breaking.

The caret is rendered only when `cursorVisible` is true and the final displayed visual-line sequence
is non-empty after wrapping, `maxLines`, and overflow handling. It is a vertical rectangle in text
color, one logical pixel wide, with height equal to the current font size. Its top equals the
current line baseline minus `ascentPx`; its x coordinate is immediately after the final visible
grapheme using that line's measured run width, or the aligned line origin for an empty final line.
For empty displayed text it belongs to the first empty visual line. Preserved hard empty lines
therefore affect its vertical position. Ellipsis mode with zero display capacity draws no caret. It
is clipped by the text box.

## 9. Image and Video

For intrinsic source size `(sw,sh)` and destination `(dw,dh)`:

- `fill`: destination is `(0,0,dw,dh)` using the full source.
- `contain`: scale `min(dw/sw,dh/sh)`, center the full source in the destination.
- `cover`: require finite positive source and destination dimensions, then compute the centered source
  crop exactly as follows:

  ```text
  scale = max(dw / sw, dh / sh)
  cropWidth = dw / scale
  cropHeight = dh / scale
  sourceX = (sw - cropWidth) / 2
  sourceY = (sh - cropHeight) / 2
  ```

  Draw it with the nine-argument overload
  `drawImage(drawable,sourceX,sourceY,cropWidth,cropHeight,0,0,dw,dh)`. The destination rectangle is
  always the full local node rectangle. An oversized destination rectangle with negative destination
  coordinates is not the canonical `cover` algorithm.

All media draws are clipped to the local node rectangle. Image clipping is additionally:

- `mask:"circle"`: the ellipse inscribed in the local rectangle; `borderRadius` is ignored.
- `mask:"roundedRect"`: rounded rectangle with radius
  `min(borderRadius ?? min(width,height)/8, width/2, height/2)`.
- `mask:null` with non-null `borderRadius`: rounded rectangle with the radius clamped to half the
  smaller dimension.
- `mask:null` and `borderRadius:null`: rectangle only.

Video nodes have rectangle clipping only because the public video contract contains no mask or
radius. The prepared frame requested at the exact engine-resolved playback time is drawn using the
node fit. Resource/type/readiness failure returns an error; stale imagery is forbidden.

## 10. Shapes and Cards

Rectangle geometry is `[0,width] × [0,height]`; `cornerRadius` is clamped to half the smaller
dimension. Ellipse geometry is centered at `(width/2,height/2)` with radii `(width/2,height/2)`.
For rectangle and ellipse, fill is painted first over the full local geometry. A non-null stroke is
painted second using `resolvedStrokeWidth = strokeWidth ?? 1`. A resolved stroke width of zero paints
no stroke. Null stroke paints no stroke, irrespective of `strokeWidth`.

For a rectangle stroke, let `inset = resolvedStrokeWidth / 2`, `strokeX = strokeY = inset`,
`pathWidth = width - resolvedStrokeWidth`, and `pathHeight = height - resolvedStrokeWidth`. The
stroke pass is eligible only when the stroke is non-null, `resolvedStrokeWidth > 0`, and both path
dimensions are positive. Therefore a stroke whose width is greater than or equal to
`min(width,height)` is omitted; it is not clamped, drawn as a degenerate path, or treated as an
error. The fill remains unchanged. Let `resolvedCornerRadius = cornerRadius ?? 0`; the inset
rounded-rectangle radius is
`min(max(0,resolvedCornerRadius-inset),pathWidth/2,pathHeight/2)`. The full fill uses the original
normalized outer radius.

An ellipse stroke uses the same center as its fill and radii
`((width-resolvedStrokeWidth)/2,(height-resolvedStrokeWidth)/2)`. Omit the stroke when either radius
is non-positive; the full ellipse fill remains unchanged.

A line runs from `(0,height/2)` to `(width,height/2)`, has `lineCap="butt"`, uses
`stroke ?? fill`, and uses `strokeWidth ?? 1`; a zero width paints no line. Fill and corner radius
do not otherwise apply.

Cards perform exactly one background fill with the selected Canvas shadow state, reset that state,
then draw the border. There is no separate shadow-only pass and no second background fill. The
required `background` is the source fill, painted once over the full rounded local path. Null and
`"none"` select `shadowColor="rgba(0, 0, 0, 0)"`, `shadowBlur=0`, `shadowOffsetX=0`, and
`shadowOffsetY=0`. Other presets use:

| Preset | color | blur | offsetX | offsetY |
| --- | --- | ---: | ---: | ---: |
| `sm` | `rgba(0,0,0,0.20)` | 4 | 0 | 2 |
| `md` | `rgba(0,0,0,0.22)` | 12 | 0 | 6 |
| `lg` | `rgba(0,0,0,0.25)` | 24 | 0 | 12 |
| `glow` | card `background` at 0.45 alpha | 24 | 0 | 0 |

For `glow`, "background at 0.45 alpha" means `colorWithAlpha(background,0.45)` using the exact
conversion defined in Section 12; the background fill itself remains the unmodified resolved
`background`. Immediately after that one fill and before any border, reset the four shadow fields to
the null/`none` values above.

A border uses `resolvedBorderWidth = borderWidth ?? 1` and is eligible only when `borderColor` is
non-null, `resolvedBorderWidth > 0`, and both `width-resolvedBorderWidth` and
`height-resolvedBorderWidth` are positive. Its path follows the rectangle-stroke formulas above:
inset by half its width, with radius
`min(max(0,borderRadius-inset),pathWidth/2,pathHeight/2)`. An ineligible border is omitted without
changing the background or shadow. All numbers are logical pixels before `worldTransform`.

## 11. Device Nodes

Prepared ratios are relative to the Device node local rectangle, not frame intrinsic pixels:

```text
screenX = screen.xRatio * node.width
screenY = screen.yRatio * node.height
screenWidth = screen.widthRatio * node.width
screenHeight = screen.heightRatio * node.height
screenCornerRadiusPx =
  screen.cornerRadiusRatio * min(screenWidth, screenHeight)
```

The exact draw order is:

1. save Canvas state;
2. clip to the rounded local screen rectangle;
3. draw `screenSource` inside it using the Section 9 `screenFit` math;
4. restore the screen clip;
5. draw `frameDrawable` with fill semantics into `(0,0,node.width,node.height)`.

The frame asset is authored with transparency exposing its screen region. Renderer does not cut a
second hole in opaque frame art. State is isolated by the common-node pipeline. No raw SVG or
markup is inserted into DOM.

For an image `screenSource`, `screenPlayback` MUST be null and the provider's `prepareImage`
operation supplies the screen drawable. For a video `screenSource`, `screenPlayback` MUST be
non-null and its `requestedPlaybackMs`, `loop`, and `muted` are copied unchanged into
`prepareVideoFrame`. Audio screen sources are invalid. Renderer never derives playback from graph
time or active range and never applies modulo. The provider owns source-duration mapping and frame
readiness.

Provider/caller owns persistent prepared Device assets and frame handles; renderer borrows them for
one render call. Renderer owns only its temporary surfaces and never disposes provider resources.

## 12. Effects

Effects require no external resource.

- `glow`: execute exactly one shadow-enabled `fillRect(0,0,node.width,node.height)` on the isolated
  node scratch context after `worldTransform` is installed. The source fill and Canvas shadow both
  use the opaque resolved effect color converted to alpha `effect.intensity`; there is no second
  fill and no independent shadow-intensity constant. Set `shadowOffsetX=0`, `shadowOffsetY=0`, and
  `shadowBlur=effect.blur`. The exact type-specific sequence is:

  ```text
  ctx.save()
  ctx.shadowOffsetX = 0
  ctx.shadowOffsetY = 0
  ctx.shadowBlur = effect.blur
  ctx.shadowColor = colorWithAlpha(effect.color, effect.intensity)
  ctx.fillStyle = colorWithAlpha(effect.color, effect.intensity)
  ctx.fillRect(0, 0, node.width, node.height) // exactly once
  ctx.restore()
  ```

  `colorWithAlpha(#RRGGBB,a)` parses each two-digit sRGB hex pair as the integer red, green, and
  blue channel and produces the equivalent Canvas `rgba(r,g,b,a)` color with alpha exactly `a`;
  it performs no additional opacity multiplication or color-space conversion. The schema already
  guarantees `effect.intensity` in `[0,1]`; defensive validation rejects an invalid value rather
  than defining new clamp semantics. Intensity is encoded in fill/shadow colors and is not
  multiplied into `globalAlpha`. The later common-node composition retains
  `globalAlpha=node.opacity` and `filter=blur(node.blur px)` separately. `effect.blur` is only
  Canvas `shadowBlur`; it is never added numerically to `node.blur`. At intensity zero the one draw
  remains structurally present but is visually transparent. At `effect.blur=0` the shadow blur is
  zero and the single source rectangle remains visible according to intensity. Canvas shadow may
  naturally extend outside source geometry before the existing effect/local clipping rule.
- `grain`: define `grainColumns=ceil(node.width)` and `grainRows=ceil(node.height)`. Traverse cells
  row-major: Y/row is the outer integer index and X/column is the inner integer index. Cell
  `(columnIndex,rowIndex)` has local top-left `(x,y)=(columnIndex,rowIndex)`, so the visited integer
  coordinates satisfy `0 <= x < node.width` and `0 <= y < node.height`; a final cell may be only
  partially inside fractional local bounds and is clipped normally. Advance the PRNG exactly once
  per cell in that row-major order, use the low byte as luminance, and fill a `1×1` rectangle with
  `rgba(l,l,l,amount*0.35)`. The initial state is `seed`; state zero is replaced by `0x6d2b79f5`.
  Each step is xorshift32: `x ^= x << 13; x ^= x >>> 17; x ^= x << 5`, with unsigned 32-bit
  truncation after every operation.
- `dotPattern`: the origin is exactly `(dotOriginX,dotOriginY)=(0,0)`. For either axis, let
  `available=dimension-origin`; the count is zero when `available <= 0`, otherwise
  `ceil(available/spacing)`. Coordinate `i` is `origin+i*spacing` for `0 <= i < count`; a center
  equal to the right or bottom boundary is excluded. Append dots row-major, with Y/row outer and
  X/column inner. Use exactly one `beginPath()`, then for each dot call
  `moveTo(x+radius,y)` followed by `arc(x,y,radius,0,2*Math.PI)`, with no `closePath()`, then set
  `fillStyle=colorWithAlpha(effect.color,effect.opacity)` and call `fill()` exactly once. Even when
  circles overlap, their alpha is not intentionally accumulated through separate fill calls.
- `gridPattern`: the origin is exactly `(gridOriginX,gridOriginY)=(0,0)`. Axis counts and indexed
  coordinates use the same `< dimension` rule as dots, excluding a line exactly on the right or
  bottom boundary. Use exactly one `beginPath()`. Append every vertical line first in ascending X
  with `moveTo(x,0)`/`lineTo(x,node.height)`, then every horizontal line in ascending Y with
  `moveTo(0,y)`/`lineTo(node.width,y)`. Set `lineWidth=effect.lineWidth`,
  `strokeStyle=colorWithAlpha(effect.color,effect.opacity)`, `lineCap="butt"`, and
  `lineJoin="miter"`, then call `stroke()` exactly once. Intersections therefore use one shared
  stroke and do not intentionally accumulate alpha from independent stroke calls.

All effects clip to the local rectangle before the common-node pipeline.

Grain and pattern work is bounded by the canonical internal renderer constants:

```text
MAX_GRAIN_CELLS_V1 = 8_388_608
MAX_PATTERN_PRIMITIVES_V1 = 1_048_576
```

Before any effect-specific Canvas path or draw command, Grain validates
`grainColumns*grainRows <= MAX_GRAIN_CELLS_V1`; Dot validates
`dotColumns*dotRows <= MAX_PATTERN_PRIMITIVES_V1`; Grid validates
`verticalCount+horizontalCount <= MAX_PATTERN_PRIMITIVES_V1`. Axis counts must be finite,
non-negative safe integers. Products use an overflow-safe division check, and additions use a
safe-integer check. A non-finite, negative, unsafe, or over-budget derived count returns
`effect_complexity_exceeded` at the supplied effect-node graph path with zero effect-specific
Canvas mutation. The renderer neither clamps spacing or dimensions nor partially draws,
subsamples, or changes spacing.

This complexity decision precedes the common local effect clip for Grain/Dot/Grid. Only after the
count passes may the renderer issue the clip's `beginPath`/`rect`/`clip` commands and the variant's
own path/draw commands. A complexity failure therefore emits none of those commands.

Every Grain/Dot/Grid loop uses precomputed integer counts and `index < count`; floating-coordinate
termination loops are forbidden. Complexity depends only on the resolved effect, node dimensions,
and the two constants above—never hardware, DPR, memory, or timing. These constants remain internal
architecture limits and are not package-root exports.

## 13. Scene and Transition Compositor

Every scene surface starts transparent. One active scene with null transition is copied at `(0,0)`
at alpha 1 with no filter or transform. A non-null transition requires exactly two active scenes in
the existing from/to array order. The compositor uses `p = easedProgress`; `rawProgress` is never
used for visual output. `W` and `H` are graph canvas dimensions.

After the base runtime-schema parse and before temporary-surface acquisition or resource
preparation, the renderer applies semantic cross-field validation not encoded by the root schema.
It stops at the first failure in this exact order:

1. null transition requires exactly one active scene; non-null transition requires exactly two;
2. for a non-null transition, `transition.fromSceneId` equals `activeScenes[0].sceneId`;
3. for a non-null transition, `transition.toSceneId` equals `activeScenes[1].sceneId`.

The existing Scene Graph contract defines no additional renderer-owned distinct-scene-ID rule.
The renderer does not inspect inactive TemplateV1 scenes or recompute timing, progress, local time,
timeline windows, or easing. Every failure above returns `invalid_scene_graph`, makes zero provider
calls and zero surface-factory calls, and performs no scene population or caller-target write.

| Public graph defect | Error code | Path |
|---|---|---|
| base Scene Graph runtime parse failure | `invalid_scene_graph` | first schema issue path, or `null` only when no field path exists |
| wrong `activeScenes` count for transition presence | `invalid_scene_graph` | `["activeScenes"]` |
| `transition.fromSceneId` mismatch | `invalid_scene_graph` | `["transition", "fromSceneId"]` |
| `transition.toSceneId` mismatch | `invalid_scene_graph` | `["transition", "toSceneId"]` |
| another canonical field-addressable transition cross-field defect | `invalid_scene_graph` | `["transition"]` |
| unexpected post-validation internal corruption | `renderer_invariant_violation` | the applicable internal safe path policy |

Renderer-owned messages are stable and safe: they do not include the graph object, target,
provider, stack, private data, or internal helper names.

| Type | From scene | To scene | Clip / constants |
| --- | --- | --- | --- |
| fade | alpha `1-p` | alpha `p` | identity; no filter |
| slide | identity, alpha 1 | translateX `W*(1-p)`, alpha 1 | incoming from right; target clips canvas |
| wipe | identity, alpha 1 | identity, alpha 1 | to-scene clip `[0,0,W*p,H]`, revealing left to right |
| zoom | centered scale `1-0.05*p`, alpha `1-p` | centered scale `1.05-0.05*p`, alpha `p` | scale around `(W/2,H/2)` |
| blur | filter `blur(20*p px)`, alpha `1-p` | filter `blur(20*(1-p) px)`, alpha `p` | 20 logical-pixel maximum |
| push | translateX `-W*p`, alpha 1 | translateX `W*(1-p)`, alpha 1 | both move leftward |

The from surface is composited first, then the to surface. At `p=0` the result is visually the from
scene. The limit as `p→1` is visually the to scene. Canvas state is saved/restored around each
surface draw and all transition transforms, filters, clips, and alpha are reset afterward.

## 14. Errors and Cancellation

```ts
type SceneRendererErrorCodeV1 =
  | "invalid_scene_graph"
  | "invalid_render_target"
  | "resource_unavailable"
  | "resource_type_mismatch"
  | "font_unavailable"
  | "video_frame_unavailable"
  | "unsafe_canvas_resource"
  | "unsupported_canvas_environment"
  | "render_cancelled"
  | "effect_complexity_exceeded"
  | "renderer_invariant_violation";

interface SceneRendererErrorV1 {
  code: SceneRendererErrorCodeV1;
  path: Array<string | number> | null;
  message: string;
}

type SceneRendererResultV1<T> =
  | { ok: true; value: T }
  | { ok: false; error: SceneRendererErrorV1 };
```

`effect_complexity_exceeded` is an expected renderer-capability limit for a structurally valid
Grain/Dot/Grid effect whose derived work count is unsafe or exceeds the canonical V1 budget. Its
path is the supplied canonical effect-node graph path and its stable message is
`"Effect complexity exceeds the renderer limit."`. The error object retains exactly `code`,
`path`, and `message`; it exposes no count, payload, stack, or cause.

Provider results use this single binding mapping. No operation may select another public code for
the same outcome:

| Operation | `unavailable` | `not_ready` | `type_mismatch` | `unsafe_resource` | unexpected throw/rejection |
| --- | --- | --- | --- | --- | --- |
| `prepareImage` | `resource_unavailable` | `resource_unavailable` | `resource_type_mismatch` | `resource_unavailable` | `resource_unavailable` |
| `prepareVideoFrame` | `video_frame_unavailable` | `video_frame_unavailable` | `resource_type_mismatch` | `resource_unavailable` | `video_frame_unavailable` |
| `prepareFont` | `font_unavailable` | `font_unavailable` | `resource_type_mismatch` | `resource_unavailable` | `font_unavailable` |
| `prepareDevice` | `resource_unavailable` | `resource_unavailable` | `resource_type_mismatch` | `resource_unavailable` | `resource_unavailable` |

Provider-resource error paths point to the exact graph field that required the operation:

| Resource use | Canonical `path` |
| --- | --- |
| image node | `["activeScenes", sceneIndex, "layers", layerIndex, "source"]` |
| ordinary video node | `["activeScenes", sceneIndex, "layers", layerIndex, "source"]` |
| text font | `["activeScenes", sceneIndex, "layers", layerIndex, "font"]` |
| Device frame/asset | `["activeScenes", sceneIndex, "layers", layerIndex, "device"]` |
| Device screen image/video | `["activeScenes", sceneIndex, "layers", layerIndex, "screenSource"]` |

Provider operation names are never used as public graph paths. Public messages are canonical safe
messages selected only from operation plus renderer code. No provider message, error object, URL,
token, filesystem path, stack, raw media, or thrown value crosses the public boundary. If the
shared `AbortSignal` is observed aborted at a canonical checkpoint, including after a provider
aborts or rejects because of that signal, `render_cancelled` with `path:null` overrides the table;
it is never reported as a resource, font, or video availability failure.

Cancellation checkpoints are exactly:

```text
A. function entry
B. after graph/target/environment validation
C. after each awaited resource-provider operation
D. before scene-surface drawing when control has returned from asynchronous resource work
E. immediately before caller-target commit
```

`SceneRendererSurfaceFactoryV1.create` is synchronous, so V1 has no awaited surface-acquisition
checkpoint. Scene-surface and node drawing are synchronous and have no mid-node or between-node
cancellation checks. Cancellation observed at A–E returns `render_cancelled` with `path:null` and,
because commit has not started, leaves the caller target unchanged.

Commit then runs synchronously and without `await` or cancellation checks:

```text
1. save and reset target Canvas state
2. clear the complete target to transparent
3. composite the prepared scene surface(s) with the canonical transition rules
4. restore/reset target state
```

After commit, the documented release lifecycle runs; success is returned only if cleanup succeeds.
An abort occurring after checkpoint E cannot be observed during that uninterrupted commit or turn
the completed commit into cancellation; the aborted signal affects a later call/check. If a
synchronous Canvas exception occurs during commit but before the clear call mutates pixels, the
renderer best-effort restores target Canvas state, leaves the prior target pixels unchanged, and
returns `renderer_invariant_violation` with `path:null`. An exception or invariant after clear
begins causes best-effort target-state reset and full transparent clear and returns the same error.
If best-effort restore/clear itself fails, the same safe invariant error is returned and the raw
exception never escapes. No partial cancelled frame is retained.

## 15. Browser Capability Baseline

Required capabilities are Canvas 2D, `CanvasImageSource`, `drawImage`, `measureText`,
`Intl.Segmenter`, Canvas clipping/path/text APIs, `ctx.filter`, and `AbortSignal`. Temporary surface
creation is injected, so native `OffscreenCanvas` is not mandatory. Missing required capability
returns `unsupported_canvas_environment`; no lower-fidelity text, blur, or transition fallback is
used.

## 16. Determinism and Security

The same Scene Graph, prepared resources, renderer version, and deterministic Canvas environment
produce the same draw-command behavior. The renderer does not read clock, locale, devicePixelRatio, DOM
layout, environment variables, network, filesystem, or uncontrolled randomness.

Forbidden mechanisms are `eval`, `Function`, HTML execution, SVG script execution, remote scripts,
template-controlled dynamic imports, filesystem path execution, raw markup rendering, `innerHTML`,
and `Math.random`. SVG-derived resources are sanitized and rasterized into safe drawables outside
the renderer. The provider guarantees canvas-origin safety.

The visual API validates but otherwise ignores `graph.audio`; it does not play, mix, schedule, or
probe audio. Accessibility semantics and hidden DOM overlays belong to application UI.

## 17. Performance and Ownership Boundaries

The renderer maintains no project/user render cache and no unbounded global cache. Provider-owned
prepared-handle caching is permitted behind the provider contract. Temporary scene and scratch
surfaces can be pooled only by the injected factory with bounded lifetime and mandatory clear.

The renderer has no scheduler, playback clock, next-frame calculation, React transport, preview
controller, export queue, credit logic, database/storage integration, FFmpeg, WebGL, 3D, or product
authorization logic.

Future flows remain:

```text
controller time → resolveSceneGraphAtTime() → renderSceneGraphToCanvasV1()

frame index/FPS → logical timeMs → Template Engine → Scene Renderer
→ Headless Chromium capture → FFmpeg
```

## 18. Testing and Visual Regression Contract

Phase 3 tests MUST include:

- unit tests for fit/crop, matrices, geometry, wrapping, overflow, PRNG, errors, and every transition;
- spy-context tests proving balanced save/restore and no node/scene/transition state leakage;
- deterministic Canvas command-trace golden tests for all seven node types and one/two-scene
  composition;
- regression tests proving target and scene clears remove prior-frame content;
- cancellation/resource-failure tests proving no stale or partial successful frame;
- operation-by-provider-reason tests proving the exact stable error code and graph-field path;
- temporary-surface validation and exactly-once release tests, including acquire/release failure
  precedence and transparent cleanup after post-commit release failure;
- text-layout tests for empty text, leading/trailing/consecutive LF, TAB expansion, preserved space
  runs, independent hard-line wrapping, empty-line `maxLines`, shrink re-layout, and final caret
  geometry;
- glow command/golden tests proving one fill, equal source/shadow intensity, zero intensity, zero
  effect blur, and separation from common opacity/blur;
- source/security tests for forbidden APIs and direct network/filesystem access.

The sole Phase 3 visual-regression oracle is the **Deterministic Canvas Command-Trace Golden**.
It validates the framework-independent renderer core without adding a browser-runtime dependency.
Browser rasterization and pixel parity are a later browser/headless integration concern.

| Concern | Phase 3 canonical rule |
| --- | --- |
| Visual oracle | Deterministic Canvas command-trace golden |
| Artifact | Human-readable UTF-8 JSON, two-space indentation, final newline |
| Location | `packages/scene-renderer/test/goldens/` |
| Trace source | Existing deterministic fake/recording Canvas 2D test context, extended in test scope only |
| Production browser required | No |
| Browser version pinned | Not applicable in Phase 3 |
| Real font binary required | No; deterministic fake metrics and prepared font values are used |
| Real media binary required | No; deterministic prepared fake drawable handles are used |
| Drawable identity | Stable test-only labels such as `image:hero` or `device:phone-frame` |
| Numeric normalization | None beyond standard JSON serialization |
| Semantic value rounding | Forbidden |
| Read-only gate | `pnpm --filter @app-promo/scene-renderer test:visual` |
| Baseline update | `pnpm --filter @app-promo/scene-renderer test:visual:update` |
| Automatic update during tests | Forbidden |
| Browser-pixel regression | Deferred to the later canonical browser/headless integration layer |

Each JSON record preserves the operation name and ordered canonical arguments. The trace records
every output-relevant Canvas call and state assignment used by the fixture, including transforms,
clears, paths, clips, draws, text, alpha, composite mode, filters, styles, line state, font state,
direction, and shadow state. Raw drawable object identity, memory addresses, URLs, and browser
handles are never serialized; test-only prepared resources map drawable identity to stable labels.
Text uses deterministic fake Canvas metrics, and image/video/Device fixtures use stable intrinsic
dimensions and labeled fake handles. No binary font, image, video, or Device asset is required.

Normalization is intentionally minimal: only a test drawable may become its stable fixture label,
and consistently absent optional record fields may be omitted. Coordinates, matrix components,
alpha, filters, crop and clip geometry, path/draw order, font strings, text, line/shadow values,
transition-derived values, and effect samples MUST NOT be rounded or normalized away. Tests compare
the parsed actual trace and checked-in JSON with deep equality.

Goldens are small, purpose-specific, human-reviewable, and version-controlled. Normal tests and the
read-only visual gate never write them. The explicit update command is test-only, reports created,
updated, and unchanged counts (or an equivalent clear summary), and never rewrites unrelated
baselines. A changed golden is evidence of changed Canvas behavior; do not accept baseline changes
solely to make CI green. Production renderer code neither reads nor writes golden files.

Phase 3 command traces protect Canvas operation selection, state values, ordering, geometry,
resource draw identity, deterministic fake-metric text commands, and transition/effect semantics.
They do not prove browser antialiasing, font or OS rasterization, GPU/backend pixels, or video
decoder parity. Golden PNGs, pixel hashes, screenshot diffs, browser downloads, and browser version
pinning are not Phase 3 gates. When the production/headless browser renderer environment is
introduced, it requires a separately canonicalized browser-pixel regression layer with a pinned
browser, real deterministic fonts/media, and its own baseline policy.

## 19. Phase 3 Non-Goals

- Template Engine semantic recomputation
- React UI or preview transport/controller
- timeline clock or audio playback/mixing
- Headless Chromium orchestration or FFmpeg
- export queue, render credits, DB/storage business integration
- Template Studio, Template Factory, 3D, WebGL, or separate export renderer

## 20. Pre-Phase-3 Scene Graph 1.1 Amendment

- B1 — CLOSED: `lineHeight` is a dimensionless multiplier with exact font metrics, line-advance,
  block-height, baseline, and alignment formulas.
- B2 — CLOSED: `PreparedDeviceAssetV1` contains an origin-clean prepared frame plus exact validated
  ratio geometry, local conversion, corner radius, draw order, and ownership.
- B3 — CLOSED: Scene Graph 1.1 requires `ResolvedDeviceNodeV1.screenPlayback`; image is null, video
  is a resolved playback object, and audio is invalid.

Scene Renderer V1 accepts only Scene Graph 1.1. No V1.0 adapter exists. The amendment proceeded to
the required independent documentation review, whose successful re-run is recorded in Section 22.

## 21. Independent Review Findings Round 1

- M1 — CLOSED: LF-preserving hard lines, empty text, TAB expansion, U+0020-only break runs,
  deterministic greedy wrapping, `maxLines`, shrink re-layout, and caret geometry are exact.
- M2 — CLOSED: every provider operation/reason has one renderer code and one graph-field path
  policy; cancellation overrides provider mapping with `render_cancelled` and `path:null`.
- M3 — CLOSED: temporary-surface acquisition, validation, clearing, exactly-once release, and
  primary-versus-cleanup error precedence are exact.
- M4 — CLOSED: prepare-then-commit target ownership, cancellation checkpoints, synchronous commit,
  abort-after-final-check behavior, and failed-commit transparent cleanup are exact.
- M5 — CLOSED: glow uses one shadow-enabled fill with equal source/shadow intensity and keeps
  effect shadow blur, common node blur, and node opacity separate.

B1, B2, and B3 remain closed. These fixes do not change Scene Graph 1.1, the renderer public API,
or the renderer error-code union.

## 22. Independent Review Re-run

The independent Phase 3 documentation review re-run confirmed B1–B3 and M1–M5 closed. Its final
result was:

```text
Blocker: 0
High: 0
Medium: 0
Low: 0
```

The documentation gate was satisfied before implementation. Tasks 1–11 subsequently completed in
canonical order, and the independent final audit closed with zero unresolved Blocker, High,
Medium, or Low findings. See `PHASE_3_COMPLETION_AUDIT.md` for closure evidence.

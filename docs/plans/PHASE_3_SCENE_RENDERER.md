# Phase 3 — Scene Renderer V1 Plan

## Status

COMPLETE

Phase 2 is complete, including the verified pre-Phase-3 Scene Graph 1.1 amendment. B1, B2, and B3
are closed. The first independent review found five semantic Medium documentation findings; M1–M5
were addressed canonically, and the independent review re-run completed with zero Blocker, High,
Medium, or Low findings. Tasks 1–11 are complete in the ordered, non-overlapping sequence below.
The final independent source/contract/test/security audit closed with zero unresolved findings;
evidence is recorded in `PHASE_3_COMPLETION_AUDIT.md`.

## Goal

Implement the framework-independent Browser Canvas 2D renderer that consumes the exact public
`ResolvedSceneGraphV1` contract. Browser preview and future Headless Chromium export use the same
renderer implementation.

## Mandatory Boundaries

```text
template-schema → template-engine → scene-renderer
```

The renderer consumes resolved graph values and never re-runs Template Schema or Template Engine
semantics. It has no React, Next.js, direct network/filesystem, storage, database, queue, billing,
audio playback, playback clock, FFmpeg, WebGL, or export-orchestration responsibility.

## Entry Gate — Satisfied

Before Task 1, an independent review MUST verify:

- Scene Graph 1.1 is the sole current renderer input contract;
- `lineHeight` uses the documented multiplier, font-metric, baseline, and block formulas;
- the prepared Device asset ratio geometry and ownership contract are exact;
- Device image/video/audio playback compatibility rules are complete;
- renderer video requests copy `screenPlayback` without timing recomputation;
- no Template Engine public field is guessed or duplicated.

The independent Phase 3 documentation review completed successfully:

```text
Blocker: 0
High: 0
Medium: 0
Low: 0
```

This entry gate is satisfied. Task 1 may begin; later tasks MUST still follow the canonical order.

## Task 1 — Package, Public Renderer Contracts & Canvas Foundation

Owned behavior:

- activate the existing `@app-promo/scene-renderer` package;
- depend only on `@app-promo/template-engine` plus repository-standard tooling;
- implement the exact renderer error-code, error, result, receipt, Canvas target, temporary-surface,
  and synchronous surface-factory foundation contracts;
- validate graphs with the engine-exported runtime schema;
- validate target/context identity and exact backing dimensions;
- implement capability checks plus internal transparent-clear, Canvas state-isolation, safe-error,
  target/surface-validation, and Scene Graph 1.1 compatibility primitives.

Excluded: `SceneRendererResourceProviderV1`, prepared-resource contracts,
`SceneRendererRenderInputV1`, `renderSceneGraphToCanvasV1`, resource loading, node/text/effect
drawing, transitions, integrated cancellation/commit orchestration, and app wrappers.

Dependencies: documentation entry gate.

Acceptance and tests:

- package-root API matches architecture exactly;
- package root exposes only the completed Task 1 foundation contracts; no fake forward declaration
  is required for later public contracts;
- malformed graph and target fail closed without drawing;
- unsupported environment and cancellation codes are present in the stable safe-error foundation;
- foundation validation and state helpers do not perform integrated target commit; Task 9 owns the
  prepare-then-commit target mutation sequence;
- wrong temporary-surface dimensions, context/canvas mismatch, unusable context, invalid release,
  and factory throw/thenable failure map to `unsupported_canvas_environment`/`path:null`;
- public/internal export-boundary tests prove Canvas helpers and validators remain internal;
- no resource-provider/prepared-resource contract, full render input, operational render function,
  or node renderer is implemented;
- no competing public render API or duplicate Scene Graph exists.

## Task 2 — Resource Provider & Prepared Resource Contracts

Owned behavior:

- implement and export the exact `SceneRendererResourceProviderV1` contract;
- implement the exact prepared image, video-frame, font, and Device contracts;
- implement the provider result/failure-reason contracts;
- implement provider-result mapping and prepared-resource validation;
- enforce origin-clean drawable and loaded-font boundaries.

Excluded: `SceneRendererRenderInputV1`, `renderSceneGraphToCanvasV1`, storage/CDN/auth adapters,
decoding implementation, full scene/node rendering, transition composition, and target-commit
orchestration.

Dependencies: Task 1 and the canonical Scene Graph 1.1 reference contracts.

Acceptance and tests:

- identities are passed unchanged and never converted to paths/URLs by renderer core;
- `SceneRendererResourceProviderV1`, every prepared-resource contract, and provider
  result/failure-reason union match the architecture exactly;
- video request copies engine playback fields exactly;
- prepared Device validation enforces every ratio bound, local screen conversion, origin-clean
  frame handle, and caller/provider ownership;
- provider throw/rejection/private detail never escapes;
- every provider operation/reason maps to its one canonical code and exact graph-field path;
- cancellation observed from the shared signal overrides provider mapping with
  `render_cancelled`/`path:null`;
- prepared resources remain caller/provider-owned and are never mutated or disposed by renderer
  provider helpers;
- provider-domain error mapping primitives are implemented once for later Task 9 reuse;
- no full render input or integrated operational renderer function is implemented.

## Task 3 — Canvas State, Matrix, Clipping & Common Node Pipeline

Owned behavior:

- population of supplied full-size scene surfaces and a supplied reusable node scratch surface;
- the actual transparent clear of the supplied scene surface before active-scene layer population
  and of the supplied scratch surface before every node;
- exact `Matrix2DV1` to Canvas transform mapping;
- node-local coordinates, opacity, logical-pixel common blur, and source-over composition;
- strict save/restore and state isolation;
- active-scene layer array order.

Excluded: type-specific node visuals and transition effects.

Dependencies: Tasks 1–2.

Acceptance and tests:

- matrix spy tests match engine convention;
- opacity zero retains ordered processing;
- transform, alpha, filter, clip, text, shadow, and composite state never leak;
- prior scratch/scene/frame content cannot remain;
- supplied scene and scratch surfaces use exact graph dimensions; Task 3 clears the scene once
  before active-scene population and clears the complete scratch surface before every node.

## Task 4 — Text Layout & Text Rendering

Owned behavior:

- prepared-font use, grapheme segmentation, hard breaks, whitespace-preserving wrap;
- exact letter spacing, horizontal/vertical alignment, dimensionless line-height multiplier,
  prepared-font metrics, baselines, and text-block formula;
- clip, ellipsis, and 1/64-pixel shrink semantics;
- `maxLines`, null `minFontSize`, and canonical caret;
- literal script-like text drawing through Canvas only.

Excluded: typewriter calculation, font fallback selection/loading policy, DOM text.

Dependencies: Tasks 1–3 and the canonical Scene Graph 1.1 text contract.

Acceptance and tests:

- empty text produces one empty line; leading, trailing, and consecutive LF empty lines are
  preserved;
- TAB expands to four U+0020 spaces for layout; multiple spaces are preserved and only maximal
  U+0020 runs create soft-wrap opportunities;
- hard lines wrap independently, empty hard lines count toward `maxLines`, and no Unicode/DOM word
  breaking or whitespace trimming occurs;
- Unicode/grapheme, CRLF, oversized glyph, and negative letter-spacing cases;
- `letterSpacing=0` uses one whole-line measure/draw call; nonzero letter spacing uses canonical
  per-grapheme measurement/drawing with no trailing spacing;
- Canvas text state is exactly `textAlign="left"`, `textBaseline="alphabetic"`, and
  `direction="ltr"` before measurement/drawing; `fillText` never receives `maxWidth`;
- all alignments and overflow modes, including ellipsis wider than the box;
- ellipsis uses the exact `blockHeight(N)`-derived height capacity and
  `displayCapacity=min(heightCapacity,maxLinesCapacity)`, changes only the final retained line by
  reducing its grapheme prefix, and produces neither ellipsis nor caret when display capacity is
  zero;
- shrink uses the start-anchored `1/64` lattice, appends the exact minimum endpoint when necessary,
  performs bounded descending first-fit with full relayout, and clips at exact minimum when none
  fits;
- caret uses the final visual-line geometry, including empty displayed text and preserved hard
  empty lines; its position/color/size and clipping are deterministic;
- missing/non-finite `actualBoundingBoxAscent` or `actualBoundingBoxDescent` fails with the canonical
  unsupported-environment error rather than a metric fallback.

## Task 5 — Image, Shape & Card Rendering

Owned behavior:

- exact cover/contain/fill source/destination rectangles;
- image circle/rounded-rectangle/border-radius clip precedence;
- rectangle, ellipse, and horizontal-line geometry;
- fill/stroke/inset/radius semantics;
- card shadow/background/border order and all fixed shadow presets.

Excluded: video, device, effects, transitions.

Dependencies: Tasks 1–4.

Acceptance and tests:

- table-driven wide, tall, and equal-aspect fit/crop cases; `cover` uses the centered source crop and
  the nine-argument `drawImage` overload with destination `(0,0,width,height)`, never negative
  destination coordinates;
- every image mask combination;
- every shape with null/non-null stroke fields, zero and oversized stroke widths, exact half-width
  inset geometry, and post-inset radius normalization;
- every card shadow preset, including null/`none`, with exactly one shadow-enabled background fill,
  an explicit shadow reset, then an eligible inset border; the border never casts the background
  shadow.

## Task 6 — Device & Video Rendering

Owned behavior:

- exact video-frame request and fit draw;
- no stale-frame behavior;
- exact ratio-based Device screen geometry, clipping, fit, and frame/chrome overlay order;
- image screens require null playback; video screens consume the non-null Scene Graph 1.1 playback
  object; audio screens fail validation.

Excluded: playback clock, duration modulo, seeking implementation, raw SVG/markup.

Dependencies: Tasks 1–5 and Scene Graph 1.1.

Acceptance and tests:

- video request uses the engine values unchanged;
- Device video request copies `requestedPlaybackMs`, `loop`, and `muted` from `screenPlayback`
  unchanged and performs no graph-time, active-range, or modulo calculation;
- not-ready/type/unsafe failures map to stable errors;
- device screen never escapes its canonical geometry;
- frame draw order and image/video screen cases match reviewed fixtures.

## Task 7 — Effect Rendering

Owned behavior:

- glow, seeded grain, dot pattern, and grid pattern Canvas algorithms;
- xorshift32 seeded output;
- effect clipping and separation of `effect.blur` from common node blur.

Excluded: external textures, shaders, uncontrolled randomness.

Dependencies: Tasks 1–6.

Acceptance and tests:

- every effect field changes only its documented output dimension;
- glow uses exactly one shadow-enabled fill; source and shadow alpha both equal `intensity`;
- glow offsets are zero, `shadowBlur=effect.blur`, and node opacity/common blur remain separate;
- zero intensity remains a structurally executed transparent draw and zero effect blur retains the
  intensity-controlled source fill;
- fixed seed produces identical command/pixel output;
- zero seed replacement and unsigned overflow are covered;
- `effect_complexity_exceeded` is a stable renderer error with the supplied effect-node graph path;
- `MAX_GRAIN_CELLS_V1=8_388_608` and `MAX_PATTERN_PRIMITIVES_V1=1_048_576` are exact internal
  architecture limits;
- Grain uses `ceil(width)` columns and `ceil(height)` rows, checks the safe row×column count before
  drawing, and associates one xorshift32 advance per cell in row-major Y-outer/X-inner order;
- Dot uses origin `(0,0)`, indexed `< width`/`< height` coordinates, row-major order, one shared
  path, and exactly one fill, so overlaps do not intentionally accumulate alpha;
- Grid uses origin `(0,0)`, indexed `< width`/`< height` coordinates, appends ascending verticals
  before ascending horizontals, and uses one shared path plus exactly one stroke;
- Grain/Dot/Grid use precomputed safe integer counts rather than floating-coordinate termination
  loops, and an unsafe or over-budget count fails before effect-specific Canvas mutation;
- complexity failure never clamps spacing/dimensions, partially renders, subsamples, or adapts to
  hardware or timing;
- `Math.random`, downloads, shaders, and hidden resources are absent.

## Task 8 — Scene Surfaces & Transition Compositor

Owned behavior:

- validation and composition of already-rendered, supplied full-size active-scene surfaces;
- one-scene direct composition;
- exact fade, slide, wipe, zoom, blur, and push algorithms;
- leftward motion, `easedProgress`, from/to order, and p=0/p→1 endpoints;
- compositor state isolation.

Excluded: timeline/easing computation, scene selection, frame scheduling, resource preparation,
node/resource pairing, scene-node population, Task 3 pipeline invocation, surface-factory
invocation, temporary-surface acquisition/release/pooling, final caller-target commit lifecycle,
integrated cancellation, `SceneRendererRenderInputV1`, and `renderSceneGraphToCanvasV1`.

Dependencies: Tasks 1–7.

Acceptance and tests:

- command and pixel tests for six transitions at 0, fractions, and near 1;
- raw progress never drives visual output;
- no scene surface residue or transition state leakage;
- supplied scene surfaces contain completed Task 3 output, have exact compositor dimensions, and
  retain canonical from/to order;
- no surface-factory call, acquisition, release, pooling, scene-layer population, or Task 3 node-
  pipeline invocation occurs in the compositor;
- the single-scene path and all six transition paths preserve canonical state isolation and keep
  every helper internal.

## Task 9 — Integrated Public Renderer API & Fixtures

Owned behavior:

- implement and export the exact `SceneRendererRenderInputV1` contract now that the Task 1 target/
  surface foundation and Task 2 provider contracts exist;
- implement and export the sole public `renderSceneGraphToCanvasV1` operation;
- invoke `SceneRendererSurfaceFactoryV1` and validate/acquire the bounded temporary surfaces needed
  by the active scenes: one reusable full-size node scratch surface, one active-scene surface, and a
  second active-scene surface only when a transition requires it;
- acquire those surfaces in exact scratch → scene A → scene B order, register each successful
  acquisition immediately, and release in exact reverse-acquisition/LIFO order while continuing
  remaining cleanup attempts after a release failure;
- prepare resources sequentially in `activeScenes[]` order, then `layers[]` order, using the
  canonical per-node provider operation order and first-failure short-circuit behavior;
- perform no renderer-owned resource deduplication or memoization; invoke the provider once per
  resource-bearing node occurrence even for duplicate references or identical requests;
- wire validation, capability checks, resource preparation, Task 3 scene population, Task 8
  composition, and receipt without duplicating their clear/drawing/transition semantics;
- complete canonical cancellation checkpoints and prepare-then-commit behavior;
- canonical fixtures covering seven nodes, one/two scenes, all references and errors;
- integrated Scene Graph 1.1 fixtures covering image and video Device screens and invalid audio;
- graph audio validation-but-ignore boundary.

Excluded: preview controller, audio playback, Template Engine invocation, app integration.

Dependencies: Tasks 1–8.

Acceptance and tests:

- `SceneRendererRenderInputV1` exposes exactly graph, target, resource provider, surface factory,
  and optional signal fields from the architecture;
- `renderSceneGraphToCanvasV1` is the sole public operational renderer API and has the documented
  async result contract;
- public graph validation first reuses the Template Engine Scene Graph 1.1 runtime parse and then
  applies one internal renderer semantic cross-field validator;
- null transition requires exactly one active scene, while a present transition requires exactly
  two active scenes whose indexes 0 and 1 match `fromSceneId` and `toSceneId` respectively;
- every runtime-parse or renderer semantic graph failure returns `invalid_scene_graph` with the
  canonical deterministic path before provider calls, surface acquisition, scene population, or
  target mutation;
- `renderer_invariant_violation` is reserved for impossible internal/post-validation states and is
  never used for malformed public Scene Graph relationships;
- package-root operation renders canonical fixtures through injected providers;
- sequential `activeScenes[]` → `layers[]` provider traversal is observable and deterministic; no
  parallel provider preparation occurs, and the first provider failure stops later traversal;
- Device preparation always calls `prepareDevice` before its image/video screen operation, and a
  Device preparation failure prevents that screen operation;
- duplicate resource references still produce per-node-occurrence provider calls because V1 has
  no renderer-owned resource deduplication;
- integration reuses Task 1 validation/Canvas primitives, Task 2 provider mapping, and Tasks 3–8
  drawing/compositor primitives without redefining their contracts;
- every acquired scene/scratch surface is validated through the Task 1 foundation, supplied to
  Task 3 for canonical clear-and-populate behavior, and every completed scene surface is then
  supplied to the Task 8 compositor;
- no surface is allocated for an inactive template scene, Task 3 clear commands are not duplicated,
  and Task 8 transition formulas are not reimplemented;
- temporary surfaces are acquired scratch → scene A → scene B (scene B only for two active scenes),
  tracked immediately, and released in exact reverse order; partial acquisition cleanup is LIFO and
  cleanup continues after any individual release failure;
- cancellation uses exactly the architecture A–E checkpoints: entry; after graph/target/environment
  validation; after each awaited provider operation; before scene-surface drawing when control has
  returned from asynchronous resource work; and immediately before caller-target commit;
- the synchronous surface factory creates no separate surface-acquisition cancellation checkpoint,
  and no cancellation check occurs mid-node, mid-scene, inside transition composition, or during
  synchronous commit;
- abort at entry, during resource preparation, or immediately before commit leaves target
  unchanged;
- provider or surface failure before commit leaves target unchanged;
- success first clears the target during synchronous commit and then replaces it with the new
  composed frame;
- no `await` or cancellation check occurs inside commit; abort after the final check does not
  cancel the current synchronous commit;
- synchronous commit failure before pixel clear best-effort restores state and leaves prior pixels
  unchanged; failure after clear begins best-effort leaves the target transparent; neither returns
  success;
- post-commit release-only failure becomes invariant failure and best-effort clears the target;
- deterministic fixtures prove no partial cancelled frame is retained;
- exactly-once temporary-surface release is enforced across success, primary failure, cancellation,
  commit failure, and cleanup failure paths;
- when a primary renderer error or cancellation and a release failure both occur, the primary
  result wins; no successfully acquired surface leaks or is released twice;
- public result/receipt/error mapping remains safe and no Template Engine semantics are duplicated;
- caller inputs/resources are not mutated or disposed.

## Task 10 — Determinism, Security, Performance & Visual Regression Hardening

Owned behavior:

- deterministic repeated-render and mutation-isolation audits;
- forbidden-API/source/dependency boundary tests;
- small deterministic Canvas command-trace JSON goldens produced by the test-only recording
  context;
- deterministic fake text metrics and stable labeled fake image/video/Device drawables;
- bounded surface-pool and allocation profiling without product FPS promises.

Excluded: broad optimization refactors, cross-project render cache, production export infrastructure.

Dependencies: Tasks 1–9.

Acceptance and tests:

- identical inputs/environment produce identical commands and goldens;
- Device image/video, ratio-boundary, fractional playback, final-endpoint, and no-mutation
  regressions remain deterministic;
- no clock, locale, DPR, DOM layout, network, filesystem, eval, markup execution, or random source;
- state leakage, tainted resources, cancellation, and prior-frame residue regressions pass;
- goldens lock empty/LF/TAB/space-run text layout and final caret geometry;
- glow command/golden coverage locks one-fill source/shadow alpha, zero values, and common
  opacity/blur separation;
- provider error matrix, target commit boundary, temporary-surface validation, release precedence,
  and cancellation target guarantees remain deterministic;
- command-trace goldens are read-only during normal tests and golden changes require explicit
  review evidence;
- `pnpm --filter @app-promo/scene-renderer test:visual` is the read-only visual gate and
  `pnpm --filter @app-promo/scene-renderer test:visual:update` is the sole explicit baseline-update
  command;
- Phase 3 adds no PNG, pixel-hash, screenshot, browser-runtime, browser-pinning, real-font, or
  binary-media visual gate; browser-pixel regression is deferred to the later canonical
  browser/headless integration layer.

## Task 11 — Final Audit & Phase Closure

Owned behavior:

- independent contract/source/test/package/security audit;
- exact public type cross-check against `@app-promo/template-engine`;
- full relevant quality gates and Phase 3 completion evidence;
- documentation index/current-state closure only if audit is clean.

Excluded: silent substantive fixes, Phase 4 implementation, export pipeline work.

Dependencies: Tasks 1–10.

Acceptance and tests:

- Blocker, High, and semantic Medium findings are zero;
- renderer implementation matches every architecture algorithm and error code;
- preview/export parity boundary remains one renderer implementation;
- completion audit records actual commands and results without starting the next phase.

## Public Package Evolution and Task Dependency Order

The package root evolves deliberately with completed ownership:

1. After Task 1, it may export only the completed public error/result/receipt,
   `SceneRendererCanvasSurfaceV1`, `SceneRendererTemporarySurfaceV1`, and
   `SceneRendererSurfaceFactoryV1` foundation contracts.
2. After Task 2, it may additionally export the completed public resource-provider and prepared-
   resource contracts.
3. Only after Task 9 may it export `SceneRendererRenderInputV1` and the sole public operational
   renderer function, `renderSceneGraphToCanvasV1`.

Tasks 1–8 are not required to expose fake forward declarations, placeholder throws, partial
operations, or temporary public alternatives merely to resemble the final architecture API.
Each public contract is exported only when its owning task implements it completely.

The normative dependency order is:

```text
Task 1
→ Task 2
→ Task 3
→ Task 4
→ Task 5
→ Task 6
→ Task 7
→ Task 8
→ Task 9
→ Task 10
→ Task 11
```

Task 1 does not require Task 2 types. Task 2 does not require the Task 9 operation. Tasks 3–8 may
consume completed Task 1 and Task 2 contracts as required. Task 9 composes Tasks 1–8 and MUST reuse,
not redefine, their contracts and primitives.

## Testing Strategy

The phase uses four layers:

1. pure unit and command-spy tests for math/layout/state;
2. public-renderer integration tests using deterministic fake Canvas contexts and prepared resources;
3. deterministic Canvas command-trace JSON goldens using fake text metrics and stable labeled
   drawable handles;
4. boundary/security/package tests.

Goldens live under `packages/scene-renderer/test/goldens/`, are small and fixture-specific, and are
compared as parsed JSON. Normal tests never rewrite them. Only test drawable identity may be mapped
to a stable label; semantic numeric values, strings, geometry, and operation order are not rounded
or normalized away. Browser screenshots, PNGs, and pixel hashes do not replace this Phase 3 gate
and belong to the later browser/headless integration layer.

## Phase 3 Non-Goals

- Template Engine semantic recomputation or schema changes hidden inside renderer
- React UI, preview controller, playback scheduler, audio playback/mixing
- Headless Chromium orchestration, FFmpeg, output encoding, queue, credits
- DB/storage business adapters, auth/entitlements, render cache
- WebGL, Three.js, PixiJS, 3D, or a second export renderer

## Exit Rule

Phase 3 closes only after Tasks 1–11 pass an independent final audit and a completion-audit document
is created. Do not start a later phase automatically.

Phase 3 implementation and final closure audit are complete.

# Phase 2 Completion Audit

## Status

Phase 2: COMPLETE

## Scope Completed

Phase 2 Tasks 1–11 are complete. The repository now contains the renderer-neutral Template Engine
and its resolved Scene Graph contract. Phase 3 renderer implementation has not started.

## Canonical Architecture

The dependency direction is `@app-promo/template-schema` → `@app-promo/template-engine` → future
`@app-promo/scene-renderer`. Template Engine has no renderer, application, database, storage,
queue, worker, billing, or network dependency.

## Public API

The operational API is exactly:

- `compileTemplateV1({ template, runtimeContext })`
- `resolveSceneGraphAtTime({ compiled, timeMs })`

`SCENE_GRAPH_VERSION = "1.0"`.

## Scene Graph Contract

The strict JSON-safe root contains template identity, evaluation time, total duration, resolved
canvas, active scenes, transition state, and audio state. Its closed visual union contains exactly
text, image, video, shape, device, card, and effect nodes. Every visual node carries local
width/height, world transform, opacity, blur, and its fully resolved type-specific payload. No
group node, unresolved binding, runtime context, source layer, editor state, or debug metadata is
public.

## Runtime / Binding Resolution

Runtime context contains only input values, theme overrides, font selections, and optional
aspect/duration selections. Compilation validates the exact context, resolves text/color/media
bindings, applies the documented font fallback chain, and snapshots caller data. Brand Kit and
authorization remain application-owned concerns.

## Aspect / Duration / Timeline

Compilation selects and validates aspect/duration variants, resolves canvas and layer overrides,
and prepares deterministic scene/transition timing and safe indexes. A time-only change reuses the
compiled artifact.

## Animation

All seven canonical properties use deterministic scene-local sampling with the documented easing
formulas, destination-keyframe easing, fractional time, exact keyframe values, and fail-closed
invariants.

## Visibility / Typewriter

Visibility combines aspect-adjusted visibility with inclusive scene-local active ranges.
Typewriter state uses `Intl.Segmenter("und", { granularity: "grapheme" })`; capability is checked
during compilation and no lower-fidelity fallback exists.

## Transform / Groups

Local matrices use the canonical column-vector `T * R * S * T(-anchor)` formula. Active group
world transforms compose parent to child; opacity multiplies and blur adds with one final clamp.
Hidden/inactive ancestor branches are pruned before animation, transform, opacity, or blur
propagation. Groups are never emitted, every visual is emitted at most once, and final ordering is
own `zIndex` followed by original scene-array position.

## Per-Time Timeline / Transition

Finite fractional time is accepted in the closed compiled domain. Ordinary scene and transition
windows retain their documented half-open behavior, transition progress includes raw and eased
values, and the exact final endpoint emits only the last scene with no transition.

## Audio

Audio source bindings resolve during compilation into managed identity-only references. Per-time
resolution owns active intervals, playback position, loop passthrough, fades, gain, zero-gain
retention, and original track order. It performs no playback, probing, mixing, or binding lookup.

## Integrated Engine

Compilation produces an opaque reusable snapshot. Resolution composes timeline, group flattening,
typewriter, type-specific visual assembly, video playback position, audio state, and strict final
Scene Graph validation without requiring a renderer to read `TemplateV1` or recompute engine
semantics.

## Determinism / Security / Performance

Deterministic repeated compilation/resolution, caller mutation isolation, output/error isolation,
prototype-safe dictionaries, literal script-like text, JSON round-trip, canonical limits, and
compile-state reuse are covered. Production engine source has no executable-template mechanism,
filesystem/network access, environment/clock/randomness semantics, logging, renderer import, or
global cache.

## Test Results

- Template Engine: 31 files, 408 tests passed.
- Template Schema: 22 files, 470 tests passed.
- Full repository: 973 tests passed by package-result sum.
- Historical Segmenter, audio compile-boundary, and group-pruning findings: CLOSED.

## Quality Gates

- Format: passed.
- Lint: passed.
- Typecheck: 17/17 workspaces passed.
- Build: 17/17 workspaces passed.
- Secret scan: passed for 363 repository files and available browser artifacts.
- Dependency audit: no known vulnerabilities found at the repository's high-severity threshold.

## Dependency / Package Boundary

Template Engine production dependencies remain only `@app-promo/template-schema` and `zod@4.6.5`.
Manifest inspection, existing public/security boundary tests, source import scanning, and reverse
dependency inspection passed. Task 11 changed no dependency or lockfile.

## Known Issues

None.

## Final Decision

Phase 2 is complete. Phase 3 implementation has not started.

## Pre-Phase-3 Scene Graph V1.1 Amendment

The initial Phase 3 renderer documentation review found that a video-backed Device screen could
resolve to video media but Scene Graph 1.0 supplied no resolved playback state. Before any renderer
implementation, a controlled additive renderer-readiness amendment changed the sole current Scene
Graph contract from 1.0 to 1.1.

Scene Graph 1.1 adds the required strict `ResolvedDeviceScreenPlaybackV1` object and required
nullable `ResolvedDeviceNodeV1.screenPlayback` field. Image screens require null playback. Video
screens require a finite non-negative `requestedPlaybackMs` with fixed V1 `loop=false` and
`muted=true`; audio screens are invalid. Playback is resolved from scene-local time as
`max(0, sceneLocalTimeMs - (activeRange?.startMs ?? 0))`, preserves fractions, and applies no
modulo. The public `compileTemplateV1` and `resolveSceneGraphAtTime` signatures did not change.

The amendment also documents `lineHeight` as a dimensionless multiplier and defines the exact
prepared Device geometry at the injected renderer-resource boundary. Neither clarification adds a
Template Schema field. No V1.0 compatibility adapter was added because no renderer consumer or
released Scene Graph integration exists.

Amendment verification on 2026-09-22:

- Template Engine: 32 files, 419 tests passed, including image/video/audio Device contract,
  active-range, fractional time, group, duration-variant, final-endpoint, determinism, no-mutation,
  version rejection, and JSON round-trip regressions.
- Template Schema: 22 files, 470 tests passed.
- Full repository: 984 tests passed by package-result sum.
- Format and lint passed.
- Typecheck and build passed for all 17 workspaces.
- Secret scan passed for 368 repository files and available browser artifacts.
- Dependency audit found no known vulnerabilities at the configured high-severity threshold.
- Template Engine source/package/import boundary and reverse-dependency scans passed; production
  dependencies remain only `@app-promo/template-schema` and `zod@4.6.5`.
- Scene Renderer remains the unchanged workspace marker; Phase 3 implementation has not started.

Phase 2 remains COMPLETE after the verified Scene Graph V1.1 amendment.

## Phase 4 Integration Amendment — Compiled Duration Accessor

Phase 2 remains COMPLETE. During Phase 4 Browser Live Preview integration, the minimal read-only
`getCompiledTemplateDurationMsV1(compiled): number` Template Engine accessor was added so consumers
can obtain the Engine-owned compiled timeline endpoint without inspecting opaque compiled state or
recomputing duration variants. It reads the same final compiled duration used by resolve-time range
validation.

No Template Engine timing semantics changed. No Template Schema change occurred. No Scene Graph
version change occurred, and Scene Graph 1.1 remains the sole current contract. Scene Renderer
public contracts are unchanged.

# Codex Task — Phase 3 Documentation Blockers Fix
## B1 Text lineHeight + B2 Device Geometry + B3 Device Video Playback
## Scene Graph V1.1 Pre-Phase-3 Contract Amendment

Phase 2 was closed successfully with Scene Graph V1.0.

Phase 3 documentation foundation then found three genuine renderer-readiness blockers:

```text
B1 — ResolvedTextNodeV1.lineHeight has no canonical unit/formula.
B2 — Device frame/screen geometry has no canonical prepared-resource contract.
B3 — Video-capable Device screen lacks resolved playback timing/loop/muted state.
```

B1 and B2 are documentation/resource-contract gaps.

B3 is an upstream Scene Graph contract gap. A renderer cannot deterministically render a video-backed Device screen without recomputing engine timing semantics.

This task closes all three blockers BEFORE Phase 3 implementation.

Phase 3 implementation MUST NOT start in this task.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `docs/plans/PHASE_2_COMPLETION_AUDIT.md`
5. `ARCHITECTURE.md`
6. `docs/architecture/TEMPLATE_SCHEMA_V1.md`
7. `docs/architecture/SCENE_ENGINE.md`
8. `docs/architecture/SCENE_RENDERER.md`
9. `docs/plans/PHASE_3_SCENE_RENDERER.md`
10. `packages/template-engine/src/index.ts`
11. current public Scene Graph contracts/schemas
12. current DeviceLayer Template Schema contract
13. current Task 9 node assembly / Device node assembly
14. current video playback implementation
15. current Template Engine tests relevant to device/video/Scene Graph version
16. existing `packages/scene-renderer` workspace marker only

Do not load unrelated billing, database, storage, queue, admin or deployment code.

---

# 0. Mandatory Preflight

BEFORE modifying code or docs, verify all three blockers against CURRENT repository state.

Confirm:

## B1

`ResolvedTextNodeV1.lineHeight` is a number but its rendering unit/meaning is not currently canonical enough for deterministic renderer implementation.

## B2

`ResolvedDeviceRefV1` identifies the device resource but does not itself define the prepared browser-render geometry needed to place screen content inside a frame.

## B3

A Device screen can canonically resolve to video media, but current `ResolvedDeviceNodeV1` does not carry time-dependent playback state equivalent to ordinary `ResolvedVideoNodeV1`.

If any premise is false because CURRENT schema/docs already provide a canonical answer:

STOP for that blocker and report the exact source.

Do not duplicate existing contracts.

---

# 1. Versioning Decision — Scene Graph V1.1

Because B3 requires an additive public Scene Graph contract change after Phase 2 V1.0 closure:

bump:

```text
SCENE_GRAPH_VERSION
```

from:

```text
"1.0"
```

to:

```text
"1.1"
```

Canonical new type:

```text
SceneGraphVersionV1 = "1.1"
```

or repository-equivalent naming.

Do NOT silently change the V1.0 contract while continuing to emit `"1.0"`.

---

# 2. No Dual-Version Runtime Required

This repository has not begun Phase 3 and there is no released renderer consumer yet.

Therefore V1.1 becomes the only current Scene Graph emitted by Template Engine.

Do NOT add unnecessary runtime compatibility for both:

```text
1.0
1.1
```

unless repository architecture explicitly requires multi-version runtime support already.

Update tests/fixtures to the current version.

---

# 3. Phase 2 Status After Amendment

This is a controlled pre-Phase-3 contract amendment.

After successful implementation/tests:

```text
Phase 2 remains COMPLETE
```

but its completion audit MUST gain a clearly labeled amendment section recording:

```text
Scene Graph V1.1 pre-Phase-3 renderer-readiness amendment
```

Do not erase the original closure history.

Do not mark Phase 3 implementation started.

---

# B1 — TEXT LINE HEIGHT

# 4. Canonical `lineHeight` Meaning

Define in:

```text
docs/architecture/SCENE_ENGINE.md
docs/architecture/SCENE_RENDERER.md
```

that:

```text
ResolvedTextNodeV1.lineHeight
```

is a DIMENSIONLESS line-height multiplier.

Canonical line advance:

```text
lineAdvancePx =
fontSize * lineHeight
```

where:

```text
fontSize
```

is in logical canvas pixels.

---

# 5. `lineHeight` Is Not Pixels

Do NOT interpret:

```text
lineHeight = 1.2
```

as:

```text
1.2 px
```

It means:

```text
1.2 × fontSize
```

---

# 6. Persisted / Resolved Contract

Do NOT change the TypeScript field type:

```text
lineHeight: number
```

unless CURRENT schema requires it.

This task defines its canonical semantic unit.

No new text node field is required for B1.

---

# 7. Text Baseline / Block Geometry

Make renderer text documentation implementation-ready.

Canonical V1 definitions:

For the selected/prepared font and resolved font size:

```text
ascentPx  = ctx.measureText(sample/line).actualBoundingBoxAscent
descentPx = ctx.measureText(sample/line).actualBoundingBoxDescent
lineAdvancePx = fontSize * lineHeight
```

For `N > 0` laid-out lines:

```text
textBlockHeightPx =
ascentPx
+
descentPx
+
(N - 1) * lineAdvancePx
```

First baseline:

```text
blockTopPx + ascentPx
```

Subsequent baseline:

```text
firstBaselinePx + lineIndex * lineAdvancePx
```

If CURRENT renderer documentation already defines a more precise compatible text metric method, align with it rather than duplicating a competing formula.

---

# 8. Mixed-Line Metrics Policy

To avoid per-line baseline jitter, V1 text block vertical placement MUST use one deterministic prepared-font metric basis for the resolved font/fontSize.

If Canvas `actualBoundingBoxAscent/Descent` is unavailable in a supported environment:

renderer returns the canonical unsupported-environment/resource error chosen by `SCENE_RENDERER.md`.

Do NOT silently use an unrelated hard-coded ratio.

---

# 9. Vertical Alignment

Using canonical text block height:

```text
top:
  blockTop = 0

middle:
  blockTop = (height - textBlockHeightPx) / 2

bottom:
  blockTop = height - textBlockHeightPx
```

Any clipping remains constrained by the local node rectangle.

Document exact interaction with overflow.

---

# 10. B1 Acceptance

After docs update there must be no unresolved question about:

- whether `lineHeight` is px or multiplier
- how line advance is computed
- how multi-line block height is computed
- how vertical alignment uses it

No renderer implementation yet.

---

# B2 — DEVICE PREPARED RESOURCE GEOMETRY

# 11. Device Metadata Ownership

Do NOT put provider-specific browser drawable geometry into:

```text
ResolvedDeviceRefV1
```

The Scene Graph keeps renderer-neutral managed identity.

Device frame/screen geometry belongs to the injected Scene Renderer resource provider's PREPARED DEVICE ASSET contract.

---

# 12. Canonical Prepared Device Asset

Define in:

```text
docs/architecture/SCENE_RENDERER.md
```

an exact contract conceptually:

```text
PreparedDeviceAssetV1 {
  frameDrawable: SceneRendererImageHandleV1
  screen: PreparedDeviceScreenGeometryV1
}
```

Use final names consistent with the renderer doc.

No conceptual/TBD fields.

---

# 13. Prepared Device Screen Geometry

Canonical V1 geometry:

```text
PreparedDeviceScreenGeometryV1 {
  xRatio: number
  yRatio: number
  widthRatio: number
  heightRatio: number
  cornerRadiusRatio: number
}
```

All values are finite.

Constraints:

```text
0 <= xRatio < 1
0 <= yRatio < 1

0 < widthRatio <= 1
0 < heightRatio <= 1

xRatio + widthRatio <= 1
yRatio + heightRatio <= 1

0 <= cornerRadiusRatio <= 0.5
```

---

# 14. Ratio Coordinate Meaning

Ratios are relative to the DEVICE NODE'S LOCAL RECTANGLE:

```text
[0,node.width] × [0,node.height]
```

not the frame image's intrinsic pixel size.

This removes dependence on provider raster resolution.

Canonical local screen rectangle:

```text
screenX = xRatio * node.width
screenY = yRatio * node.height
screenWidth = widthRatio * node.width
screenHeight = heightRatio * node.height
```

---

# 15. Screen Corner Radius

Canonical local screen corner radius:

```text
screenCornerRadiusPx =
cornerRadiusRatio
*
min(screenWidth, screenHeight)
```

This gives deterministic scaling with device node geometry.

---

# 16. Device Frame Draw Geometry

The prepared device frame drawable is drawn into the full local device node rectangle:

```text
x = 0
y = 0
width = node.width
height = node.height
```

using fill semantics for the frame asset.

Provider is responsible for returning a frame asset authored for that device geometry.

Do NOT add a renderer-side aspect-fit mode for the frame.

---

# 17. Device Draw Order

Canonical:

```text
1. save
2. clip to rounded device screen rectangle
3. draw screenSource using node.screenFit
4. restore screen clip
5. draw frameDrawable over the full device local rectangle
```

Then common node transform/opacity/blur rules apply according to the renderer's canonical common-node pipeline.

Document exact state isolation.

---

# 18. Frame Transparency

Prepared frame drawable MUST visually expose the screen region through transparency/alpha where appropriate.

Renderer does not cut a hole in opaque frame art beyond the screen-content clip.

Provider/device asset authoring owns correct frame art.

---

# 19. Prepared Device Contract Validation

Renderer/provider boundary must fail safely for:

- non-finite ratios
- out-of-range ratios
- screen rectangle outside local device bounds
- invalid corner radius ratio
- missing frame drawable

Use canonical renderer error mapping.

Do not guess geometry.

---

# 20. Device Provider API

Finalize the exact resource provider operation, conceptually:

```text
prepareDevice(
  ref: ResolvedDeviceRefV1,
  signal?: AbortSignal
): Promise<SceneRendererResult<PreparedDeviceAssetV1>>
```

Use the final renderer result/provider error conventions already defined in `SCENE_RENDERER.md`.

Do not leave return shape conceptual.

---

# 21. Resource Lifetime

Prepared device asset lifetime:

```text
caller/provider owns persistent resource lifetime
renderer borrows it for the render call
```

Renderer does not close/dispose provider-owned frame drawable.

Temporary renderer-created surfaces remain renderer-owned.

---

# B3 — DEVICE VIDEO PLAYBACK

# 22. Upstream Contract Requirement

A video-backed Device screen MUST receive already-resolved logical playback state from Template Engine.

Scene Renderer MUST NOT calculate:

- scene-local start
- activeRange offset
- requested playback
- loop
- muted

for Device video content.

---

# 23. New Public Contract

Add canonical:

```text
ResolvedDeviceScreenPlaybackV1 {
  requestedPlaybackMs: number
  loop: boolean
  muted: boolean
}
```

Constraints:

```text
requestedPlaybackMs finite >= 0
```

Strict object.

No extra fields.

---

# 24. `ResolvedDeviceNodeV1` V1.1

Amend exact public Device node contract to include:

```text
screenPlayback:
  ResolvedDeviceScreenPlaybackV1 | null
```

Existing fields remain:

```text
type: "device"
device
screenSource
screenFit
```

plus common node fields.

---

# 25. Image Device Screen Rule

If:

```text
screenSource.mediaType == "image"
```

then:

```text
screenPlayback = null
```

required.

---

# 26. Video Device Screen Rule

If:

```text
screenSource.mediaType == "video"
```

then:

```text
screenPlayback
```

MUST be non-null.

No renderer inference.

---

# 27. Audio Device Screen Is Invalid

A Device screen source MUST NOT resolve to:

```text
mediaType = "audio"
```

If CURRENT Template Schema already prevents this, retain that guarantee.

If an impossible audio source reaches Device node assembly:

```text
engine_invariant_violation
```

Do not coerce it.

---

# 28. Device Video V1 Playback Semantics

CURRENT DeviceLayer schema does not provide independent video playback controls.

Therefore V1 defines fixed deterministic Device video playback semantics without adding new user-facing schema fields:

```text
layerStartMs =
deviceLayer.activeRange?.startMs ?? 0

requestedPlaybackMs =
max(
  0,
  sceneLocalTimeMs - layerStartMs
)

loop = false
muted = true
```

This is canonical.

---

# 29. No Device Video Start Offset in V1

Do NOT invent:

```text
screenStartOffsetMs
```

or reuse ordinary VideoLayer:

```text
startOffsetMs
```

because DeviceLayer does not currently expose that field.

Device screen video begins logically at 0 when the DeviceLayer becomes active.

---

# 30. No Device Video Loop Configuration in V1

Do NOT add a new Template Schema setting in this amendment.

Canonical fixed V1:

```text
loop = false
```

A future schema version may add configurable Device video playback.

---

# 31. Device Video Muted V1

Canonical fixed V1:

```text
muted = true
```

Root/template audio remains the separate audio system.

Do not introduce nested device-video audio playback semantics.

---

# 32. ActiveRange Interaction

At exact inclusive DeviceLayer active-range start:

```text
requestedPlaybackMs = 0
```

Before activeRange start the Device node is not emitted by engine visibility semantics.

After start:

```text
requestedPlaybackMs =
sceneLocalTimeMs - activeRange.startMs
```

fractional values preserved.

---

# 33. No Modulo

Even though V1 Device video:

```text
loop = false
```

the contract still explicitly follows:

```text
no modulo in Template Engine
```

If future versions enable loop, provider/media subsystem owns source-duration mapping.

---

# 34. Template Engine Assembly

Update Device node assembly in Template Engine.

When screen source is image:

```text
screenPlayback = null
```

When screen source is video:

construct canonical playback object from:

```text
sceneLocalTimeMs
activeRange.startMs
```

Do NOT use template-global `timeMs`.

---

# 35. Task 1 Scene Graph Runtime Schema

Update strict runtime schema/type for Device node.

Required field:

```text
screenPlayback
```

must always exist.

Do NOT make it optional.

Use explicit:

```text
null
```

for image screen.

This follows the existing strict-null public-contract policy.

---

# 36. Cross-Field Validation

The Device node runtime schema must enforce semantic compatibility if practical:

```text
image source  → screenPlayback == null
video source  → screenPlayback != null
audio source  → invalid
```

If Zod union/refinement is used, keep errors internal to invariant validation at assembly boundary.

Do not add a public caller error code.

---

# 37. Scene Graph Version Update

All current graph outputs become:

```text
sceneGraphVersion: "1.1"
```

Update:

- constant
- type
- strict root schema
- fixtures
- round-trip tests
- version tests
- completion docs

---

# 38. No Other Scene Graph Change

Do NOT modify:

- other node fields
- Matrix2DV1
- audio contract
- transition contract
- text behavior
- runtime context
- compile/resolve signatures

Only:

```text
Scene Graph version
ResolvedDeviceNodeV1.screenPlayback
lineHeight semantic documentation
```

plus renderer device prepared-asset documentation.

---

# 39. Public API Signatures Remain

Keep:

```text
compileTemplateV1({ template, runtimeContext })
resolveSceneGraphAtTime({ compiled, timeMs })
```

unchanged.

---

# 40. Device Playback Uses Existing Time Ownership

Task 9 integrated node assembly already has the active scene:

```text
sceneLocalTimeMs
```

Use it.

Do NOT reintroduce global/local ownership drift.

---

# 41. Device Video Compile/Resolve Boundary

Screen source identity is compile-time/static when possible through existing media binding compilation.

Playback object is resolve-time because it depends on:

```text
sceneLocalTimeMs
```

Preserve the canonical compile/resolve split.

---

# 42. Renderer Device Video Resource Request

Update `SCENE_RENDERER.md`.

For video screen source, provider receives:

```text
screenSource
screenPlayback.requestedPlaybackMs
screenPlayback.loop
screenPlayback.muted
```

or the equivalent exact prepared-video request contract.

Renderer/provider MUST NOT recompute playback.

---

# 43. Renderer Image Device Screen

For image source:

```text
screenPlayback = null
```

Provider resolves normal image drawable.

No video request.

---

# 44. Device Fit

`screenFit` applies inside the prepared screen rectangle.

Define exact:

```text
cover
contain
fill
```

semantics using the same canonical image/video fit math as other nodes.

Do not duplicate a different Device fit algorithm.

---

# 45. Phase 3 Renderer Contract Version

Scene Renderer V1 is written against:

```text
Scene Graph 1.1
```

Update docs accordingly.

Do not call it compatible with 1.0 unless explicit adapter exists, which this task must not add.

---

# 46. Phase 2 Completion Audit Amendment

Update:

```text
docs/plans/PHASE_2_COMPLETION_AUDIT.md
```

with an appended section:

```text
## Pre-Phase-3 Scene Graph V1.1 Amendment
```

Record:

- reason: Phase 3 renderer-readiness blocker B3
- old Scene Graph: 1.0
- current Scene Graph: 1.1
- additive Device node playback contract
- no compile/resolve signature change
- Device image rule
- Device video fixed V1 playback semantics
- exact final tests/gates
- Phase 2 remains complete after verified amendment

Do NOT rewrite historical original audit claims silently.

---

# 47. SCENE_ENGINE.md Update

Update canonical engine docs for:

- `SCENE_GRAPH_VERSION = "1.1"`
- `ResolvedDeviceScreenPlaybackV1`
- `ResolvedDeviceNodeV1.screenPlayback`
- Device video playback formula/defaults
- `lineHeight` multiplier semantics

Remove stale 1.0-only statements.

---

# 48. SCENE_RENDERER.md Update

Close B1, B2, B3 completely.

Renderer docs MUST now include:

- lineHeight multiplier and line advance
- prepared device geometry exact contract
- device draw order
- screen clipping/corner radius
- Device image playback=null rule
- Device video playback object consumption
- Scene Graph 1.1 requirement

Remove blocker wording.

---

# 49. PHASE_3_SCENE_RENDERER.md Update

Update relevant tasks/acceptance criteria.

At minimum:

## Task 2

must implement exact prepared Device asset/resource contract.

## Task 4

must use canonical lineHeight multiplier semantics.

## Task 6

must consume Device `screenPlayback` for video screen rendering and never calculate playback itself.

## Task 9/10

must include integration/regression coverage.

---

# 50. CURRENT_STATE Update

After all amendment tests pass:

```text
Current Phase:
Phase 3 — Documentation Preparation

Phase 2:
Complete — Scene Graph V1.1 pre-Phase-3 amendment verified

Phase 3 implementation:
Not started

Documentation:
SCENE_RENDERER.md — AVAILABLE
PHASE_3_SCENE_RENDERER.md — AVAILABLE

Next:
Independent Phase 3 documentation review
```

Use repository style.

---

# 51. docs/index.md

Verify both Phase 3 docs remain correctly:

```text
AVAILABLE
Required Before: Phase 3 implementation
```

No new row needed solely for this fix task.

If completion audit description references 1.0, update its descriptive status only if index contains version text.

---

# 52. Device Node Tests — Image

Add/update strict Scene Graph tests:

Valid Device image screen:

```text
screenSource.mediaType = "image"
screenPlayback = null
```

accepted.

Missing `screenPlayback` rejected.

Non-null playback on image rejected.

---

# 53. Device Node Tests — Video

Valid Device video screen:

```text
screenSource.mediaType = "video"
screenPlayback = {
  requestedPlaybackMs: ...,
  loop: false,
  muted: true
}
```

accepted.

Null playback on video rejected.

---

# 54. Device Node Tests — Audio Invalid

Device:

```text
screenSource.mediaType = "audio"
```

must not validate as a public resolved Device node.

No audio coercion.

---

# 55. Device Playback Integration Test — No ActiveRange

Device video at scene local:

```text
0
250.5
1000
```

Expected:

```text
requestedPlaybackMs =
0
250.5
1000
```

respectively.

`loop=false`, `muted=true`.

---

# 56. Device Playback Integration Test — ActiveRange

Example:

```text
activeRange.startMs = 500
sceneLocalTimeMs = 500
```

Expected:

```text
requestedPlaybackMs = 0
```

At:

```text
750.5
```

expected:

```text
250.5
```

---

# 57. Device Playback Group Integration

A video Device node inside a group must retain the same Device screen playback semantics.

Group transforms do not affect playback time.

---

# 58. Device Playback Duration Variant

Duration variant changes scene duration/timeline but does NOT scale Device screen requested playback formula.

No percentage remapping.

---

# 59. Device Playback Final Endpoint

If Device video node remains active at final scene endpoint:

resolve canonical final node with:

```text
requestedPlaybackMs
```

computed from final scene local time.

No transition needed.

---

# 60. Device Playback No Mutation

Compile/resolve must not mutate:

- Device layer
- screen source binding
- activeRange
- runtime media ref

---

# 61. Device Playback Determinism

Same compiled artifact + same time:

deep-equal Device `screenPlayback`.

---

# 62. Scene Graph Version Tests

Update tests:

```text
SCENE_GRAPH_VERSION === "1.1"
```

Strict root rejects:

```text
"1.0"
```

as current graph version unless explicit compatibility is intentionally implemented, which this task does NOT require.

---

# 63. JSON Round Trip

Complex graph containing:

- text
- Device image
- Device video
- ordinary video
- audio

must:

```text
stringify
parse
strict Scene Graph parse
```

successfully.

---

# 64. Existing Regressions

All Phase 2 tests must continue to pass after expected fixture/version updates.

Do not weaken:

- matrix/group
- audio
- video
- typewriter
- prototype hardening
- determinism
- security

---

# 65. No Phase 3 Implementation Code

Do NOT create implementation under:

```text
packages/scene-renderer/src/
```

in this task.

Only upstream Template Engine contract amendment + documentation.

---

# 66. No New Dependencies

Expected:

```text
package.json unchanged
pnpm-lock.yaml unchanged
```

No renderer library.

---

# 67. Quality Gates

Run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Also direct:

- Template Engine lint
- Template Engine typecheck
- Template Engine test
- Template Engine build
- Template Schema tests

Report exact counts.

---

# 68. Security / Boundary Gates

Re-run:

- secret scan
- dependency audit
- Template Engine package/import boundary
- reverse dependency check

Scene Renderer implementation has not started.

---

# 69. Documentation Self-Audit

After changes, search for stale:

```text
SCENE_GRAPH_VERSION = "1.0"
Scene Graph 1.0
Device playback blocker
lineHeight unknown
device geometry TBD
```

in active canonical Phase 3/Scene Engine docs.

Historical completion audit may mention old 1.0 only inside the explicit amendment history.

No active V1.1 contract ambiguity may remain.

---

# 70. Phase 3 Documentation Finding Status

After this task:

```text
B1 — CLOSED
B2 — CLOSED
B3 — CLOSED
```

Do NOT claim Phase 3 implementation readiness until an INDEPENDENT Phase 3 documentation review runs next.

---

# 71. Completion Gate

This task is complete only if:

```text
[ ] B1 verified first
[ ] B2 verified first
[ ] B3 verified first
[ ] Scene Graph bumped to 1.1
[ ] no dual-version compatibility layer added unnecessarily
[ ] lineHeight documented as dimensionless multiplier
[ ] lineAdvance = fontSize * lineHeight
[ ] text block vertical metric semantics explicit
[ ] prepared Device asset contract exact
[ ] Device screen geometry ratios exact
[ ] screen corner radius ratio exact
[ ] Device screen rect local conversion exact
[ ] device draw order exact
[ ] ResolvedDeviceScreenPlaybackV1 implemented
[ ] Device node screenPlayback required
[ ] image screen → playback null
[ ] video screen → playback non-null
[ ] audio screen invalid
[ ] Device video playback uses sceneLocalTimeMs
[ ] activeRange start offset applied
[ ] Device video loop=false
[ ] Device video muted=true
[ ] no Device video modulo
[ ] no new Device schema playback controls added
[ ] compile/resolve public signatures unchanged
[ ] no other Scene Graph fields changed
[ ] strict Device cross-field validation present
[ ] Device image tests pass
[ ] Device video tests pass
[ ] audio invalid test passes
[ ] activeRange playback tests pass
[ ] group/device integration test passes
[ ] final endpoint Device test passes
[ ] JSON round-trip passes
[ ] Phase 2 regressions pass
[ ] Template Schema regressions pass
[ ] Scene Renderer implementation untouched
[ ] no new dependencies
[ ] format passes
[ ] lint passes
[ ] typecheck passes
[ ] tests pass
[ ] build passes
[ ] secret scan passes
[ ] dependency audit passes
[ ] package/import boundary passes
[ ] PHASE_2_COMPLETION_AUDIT amendment recorded
[ ] SCENE_ENGINE.md current at 1.1
[ ] SCENE_RENDERER.md blockers closed
[ ] PHASE_3_SCENE_RENDERER.md synchronized
[ ] CURRENT_STATE synchronized
[ ] Phase 3 implementation has not started
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

List all implementation and documentation files changed.

## Preflight

Confirm B1, B2, B3 were independently verified before modification.

## Scene Graph Version

State exactly:

```text
SCENE_GRAPH_VERSION = "1.1"
```

Explain why the pre-Phase-3 additive amendment was required.

## B1 — Text lineHeight

Report:

- unit
- lineAdvance formula
- text-block vertical formula
- vertical alignment semantics

## B2 — Device Geometry

Report exact:

- PreparedDeviceAssetV1
- screen geometry ratio fields
- validation bounds
- local screen rectangle conversion
- corner radius formula
- draw order
- resource ownership

## B3 — Device Video Playback

Report exact public:

```text
ResolvedDeviceScreenPlaybackV1
ResolvedDeviceNodeV1.screenPlayback
```

and rules:

- image → null
- video → playback object
- audio → invalid
- requestedPlaybackMs formula
- loop
- muted
- no modulo

## Template Engine Changes

Report Device node assembly/runtime-schema changes.

Confirm compile/resolve signatures unchanged.

## Renderer Documentation

Confirm `SCENE_RENDERER.md` and `PHASE_3_SCENE_RENDERER.md` now consume Scene Graph 1.1 without recomputing playback.

## Tests

Report:

- Template Engine test files/count
- Template Schema test files/count
- repository total
- Device image/video/audio/version/integration regressions

## Quality / Security Gates

Report:

- format
- lint
- typecheck
- test
- build
- secret scan
- dependency audit
- package/import boundary

## Dependencies

Expected:

```text
none
```

## Phase 2 Amendment

Confirm `PHASE_2_COMPLETION_AUDIT.md` contains the V1.1 amendment and Phase 2 remains complete.

## Phase 3 Status

State exactly:

```text
Phase 3 implementation has not started.
```

## Documentation Findings

Report:

```text
B1 — CLOSED
B2 — CLOSED
B3 — CLOSED
```

and list any new blocker/high/medium/low found during the task.

## Known Issues

List real remaining issues only.

## Final Recommendation

Use exactly one:

**Run independent Phase 3 documentation review.**

or:

**Phase 3 documentation is not ready for review. Resolve remaining blockers first.**

Do not begin Phase 3 implementation.

# Codex Task — Phase 4 Task 2 Documentation Findings Remediation
## Prepared-Resource Ownership, Preview Media Safety Limits & Review Findings Fix

Phase 4 Task 2 independent review correctly stopped.

No repository files were changed by the failed review.

Initial unresolved findings:

```text
Blocker: 0
High:    2
Medium:  5
Low:     2
```

This task resolves those findings at the documentation/architecture level.

This is DOCUMENTATION ONLY.

Do NOT implement Browser Live Preview code.

Do NOT create the Task 2 review-audit document yet.

After this remediation, Phase 4 Task 2 must be re-run independently.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `ARCHITECTURE.md`
4. `docs/product/PRODUCT_SPEC.md`
5. `docs/plans/CURRENT_STATE.md`
6. `docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md`
7. `docs/architecture/LIVE_PREVIEW.md`
8. `docs/architecture/SCENE_ENGINE.md`
9. `docs/architecture/SCENE_RENDERER.md`
10. `docs/architecture/PROVIDERS.md`
11. `docs/security/SECURITY.md`
12. `packages/scene-renderer/src/public-contracts.ts`
13. Scene Renderer Task 2 provider/prepared-resource implementation only as needed to verify real ownership
14. Phase 4 Task 1 policy-blocker fix
15. Phase 4 Task 2 independent review task

Do not load unrelated application implementation.

---

# 0. Mandatory Preflight

Independently re-verify every reported finding.

Confirm:

```text
H1 — SceneRendererResourceProviderV1 has prepare* operations only and no
     prepared-resource release callback.

H2 — Browser-preview local/user media acceptance lacks canonical byte/decode
     limits.

M1 — playback policy is incompletely transferred into LIVE_PREVIEW.md.
M2 — quality invalidation policy is incompletely transferred.
M3 — hidden-tab latest-intent/defer behavior is incomplete.
M4 — non-positive viewport behavior conflicts with the Phase 4 plan.
M5 — preview diagnostic domains/redaction are incomplete.

L1 — Phase 4 plan contains stale Task 1/2 status wording.
L2 — canonical browser support matrix is missing from LIVE_PREVIEW.md.
```

If any finding is no longer true:

```text
do not duplicate a fix;
report the current canonical source.
```

If any rule below conflicts with an already-canonical repository rule:

```text
STOP.
Report the exact conflict.
Do not silently overwrite it.
```

---

# 1. Files This Remediation May Change

Synchronize only the minimum relevant documentation:

```text
docs/architecture/LIVE_PREVIEW.md
docs/security/SECURITY.md
docs/product/PRODUCT_SPEC.md
docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md
docs/plans/CURRENT_STATE.md
docs/tasks/phase-4/PHASE_4_TASK_2_INDEPENDENT_PREVIEW_DOCUMENTATION_REVIEW.md
```

Update `docs/index.md` only if a cross-reference/status entry genuinely requires it.

Do NOT create:

```text
docs/plans/PHASE_4_PREVIEW_DOCUMENTATION_REVIEW.md
```

yet.

That file belongs to the successful re-run of Task 2.

---

# HIGH H1 — PREPARED RESOURCE BORROW / RELEASE OWNERSHIP

# 2. Frozen Scene Renderer Provider Contract

Preserve the actual Phase 3 public contract.

`SceneRendererResourceProviderV1` owns exactly the current prepare operations:

```text
prepareImage
prepareVideoFrame
prepareFont
prepareDevice
```

or the exact current public names/signatures.

There is NO renderer-facing:

```text
releasePreparedResource
releaseImage
releaseVideoFrame
releaseFont
releaseDevice
```

callback.

Do NOT add one in documentation.

Do NOT change the Phase 3 public contract.

---

# 3. Renderer Borrow Lifetime

Canonical Browser Live Preview rule:

> A prepared resource handed to `renderSceneGraphToCanvasV1` is borrowed by the
> Scene Renderer for the lifetime of that renderer Promise invocation.

The borrow begins when the Phase 4 provider returns the prepared resource for
that renderer call.

The borrow ends when:

```text
renderSceneGraphToCanvasV1(...)
```

settles.

The critical lifecycle boundary is:

```text
renderer promise settled
→ renderer no longer borrows that prepared resource
```

---

# 4. Renderer Does Not Dispose Prepared Resources

Scene Renderer MUST NOT:

```text
close
dispose
revoke
release
destroy
```

provider-owned prepared resource handles.

This remains Phase 3 canonical behavior.

Temporary Canvas surfaces are separate and remain Scene Renderer-owned according
to Phase 3 surface lifecycle.

Do not confuse:

```text
prepared resource ownership
```

with:

```text
SceneRendererSurfaceFactoryV1 temporary-surface release
```

---

# 5. Phase 4 Render Scope

Browser Live Preview owns an INTERNAL:

```text
generation-scoped render resource scope
```

concept.

This is a Phase 4 internal lifecycle structure, not a Scene Renderer public
contract.

For each preview generation that starts renderer preparation:

```text
create render scope
→ provider records every transient prepared handle created for that generation
→ renderer borrows handles
→ wait for renderer Promise to settle
→ render scope may release/dispose its transient handles
```

---

# 6. Transient Prepared Resource Registration

As soon as a transient browser prepared handle is successfully created for a
generation:

```text
register it in that generation's render scope
```

before later preparation/render operations that may fail.

This prevents leaks on:

```text
later provider failure
renderer failure
superseded cancellation
controller disposal
```

---

# 7. Static Session Cache vs Transient Render Scope

`LIVE_PREVIEW.md` must distinguish:

## Reusable session-scoped resources

Examples where canonical/safe:

```text
decoded static image handle
ready font registration/handle
trusted Device asset
```

These may live in a bounded preview-session cache.

A renderer call borrows them.

Renderer-Promise settlement ends only that borrow, NOT necessarily the cached
resource itself.

The cache disposes/retires the resource when:

```text
mapping is replaced
cache entry is evicted by the canonical bounded policy
preview session/controller is disposed
```

and no active render scope still borrows it.

## Render-scoped transient resources

Examples:

```text
stable video-frame snapshot drawable
other generation-specific temporary browser drawables
```

These are disposed after the owning renderer Promise settles, unless already
retired by the canonical safe cleanup path.

---

# 8. Borrow Count / Retirement Semantics

For reusable session resources, document logically equivalent semantics:

```text
entry has:
current/retired ownership state
active borrow count
```

When a renderer generation borrows the entry:

```text
borrowCount += 1
```

When its renderer Promise settles:

```text
borrowCount -= 1
```

A replaced/evicted/disposed resource is physically destroyed/revoked only when:

```text
retired == true
AND
borrowCount == 0
```

Exact internal data structure is implementation-owned.

The lifecycle invariant is canonical.

---

# 9. Object URL Interaction

Object URLs backing a resource obey the same retirement rule.

Do NOT revoke a URL merely because:

```text
new mapping arrived
generation became stale
AbortSignal was raised
```

while a renderer/provider operation can still borrow it.

Canonical safe sequence:

```text
mark retired
→ wait until active borrows settle
→ revoke exactly once
```

---

# 10. Stale Generation Cleanup

A superseded generation:

```text
may be aborted
must not become observable current state
must still settle its renderer/provider lifecycle
must release its render-scoped transient resources
must decrement reusable-resource borrows
```

Staleness never permits resource abandonment.

---

# 11. Controller Disposal

On controller disposal:

```text
mark session resources retired
abort active work
drop pending intent
wait for/observe active render settlement as required by controller lifecycle
release render-scoped transients
release reusable resources whose borrowCount reached zero
revoke owned object URLs exactly once
```

Do not claim synchronous destruction of resources still borrowed by a renderer
call already inside its non-interruptible commit.

---

# 12. No New Renderer API

This ownership fix MUST explicitly state:

```text
No Phase 3 Scene Renderer API change is required.
```

---

# HIGH H2 — CANONICAL PREVIEW MEDIA SAFETY LIMITS

# 13. Scope of Preview Media Limits

The following are Browser Live Preview V1 ACCEPTANCE limits for
user/application-provided preview resources.

They are not:

```text
production export limits
storage retention limits
server upload limits
Scene Graph limits
```

They exist to bound browser preview decoding/memory/resource cost.

---

# 14. Binary Size Unit

All byte limits use binary mebibytes:

```text
1 MiB = 1,048,576 bytes
```

---

# 15. Image Preview Acceptance Limits

Canonical Browser Live Preview V1 image limits:

```text
MAX_PREVIEW_IMAGE_BYTES_V1      = 25 MiB
MAX_PREVIEW_IMAGE_DIMENSION_V1  = 8192 px per axis
MAX_PREVIEW_IMAGE_PIXELS_V1     = 40_000_000 pixels
```

An image must satisfy ALL applicable limits.

Examples:

```text
8192 × 8192
→ rejected because pixel count > 40,000,000

8000 × 5000
→ exactly 40,000,000 pixels; dimension limit also satisfied

10000 × 1000
→ rejected because axis dimension > 8192
```

---

# 16. Image Enforcement Layers

Canonical order:

```text
authorized mapping / Blob/File metadata
→ encoded byte-size limit
→ safe image load/metadata acquisition
→ intrinsic width/height checks
→ decoded-pixel-count check
→ origin-clean/readiness checks
→ PreparedImageV1
```

If metadata cannot be obtained safely:

fail preview preparation.

---

# 17. Video Preview Acceptance Limits

Canonical Browser Live Preview V1 video limits:

```text
MAX_PREVIEW_VIDEO_BYTES_V1        = 256 MiB
MAX_PREVIEW_VIDEO_WIDTH_V1        = 3840 px
MAX_PREVIEW_VIDEO_HEIGHT_V1       = 2160 px
MAX_PREVIEW_VIDEO_PIXELS_V1       = 8_294_400 pixels
MAX_PREVIEW_VIDEO_DURATION_MS_V1  = 300_000 ms
MAX_PREVIEW_VIDEO_FPS_V1          = 60 fps when reliable source-fps metadata is available
```

A video must satisfy:

```text
encoded bytes <= 256 MiB
width <= 3840
height <= 2160
width * height <= 8,294,400
duration <= 300,000 ms
```

and the frame-rate rule below.

---

# 18. Video FPS Enforcement

Browser APIs do not expose a universally reliable pre-decode source-FPS field.

Therefore V1 canonical behavior is:

```text
If trustworthy source-fps metadata is already available from the authorized
resource mapping or a browser-safe metadata probe:
    fps > 60 → reject preview resource
    fps <= 60 → continue

If reliable fps metadata is unavailable:
    absence of fps metadata alone is NOT a rejection
```

The Browser Preview provider MUST NOT invent/estimate FPS from wall-clock
playback.

The provider remains bounded by:

```text
byte-size
resolution/pixels
duration
single-flight frame requests
stable snapshot-per-request
```

---

# 19. Video Enforcement Layers

Canonical order where information becomes available:

```text
authorized mapping
→ encoded byte-size check
→ safe metadata load
→ width/height/pixel checks
→ duration check
→ trusted fps check when available
→ requested-frame seek/decode
→ stable snapshot creation
→ PreparedVideoFrameV1
```

Do not snapshot a frame before known metadata limits are validated.

---

# 20. Video Snapshot Resource Bound

For one provider/controller:

```text
max concurrently live generation-owned video snapshots
must be bounded by the single-flight lifecycle
```

A stale generation snapshot is not retained after its renderer borrow settles.

Do not create a frame cache indexed by every requested time.

---

# 21. Font Preview Acceptance Limits

Canonical Browser Live Preview V1 font limit:

```text
MAX_PREVIEW_FONT_BYTES_V1 = 10 MiB
```

The font must also satisfy the already-approved font type/source policy.

Do not expand font-format allowlists in this remediation.

---

# 22. Session Aggregate Local-Source Limit

Canonical Browser Live Preview V1 aggregate limit for USER/APPLICATION-provided
local Blob/File resource mappings in one preview session:

```text
MAX_PREVIEW_LOCAL_SOURCE_BYTES_PER_SESSION_V1 = 512 MiB
```

Count each currently mapped source once by its encoded byte size.

When replacing/removing a mapping:

```text
retired mapping stops counting toward the logical session mapping total once it
is no longer the current mapping
```

but its actual memory/object URL may remain temporarily until active borrows
settle.

The aggregate byte limit governs admission of NEW mappings.

---

# 23. Trusted Built-In Device Assets

Application-bundled trusted Device chrome/frame assets are not user-provided
Blob/File mappings.

They are controlled build assets.

They do NOT consume the user-local aggregate `512 MiB` admission total.

---

# 24. Existing Persisted/Authorized Private Media

If the application maps an already-authorized persisted/private media asset into
Browser Preview, the mapping MUST provide enough trusted metadata to enforce the
same relevant preview limits before unsafe decode where possible.

The preview core itself does NOT fetch arbitrary URLs.

---

# 25. Limit Failure Domain

Media acceptance-limit failures belong to the Browser Preview resource/diagnostic
domain.

Do NOT add new Scene Renderer public error codes.

Reject before successful prepared-resource creation.

---

# 26. No Silent Downscale/Transcode

A source exceeding preview acceptance limits is:

```text
rejected for Browser Live Preview
```

Phase 4 does NOT silently:

```text
downscale
transcode
trim
change fps
compress
```

the source.

---

# 27. Security Documentation

Update `SECURITY.md` to make clear that generic upload validation does not by
itself define Browser Live Preview decode limits.

Add/reference the explicit Phase 4 preview acceptance table.

---

# MEDIUM M1 — PLAYBACK CONTRACT TRANSFER

# 28. Initial Frame

`LIVE_PREVIEW.md` must explicitly require:

```text
valid preview initialization
→ logicalTimeMs = 0
→ state = paused
→ request/render exact time-0 frame
```

---

# 29. Replay Command

Add canonical controller command:

```text
replay()
```

with exact policy already frozen in the Phase 4 plan.

---

# 30. Pause Final Frame

Make explicit:

```text
pause()
→ capture anchored logical time
→ stop RAF
→ supersede stale playback work
→ request/coalesce one exact frame at captured paused time
→ remain paused
```

---

# 31. Endpoint Render Failure

Make exact:

```text
timeline remains ended
logical intent remains totalDurationMs
scheduler remains stopped
no automatic loop/restart
diagnostic records endpoint render failure
Canvas follows normal last-good/backing-resize rules
```

---

# MEDIUM M2 — QUALITY INVALIDATION TRANSFER

# 32. Auto Reselection

`LIVE_PREVIEW.md` must state Auto is resolved:

```text
at controller creation when selected
AND
whenever user explicitly selects Auto again
```

No continuous polling.

---

# 33. Cadence-Bypass Intents

Explicitly list that playback cadence does NOT delay:

```text
initial frame
template/runtime invalidation
explicit seek
pause final-frame intent
replay/start-frame intent
visibility-resume retained-time frame
logical Canvas dimension change
resource replacement invalidation
```

---

# 34. Quality Label Change

Changing quality mode alone:

```text
does not recompile
does not change logical time
does not force rerender
```

It changes subsequent continuous-playback sampling only.

---

# MEDIUM M3 — HIDDEN-TAB INTENT TRANSFER

# 35. Hidden Seek

While hidden:

```text
seek updates latest logical intent
does not start RAF
does not enqueue frame backlog
```

Only newest intent is retained.

---

# 36. Hidden Template / Runtime Invalidation

While hidden:

```text
compile/render invalidation updates newest pending intent
```

Expensive preview work may be deferred/coalesced until visible.

No FIFO backlog.

---

# 37. Hidden Resource Replacement

Resource replacement while hidden follows the same newest-intent rule and safe
resource-retirement lifecycle.

---

# MEDIUM M4 — NON-POSITIVE VIEWPORT

# 38. Remove Mandatory Diagnostic

Delete/replace any `LIVE_PREVIEW.md` rule that requires:

```text
zero/non-positive viewport → diagnostic error
```

merely because CSS layout space is zero.

---

# 39. Canonical Zero-Viewport Behavior

For:

```text
viewportCssWidth <= 0
OR
viewportCssHeight <= 0
```

presentation size becomes:

```text
displayCssWidth = 0
displayCssHeight = 0
```

for layout.

This does NOT:

```text
change Canvas backing dimensions
invalidate Scene Graph
create capability error
prevent otherwise-required controller compile/resolve/render semantics
```

---

# 40. Rendering While Zero-Sized

The controller may continue processing non-layout invalidations according to
normal single-flight policy even while the CSS presentation box is zero.

A zero-sized presentation box is not itself a reason to skip a required logical
render.

When viewport becomes positive:

```text
recompute CSS contain size only
```

unless another canonical render invalidation is pending.

---

# MEDIUM M5 — DIAGNOSTIC DOMAINS / REDACTION

# 41. Canonical Preview Diagnostic Domains

`LIVE_PREVIEW.md` must distinguish at least:

```text
engine_compile
engine_resolve
renderer
browser_resource
capability
controller_input
disposed
```

Superseded generation cancellation is:

```text
control flow
```

not a persistent diagnostic domain/state.

---

# 42. Diagnostic Shape

At the architecture level, preview diagnostics may contain only safe fields
equivalent to:

```text
domain
safe code/category
safe message
canonical path when available
logical time/generation metadata only when non-sensitive and useful
```

---

# 43. Prohibited Diagnostic Data

User-facing/observable diagnostics MUST NOT expose raw:

```text
DOMException
Error stack/cause
provider object
Blob
File object
blob: URL
http/https private media URL
filesystem path
Canvas/CanvasRenderingContext2D object
ImageBitmap/Image/Video element
FontFace object
Device drawable
prepared resource handle
authorization token/header
```

---

# 44. Logs / Analytics

The same sensitive locator/resource restrictions apply to production preview
logs/analytics.

Safe fixed codes/categories are allowed.

---

# 45. Renderer Error Preservation

When domain is:

```text
renderer
```

preserve canonical Scene Renderer:

```text
code
path
message
```

inside the preview diagnostic mapping as allowed by existing public contract.

---

# 46. Engine Error Preservation

Engine compile/resolve errors should preserve their existing safe canonical
error/code/path information when available.

---

# LOW L1 — STALE PHASE PLAN STATUS

# 47. Phase Plan Status Cleanup

Remove/update stale wording equivalent to:

```text
Task 1 remains incomplete
Task 2 has not started
```

Current truth during this remediation:

```text
Task 1 — Complete
Task 2 — Review attempted; findings remediation in progress / incomplete
Task 3 — Not Started
```

Do not mark Task 2 complete.

---

# LOW L2 — BROWSER SUPPORT MATRIX

# 48. Canonical Browser Support Matrix

Add to `LIVE_PREVIEW.md`:

Browser Live Preview V1 supports:

```text
Google Chrome:
current stable + previous 2 major releases

Microsoft Edge:
current stable + previous 2 major releases

Mozilla Firefox:
current stable + previous 2 major releases

Apple Safari:
current stable + previous 2 major releases
```

This is a product support policy, not browser-version sniffing.

---

# 49. Capability Detection Still Authoritative

Even within supported browser versions:

```text
required capabilities are checked by feature/capability detection
```

Do not branch renderer semantics by UA string/version.

---

# 50. Mobile Browser Scope

Do NOT invent a separate mobile-browser support matrix in this remediation
unless current product docs already define one.

---

# SECURITY LIMIT TABLE

# 51. Canonical Table

`LIVE_PREVIEW.md` and `SECURITY.md` must agree on this Browser Live Preview V1
table:

| Resource | Encoded bytes | Dimensions / pixels | Duration | FPS |
|---|---:|---|---:|---:|
| Image | `<= 25 MiB` | each axis `<= 8192`; total `<= 40,000,000 px` | n/a | n/a |
| Video | `<= 256 MiB` | width `<= 3840`; height `<= 2160`; total `<= 8,294,400 px` | `<= 300,000 ms` | `<= 60` when reliable metadata exists |
| Font | `<= 10 MiB` | n/a | n/a | n/a |

Aggregate current local Blob/File mappings:

```text
<= 512 MiB encoded bytes per preview session
```

---

# 52. Do Not Confuse Product Export Limits

These preview limits do NOT define encoder/export settings.

No codec/bitrate/export FPS decision is introduced here.

---

# 53. No Storage Policy Change

These limits do NOT modify retention/storage policy.

---

# REVIEW TASK SYNCHRONIZATION

# 54. Update Task 2 Review Instruction

Update:

```text
docs/tasks/phase-4/PHASE_4_TASK_2_INDEPENDENT_PREVIEW_DOCUMENTATION_REVIEW.md
```

so the re-review explicitly audits:

```text
renderer Promise-settlement borrow boundary
generation-scoped transient cleanup
session-cache borrow/retirement
preview media acceptance limits
aggregate local-source limit
video fps "when reliable metadata exists" policy
diagnostic domain/redaction rules
browser support matrix
```

Do not weaken the independent review severity gate.

---

# 55. CURRENT_STATE

Update:

```text
docs/plans/CURRENT_STATE.md
```

to record:

```text
Phase 4 Task 2 independent review found:
High 2
Medium 5
Low 2

Documentation remediation applied.
Task 2 remains incomplete.
Next action: re-run Phase 4 Task 2 independent review.
Task 3 remains not started.
```

---

# 56. PRODUCT_SPEC

Update only relevant user-visible/product policy sections with concise rules:

```text
Browser Live Preview local media safety limits
supported desktop browser matrix
```

Do not put borrow-count/internal resource-scope mechanics into PRODUCT_SPEC.

---

# 57. SECURITY.md

Add/reference:

```text
Browser Live Preview resource acceptance limits
pre-decode byte checks
post-metadata dimension/duration checks
origin-clean/CSP rules
no silent downscale/transcode
diagnostic redaction
object URL privacy
```

---

# 58. No Review Audit Document Yet

Do NOT create:

```text
docs/plans/PHASE_4_PREVIEW_DOCUMENTATION_REVIEW.md
```

The successful independent re-run creates it.

---

# 59. No Implementation Code

Do NOT modify:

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

---

# 60. No Dependencies

Expected:

```text
new dependencies: none
```

---

# 61. Frozen Contracts

This remediation MUST NOT change:

```text
Scene Graph 1.1
Template Engine public contracts
Scene Renderer public contracts
SceneRendererResourceProviderV1
SceneRendererSurfaceFactoryV1
Phase 3 command-trace oracle
```

---

# 62. Documentation Self-Audit

After edits, verify there is exactly one answer for:

```text
who ends prepared-resource borrow
who disposes transient resources
when object URLs can be revoked
whether Renderer has a resource release callback
image preview byte/dimension/pixel limits
video byte/resolution/pixel/duration/fps policy
font byte limit
aggregate local-source admission limit
initial time-0 frame
replay command
pause exact frame
endpoint-render failure
Auto reselection
cadence bypass intents
quality-only label change
hidden seek/invalidation
zero viewport
diagnostic domains
diagnostic redaction
browser support matrix
```

---

# 63. Documentation Gates

Run at minimum:

```text
format check
lint
secret scan
docs/index AVAILABLE-target consistency
local documentation link consistency
```

Do not claim Task 2 review passed merely because documentation gates pass.

---

# Completion Gate

This remediation is complete only if:

```text
[ ] H1 re-verified
[ ] renderer release callback misconception removed
[ ] renderer Promise settlement ends borrow
[ ] renderer never disposes provider resource
[ ] generation render-scope ownership exact
[ ] transient registration exact
[ ] reusable session resource borrow/retirement exact
[ ] object URL borrow-safe retirement exact
[ ] stale generation cleanup exact
[ ] disposal cleanup exact
[ ] no Phase 3 API change
[ ] H2 re-verified
[ ] image <=25 MiB
[ ] image axis <=8192
[ ] image pixels <=40,000,000
[ ] video <=256 MiB
[ ] video width <=3840
[ ] video height <=2160
[ ] video pixels <=8,294,400
[ ] video duration <=300,000 ms
[ ] video fps <=60 when reliable metadata exists
[ ] missing reliable fps alone is not rejection
[ ] font <=10 MiB
[ ] aggregate local source bytes <=512 MiB
[ ] no silent downscale/transcode
[ ] limit enforcement before prepared-resource success
[ ] SECURITY synchronized
[ ] PRODUCT_SPEC synchronized
[ ] M1 fixed
[ ] M2 fixed
[ ] M3 fixed
[ ] M4 fixed
[ ] M5 fixed
[ ] L1 fixed
[ ] L2 fixed
[ ] Task 2 review instruction synchronized
[ ] CURRENT_STATE synchronized
[ ] LIVE_PREVIEW remains canonical
[ ] review audit file not created yet
[ ] no production code/tests/dependencies/manifests/lockfile changes
[ ] Task 2 remains incomplete
[ ] Task 3 not started
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

List changed documentation files.

## Preflight

Confirm H1/H2/M1–M5/L1–L2 were independently re-verified.

## Prepared Resource Ownership

Report:

- real Scene Renderer provider contract,
- renderer Promise borrow boundary,
- generation render scope,
- transient cleanup,
- reusable session-resource retirement,
- object URL interaction.

## Preview Media Safety Limits

Report exact:

```text
Image
Video
Font
Aggregate local-source
```

limits and enforcement layers.

## Video FPS Policy

Report exact reliable-metadata rule and confirm no wall-clock FPS estimation.

## Playback / Quality / Hidden Fixes

Report M1–M3 corrections.

## Viewport Fix

Report zero/non-positive viewport behavior.

## Diagnostics / Redaction

Report canonical diagnostic domains and prohibited data.

## Browser Support Matrix

Report exact support policy and capability-detection rule.

## Frozen Contracts

Confirm Scene Graph 1.1 and Phase 3 Engine/Renderer/provider contracts were unchanged.

## Code / Dependencies

State exactly:

```text
No production code, tests, dependencies, manifests, lockfiles or migrations were changed.
```

## Documentation Status

Report:

- LIVE_PREVIEW update,
- SECURITY update,
- PRODUCT_SPEC update,
- Phase 4 plan update,
- Task 2 instruction update,
- CURRENT_STATE update,
- review audit file still absent.

## Gates

Report documentation gate results.

## Remaining Findings

State whether any of the original:

```text
High 2
Medium 5
Low 2
```

findings remain unresolved.

Do NOT claim Task 2 itself passed; this task only remediates the reported
findings.

## Final Decision

Use exactly one:

**Phase 4 Task 2 documentation findings remediated. Re-run independent Task 2 review.**

or:

**Phase 4 Task 2 documentation remediation incomplete. Do not re-run Task 2 yet.**

Do not begin Task 3 automatically.

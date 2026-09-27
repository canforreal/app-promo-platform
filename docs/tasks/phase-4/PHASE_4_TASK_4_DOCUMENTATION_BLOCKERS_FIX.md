# Codex Task — Phase 4 Task 4 Documentation Blockers Fix
## Media Allowlist, Video Source-Time Normalization & Browser Provider Failure Reasons

Phase 4 Task 4 preflight correctly stopped before implementation.

No repository files were changed.

Verified documentation blockers:

```text
B1 — Image/video MIME/container and font format/source allowlists are not exact.
B2 — Provider-owned video source-time normalization is described but the exact
     formula is missing.
B3 — Browser-provider failure classes are not mapped canonically to the frozen
     SceneRenderer provider reasons.
```

This task resolves ONLY B1–B3.

This is DOCUMENTATION ONLY.

Do NOT implement Task 4 code.

After this fix, Phase 4 Task 4 must be re-run.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `ARCHITECTURE.md`
4. `docs/product/PRODUCT_SPEC.md`
5. `docs/plans/CURRENT_STATE.md`
6. `docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md`
7. `docs/plans/PHASE_4_PREVIEW_DOCUMENTATION_REVIEW.md`
8. `docs/architecture/LIVE_PREVIEW.md`
9. `docs/architecture/SCENE_RENDERER.md`
10. `docs/architecture/PROVIDERS.md`
11. `docs/security/SECURITY.md`
12. `packages/scene-renderer/src/public-contracts.ts`
13. Scene Renderer provider error mapping implementation/tests
14. Scene Renderer video request/prepared-frame implementation/tests
15. `docs/tasks/phase-4/PHASE_4_TASK_4_BROWSER_RESOURCE_PROVIDER_MEDIA_LIFECYCLE.md`

Do not load unrelated application implementation.

---

# 0. Mandatory Preflight

Independently re-verify B1–B3.

Confirm:

```text
B1:
There is no exact Browser Live Preview V1 allowlist for image MIME,
video MIME/container and custom-font formats/sources.

B2:
The provider owns loop/duration source-time normalization, but exact
loop=false/loop=true endpoint/fractional behavior is not specified.

B3:
Scene Renderer accepts only the frozen provider reasons:
unavailable
not_ready
type_mismatch
unsafe_resource

but Browser Live Preview failure classes are not fully mapped to them.
```

If any rule is already canonical:

```text
preserve the existing rule;
do not duplicate or overwrite it.
```

If any decision below conflicts with an active canonical repository rule:

```text
STOP.
Report the exact conflict.
Do not silently choose a replacement.
```

---

# 1. Files This Fix May Change

Synchronize only the minimum necessary documentation:

```text
docs/architecture/LIVE_PREVIEW.md
docs/architecture/SCENE_RENDERER.md
docs/security/SECURITY.md
docs/product/PRODUCT_SPEC.md
docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md
docs/plans/CURRENT_STATE.md
docs/tasks/phase-4/PHASE_4_TASK_4_BROWSER_RESOURCE_PROVIDER_MEDIA_LIFECYCLE.md
```

Update `docs/index.md` only if a real cross-reference requires it.

Do NOT modify production code/tests/manifests/lockfile.

---

# B1 — CANONICAL MEDIA / FONT ALLOWLIST

# 2. General Admission Principle

Browser Live Preview V1 uses an ALLOWLIST.

A source type not explicitly listed is rejected.

Do NOT use:

```text
browser can decode it
```

as sufficient admission policy.

Browser decode support is required IN ADDITION TO the canonical allowlist.

---

# 3. MIME Authority

For user/application-provided Blob/File media, the authorized resource mapping
must provide one canonical declared media type.

The browser adapter MUST NOT trust filename extension alone.

The adapter must validate:

```text
authorized mapping media kind
declared canonical MIME
browser metadata/decode result
```

consistently.

A missing/empty MIME for an untrusted local Blob/File is rejected unless the
application-authorized mapping separately supplies a trusted canonical MIME.

Do not sniff an arbitrary unsupported format into acceptance.

---

# IMAGE ALLOWLIST

# 4. Canonical Image MIME Allowlist

Browser Live Preview V1 accepts exactly:

```text
image/png
image/jpeg
image/webp
```

No other image MIME is admitted in V1.

---

# 5. JPEG Alias Policy

Canonical accepted JPEG MIME is:

```text
image/jpeg
```

Do NOT separately admit legacy aliases such as:

```text
image/jpg
image/pjpeg
```

unless an application authorization layer normalizes them to canonical
`image/jpeg` BEFORE the Browser Preview mapping boundary.

The Browser Preview core itself does not silently alias MIME strings.

---

# 6. Image Formats Explicitly Not Supported

At least the following are NOT Browser Live Preview V1 image inputs:

```text
image/svg+xml
image/gif
image/avif
image/bmp
image/tiff
image/x-icon
```

This list is explanatory, not an exhaustive denylist.

The allowlist remains authoritative.

---

# 7. SVG

SVG is explicitly unsupported as a Browser Live Preview V1 image resource.

Reason:

```text
active/document-capable content and browser execution/sanitization complexity
```

Do NOT:

```text
load SVG into <img>
parse SVG
sanitize SVG
inline SVG
execute SVG
```

as Task 4 behavior.

---

# VIDEO ALLOWLIST

# 8. Canonical Video Container/MIME Allowlist

Browser Live Preview V1 accepts exactly these container MIME values:

```text
video/mp4
video/webm
```

No other video MIME/container is admitted in V1.

---

# 9. Codec Policy

The Browser Preview core does NOT attempt to parse/validate codec strings itself.

For an allowlisted container:

```text
browser metadata/decode capability must succeed
```

or the resource fails preparation.

Do NOT accept a disallowed container merely because the browser can decode it.

Do NOT add a codec library.

---

# 10. MP4

Canonical admitted container MIME:

```text
video/mp4
```

The browser must successfully load metadata and decode the requested frame.

Task 4 does not promise support for every codec that can be stored inside MP4.

---

# 11. WebM

Canonical admitted container MIME:

```text
video/webm
```

The browser must successfully load metadata and decode the requested frame.

Task 4 does not promise support for every codec that can be stored inside WebM.

---

# 12. Video Formats Explicitly Not Supported

At least the following are NOT Browser Live Preview V1 inputs:

```text
video/quicktime
video/x-msvideo
video/mpeg
video/ogg
video/3gpp
```

The exact allowlist remains authoritative.

---

# FONT ALLOWLIST

# 13. Canonical Custom-Font Formats

Browser Live Preview V1 custom/uploaded font resources accept exactly:

```text
WOFF2
WOFF
TrueType / TTF
OpenType / OTF
```

Canonical format identifiers in Browser Preview documentation:

```text
woff2
woff
ttf
otf
```

---

# 14. Canonical Font MIME Allowlist

Accepted canonical MIME values:

```text
font/woff2
font/woff
font/ttf
font/otf
```

Legacy or vendor aliases are NOT accepted directly by the Browser Preview core.

An application authorization/normalization layer MAY convert a known legacy MIME
to the canonical MIME BEFORE creating the authorized mapping.

Task 4 itself does not guess aliases.

---

# 15. Font Source Categories

Browser Live Preview V1 font preparation accepts only:

```text
A. approved application/catalog font source
B. application-bundled trusted font source
C. explicitly authorized local Blob/File custom-font source
```

All must resolve to one of the four canonical formats.

---

# 16. Font Sources Not Allowed

Browser Preview core does NOT directly accept:

```text
arbitrary remote font URL
CSS @font-face stylesheet URL
filesystem path
system-font-name-only custom upload
data: URL
untrusted blob: URL string
```

A system/catalog family already approved by the application may be represented
through the existing approved font dependency contract, but Task 4 does not turn
an arbitrary family name into a trusted source.

---

# 17. Font Content Safety

Task 4 does not parse font internals beyond what is required by the canonical
authorized mapping/browser loading boundary.

Browser load/registration failure causes preparation failure.

No external font parser is added.

---

# 18. Mapping Kind Must Match MIME/Format

Examples:

```text
image mapping + video/mp4
→ type_mismatch

video mapping + image/png
→ type_mismatch

font mapping + image/webp
→ type_mismatch
```

A MIME may be allowlisted globally but still be wrong for the requested resource
kind.

---

# 19. Declared Type vs Browser Metadata

If an allowlisted declared type conflicts with trustworthy decoded/browser
metadata indicating a different resource kind/format:

```text
reject
```

Do not reinterpret it into a different mapping kind.

Use the canonical failure table below.

---

# 20. Product / Security Synchronization

Update `PRODUCT_SPEC.md` only with concise user-visible supported preview input
formats.

Keep detailed admission/failure rules in:

```text
LIVE_PREVIEW.md
SECURITY.md
```

Do not change production export-format requirements.

---

# B2 — VIDEO SOURCE-TIME NORMALIZATION

# 21. Ownership Boundary

Scene Engine / Scene Renderer supply exact request fields:

```text
requestedPlaybackMs
loop
muted
```

Browser Resource Provider owns ONLY MEDIA SOURCE-TIME normalization against the
actual prepared source duration.

This is not Engine timeline recomputation.

---

# 22. Inputs

Canonical normalization inputs:

```text
requestedPlaybackMs
loop
durationMs
```

Requirements:

```text
requestedPlaybackMs:
finite
>= 0

durationMs:
finite
> 0

loop:
boolean
```

Do NOT round either millisecond value to integer.

Fractional milliseconds are preserved.

---

# 23. Non-Loop Formula

For:

```text
loop === false
```

canonical formula:

```text
resolvedPlaybackMs =
min(requestedPlaybackMs, durationMs)
```

Given valid nonnegative request values, no lower clamp is needed.

Equivalent full expression:

```text
resolvedPlaybackMs =
max(0, min(requestedPlaybackMs, durationMs))
```

is allowed but must not change valid outputs.

---

# 24. Non-Loop Endpoint

For non-loop media:

```text
requestedPlaybackMs < durationMs
→ resolvedPlaybackMs = requestedPlaybackMs

requestedPlaybackMs == durationMs
→ resolvedPlaybackMs = durationMs

requestedPlaybackMs > durationMs
→ resolvedPlaybackMs = durationMs
```

The exact duration endpoint is canonical.

Do NOT subtract epsilon.

Do NOT resolve to `durationMs - 1`.

---

# 25. Loop Formula

For:

```text
loop === true
```

canonical formula:

```text
resolvedPlaybackMs =
requestedPlaybackMs % durationMs
```

using normal JavaScript nonnegative-number remainder semantics.

Because inputs are nonnegative and duration is positive, output satisfies:

```text
0 <= resolvedPlaybackMs < durationMs
```

---

# 26. Loop Endpoint

For looped media:

```text
requestedPlaybackMs == durationMs
→ resolvedPlaybackMs = 0

requestedPlaybackMs == 2 * durationMs
→ resolvedPlaybackMs = 0
```

No special endpoint exception.

Loop wraps at the exact source duration boundary.

---

# 27. Loop Above Duration

Example:

```text
durationMs = 10_000
requestedPlaybackMs = 12_500
loop = true

resolvedPlaybackMs = 2_500
```

---

# 28. Fractional Example

Example:

```text
durationMs = 1000.5
requestedPlaybackMs = 2501.25
loop = true

resolvedPlaybackMs = 500.25
```

Do NOT floor/ceil/round.

---

# 29. Invalid Duration

If source metadata yields:

```text
durationMs <= 0
NaN
Infinity
```

provider MUST NOT normalize.

Return the canonical provider failure reason from the table below.

Do not invent a duration.

---

# 30. `resolvedPlaybackMs`

`PreparedVideoFrameV1.resolvedPlaybackMs` MUST equal the exact canonical
normalized source time actually used for the frame snapshot.

No discrepancy is allowed between:

```text
resolvedPlaybackMs
```

and:

```text
the frame time represented by drawable
```

---

# 31. Snapshot Seek Target

Task 4 must seek/snapshot at:

```text
resolvedPlaybackMs
```

not at raw `requestedPlaybackMs` when they differ.

---

# 32. Browser Exact-Endpoint Limitation

The contract remains:

```text
non-loop exact endpoint = durationMs
```

If a specific browser cannot produce a stable frame at the exact endpoint:

that browser/provider preparation fails according to the canonical readiness/
unavailable failure policy.

Do NOT silently substitute epsilon or previous frame.

Any future endpoint workaround would require an explicit architecture amendment.

---

# 33. Muted

`muted` is passed through as provider request state required by the frozen
contract.

Task 4 does NOT use `muted` to change source-time normalization.

No audio playback/mixing is introduced.

---

# B3 — BROWSER PROVIDER FAILURE REASON MATRIX

# 34. Frozen Reasons

Task 4 may return ONLY the existing provider reasons:

```text
unavailable
not_ready
type_mismatch
unsafe_resource
```

Do NOT add a fifth Scene Renderer-facing reason.

Abort/cancellation follows the frozen cancellation precedence and is not encoded
as a new provider failure reason when the renderer/provider wrapper handles the
signal canonically.

---

# 35. Canonical Matrix

Use this table as normative:

| Browser Preview failure class | Provider reason |
|---|---|
| mapping ID absent / current mapping missing | `unavailable` |
| mapping removed before preparation starts | `unavailable` |
| resource session disposed | `unavailable` |
| object URL creation fails for an otherwise authorized source | `unavailable` |
| browser image load/decode hard failure | `unavailable` |
| browser video metadata load hard failure | `unavailable` |
| browser video decode/seek/snapshot hard failure | `unavailable` |
| invalid/non-positive/non-finite video duration metadata | `unavailable` |
| font load/registration hard failure | `unavailable` |
| trusted Device asset unavailable/missing | `unavailable` |
| supported source exists but application-owned external handle is explicitly not ready yet | `not_ready` |
| reusable authorized entry exists but is still in a canonical loading state owned outside this provider call and cannot yet be borrowed | `not_ready` |
| mapping kind conflicts with renderer-requested resource kind | `type_mismatch` |
| declared MIME/format not in canonical allowlist for the requested kind | `type_mismatch` |
| trustworthy decoded metadata contradicts declared resource kind/format | `type_mismatch` |
| image/video/font encoded-byte limit exceeded | `unsafe_resource` |
| image dimension/pixel limit exceeded | `unsafe_resource` |
| video dimension/pixel/duration/FPS limit exceeded | `unsafe_resource` |
| aggregate local-source admission limit exceeded | `unsafe_resource` |
| origin-clean/CORS safety cannot be guaranteed | `unsafe_resource` |
| active SVG/HTML/script-capable content rejected by policy | `unsafe_resource` |
| arbitrary/untrusted URL/path/data source supplied | `unsafe_resource` |
| source violates Browser Preview security policy even if browser could decode it | `unsafe_resource` |

---

# 36. `not_ready` Is Narrow

Task 4 MUST NOT return:

```text
not_ready
```

merely because an async browser load is in progress inside the same provider
operation.

For provider-owned loading:

```text
await readiness
→ success
or
hard failure
or
abort
```

`not_ready` is reserved for a valid authorized external/application-owned handle
whose readiness lifecycle is not owned by this provider call and is explicitly
not ready for borrowing yet.

---

# 37. Decode Error vs Not Ready

Examples:

```text
image decode rejects
→ unavailable

video error event
→ unavailable

FontFace.load rejects
→ unavailable

valid external application handle says "loading/not ready"
→ not_ready
```

Do not conflate hard failure with pending readiness.

---

# 38. Unsupported MIME

Example:

```text
image/gif requested as image
```

is:

```text
type_mismatch
```

NOT:

```text
unsafe_resource
```

unless the source additionally violates an independent security rule.

For deterministic first-failure classification, apply the precedence below.

---

# 39. Failure Classification Precedence

When more than one defect is observable without extra unsafe work, classify in
this order:

```text
1. abort/cancellation precedence
2. session disposed / mapping absent
3. resource-kind / MIME / format mismatch
4. security/admission policy limit violation
5. external-handle not_ready
6. browser load/decode/readiness hard failure
```

This produces deterministic reason selection.

Do NOT decode an already-known unsupported MIME merely to discover a later
failure.

---

# 40. Abort Precedence

If the supplied `AbortSignal` is already aborted or becomes aborted at the
canonical provider cancellation boundary:

```text
cancellation wins
```

Do NOT convert it into:

```text
unavailable
not_ready
type_mismatch
unsafe_resource
```

if the frozen Scene Renderer provider wrapper already maps cancellation
separately.

Use exact current Task 2 renderer/provider cancellation behavior.

---

# 41. Limit Failure Diagnostics

Browser Preview may retain richer SAFE internal diagnostic information such as:

```text
image_bytes_exceeded
video_duration_exceeded
font_bytes_exceeded
unsupported_image_mime
```

if `LIVE_PREVIEW.md` diagnostic policy permits.

But the Scene Renderer-facing provider result reason remains one of the four
frozen reasons.

No raw resource locator/object in diagnostics.

---

# 42. Object URL Revoke Failure

Object URL revoke occurs during Browser Preview-owned cleanup, not as a renderer
provider preparation result.

Therefore revoke failure is NOT retroactively mapped into a provider reason for
a renderer call that already settled.

It must:

```text
be sanitized
not retry forever
not expose URL
not cause double revoke
continue other cleanup
surface only through the Phase 4 lifecycle/diagnostic channel if canonical
```

---

# 43. Replacement Admission Failure

If a new replacement mapping fails because:

```text
unsupported type
limit exceeded
unsafe source
```

the replacement operation itself fails atomically.

The old current mapping remains current.

Do NOT mutate the registry and then report a provider failure later.

Task 4 implementation may use the same internal classification taxonomy, but no
renderer provider result exists until a `prepare*` call is made.

---

# DOCUMENT SYNCHRONIZATION

# 44. `LIVE_PREVIEW.md`

Add canonical sections/tables for:

```text
Browser Preview V1 media/font allowlist
video source-time normalization
browser-provider failure classification
```

Keep Task 4 lifecycle/security limits already documented.

---

# 45. `SCENE_RENDERER.md`

Clarify the provider-owned source-time normalization formula and exact
`resolvedPlaybackMs` semantics so future providers cannot diverge.

Do NOT change Phase 3 renderer code/public contracts.

This is a documentation clarification of an already-assigned provider
responsibility.

---

# 46. `SECURITY.md`

Add/reference the exact Browser Live Preview allowlist:

```text
image/png
image/jpeg
image/webp

video/mp4
video/webm

woff2 / woff / ttf / otf
```

Explicitly retain:

```text
SVG unsupported
arbitrary URLs/paths unsupported
```

Avoid duplicating the full playback formula unless needed.

---

# 47. `PRODUCT_SPEC.md`

Update only the relevant user-visible Live Preview media compatibility section.

Document supported preview input categories concisely:

```text
Images:
PNG, JPEG, WebP

Video:
MP4, WebM

Custom fonts:
WOFF2, WOFF, TTF, OTF
```

Do NOT change export output formats.

---

# 48. Phase 4 Plan

Record that Task 4 preflight correctly stopped and B1–B3 were resolved.

Task 4 remains incomplete.

Next action remains:

```text
re-run Task 4
```

Do not mark Task 4 complete.

---

# 49. Task 4 Instruction

Update:

```text
docs/tasks/phase-4/PHASE_4_TASK_4_BROWSER_RESOURCE_PROVIDER_MEDIA_LIFECYCLE.md
```

so preflight now consumes the exact canonical:

```text
allowlists
normalization formula
failure matrix
```

Remove wording that treats B1–B3 as unspecified.

Task 4 must still stop for NEW contradictions.

---

# 50. `CURRENT_STATE.md`

Record:

```text
Phase 4 Task 4 preflight stopped correctly.
Documentation blockers:
- media/font allowlist
- video source-time normalization
- browser-provider failure matrix

B1–B3 resolved.
Task 4 remains incomplete.
Next action: re-run Phase 4 Task 4.
Task 5 remains not started.
```

Use repository style.

---

# 51. No Implementation Code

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

Expected:

```text
documentation only
```

---

# 52. No Dependencies

Expected:

```text
new external dependencies: none
```

---

# 53. Frozen Contracts

This fix MUST NOT change:

```text
Scene Graph 1.1
Template Engine public APIs
Scene Renderer public TypeScript contracts
SceneRendererResourceProviderV1
SceneRendererProviderResultV1
PreparedVideoFrameRequestV1
PreparedVideoFrameV1
Scene Renderer error-code union
Phase 3 command-trace oracle
```

---

# 54. Documentation Self-Audit

After edits, verify exactly one answer exists for:

```text
accepted image MIME
accepted video MIME/container
accepted custom-font format/MIME
SVG support
arbitrary remote URL support
non-loop source-time formula
loop source-time formula
requested == duration behavior
requested > duration behavior
fractional millisecond behavior
resolvedPlaybackMs meaning
invalid duration behavior
missing mapping reason
disposed session reason
unsupported MIME reason
limit exceeded reason
origin/CORS unsafe reason
decode/readiness failure reason
not_ready usage
object URL create failure reason
object URL revoke failure ownership
abort precedence
```

No implementation-significant ambiguity may remain.

---

# 55. Documentation Gates

Run at minimum:

```text
format check
lint
secret scan
docs/index AVAILABLE-target consistency
local documentation-link consistency
```

Report actual results.

Do not claim Task 4 passed.

---

# Completion Gate

This documentation fix is complete only if:

```text
[ ] B1 re-verified
[ ] image allowlist exact
[ ] image/png allowed
[ ] image/jpeg allowed
[ ] image/webp allowed
[ ] SVG explicitly unsupported
[ ] video/mp4 allowed
[ ] video/webm allowed
[ ] other video containers rejected
[ ] woff2 allowed
[ ] woff allowed
[ ] ttf allowed
[ ] otf allowed
[ ] arbitrary font URLs disallowed
[ ] B2 re-verified
[ ] requestedPlaybackMs finite/nonnegative rule exact
[ ] duration finite/positive rule exact
[ ] non-loop formula exact
[ ] non-loop endpoint exact
[ ] loop modulo formula exact
[ ] loop endpoint wraps to zero
[ ] fractional values preserved
[ ] resolvedPlaybackMs exact
[ ] no epsilon workaround
[ ] B3 re-verified
[ ] unavailable matrix exact
[ ] not_ready usage narrow and exact
[ ] type_mismatch matrix exact
[ ] unsafe_resource matrix exact
[ ] deterministic failure precedence exact
[ ] abort precedence exact
[ ] object URL revoke failure ownership exact
[ ] LIVE_PREVIEW synchronized
[ ] SCENE_RENDERER provider docs synchronized
[ ] SECURITY synchronized
[ ] PRODUCT_SPEC synchronized
[ ] Phase 4 plan synchronized
[ ] Task 4 instruction synchronized
[ ] CURRENT_STATE synchronized
[ ] no implementation/test/manifest/lockfile changes
[ ] no external dependencies
[ ] Task 4 remains incomplete
[ ] Task 5 not started
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

List changed documentation files.

## Preflight

Confirm B1–B3 were independently re-verified.

## Image Allowlist

Report exact accepted MIME values and explicit SVG/non-allowlisted behavior.

## Video Allowlist

Report exact accepted container MIME values and browser decode/codec policy.

## Font Allowlist

Report exact formats/MIME values and allowed source categories.

## Video Source-Time Normalization

Report exact:

```text
loop=false
loop=true
endpoint
above-duration
fractional
invalid-duration
resolvedPlaybackMs
```

behavior.

## Provider Failure Matrix

Report mapping for:

- missing mapping,
- disposed session,
- unsupported MIME/type,
- size/dimension/duration/FPS limit,
- unsafe origin/source,
- decode/load hard failure,
- not-ready external handle,
- object URL creation,
- object URL revoke,
- cancellation.

## Frozen Contracts

Confirm Scene Graph 1.1 and all Phase 3 public TypeScript contracts remain
unchanged.

## Code / Dependencies

State exactly:

```text
No production code, tests, dependencies, manifests, lockfiles or migrations were changed.
```

## Documentation Status

Report:

- LIVE_PREVIEW update,
- SCENE_RENDERER provider documentation update,
- SECURITY update,
- PRODUCT_SPEC update,
- Phase 4 plan update,
- Task 4 instruction update,
- CURRENT_STATE update.

## Gates

Report documentation gate results.

## Known Issues

List any remaining implementation-blocking Task 4 ambiguity.

## Final Decision

Use exactly one:

**Phase 4 Task 4 documentation blockers fixed. Re-run Phase 4 Task 4.**

or:

**Phase 4 Task 4 documentation blockers remain unresolved. Do not re-run Task 4 yet.**

Do not begin Task 4 implementation automatically.

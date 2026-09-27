# Codex Task — Phase 5 Task 3 Catalog Font Resource Identity Mapping Fix

## Context

Phase 5 Task 2 is:

```text
COMPLETE AND LIVE-CERTIFIED
```

Phase 5 Task 3 is currently:

```text
IMPLEMENTED, LIVE CERTIFICATION FAILED/PENDING
```

Task 4 remains:

```text
NOT STARTED
```

The user-host pinned Docker/Chromium live smoke now reaches the second fixture
and fails during `initialize_fixture` with:

```text
code  = browser_resource_failure
stage = browser_resource
```

The previous `static-core` alpha/sentinel failure has been corrected. The new
failure occurs after `static-core` has initialized/rendered/repeated/disposed
successfully and when the `text-font` fixture is initialized.

This task fixes ONLY the catalog-font resource identity mapping gap.

Do not redesign Phase 5.
Do not change the font bytes.
Do not change the text-font fixture to avoid the runtime font-selection path.
Do not start Task 4.

---

# 1. Confirmed root cause

The current `text-font` fixture intentionally has a runtime font selection:

```json
{
  "source": "catalog",
  "fontId": "font-phase5-v1",
  "version": "1.0.0"
}
```

Canonical Template Engine resolution therefore produces a resolved font
identity of the catalog variant:

```text
{
  source: "catalog",
  fontId,
  version
}
```

The Browser Preview resource session keys font mappings by the exact font
identity supplied to `prepareFont()`.

Current Browser Bridge Task-3 initialization maps the supplied WOFF2 bytes only
under the template-dependency identity:

```text
{
  source: "templateDependency",
  dependencyId,
  resourceId,
  version
}
```

It does NOT register the corresponding runtime catalog identity.

Therefore the controller/render path later requests:

```text
prepareFont({
  source: "catalog",
  fontId: "font-phase5-v1",
  version: "1.0.0"
})
```

but the resource session has no entry under that exact key and returns the
existing unavailable/resource failure, which is mapped to:

```text
browser_resource_failure / browser_resource
```

This is a Browser Bridge fixture/resource mapping bug.

The deterministic WOFF2 itself is not yet proven faulty by this failure.

---

# 2. Canonical contracts that MUST remain unchanged

Do NOT change:

```text
RuntimeFontSelectionV1
ResolvedFontRefV1
Scene Renderer prepareFont identity
Browser Preview fontKey semantics
resource-session exact identity matching
font manifest
font SHA
font byteLength
font family
font descriptors
font coverage proof
text-font text
text-font runtime selection
```

The exact font family remains:

```text
AppPromoPhase5ValidationV1
```

The exact live readiness call remains:

```ts
document.fonts.check(
  'normal 400 16px "AppPromoPhase5ValidationV1"',
  "Phase5 AaZz 0123456789"
)
```

Do not replace catalog selection with fallback/template dependency merely to
make the test pass.

---

# 3. Required Browser Bridge behavior

When a selected resource manifest entry has:

```text
kind = font
```

the Browser Bridge must register that verified WOFF2 under every exact font
identity used by the active fixture that legitimately refers to that supplied
resource.

For Task 3 this includes:

## A. Existing template dependency identity

Keep the existing mapping:

```text
{
  source: "templateDependency",
  dependencyId: dependency.dependencyId,
  resourceId: dependency.resourceId,
  version: dependency.version
}
```

for matching `template.dependencies` entries with:

```text
type = "font"
dependency.resourceId == entry.resourceId
```

## B. Runtime catalog font identity

Additionally map matching runtime font selections:

```text
runtime.fontSelections[*]
```

where:

```text
selection.source == "catalog"
selection.fontId == entry.resourceId
```

using the exact public identity shape:

```text
{
  source: "catalog",
  fontId: selection.fontId,
  version: selection.version
}
```

The source bytes for the mapping remain exactly the same verified supplied
WOFF2 bytes represented as:

```text
{
  kind: "local_font",
  blob: Blob(..., { type: "font/woff2" }),
  format: "woff2",
  cssFamily: "AppPromoPhase5ValidationV1"
}
```

Do not add URL/file/path authority.

---

# 4. Do not invent projectCustom mapping

The exact-six Task-3 fixture set does NOT require a project-custom font.

Do NOT guess a new resource-to-projectCustom association.

Do NOT map:

```text
source = "projectCustom"
```

unless an ACTIVE canonical contract already defines an exact association from a
Task-3 manifest resource to its `fontId`/`assetId`.

For this surgical fix:

```text
templateDependency + catalog
```

are sufficient.

If current public contracts unexpectedly require projectCustom for the existing
text-font fixture:

```text
STOP
report exact contradiction
do not invent mapping semantics
```

---

# 5. Duplicate mapping safety

The bridge must remain deterministic if more than one FontInput selects the same
catalog font identity.

Do not call `setFontMapping()` repeatedly for an identical exact identity if the
resource session rejects duplicate mapping or would create ambiguous ownership.

Use a private deterministic deduplication mechanism based on the exact identity
fields, for example an internal canonical key.

Requirements:

```text
same exact catalog identity -> one registration
different exact version -> distinct identity
templateDependency identity remains distinct from catalog identity
```

Do not weaken resource-session duplicate protections.

---

# 6. Mapping count semantics

The existing:

```text
mappings === 0
→ "Font resource has no fixture mapping."
```

guard must continue to mean:

> the supplied font resource is not referenced by any legitimate font identity
> for the active fixture.

After this fix, `mappings` must count successful unique mappings from both:

```text
matching template dependencies
matching runtime catalog font selections
```

Do not count rejected/duplicate attempts as successful mappings.

---

# 7. Font loading/readiness still belongs to existing resource path

Do NOT directly instantiate `FontFace` in Browser Bridge as a workaround.

The path must remain:

```text
Browser Bridge mapping
→ Browser Preview resource session
→ resourceProvider.prepareFont()
→ createDocumentBrowserResourceEnvironmentV1.loadFont()
→ FontFace
→ load
→ document.fonts.add
→ resource/session ownership
```

The existing Browser Preview environment already owns browser font preparation.

Do not create a parallel font loader.

---

# 8. Exact descriptors / family

Do not change the checked-in font manifest:

```text
family  = AppPromoPhase5ValidationV1
style   = normal
weight  = 400
stretch = normal
```

The current Browser Preview `local_font` public source only carries:

```text
blob
format
cssFamily
```

Do not widen that public source contract in this task.

The current validation family/default loaded-face behavior must be verified
through the existing exact readiness check after controller readiness.

If catalog identity mapping succeeds but the exact readiness check later fails:

```text
STOP
report that as the next real live failure
do not silently alter descriptors/family/check string
```

---

# 9. Files expected to change

Primary expected source:

```text
apps/web/app/dev/image-output-validation/browser-bridge.ts
```

Tests as required:

```text
apps/web/app/dev/image-output-validation/browser-bridge.test.ts
scripts/image-validation/test/task3-live-smoke.test.mjs
```

or the smallest existing focused test location that can prove exact catalog
identity registration without starting Docker.

Only update:

```text
scripts/image-validation/source-files.json
```

if a newly-created source/test-support file genuinely requires projection.
Prefer no new file.

Documentation status may remain unchanged because Task 3 is still live
certification pending until the user-host test passes.

---

# 10. Do NOT change deterministic Task-3 identities

This fix changes Browser Bridge code only.

Therefore the following MUST remain unchanged:

```text
resourceManifestSha256 =
e549cd631119e377308910021a80b6e023dcd83b3b5a2ca41c25435b8e64eede

fixtureRegistrySha256 =
4383aee8065d95d26e85d2bbb4ad30cc9a89ea2d7259e23633a909d622ed4970

profileFingerprintSha256 =
726837e5b87a94acb94357ef82efd39932c9985732a95237b069862bdd6b2acf

activeProfileId =
linux-x64-726837e5b87a
```

Also unchanged:

```text
environmentBootstrapSha256 =
62103af4a9e2bc21ae38fd1d1b447ad5a69a7cbb3466da899bbb919fbbf7b3c4
```

If any resource/fixture/profile identity changes:

```text
STOP
report the unexpected mutation
```

---

# 11. Focused regression tests

Add a focused test proving the exact bug.

At minimum prove:

1. A fixture/resource setup with:

```text
font manifest resourceId = font-phase5-v1

runtime.fontSelections["validation-font"] = {
  source: "catalog",
  fontId: "font-phase5-v1",
  version: "1.0.0"
}
```

causes Browser Bridge initialization to register the exact catalog identity.

2. The exact catalog identity requested by renderer/resource provider can be
prepared successfully through the session.

3. Template-dependency mapping remains supported.

4. An unrelated catalog selection MUST NOT be bound to the supplied font bytes.

5. Duplicate identical runtime catalog selections do not create ambiguous or
duplicate ownership.

6. The existing missing/extra resource rejection remains intact.

Prefer behavior tests over source-string tests.

Do not mock away the identity-key comparison that caused the bug.

---

# 12. Diagnostic preservation

The canonical bridge failure code/stage remain:

```text
browser_resource_failure
browser_resource
```

Do not alter the failure taxonomy.

A private test helper MAY preserve a safe bridge error message for easier live
diagnosis, but this is optional.

Do NOT expose:

```text
absolute paths
raw resource bytes
stack traces
container internals
```

through the Browser Bridge response.

---

# 13. Repository gates

Run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm image:validate:test
pnpm test
pnpm build
pnpm security:secrets
```

Also run:

```text
Scene Renderer canonical visual regression
dependency audit
git diff --check
```

No skipped failures.

---

# 14. Dependencies

Required:

```text
package.json unchanged
pnpm-lock.yaml unchanged
no new dependency
```

---

# 15. User-host live revalidation

Codex Docker sandbox is not authoritative.

After static gates pass, the user will run from normal Windows PowerShell:

```powershell
cd C:\Users\pc\Desktop\app-promo-platform

pnpm image:validate:prepare
Write-Host "PREPARE_EXIT=$LASTEXITCODE"
if ($LASTEXITCODE -ne 0) { throw "prepare failed" }

pnpm image:validate:profile-probe -- --json
Write-Host "PROBE_EXIT=$LASTEXITCODE"
if ($LASTEXITCODE -ne 0) { throw "profile-probe failed" }

$env:APP_PROMO_TASK3_LIVE_SMOKE = '1'

node .\node_modules\vitest\vitest.mjs run .\scripts\image-validation\test\task3-live-smoke.test.mjs

$task3Exit = $LASTEXITCODE

Remove-Item Env:APP_PROMO_TASK3_LIVE_SMOKE -ErrorAction SilentlyContinue

Write-Host "TASK3_LIVE_EXIT=$task3Exit"
```

Do not mark live certification passed unless:

```text
TASK3_LIVE_EXIT=0
```

---

# 16. What the successful live run must prove

The successful live smoke must still prove all existing Task-3 gates:

```text
static-core@0
text-font@0
media-device@0
group-responsive@0
animated@0
animated@500
animated@1000
transition@500
```

and:

```text
fontCheck = true
fontFaceLoaded = true

static sentinels exact

static-core repeated PNG/RGBA deterministic
media-device repeated PNG/RGBA deterministic

quiescentDisposals = 6
externalRequests = 0
```

Do not weaken any assertion to obtain success.

---

# 17. If another live failure appears

If catalog font mapping is corrected and live smoke advances but fails later:

```text
Phase 5 Task 3 remains live-certification pending
```

Return:

```text
exact failure code
exact failure stage
observable fixture/time if available
sanitized container stderr
```

Do NOT broaden this task into unrelated image/device/animation fixes.

Do NOT start Task 4.

---

# 18. Cleanup verification

After user-host live run:

```powershell
docker ps -a --filter "name=app-promo-image-validation" --format "{{.ID}} {{.Names}} {{.Status}}"

docker image ls --filter "reference=app-promo-image-validation:*" --format "{{.ID}} {{.Repository}}:{{.Tag}}"

Get-ChildItem "$env:TEMP\app-promo-image-validation" -Force -ErrorAction SilentlyContinue
```

Expected:

```text
empty
empty
empty
```

---

# 19. Scope audit

Do NOT implement:

```text
Task 4 goldens
Golden Manifest
validate/update/inspect public commands
golden writer
artifact writer
rollback
Task 5
Template Studio
production render/export
database
migrations
```

Do NOT change:

```text
Scene Renderer semantics
Template Engine semantics
Template Schema semantics
Browser Preview resource-session key semantics
```

---

# 20. Status rules

Before successful user-host live smoke:

```text
Phase 5 Task 3 — IMPLEMENTED, LIVE CERTIFICATION PENDING
Task 4 — NOT STARTED
```

After all eight tuples and cleanup pass:

```text
Phase 5 Task 3 — COMPLETE AND LIVE-CERTIFIED
Task 4 — NOT STARTED
```

Do not mark Phase 5 complete automatically.

---

# 21. Completion Report

Report exactly:

## Files Changed

## Root Cause

State explicitly that the Browser Bridge registered the WOFF2 only under a
`templateDependency` identity while `text-font` resolves its active runtime
font as the `catalog` identity, causing exact-key resource lookup to return
unavailable.

## Catalog Mapping Fix

Report exact identity/association used.

## Template Dependency Regression

Confirm existing template-dependency mapping still works.

## Duplicate Identity Handling

Explain deterministic deduplication.

## Frozen Hashes

Report and confirm unchanged:

```text
resourceManifestSha256
fixtureRegistrySha256
profileFingerprintSha256
activeProfileId
environmentBootstrapSha256
```

## Focused Tests

## Repository Gates

## Dependencies

Must state:

```text
package.json unchanged
pnpm-lock.yaml unchanged
no new dependency
```

## Live Validation

If Codex cannot execute user Docker:

```text
LIVE USER-HOST VALIDATION REQUIRED
```

## Cleanup Verification

## Scope Audit

## Task 3 Certification

Before user-host pass:

```text
Phase 5 Task 3 — IMPLEMENTED, LIVE CERTIFICATION PENDING
Do not start Task 4.
```

After user-host pass:

```text
Phase 5 Task 3 — COMPLETE AND LIVE-CERTIFIED
Task 4 — NOT STARTED
```

## Final Decision

Use exactly one:

**Phase 5 Task 3 catalog-font identity mapping fix is complete; user-host live certification is pending. Do not start Task 4.**

or

**Phase 5 Task 3 is complete and live-certified. Review this report before starting Task 4.**

or

**Phase 5 Task 3 remains incomplete. Do not start Task 4.**

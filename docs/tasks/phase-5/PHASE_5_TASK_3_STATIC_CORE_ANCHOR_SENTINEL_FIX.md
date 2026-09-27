# Codex Task — Phase 5 Task 3 Static-Core Anchor/Sentinel Geometry Fix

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

The real user-host Docker/Chromium smoke reached the Browser Bridge and failed
during the first real pixel assertion with:

```text
code  = alpha_mismatch
stage = pixel_compare
```

The container stderr proved that the failure came from Browser Bridge
`assertAlphaSentinelsV1()` during `render_frame`.

Cleanup after the failed live run passed:

```text
no owned container remained
no run-unique image remained
no host run root remained
```

This task fixes ONLY the static-core fixture geometry bug.

Do not redesign Phase 5.
Do not change renderer semantics.
Do not change the canonical sentinel coordinates/values.
Do not start Task 4.

---

# 1. Confirmed root cause

The canonical Template Schema transform semantics are:

```text
transform.x / transform.y
=
the layer ANCHOR position in parent coordinates
```

They are NOT top-left coordinates.

Canonical omitted transform defaults are:

```text
anchorX = 0.5
anchorY = 0.5
```

The current Task-3 generator creates the static-core shapes as:

```text
partial:
  transform:
    x: 8
    y: 0
    width: 8
    height: 8
  opacity: 128/255

opaque:
  transform:
    x: 16
    y: 0
    width: 8
    height: 8
```

while omitting `anchorX`/`anchorY`.

Therefore the normalized transforms are center-anchored.

For the partial shape:

```text
anchor = (0.5, 0.5)
anchor pixels = (4,4)

world bounds approximately:
x = 4..12
y = -4..4
```

For the opaque shape:

```text
world bounds approximately:
x = 12..20
y = -4..4
```

The frozen sentinel points:

```text
partial = (12,4)
opaque  = (20,4)
```

therefore lie on/outside the boundary rather than strictly inside the intended
constant-color regions.

This contradicts the canonical Phase-5 requirement that sentinel coordinates be
strictly inside axis-aligned constant-color regions away from antialiased edges.

The renderer is behaving according to canonical anchor semantics.

The fixture is wrong.

---

# 2. Canonical sentinels MUST NOT change

Retain EXACTLY:

```text
transparent:
  x=4
  y=4
  RGBA=[0,0,0,0]

partial:
  x=12
  y=4
  RGBA=[255,0,0,128]

opaque:
  x=20
  y=4
  RGBA=[0,255,0,255]
```

Do NOT change:

```text
sentinel coordinates
expected RGBA values
Browser Bridge sentinel assertion
failure code alpha_mismatch
failure stage pixel_compare
```

---

# 3. Minimal geometry correction

Correct `static-core` by making the two intended sentinel rectangles explicitly
top-left anchored.

Use EXACTLY:

```text
partial:
  transform:
    x: 8
    y: 0
    width: 8
    height: 8
    anchorX: 0
    anchorY: 0

opaque:
  transform:
    x: 16
    y: 0
    width: 8
    height: 8
    anchorX: 0
    anchorY: 0
```

Keep:

```text
partial opacity = 128 / 255
partial fill    = #FF0000

opaque opacity  = default/exact 1
opaque fill     = #00FF00
```

With top-left anchors:

```text
partial region:
x in [8,16)
y in [0,8)

opaque region:
x in [16,24)
y in [0,8)
```

Thus:

```text
(12,4)
```

is strictly inside partial red,

and:

```text
(20,4)
```

is strictly inside opaque green.

`(4,4)` remains outside both and transparent.

Do not enlarge the shapes merely to hide the bug.

Do not move sentinel points.

---

# 4. Files expected to change

At minimum inspect/update:

```text
scripts/image-validation/generate-task3-catalog.mjs
test/image-output-validation/fixtures/static-core.template.json
test/image-output-validation/fixtures/registry.json
test/image-output-validation/profiles.json
scripts/image-validation/test/task3-catalog.test.mjs
scripts/image-validation/test/task3-live-smoke.test.mjs
```

Other deterministic generated catalog files may change ONLY if the existing
generator necessarily rewrites canonical formatting.

Do NOT change:

```text
resource binaries
resource manifest semantics
font resource
image resource
device resource
Browser Bridge sentinel semantics
Scene Renderer
Template Engine
Template Schema
Playwright/Docker environment
package.json
pnpm-lock.yaml
```

unless a direct unexpected regression is found.

---

# 5. Generator remains authoritative

Do not hand-edit only the committed fixture JSON.

The repository-owned generator must itself emit the corrected explicit anchors.

Then regenerate Task-3 catalog outputs through the existing reviewed generation
workflow.

This is important so future regeneration cannot reintroduce the bug.

---

# 6. Expected hash consequences

Because:

```text
static-core.template.json
```

changes, its raw:

```text
templateSha256
```

MUST change.

Therefore:

```text
fixtures/registry.json
```

changes, so:

```text
fixtureRegistrySha256
```

MUST change.

Because the final profile identity binds:

```text
fixtureRegistrySha256
```

the following MUST also be recomputed:

```text
profileFingerprintSha256
activeProfileId
```

Do NOT preserve the previous profile ID/hash artificially.

Do NOT hand-edit the new hashes.

Use the existing canonical generator/hash/profile algorithm.

Expected unchanged identity:

```text
resourceManifestSha256
environmentBootstrapSha256
Task-2 environment attestation fields
```

If `resourceManifestSha256` changes:

```text
STOP and report why
```

because this geometry fix does not alter resources.

---

# 7. Do not treat old Task-3 hashes as frozen after this fix

The following prior values become HISTORICAL once the fixture definition is
corrected:

```text
old fixtureRegistrySha256 =
fab0224a275cc37e3c6529ebc774da3f4cda0c435b2caf07b4931611108dafbd

old activeProfileId =
linux-x64-7d0689804a36

old profileFingerprintSha256 =
7d0689804a36384477a93df9b56dcbe3b728a83d6466d51133d52d9f3089a836
```

Do not assert these old values in tests after regeneration.

Update tests to exact newly-generated deterministic values.

The resource manifest hash should remain:

```text
e549cd631119e377308910021a80b6e023dcd83b3b5a2ca41c25435b8e64eede
```

unless a real unrelated change is detected.

---

# 8. Strengthen static fixture regression test

The existing focused static fixture test currently asserts the transform
position/size but failed to account for normalized anchor defaults.

Update it so it explicitly proves:

```text
partial.anchorX == 0
partial.anchorY == 0

opaque.anchorX == 0
opaque.anchorY == 0
```

or, if the committed JSON is parsed/normalized through Template Schema first,
prove the normalized transforms have those exact values.

Also mathematically/assertively prove the three frozen sentinel points are:

```text
transparent outside both painted rectangles

partial strictly inside partial rectangle
opaque strictly inside opaque rectangle
```

Do not use a test that merely duplicates the same mistaken x/y assumption.

---

# 9. Browser Bridge MUST remain unchanged unless diagnostics only

The Browser Bridge currently correctly applies the frozen sentinel check to
both:

```text
preEncode
decoded
```

Do NOT weaken or remove this.

Do NOT:

```text
skip sentinel checks
check only preEncode
check only decoded
round/normalize unexpected alpha
accept 127 instead of 128
move the check to Task-4 golden comparison
```

If a diagnostic enhancement is desired, it may safely include the failing
coordinate and actual RGBA in the private error detail/message, but:

```text
code/stage must remain unchanged
no sensitive data
no absolute paths
```

Such diagnostic enhancement is optional and must not broaden public API.

---

# 10. Partial alpha exactness

Keep:

```text
opacity = 128 / 255
```

The intended Canvas result at a fully covered red pixel is exactly:

```text
[255,0,0,128]
```

under the pinned Phase-5 profile.

Do not change opacity to an ad-hoc decimal approximation.

If after correcting geometry the actual fully-covered pixel is NOT
`[255,0,0,128]`:

```text
STOP
report actual preEncode and decoded RGBA
do not silently change canonical alpha expectation
```

---

# 11. Static geometry must not overlap

Ensure the two painted rectangles do not overlap at the chosen sentinel
locations.

Required:

```text
partial:
  [8,16) × [0,8)

opaque:
  [16,24) × [0,8)
```

The sentinels are interior:

```text
partial:
  8 < 12 < 16
  0 < 4 < 8

opaque:
  16 < 20 < 24
  0 < 4 < 8
```

The transparent sentinel:

```text
(4,4)
```

is outside both.

---

# 12. Focused tests

Run/update:

```text
pnpm image:validate:test
```

At minimum prove:

```text
static-core parses
static-core compiles
static-core resolves at time 0
normalized anchors are explicit 0/0
sentinel geometry is mathematically interior/exterior as required
fixture registry raw SHA is current
fixtureRegistrySha256 is current
profile fingerprint/profileId are current
resourceManifestSha256 unchanged
```

All existing Task-2/Task-3 focused tests must remain green.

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

Also:

```text
Scene Renderer canonical visual regression
dependency audit
git diff --check
```

No skipped failure.

---

# 14. User-host live revalidation

After static gates pass, use the REAL user Windows PowerShell + Docker Desktop
environment.

Run:

```powershell
pnpm image:validate:prepare
if ($LASTEXITCODE -ne 0) { throw "prepare failed" }

pnpm image:validate:profile-probe -- --json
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

# 15. If another real live failure appears

If corrected static-core passes but the live smoke fails later on another tuple:

```text
Task 3 remains live-certification pending
```

Report:

```text
exact next tuple if observable
exact failure code
exact failure stage
container stderr
```

Do NOT start Task 4.

Do NOT broaden this fix automatically to unrelated behavior.

---

# 16. Cleanup verification

After live run verify:

```powershell
docker ps -a --filter "name=app-promo-image-validation" --format "{{.ID}} {{.Names}} {{.Status}}"

docker image ls --filter "reference=app-promo-image-validation:*" --format "{{.ID}} {{.Repository}}:{{.Tag}}"

Get-ChildItem "$env:TEMP\app-promo-image-validation" -Force -ErrorAction SilentlyContinue
```

All must be empty.

---

# 17. Dependencies

Required:

```text
package.json unchanged
pnpm-lock.yaml unchanged
no new dependency
```

---

# 18. Documentation/status

Until the corrected user-host live smoke passes:

```text
Phase 5 Task 3 — IMPLEMENTED, LIVE CERTIFICATION PENDING
Task 4 — NOT STARTED
```

If user-host live smoke passes all eight tuples and cleanup passes:

```text
Phase 5 Task 3 — COMPLETE AND LIVE-CERTIFIED
Task 4 — NOT STARTED
```

Do not mark Phase 5 complete.

Do not start Task 4 automatically.

---

# 19. Scope audit

Do NOT implement:

```text
Task 4 goldens
Golden Manifest
validate/update/inspect public commands
artifact writer
golden writer
rollback
Task 5
Template Studio
production export/render
database
migrations
```

---

# 20. Completion Report

Report exactly:

## Files Changed

## Root Cause

State explicitly:

```text
The fixture treated transform x/y as top-left coordinates, but Template Schema
defines x/y as anchor coordinates and omitted anchorX/anchorY normalize to
0.5/0.5.
```

## Static-Core Geometry

Report final exact transforms and prove each sentinel is strictly
inside/outside as required.

## Hash Regeneration

Report:

```text
old/new static-core templateSha256
old/new fixtureRegistrySha256
old/new profileFingerprintSha256
old/new activeProfileId
resourceManifestSha256
```

Confirm resource hash is unchanged.

## Focused Tests

## Repository Gates

## Live Validation

If Codex cannot use user Docker:

```text
LIVE USER-HOST VALIDATION REQUIRED
```

## Live Sentinel Proof

After user-host run report actual:

```text
transparent
partial
opaque
```

values if available through successful smoke result/diagnostics.

## Cleanup Verification

## Dependencies

Must state:

```text
package.json unchanged
pnpm-lock.yaml unchanged
no new dependency
```

## Scope Audit

## Task 3 Certification

Before live pass:

```text
Phase 5 Task 3 — IMPLEMENTED, LIVE CERTIFICATION PENDING
Do not start Task 4.
```

After live pass:

```text
Phase 5 Task 3 — COMPLETE AND LIVE-CERTIFIED
Task 4 — NOT STARTED
```

## Final Decision

Use exactly one:

**Phase 5 Task 3 static-core anchor/sentinel fix is complete; user-host live certification is pending. Do not start Task 4.**

or

**Phase 5 Task 3 is complete and live-certified. Review this report before starting Task 4.**

or

**Phase 5 Task 3 remains incomplete. Do not start Task 4.**

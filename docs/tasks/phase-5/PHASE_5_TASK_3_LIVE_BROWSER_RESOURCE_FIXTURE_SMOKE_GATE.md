# Codex Task — Phase 5 Task 3 Live Browser Resource/Fixture Smoke Gate

## Context

Phase 5 Task 2 is:

```text
COMPLETE AND LIVE-CERTIFIED
```

Phase 5 Task 3 implementation exists and its static/focused gates currently pass:

```text
pnpm image:validate:prepare                         PASS / exit 0
pnpm image:validate:profile-probe -- --json        PASS / exit 0
pnpm image:validate:test                            PASS / 9 files / 50 tests
container cleanup                                   PASS
run-unique image cleanup                            PASS
host run-root cleanup                               PASS
```

The live Task-2 environment remains unchanged:

```text
platform                  linux
arch                      x64
Playwright                1.63.0
Chromium                  153.0.8010.12
chromiumExecutableSha256  8c599d43aec53f2460a31ae2f4af6bd863f8258b34ff519564bc5d4726bfaa1e
Node                      v24.20.0
locale                    en-US
timezone                  UTC
deviceScaleFactor         1
rasterContractId          pw-1.63.0-noble-amd64-v1
osIdentity                sha256:b38fdf08b70a6b7b9092dbb3bde51411a61cc10d234bc5f4d75d592e9def6bef
```

Task 3 currently remains:

```text
IMPLEMENTED, LIVE CERTIFICATION PENDING
```

Task 4 is:

```text
NOT STARTED
```

---

# 1. Verified gap

The current Task-3 focused suite verifies:

```text
resource manifest
fixture registry
raw resource integrity
TemplateV1 validation
runtime-context validation
Template Engine compilation
Scene Graph resolution
profile/hash binding
Stage-A helpers
```

but the current Task-3 test explicitly describes its main integration path as:

```text
"complete pre-browser catalog and public-contract preflight"
```

It does NOT prove that the exact Task-3 resources and all six fixtures execute
through the real pinned Linux Chromium/browser resource path.

The live user-host run has therefore NOT yet proved:

```text
font-phase5-v1
  → verified WOFF2 bytes
  → FontFace.load()
  → document.fonts.add()
  → document.fonts.ready
  → exact document.fonts.check()
  → existing resource-session mapping

image-phase5-v1
  → verified PNG bytes
  → same-realm decode
  → intrinsic-size validation
  → PreparedImageV1
  → existing image mapping

device-phase5-v1
  → verified frame PNG
  → PreparedImageV1
  → exact PreparedDeviceScreenGeometryV1
  → PreparedDeviceAssetV1
  → existing device mapping

exact six fixtures
  → Browser Bridge
  → existing Browser Live Preview controller
  → real Canvas render
  → requested capture time(s)
  → resource finalization
  → quiescence
```

This task closes ONLY that missing live gate.

Do not redesign Task 3.

---

# 2. Evidence already accepted — do not reopen

The following are already accepted unless this task finds a direct contradiction:

```text
resourceManifestSha256 =
e549cd631119e377308910021a80b6e023dcd83b3b5a2ca41c25435b8e64eede

fixtureRegistrySha256 =
fab0224a275cc37e3c6529ebc774da3f4cda0c435b2caf07b4931611108dafbd

activeProfileId =
linux-x64-7d0689804a36

profileFingerprintSha256 =
7d0689804a36384477a93df9b56dcbe3b728a83d6466d51133d52d9f3089a836
```

The font coverage proof is NOT a placeholder.

It is constructed as:

```text
reviewed-cmap:
<actual font SHA>
:
<actual requiredCodePoints SHA>
```

The current catalog code enforces exact equality.

Do NOT replace the existing font/resource/fixture/profile catalog unless a real
bug is discovered.

---

# 3. Mandatory preflight

Before changing code, inspect:

```text
AGENTS.md
docs/plans/CURRENT_STATE.md
docs/index.md

docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md

docs/tasks/phase-5/PHASE_5_TASK_3_DETERMINISTIC_RESOURCES_EXACT_SIX_FIXTURES_FINAL_PROFILE.md

scripts/image-validation/cli.mjs
scripts/image-validation/host.mjs
scripts/image-validation/docker.mjs
scripts/image-validation/runtime.mjs
scripts/image-validation/runtime-control.mjs
scripts/image-validation/context.mjs
scripts/image-validation/catalog.mjs

apps/web/app/dev/image-output-validation/browser-bridge.ts

scripts/image-validation/test/task3-catalog.test.mjs
```

Also inspect the actual current public APIs used by the Browser Bridge.

---

# 4. HARD STOP — canonical command matrix must not change

The ACTIVE V1 command matrix remains exactly:

```text
prepare
profile-probe
validate
update
inspect
```

Do NOT add a sixth production/public command such as:

```text
task3-smoke
resource-smoke
fixture-smoke
browser-smoke
```

Do NOT add a new root package script solely to expose this gate.

Do NOT reinterpret:

```text
prepare
profile-probe
```

as Task-3 fixture-rendering commands.

Do NOT implement Task-4 `validate` early.

The missing live gate must be implemented as a TEST-ONLY integration path using
existing private foundation and repository test infrastructure.

If the ACTIVE architecture makes a real pinned-browser Task-3 test impossible
without adding a sixth canonical command or starting Task 4:

```text
STOP
do not invent semantics
report the exact blocker
Task 3 remains live-certification pending
```

---

# 5. Test-only boundary

Any new orchestration for this task MUST be unreachable from normal application
runtime and normal production/public CLI behavior.

Allowed location examples:

```text
scripts/image-validation/test/**
scripts/image-validation/test-support/**
```

or an equivalent repository-private test-only location.

Do not export it as product API.

Do not expose it through Next production routes.

The already-private validation route remains gated by the existing Phase-5
validation-build policy.

---

# 6. Authoritative environment

The live smoke MUST execute in the same authoritative environment as Task 2:

```text
exact pinned Playwright derived image
linux/amd64
--network none
--read-only
fixed locale/timezone/DPR
same browser launch contract
same Next loopback server
same private Browser Bridge
same Canvas/controller stack
same resource-session implementation
same cleanup/quiescence foundation
```

Do NOT run the correctness smoke using:

```text
native Windows Chromium
system Chrome
un-pinned host browser
jsdom-only Canvas
mock FontFace as the final proof
mock ImageBitmap as the final proof
Node-only Template Engine output
```

Mocks may remain in unit tests, but they are not live certification.

---

# 7. Validation inputs must retain the frozen boundary

Task-3 resource/fixture/profile files are validation inputs, not unrestricted
source projection.

Do NOT weaken or bypass the canonical source/context isolation merely to make
the smoke easy.

The test-only live path must deliver the exact committed:

```text
profiles.json
resources/manifest.json
referenced resource/license files
fixtures/registry.json
referenced template/runtime files
```

through a safe exact-set mechanism compatible with the ACTIVE V1 filesystem /
context boundary.

Requirements:

```text
safe parent/final-leaf checks
no symlink/reparse following
exact relative paths
raw byteLength/SHA verification
no extra validation-input files
no direct real-repository runtime mount if ACTIVE V1 forbids it
```

If current Task-2 foundation lacks the private helper needed to project these
inputs safely, add only the minimal reusable private helper already implied by
the ACTIVE normal-command input contract.

Do NOT implement Task-4 command behavior.

---

# 8. Browser Bridge execution

The live smoke must invoke the actual installed:

```text
window.__APP_PROMO_IMAGE_VALIDATION_V1__
```

Browser Bridge.

Use existing bridge operations/contracts.

Do NOT bypass the bridge by importing Scene Renderer directly in Node.

The test must prove real browser execution.

---

# 9. Resource subset behavior

The Task-3 Browser Bridge change that selects only fixture-supplied resources
must be exercised live.

For each fixture:

```text
supplied resource IDs
==
registry entry resourceIds
plus exact device dependency handling already frozen
```

The smoke must fail for:

```text
missing supplied resource
unexpected supplied resource
duplicate supplied resource
manifest resource not resolvable
```

according to existing `browser_resource_failure` semantics.

Do not prepare all three resources opportunistically for every fixture.

---

# 10. Exact font live proof

For `text-font`, live Chromium must execute the exact resource preparation.

Prove:

```text
FontFace.load() succeeds
FontFace.status == loaded where current implementation checks it
document.fonts.add(face) succeeds
document.fonts.ready settles
```

Then EXACT:

```ts
document.fonts.check(
  'normal 400 16px "AppPromoPhase5ValidationV1"',
  "Phase5 AaZz 0123456789"
)
```

must be:

```text
true
```

before rendering.

The actual fixture render must use the existing mapped local font.

No fallback.

No system-font substitution.

Report the actual live result.

---

# 11. Exact image live proof

For `image-phase5-v1`, prove in the pinned browser realm:

```text
verified bytes
Blob(type="image/png")
same-realm decode
intrinsic dimensions exact
PreparedImageV1 construction
mapping succeeds
actual render succeeds
```

Do not use a Node PNG decoder as the final proof.

---

# 12. Exact device live proof

For `device-phase5-v1`, prove:

```text
device frame PNG verified/decoded
PreparedImageV1 constructed
PreparedDeviceAssetV1 constructed with exact frozen screen geometry
device mapping succeeds
image-phase5-v1 supplies deterministic screen content
actual device render succeeds
```

No video.

No audio.

---

# 13. Exact-six live execution matrix

The live smoke MUST execute all required tuples:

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

Exactly eight required render tuples.

No seventh fixture.

No extra canonical capture time.

---

# 14. Static alpha sentinels

For:

```text
static-core@0
```

the actual browser target/readback must prove:

```text
(4,4)   = [0,0,0,0]
(12,4)  = [255,0,0,128]
(20,4)  = [0,255,0,255]
```

The assertion must use real browser/canvas output.

Do NOT derive expected values from output itself.

Do NOT compare to a committed golden.

---

# 15. Output dimensions

For every live tuple assert the real capture dimensions equal the fixture
registry:

```text
static-core       64×64
text-font         320×80
media-device      256×256
group-responsive  256×256
animated          128×128
transition        128×128
```

Do not accept scaled/cropped fallback dimensions.

---

# 16. Timeline semantics

Live execution must include:

```text
animated@1000
```

and prove the exact endpoint remains valid through the real Browser Bridge /
controller path, not merely Template Engine resolution.

Live:

```text
transition@500
```

must render successfully while `500` remains inside the already-frozen
transition interval.

Do not alter fixture timing to make the smoke pass.

---

# 17. No golden oracle / no Task 4

This live smoke is NOT Task 4.

Do NOT:

```text
create golden PNGs
create Golden Manifest
compare against committed golden PNG
implement image:validate
implement image:validate:update
implement image:validate:inspect
write .actual/.expected/.diff PNGs
write Inspect Result V3
write .artifacts
implement update exchange/writeback
```

Allowed assertions are Task-3 semantic/capture invariants such as:

```text
render succeeds
dimensions
sceneGraphVersion
resource mapping
font readiness
alpha sentinels
requested tuple accepted
repeat capture deterministic if useful
cleanup/quiescence
```

---

# 18. Deterministic repeated capture

At minimum choose one resource-free fixture and one resource-backed fixture and
capture each twice in the SAME pinned live environment.

Require exact deterministic agreement at the strongest already-available
Task-3 in-memory level that does not introduce Task-4 golden ownership.

Preferred if current Bridge already returns this safely:

```text
actual PNG SHA equality
and/or decoded actual RGBA equality
```

Do not persist these bytes.

No repository write.

---

# 19. Quiescence / finalization

The live smoke must prove successful cleanup for transferred resources.

After final fixture:

```text
stop new work
dispose controller/session according to existing contract
wait for tracked asynchronous work
wait for transferred finalizer acknowledgements
reach resource quiescence
then close page
then context
then browser
then server
```

Preserve:

```text
RESOURCE_QUIESCENCE_TIMEOUT_MS = 15000
```

No double finalization.

No early bitmap close.

No FontFace deletion while borrowed.

---

# 20. Failure behavior tests

Add focused non-live tests for the new test-only driver/helper where useful.

At minimum cover:

```text
missing resource
extra resource
duplicate resource
browser bridge failure
font readiness false
dimension mismatch
sentinel mismatch
quiescence failure
```

Use existing failure code/stage taxonomy.

Do not create new production error codes unless ACTIVE V1 already requires
them.

---

# 21. Live invocation ergonomics

Do NOT create a new public npm script.

The completion report must provide one exact repository-test-runner invocation
that the user can execute from Windows PowerShell to run ONLY this live Task-3
integration gate.

Example SHAPE only:

```text
pnpm exec vitest run <exact-test-file> ...
```

Use the actual mechanism implemented by the repository.

If the live test requires an explicit opt-in environment variable to avoid
running Docker in every normal unit test:

```text
the variable must be TEST-ONLY
its only meaning is "execute already-defined Task-3 live integration test"
it must not change runtime semantics or expected values
```

Document the exact PowerShell invocation.

Do not make normal `pnpm image:validate:test` unexpectedly depend on Docker.

---

# 22. Cleanup verification

After live test success externally verify:

```powershell
docker ps -a --filter "name=app-promo-image-validation" --format "{{.ID}} {{.Names}} {{.Status}}"

docker image ls --filter "reference=app-promo-image-validation:*" --format "{{.ID}} {{.Repository}}:{{.Tag}}"

Get-ChildItem "$env:TEMP\app-promo-image-validation" -Force -ErrorAction SilentlyContinue
```

Expected:

```text
no owned container
no run-unique validation image
no new host run root
```

---

# 23. Protect the already-verified catalogs

Do not regenerate resources/fixtures/profile merely as a side effect of tests.

Live smoke is read-only with respect to:

```text
test/image-output-validation/profiles.json
test/image-output-validation/resources/**
test/image-output-validation/fixtures/**
```

Before and after live smoke, raw hashes must remain identical.

---

# 24. Dependencies

Expected:

```text
package.json unchanged
pnpm-lock.yaml unchanged
```

No new npm dependency.

Do not add:

```text
@playwright/test
sharp
canvas
font parser
puppeteer
```

Use already-pinned `playwright@1.63.0` and existing repository code.

---

# 25. Repository gates

After implementation run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm image:validate:test
pnpm test
pnpm build
pnpm security:secrets
```

Run:

```text
Scene Renderer canonical visual regression
dependency audit
git diff --check
```

No skipped failure.

---

# 26. User-host live gate

Codex sandbox Docker availability is NOT authoritative.

If Codex cannot access Docker:

```text
do not mark live certification passed
do not reinterpret sandbox failure as product failure
return exact user-host command
```

User-host must run:

```text
pnpm image:validate:prepare
pnpm image:validate:profile-probe -- --json
<exact Task-3 test-only live smoke invocation>
```

All must pass.

---

# 27. Status rules

Before user-host live smoke passes:

```text
Phase 5 Task 3 — IMPLEMENTED, LIVE CERTIFICATION PENDING
Task 4 — NOT STARTED
```

After user-host live smoke AND external cleanup verification pass:

```text
Phase 5 Task 3 — COMPLETE AND LIVE-CERTIFIED
Task 4 — NOT STARTED
```

Do not mark Phase 5 complete.

---

# 28. Scope

Do NOT implement:

```text
Task 4 golden oracle
Golden Manifest
validate/update/inspect public commands
safe golden writer
rollback
inspect artifacts
Task 5 CI
Template Studio
production render/export
database
migrations
```

---

# 29. Completion gate

This fix is implementation-complete only if:

```text
[ ] no sixth canonical/public command added
[ ] test-only live integration path exists
[ ] exact pinned Docker/Chromium environment reused
[ ] exact validation inputs safely delivered
[ ] actual Browser Bridge invoked
[ ] font live preparation/check exercised
[ ] image live preparation exercised
[ ] device live preparation exercised
[ ] all 8 required fixture/time tuples render
[ ] exact dimensions checked
[ ] static alpha sentinels checked from real browser pixels
[ ] animated exact endpoint 1000 checked live
[ ] transition@500 checked live
[ ] deterministic repeated capture checked
[ ] quiescence/finalizers checked
[ ] no golden/artifact write
[ ] catalogs unchanged by smoke
[ ] unit/focused tests pass
[ ] repository gates pass
```

Live certification additionally requires:

```text
[ ] user-host prepare exit 0
[ ] user-host profile-probe exit 0 unchanged
[ ] user-host Task-3 live smoke exit 0
[ ] no owned container remains
[ ] no run-unique image remains
[ ] no new host run root remains
```

---

# 30. Completion Report

Report exactly:

## Files Changed

## Preflight

Confirm no ACTIVE contract was changed and no sixth production command was
introduced.

## Root Cause

State that previous Task-3 tests ended at pre-browser catalog/public-contract
preflight and therefore did not prove real resource/browser execution.

## Test-Only Live Driver

Describe exactly how the live integration gate reaches the pinned container and
Browser Bridge without exposing a new public command.

## Live Matrix

Report all eight required tuples and result.

## Font Live Proof

Report exact `document.fonts.check()` result.

## Image Live Proof

Report intrinsic size/preparation/render result.

## Device Live Proof

Report exact geometry/mapping/render result.

## Alpha Sentinel Proof

Report three actual RGBA values.

## Determinism

Report which two fixtures were repeated and exact equality proof used.

## Quiescence

Report transferred-finalizer acknowledgements and successful resource
quiescence.

## Focused Tests

Report exact counts.

## Repository Gates

Report all required gates.

## Dependencies

Must state:

```text
package.json unchanged
pnpm-lock.yaml unchanged
no new dependency
```

## Live User-Host Command

Provide the exact PowerShell command/invocation for the test-only live gate.

## Live Validation Status

If Codex cannot run user Docker:

```text
LIVE USER-HOST VALIDATION REQUIRED
```

## Cleanup Verification

## Scope Audit

Confirm Task 4/5 and production scope were not entered.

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

**Phase 5 Task 3 live browser/resource smoke implementation is complete; user-host live certification is pending. Do not start Task 4.**

or

**Phase 5 Task 3 is complete and live-certified. Review this report before starting Task 4.**

or

**Phase 5 Task 3 remains incomplete. Do not start Task 4.**

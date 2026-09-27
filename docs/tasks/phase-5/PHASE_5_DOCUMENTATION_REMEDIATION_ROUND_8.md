# Codex Task — Phase 5 Documentation Remediation Round 8
## Resolve B1, H1, M1–M2 and Remove the Remaining Bootstrap / Prepare / Inspect Ambiguities

Fresh independent review result:

```text
Blocker: 1
High:    1
Medium:  2
Low:     0
```

Implementation gate remains:

```text
CLOSED
```

This task resolves ALL four fresh findings together.

This is DOCUMENTATION ONLY.

Do NOT begin Phase 5 implementation.

Do NOT add Playwright.

Do NOT add scripts, fixtures, resources, profiles, manifests, goldens or CI
changes.

Do NOT modify `.gitignore`, package manifests, lockfile, production source,
tests, database or migrations.

After this remediation, re-run:

```text
docs/plans/PHASE_5_DOCUMENTATION_REVIEW.md
```

from the beginning.

Implementation may begin only if the fresh independent review returns:

```text
Blocker: 0
High:    0
Medium:  0
Low:     0
```

---

# 1. Primary-Source Verification

Before editing, independently verify the relevant current primary documentation.

Required:

```text
Docker run / --cidfile / labels / name:
https://docs.docker.com/reference/cli/docker/container/run/

Docker image inspect:
https://docs.docker.com/reference/cli/docker/image/inspect/

Docker container inspect:
https://docs.docker.com/reference/cli/docker/container/inspect/

Docker inspect formatting:
https://docs.docker.com/reference/cli/docker/inspect/

Playwright BrowserType:
https://playwright.dev/docs/api/class-browsertype

Playwright Browser:
https://playwright.dev/docs/api/class-browser
```

Use primary documentation to verify the frozen Docker/Playwright behavior.

Do not copy long source text into project documentation.

---

# 2. Required Repository Reading

Read exactly:

1. `AGENTS.md`
2. `docs/index.md`
3. `ARCHITECTURE.md`
4. `docs/product/PRODUCT_SPEC.md`
5. `docs/plans/CURRENT_STATE.md`
6. `docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md`
7. `docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md`
8. `docs/plans/PHASE_5_DOCUMENTATION_REVIEW.md`
9. `docs/plans/PHASE_4_COMPLETION_AUDIT.md`
10. `docs/architecture/LIVE_PREVIEW.md`
11. `docs/architecture/SCENE_RENDERER.md`
12. `packages/browser-live-preview/src/index.ts`
13. source definitions/signatures for:
    - `createDocumentCanvasEnvironmentV1`
    - `createBrowserDisplayCanvasTargetV1`
    - `createBrowserCanvasSurfaceFactoryV1`
    - `createBrowserLivePreviewControllerV1`
14. Task 4 resource contracts/session/environment
15. Task 5 controller/source
16. root/package manifests and build scripts
17. `apps/web` build/runtime config
18. current CI workflows
19. `.gitignore`

Do not load unrelated future implementation areas.

---

# 3. Incoming Findings

Resolve exactly:

```text
B1 — profile-probe attestation transfer is dependency-unsafe

H1 — image:validate:prepare Docker launch contract is contradictory

M1 — environmentBootstrapSha256 algorithm is undefined

M2 — inspect diagnostic JSON and multiple-mismatch behavior are undefined
```

Do not mark the independent review clean during this task.

---

# B1 — PROFILE PROBE MUST NOT WRITE TO THE REPOSITORY

# 4. Supersede Repository-Side Probe Artifact

REMOVE the active requirement that:

```text
image:validate:profile-probe
```

writes:

```text
.artifacts/image-output-validation/profile-probe/environment-attestation.json
```

or any other repository-side file.

Profile probe MUST NOT write:

```text
.artifacts/
test/
profiles.json
resource manifest
fixture registry
goldens
source files
```

This removes the Task 2 → Task 4 safe-writer dependency cycle.

---

# 5. Probe Uses Only Launcher-Owned Temporary Exchange

Profile probe may write ONLY inside the existing launcher-owned temporary
exchange root:

```text
<host-run-root>/exchange/
```

which is removed by launcher cleanup.

No repository destination.

No `.gitignore` dependency.

No Task 4 atomic repository writer.

---

# 6. Exact Probe Transfer Files

For:

```text
profile-probe
```

the container writes exactly:

```text
/workspace/exchange/profile-probe/result.json
/workspace/exchange/profile-probe/result.sha256
```

No payload directory is needed.

No other profile-probe transfer file is allowed.

---

# 7. Profile Probe Transfer Schema

Freeze:

```ts
interface ImageValidationProfileProbeTransferV1 {
  readonly schemaVersion: 1;
  readonly command: "profile-probe";

  readonly runId: string;

  readonly environmentBootstrapSha256: string;

  readonly attestation:
    ImageValidationEnvironmentAttestationV1;
}
```

No optional fields.

Unknown keys rejected.

The existing exact `ImageValidationEnvironmentAttestationV1` schema remains
authoritative.

---

# 8. Probe Transfer Canonical Serialization

`result.json` bytes:

```text
recursively lexicographic object keys
compact JSON
UTF-8
no BOM
no trailing LF
```

Compute:

```text
SHA-256(raw result.json bytes)
```

and write:

```text
result.sha256
```

as exactly:

```text
<64 lowercase hex>\n
```

---

# 9. Host Probe Transfer Validation

After container transport succeeds, host validates in this exact order:

```text
1. result.sha256 safe-read
2. exact lowercase SHA + LF grammar
3. result.json safe-read
4. raw-byte SHA equality
5. JSON parse
6. exact schema / no unknown fields
7. command == "profile-probe"
8. runId exact
9. environmentBootstrapSha256 exact
10. attestation schema exact
11. attestation environmentBootstrapSha256 exact
12. attestation OCI/bootstrap/Playwright/raster fields agree with the already
    verified bootstrap and running environment
```

Failure:

```text
filesystem_write_failure
stage = profile_probe_transfer
```

No repository write.

---

# 10. Exact Machine-Readable Handoff To Task 3

The HOST launcher returns the verified attestation through STDOUT.

Freeze machine mode:

```text
pnpm image:validate:profile-probe -- --json
```

In `--json` mode:

```text
stdout =
exact canonical compact JSON serialization of
ImageValidationEnvironmentAttestationV1
+
one final LF
```

Nothing else is written to stdout.

Human diagnostics, if any, go to:

```text
stderr
```

No ANSI escape sequences in JSON mode.

Exit:

```text
0 only when attestation transfer and verification succeed
nonzero otherwise
```

---

# 11. Task 3 Consumption

Task 3 obtains the attestation by executing:

```text
pnpm image:validate:profile-probe -- --json
```

and:

1. requires exit code 0,
2. captures stdout,
3. requires exactly one JSON value + final LF,
4. parses exact attestation schema,
5. recomputes/validates `environmentBootstrapSha256`,
6. combines it with:
   ```text
   resourceManifestSha256
   fixtureRegistrySha256
   ```
7. constructs final `profiles.json` using the already-frozen profile
   fingerprint/profileId algorithm.

Task 3 does NOT read a probe artifact from `.artifacts`.

---

# 12. Probe Output Is Ephemeral Evidence

The stdout attestation is:

```text
reviewable command output
ephemeral handoff
not canonical repository state
```

Canonical repository state becomes:

```text
profiles.json
```

only when Task 3 creates it from the verified probe + resource/fixture hashes.

---

# 13. Safe-Writer Ownership Clarification

Task 4 remains the sole runtime repository writer for:

```text
committed goldens
golden manifests
inspect artifacts
```

Task 2 profile probe performs NO repository write.

Task 3 creating normal source-controlled Phase 5 manifests during implementation
is repository implementation work, NOT a runtime `image:validate:*` repository
write path.

State this distinction explicitly.

---

# 14. `.gitignore` Dependency

Profile probe has NO `.gitignore` prerequisite.

Task 4 still owns:

```text
.artifacts/image-output-validation/
```

ignore setup before inspect writes are enabled.

No earlier task writes that artifact root.

---

# H1 — COMMAND-SPECIFIC DOCKER INPUT / IDENTITY MATRIX

# 15. One Command Matrix Is Canonical

Add one authoritative command matrix.

No prose elsewhere may imply a different mount/profile behavior.

| Command | Source projection | Bootstrap mount | Validation-input projection | Exchange RW | Profile subject |
|---|---:|---:|---:|---:|---|
| `prepare` | yes | yes | no | yes | `prepare` |
| `profile-probe` | yes | yes | no | yes | `profile-probe` |
| `validate` | yes | yes | yes | yes | `<activeProfileId>` |
| `update` | yes | yes | yes | yes | `<activeProfileId>` |
| `inspect` | yes | yes | yes | yes | `<activeProfileId>` |

This table is authoritative.

---

# 16. Environment Bootstrap Is A Separate Fixed Bootstrap Mount

To remove the prepare contradiction, `environment-bootstrap.json` is NOT
delivered through the normal validation-input projection.

Host safe-reads:

```text
test/image-output-validation/environment-bootstrap.json
```

and copies it into the host private control root.

Docker read-only mount for EVERY command:

```text
<host-run-root>/control/environment-bootstrap.json
→
/workspace/control/environment-bootstrap.json
```

The container revalidates it.

---

# 17. Validation-Input Projection No Longer Contains Bootstrap

Supersede Round 7 wording that includes:

```text
environment-bootstrap.json
```

inside the normal validation-input projection.

Normal `validate/update/inspect` validation-input projection contains only:

```text
profiles.json
resource manifest + referenced resource/license files
fixture registry + referenced template/runtime files

plus:
validate/inspect → active-profile golden manifest + referenced PNGs
update → no old golden inputs
```

Prepare/profile-probe have NO validation-input projection.

---

# 18. Prepare Inputs

`prepare` may read only:

```text
source projection
source projection manifest
environment bootstrap
launcher/network control files
exchange control handshake
```

It MUST NOT attempt to read:

```text
profiles.json
resource manifest
fixture registry
goldens
```

Therefore missing/not-yet-created validation inputs cannot make `prepare` fail.

---

# 19. Prepare Subject Sentinel

For `prepare`, exact identity sentinel:

```text
APP_PROMO_IMAGE_VALIDATION_PROFILE_ID=prepare
```

Container label:

```text
com.app-promo.image-validation.profile-id=prepare
```

This is NOT a real profile ID.

It is a launcher subject sentinel.

---

# 20. Profile Probe Subject Sentinel

Retain:

```text
APP_PROMO_IMAGE_VALIDATION_PROFILE_ID=profile-probe
```

and label:

```text
com.app-promo.image-validation.profile-id=profile-probe
```

---

# 21. Normal Subject

For:

```text
validate
update
inspect
```

both env and label equal:

```text
activeProfileId
```

from the verified final profile registry.

---

# 22. Add Command Label

For ALL commands add exact Docker label:

```text
com.app-promo.image-validation.command=<prepare|profile-probe|validate|update|inspect>
```

Container ownership proof requires exact command-label equality.

This prevents a CID from another Phase 5 command being accepted accidentally.

---

# 23. Command Env

Add exact:

```text
APP_PROMO_IMAGE_VALIDATION_COMMAND=
<prepare|profile-probe|validate|update|inspect>
```

for all commands.

Container requires env/label/host expected command equality.

---

# 24. Conditional Validation-Input Mount

The direct canonical Docker argv MUST show TWO explicit variants or one exact
conditional rule:

```text
prepare/profile-probe:
  OMIT:
  --mount validation-input
  --mount validation-input.json

validate/update/inspect:
  REQUIRE:
  --mount validation-input readonly
  --mount validation-input.json readonly
```

Do NOT display validation-input mounts as unconditional argv.

---

# 25. Bootstrap Mount Is Unconditional

All command variants include:

```text
--mount
type=bind,
src=<host-run-root>/control/environment-bootstrap.json,
dst=/workspace/control/environment-bootstrap.json,
readonly
```

---

# 26. Command-Specific Ownership Proof

Post-launch container inspect must require exact:

```text
CID
image ID
Config.Image
container name
run-id label
profile-subject label
command label
```

Expected profile-subject value:

```text
prepare       → "prepare"
profile-probe → "profile-probe"
normal        → activeProfileId
```

Expected command-label value:

```text
exact requested command
```

---

# 27. Prepare Failure Domain

Prepare exhaustive mappings are ONLY from operations it actually performs.

At minimum:

```text
host repo/root/source bootstrap
environment bootstrap
source projection
OCI/image ownership
container identity
network creation
workspace copy
dependency install
dependency builds
Playwright browser install/verification
Next build
Prepared Metadata V3 creation/verification
network-lock handshake if prepare performs full locked-build proof
cleanup
```

Prepare MUST NOT map errors from:

```text
final profile registry
resource manifest
fixture registry
golden manifest
pixel compare
```

because it does not consume them.

---

# 28. Profile-Probe Failure Domain

Profile probe includes prepare prerequisites plus:

```text
profile probe
browser launch/version
attestation transfer
```

It does NOT consume:

```text
profiles.json
resource manifest
fixture registry
goldens
```

---

# 29. Normal Command Failure Domain

Validate/update/inspect add:

```text
profile registry
resource manifest/resources
fixture registry/files
controller/resource/render pipeline
golden behavior according to command
```

No ambiguity.

---

# M1 — EXACT `environmentBootstrapSha256`

# 30. Hash Is Canonical Parsed-JSON Hash

`environmentBootstrapSha256` is NOT the raw checkout file hash.

Algorithm:

```text
1. safe-read raw file bytes
2. require UTF-8 JSON
3. reject BOM
4. parse JSON
5. require exact ImageValidationEnvironmentBootstrapV1 schema
6. reject unknown keys
7. recursively sort object keys lexicographically by Unicode code-unit order
8. serialize compact JSON with JSON.stringify-equivalent semantics
9. UTF-8 encode
10. no BOM
11. no trailing LF
12. SHA-256 canonical bytes
13. lowercase 64-hex
```

---

# 31. Arrays

Environment Bootstrap V1 currently contains no arrays.

If a future reviewed version adds arrays:

```text
array order is semantic and preserved
```

Do not auto-sort unknown future arrays.

---

# 32. Hash Usage

The SAME algorithm/value is used by:

```text
profile-probe host preflight
container bootstrap verification
profile-probe transfer
ImageValidationEnvironmentAttestationV1
Task 3 attestation consumption
```

No second bootstrap hash definition.

---

# M2 — EXACT INSPECT DIAGNOSTIC + MULTI-MISMATCH POLICY

# 33. Inspect Processes ALL Required Tuples

`image:validate:inspect` processes the complete required tuple set:

```text
fixture registry order:
  fixtureId ascending

within fixture:
  timesMs numeric ascending
```

It does NOT stop after first pixel mismatch.

Non-pixel pipeline corruption/failure still follows the previously frozen
non-transferable-failure rules.

---

# 34. Exact Tuple Artifact Set

For EVERY successfully rendered/decoded/compared tuple, inspect stages exactly:

```text
<fixtureId>--t<timeMs>.actual.png
<fixtureId>--t<timeMs>.expected.png
<fixtureId>--t<timeMs>.diff.png
<fixtureId>--t<timeMs>.json
```

Therefore a successful inspect transport has exactly:

```text
4 × required tuple count
```

tuple artifact files.

No optional per-tuple artifact.

---

# 35. Diagnostic JSON V1

Freeze:

```ts
interface ImageValidationInspectDiagnosticV1 {
  readonly schemaVersion: 1;

  readonly profileId: string;
  readonly profileFingerprintSha256: string;

  readonly fixtureId: string;
  readonly timeMs: number;

  readonly width: number;
  readonly height: number;

  readonly outcome:
    | "match"
    | "pixel_mismatch";

  readonly mismatchPixelCount: number;

  readonly actualSha256: string;
  readonly expectedSha256: string;
  readonly diffSha256: string;
}
```

No optional fields.

Unknown keys rejected.

---

# 36. Diagnostic Invariants

For:

```text
outcome = "match"
```

require:

```text
mismatchPixelCount = 0
```

For:

```text
outcome = "pixel_mismatch"
```

require:

```text
mismatchPixelCount >= 1
```

`timeMs`:

```text
nonnegative integer
```

`width/height`:

```text
positive integers
```

All SHA fields:

```text
^[a-f0-9]{64}$
```

---

# 37. `mismatchPixelCount`

Count one pixel as mismatching if ANY of its four RGBA channels differs between:

```text
decoded actual RGBA
decoded expected RGBA
```

Count each pixel at most once.

This count is deterministic over the exact decoded arrays.

---

# 38. Diff PNG Semantics

Freeze diff pixels:

For each pixel:

```text
if all four channels match:
  diff RGBA = [0, 0, 0, 0]

otherwise:
  diff RGBA = [255, 0, 255, 255]
```

Thus diff does NOT encode magnitude.

It marks mismatch location only.

The diff Canvas/output dimensions equal the tuple logical dimensions.

Encode diff as PNG through the same canonical Phase 5 PNG encoding path.

---

# 39. Diagnostic JSON Canonical Bytes

Serialize:

```text
recursively lexicographic object keys
compact JSON
UTF-8
no BOM
no trailing LF
```

Its raw SHA is included in the outer transfer `files[]` entry.

No path field inside diagnostic JSON.

No stack trace.

---

# 40. Inspect Result V3

Supersede Inspect Result V2 with:

```ts
interface ImageValidationPixelMismatchSummaryV1 {
  readonly fixtureId: string;
  readonly timeMs: number;
  readonly mismatchPixelCount: number;
}

interface ImageValidationInspectTransferResultV3 {
  readonly schemaVersion: 3;
  readonly command: "inspect";

  readonly runId: string;

  readonly profileId: string;
  readonly profileFingerprintSha256: string;
  readonly resourceManifestSha256: string;
  readonly fixtureRegistrySha256: string;

  readonly outcome:
    | Readonly<{
        kind: "match";
        mismatchCount: 0;
        primaryFailure: null;
        mismatches: readonly [];
      }>
    | Readonly<{
        kind: "pixel_mismatch";
        mismatchCount: number;
        primaryFailure:
          Readonly<{
            code: "pixel_golden_mismatch";
            stage: "pixel_compare";
            fixtureId: string;
            timeMs: number;
          }>;
        mismatches:
          readonly ImageValidationPixelMismatchSummaryV1[];
      }>;

  readonly files:
    readonly ImageValidationTransferFileV1[];
}
```

No optional fields.

Unknown keys rejected.

---

# 41. `mismatchCount`

For mismatch outcome:

```text
integer >= 1
equals mismatches.length
```

It counts:

```text
number of mismatching fixture/time tuples
```

NOT number of mismatching pixels.

---

# 42. Mismatch Ordering

`mismatches` sorted by:

```text
fixtureId ascending
then timeMs numeric ascending
```

Every summary corresponds to exactly one diagnostic JSON whose outcome is:

```text
pixel_mismatch
```

No duplicate tuple.

---

# 43. Primary Mismatch

`primaryFailure` is ALWAYS the FIRST entry of:

```text
mismatches
```

in canonical tuple order.

Therefore the primary mismatch is deterministic.

---

# 44. Match Outcome

When no tuple mismatches:

```text
kind = "match"
mismatchCount = 0
mismatches = []
primaryFailure = null
```

All tuple diagnostic JSONs have:

```text
outcome = "match"
mismatchPixelCount = 0
```

---

# 45. Files Exact-Set Rule

Inspect `files[]` must equal exactly the full four-file artifact set for every
required tuple.

No missing tuple artifact.

No extra artifact.

Files sorted by:

```text
relativePath ascending
```

and each raw hash/byte length verified as already frozen.

---

# 46. Inspect Transfer / Exit Semantics

Retain:

```text
trustworthy complete inspect result
→ container transport exit 0
```

for BOTH:

```text
match
pixel_mismatch
```

Host verifies transfer first.

Then semantic outcome is applied.

---

# 47. Multiple Mismatch Final Failure

If transfer/write-back succeeds and there are N >= 1 mismatching tuples:

```text
final primary =
pixel_golden_mismatch

fixtureId/timeMs =
primaryFailure first canonical mismatch
```

CLI summary may report:

```text
N mismatching fixture/time tuples
```

but does not create N primary failures.

---

# 48. Multiple Mismatch + Writeback Failure

After trusted transfer establishes mismatch:

```text
primary remains:
pixel_golden_mismatch / pixel_compare

secondary:
filesystem_write_failure / host_writeback
```

This remains true whether there is:

```text
1 mismatch
or
multiple mismatches
```

---

# 49. Inspect Non-Pixel Failure

If a tuple fails before trustworthy pixel comparison due to:

```text
compile
resolve
renderer
resource
encode
decode
golden corruption
controller state
capability
quiescence
```

the command follows the previously frozen non-transferable failure rule.

Do NOT continue to fabricate artifacts for later tuples.

Do NOT downgrade it to pixel mismatch.

---

# CANVAS ADAPTER SOURCE CONTRACT FREEZE

# 50. Source Inspection Is Mandatory In This Remediation

Although Round 7 closed the Canvas-adapter finding, prevent regression.

This Round 8 remediation MUST verify the exact public source signatures remain
accurately recorded for:

```text
createDocumentCanvasEnvironmentV1
createBrowserDisplayCanvasTargetV1
createBrowserCanvasSurfaceFactoryV1
createBrowserLivePreviewControllerV1
```

No conceptual adapter arguments.

No duplicate Canvas implementation.

If docs differ from current source:

```text
fix them in this remediation
```

and do not mark Round 8 complete until aligned.

---

# FAILURE TAXONOMY RECONCILIATION

# 51. New Safe Stages

Add if absent:

```text
profile_probe_transfer
validation_input_projection
```

Retain:

```text
profile_probe
pixel_compare
canvas_adapter
source_projection
```

---

# 52. Prepare Sentinel Failure

If prepare container:

```text
profile-subject env/label != "prepare"
command env/label != "prepare"
```

then:

```text
unsupported_environment
stage = oci_launcher
```

---

# 53. Profile-Probe Sentinel Failure

If probe container:

```text
profile-subject env/label != "profile-probe"
command env/label != "profile-probe"
```

then same:

```text
unsupported_environment
stage = oci_launcher
```

---

# 54. Normal Subject Failure

Normal command profile env/label mismatch:

```text
unsupported_environment
stage = oci_launcher
```

Malformed final registry remains:

```text
profile_manifest_failure
```

---

# 55. Missing Validation Projection

For:

```text
validate/update/inspect
```

missing required validation-input projection/control manifest:

```text
resource_integrity_failure
stage = validation_input_projection
```

unless unsafe path:

```text
filesystem_path_failure
```

Prepare/profile-probe MUST NOT expect this projection.

---

# 56. Probe Transfer Failure

Invalid/missing profile-probe temporary transfer after successful container
probe operation:

```text
filesystem_write_failure
stage = profile_probe_transfer
```

No repository write occurred.

---

# 57. Bootstrap Hash Mismatch

Validly read bootstrap whose recomputed canonical hash disagrees with the value
bound into attestation/transfer:

```text
unsupported_environment
stage = profile_probe
```

Malformed bootstrap schema remains:

```text
unsupported_environment
stage = profile_bootstrap
```

---

# TASK OWNERSHIP SYNCHRONIZATION

# 58. Task 2

Task 2 owns:

```text
source-files.json
environment-bootstrap.json
source projection
bootstrap mount
command-specific Docker mount matrix
prepare sentinel
profile-probe sentinel
profile-probe temporary transfer
--json stdout handoff
profile probe / attestation
Canvas adapter construction
existing launcher/network/quiescence foundation
```

Task 2 performs NO runtime repository artifact write.

---

# 59. Task 3

Task 3 owns:

```text
resource manifest/resources
fixture registry/fixtures
normal validation-input projection catalog data
profile-probe invocation/capture
final profiles.json derivation from:
  attestation
  resourceManifestSha256
  fixtureRegistrySha256
```

---

# 60. Task 4

Task 4 owns:

```text
Golden Manifest
golden/update writer
Inspect Result V3
per-tuple diagnostic JSON V1
actual/expected/diff generation
inspect artifact repository writeback
update transfer/writeback
.gitignore
initial goldens
```

Task 4 remains sole RUNTIME repository writer for validation outputs.

---

# 61. Task 5

Task 5 hardens:

```text
prepare/probe/normal command matrix
sentinel ownership checks
bootstrap hash reproducibility
probe stdout determinism
validation-input tamper tests
multiple inspect mismatches
diagnostic JSON/hash exactness
inspect writeback-failure precedence
```

---

# CROSS-DOCUMENT SYNCHRONIZATION

# 62. Architecture

Update:

```text
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
```

as primary technical authority.

Remove stale active wording that implies:

```text
profile-probe writes .artifacts
Task 2 depends on Task 4 writer
bootstrap is part of validation-input projection
validation-input mount is unconditional
prepare consumes profile/resource/fixture/golden inputs
prepare uses activeProfileId
environmentBootstrapSha256 is raw/undefined
Inspect Result V2 remains canonical
inspect stops after first pixel mismatch
diagnostic JSON schema is Task 4's choice
```

---

# 63. Phase 5 Plan

Synchronize Task 2–5 with Sections 58–61.

No task renumbering.

No new phase.

---

# 64. Review Document

Preserve latest independent result:

```text
Blocker: 1
High: 1
Medium: 2
Low: 0
```

Mark only:

```text
Round 8 remediation applied
independent re-review NOT YET RUN
implementation gate CLOSED
```

Do NOT mark findings independently clean.

---

# 65. CURRENT_STATE

After successful Round 8 remediation:

```text
Phase 5 — Documentation / Planning

Latest independent review:
Blocker 1
High 1
Medium 2
Low 0

Documentation remediation Round 8 applied.
Implementation gate remains CLOSED.

Next action:
re-run PHASE_5_DOCUMENTATION_REVIEW.md from the beginning.
```

---

# 66. docs/index

Keep Phase 5 canonical docs AVAILABLE.

No implementation status change.

Index Round 8 task only if current repository convention indexes task files.

---

# 67. No Implementation Changes

Do NOT modify:

```text
packages/*
apps/*
tests
fixtures
scripts
resource binaries
golden binaries
profile/resource/golden/fixture manifests
environment-bootstrap.json
source-files.json
.gitignore
package manifests
lockfiles
CI workflows
database
migrations
```

Documentation/task/status only.

---

# PRE-SUBMISSION EXHAUSTIVE SELF-AUDIT

# 68. B1 Audit

Verify:

```text
profile probe has zero repository writes
no .artifacts probe path
exact temporary exchange files
exact transfer schema
exact result hash
host validation
--json exact stdout
Task3 capture/parse flow
Task4 sole runtime repository writer remains dependency-safe
.gitignore not needed before Task4
```

---

# 69. H1 Audit

Verify one exact command matrix governs:

```text
prepare
profile-probe
validate
update
inspect
```

For each, verify:

```text
source mount
bootstrap mount
validation-input mount yes/no
exchange
profile subject
command label/env
ownership proof
failure domain
```

No unconditional validation-input mount remains.

---

# 70. M1 Audit

Verify exact canonical parsed-JSON algorithm for:

```text
environmentBootstrapSha256
```

No raw-byte ambiguity.

No BOM/newline/key-order ambiguity.

---

# 71. M2 Audit

Verify:

```text
all required tuples processed
four artifacts per tuple
diagnostic JSON V1 exact
diff PNG semantics exact
mismatchPixelCount exact
Inspect Result V3 exact
all mismatches array exact
canonical ordering exact
first mismatch is primary
trusted mismatch survives writeback secondary failure
```

No "first vs all" ambiguity.

---

# 72. Canvas Regression Audit

Verify current public source signatures are still accurately recorded for all
four public adapter/controller factories.

---

# 73. Prior-Round Regression Audit

Preserve all non-superseded prior decisions.

Intentional Round 8 supersessions:

```text
profile-probe repository artifact
profile-probe .gitignore dependency
bootstrap-inside-validation-projection
unconditional validation-input mount
prepare active-profile ambiguity
undefined bootstrap hash
Inspect Result V2
undefined multi-mismatch policy
```

Everything else remains frozen.

---

# 74. Documentation Gates

Run:

```text
pnpm format:check
pnpm lint
pnpm security:secrets
docs/index AVAILABLE-target consistency
local documentation-link consistency
git diff --check
```

Run repository-native documentation checks.

---

# 75. Independent Re-Review

After remediation:

DO NOT start Task 2.

Run:

```text
docs/plans/PHASE_5_DOCUMENTATION_REVIEW.md
```

from scratch.

The reviewer must not use this completion report as proof.

Implementation gate opens only at:

```text
Blocker: 0
High:    0
Medium:  0
Low:     0
```

---

# Completion Gate

Round 8 is complete only if:

```text
[ ] B1 fully addressed
[ ] H1 fully addressed
[ ] M1 fully addressed
[ ] M2 fully addressed
[ ] profile probe repository writes = zero
[ ] temporary probe transfer exact
[ ] probe stdout handoff exact
[ ] Task3 dependency path exact
[ ] no Task4 dependency cycle
[ ] command mount matrix exact
[ ] bootstrap mount unconditional
[ ] validation-input mount conditional
[ ] prepare sentinel exact
[ ] probe sentinel exact
[ ] normal profile subject exact
[ ] prepare failure domain exact
[ ] bootstrap hash exact
[ ] Inspect Result V3 exact
[ ] diagnostic JSON V1 exact
[ ] all-tuple artifact policy exact
[ ] multi-mismatch primary policy exact
[ ] writeback precedence exact
[ ] Canvas public adapter source signatures remain aligned
[ ] prior decisions preserved
[ ] review remains uncertified
[ ] gate remains CLOSED
[ ] no implementation changes
[ ] documentation gates pass
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

## Incoming Re-Review Findings

State:

```text
Blocker: 1
High: 1
Medium: 2
Low: 0
```

## Primary-Source Verification

Report Docker/Playwright facts verified from official docs.

## B1 — Profile-Probe Handoff

Report temporary transfer, exact envelope/hash, `--json` stdout and Task 3
consumption. Confirm zero repository writes.

## H1 — Prepare / Docker Command Matrix

Report exact per-command mount matrix, bootstrap mount, subject sentinels,
command labels and prepare-specific failure domain.

## M1 — Environment Bootstrap Hash

Report exact canonical parsed-JSON hashing algorithm.

## M2 — Inspect Multi-Mismatch Contract

Report Diagnostic JSON V1, all-tuple artifacts, diff semantics, Inspect Result
V3, mismatch ordering/primary selection and writeback precedence.

## Canvas Adapter Regression Check

## Prior-Round Regression Check

## Cross-Document / Task Ownership

## Code / Dependencies

State exactly:

```text
No production code, tests, fixtures, scripts, resource binaries, golden
binaries, profile/resource/golden/fixture manifests, environment-bootstrap,
source-files manifest, .gitignore, package manifests, lockfiles, CI workflows,
database or migrations were changed.
```

## Gates

## Implementation Gate

State exactly:

```text
CLOSED — independent documentation review must be re-run.
```

## Known Issues

For successful Round 8 application:

```text
No known Round 8 remediation omission; independent review has not yet
re-certified the documents.
```

## Final Decision

Use exactly:

**Phase 5 documentation remediation Round 8 applied. Re-run the independent documentation review. Do not begin implementation.**

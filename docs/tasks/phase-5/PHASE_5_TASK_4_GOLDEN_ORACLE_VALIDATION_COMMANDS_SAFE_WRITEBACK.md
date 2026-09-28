# Codex Task — Phase 5 Task 4
## Golden Oracle, Validation Commands & Safe Host Write-Back

## Current status

COMPLETE AND LIVE-CERTIFIED. Task 5 is NOT STARTED.

The authoritative user-host Windows PowerShell + Docker Desktop run passed prepare, profile-probe,
the initial eight-PNG update, validate, initial matching inspect, the opt-in shadow-projection
controlled-mismatch proof, post-mismatch matching inspect, and final validate. Both normal inspect
runs produced 24 artifacts and zero diffs. The canonical profile is
`linux-x64-726837e5b87a`; its eight PNGs plus `manifest.json` remain immutable. Cleanup reported zero
owned containers, run-unique images, and host run roots. Resource, fixture, profile, active-profile,
and environment-bootstrap identities remained unchanged.

## Baseline

Repository:

```text
C:\Users\pc\Desktop\app-promo-platform
```

Expected branch:

```text
main
```

Required implementation baseline ancestor:

```text
07ba645
feat: complete phase 5 task 3 live-certified validation catalog
```

`07ba645` remains the immutable Task 3 implementation baseline ancestor. Do NOT
require `HEAD == 07ba645` and do not pin implementation to a later docs-only
commit hash.

### Step A — clean working tree

```text
git status --short
```

MUST be empty when Task 4 implementation is about to begin. Otherwise STOP,
report the exact blocker, and do not implement Task 4. The remediation and
guard-fix documents must therefore be committed first.

### Step B — baseline ancestry

Then verify:

```text
git merge-base --is-ancestor 07ba645 HEAD
```

must exit `0`.

### Step C — exact post-baseline path audit

Then inspect:

```text
git diff --name-only 07ba645..HEAD
```

Every returned path MUST be a member of this exact reviewed documentation
allowlist:

```text
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/index.md
docs/plans/CURRENT_STATE.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/tasks/phase-5/PHASE_5_TASK_4_GOLDEN_ORACLE_VALIDATION_COMMANDS_SAFE_WRITEBACK.md
docs/tasks/phase-5/PHASE_5_TASK_4_PREFLIGHT_DOCUMENTATION_BLOCKERS_FIX.md
docs/tasks/phase-5/PHASE_5_TASK_4_PREFLIGHT_BASELINE_AUTHORIZATION_FIX.md
```

Do not generalize this to `docs/**`, all phase task documents, or all Markdown.
Report every unexpected path and STOP before implementation.

### Step D — explicit forbidden path classes

As defense in depth, the post-`07ba645` diff MUST contain no path under:

```text
apps/**
packages/**
scripts/**
test/**
.github/**
```

and no change to:

```text
package.json
pnpm-lock.yaml
pnpm-workspace.yaml
turbo.json
tsconfig.base.json
.gitignore
```

Any such path requires STOP even if it resembles documentation.

### Step E — canonical status check

Verify Task 2 and Task 3 are `COMPLETE AND LIVE-CERTIFIED`, Task 4 and Task 5
are `NOT STARTED`, and the four Task 4 preflight documentation blockers are
recorded as resolved.

Record the actual current `HEAD` in the preflight report, but do not pin the task
to that self-containing commit hash.

Post-baseline changes are authorized only for the exact reviewed Task 4
documentation-remediation set above. No source, test, resource, profile,
package, lockfile, `.gitignore`, or CI mutation is authorized. This permits
canonical documentation repair without moving or redefining the immutable Task
3 implementation baseline.

If any step fails:

```text
STOP
do not implement Task 4
report exact blocker
```

---

# 1. Current canonical phase state

Treat the following as fixed:

```text
Phase 0 — COMPLETE
Phase 1 — COMPLETE
Phase 2 — COMPLETE
Phase 3 — COMPLETE
Phase 4 — COMPLETE/CLOSED
Phase 5 — IMPLEMENTATION IN PROGRESS
Phase 5 Task 2 — COMPLETE AND LIVE-CERTIFIED
Phase 5 Task 3 — COMPLETE AND LIVE-CERTIFIED
Phase 5 Task 4 — NOT STARTED
```

This task implements ONLY:

```text
Phase 5 Task 4 — Golden Oracle, Validation Commands & Safe Host Write-Back
```

Do not start Task 5.

---

# 2. Mandatory reading order

Before touching implementation, read and reconcile the CURRENT ACTIVE files in
this order:

```text
AGENTS.md
docs/index.md
docs/plans/CURRENT_STATE.md
ARCHITECTURE.md

docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md

docs/tasks/phase-5/PHASE_5_TASK_3_DETERMINISTIC_RESOURCES_EXACT_SIX_FIXTURES_FINAL_PROFILE.md
docs/tasks/phase-5/PHASE_5_TASK_3_LIVE_BROWSER_RESOURCE_FIXTURE_SMOKE_GATE.md
docs/tasks/phase-5/PHASE_5_TASK_3_STATIC_CORE_ANCHOR_SENTINEL_FIX.md
docs/tasks/phase-5/PHASE_5_TASK_3_CATALOG_FONT_IDENTITY_MAPPING_FIX.md
docs/tasks/phase-5/PHASE_5_TASK_3_LIVE_CERTIFICATION_CLOSURE.md
```

Then inspect the exact current implementation/public contracts used by Phase 5:

```text
scripts/image-validation/**
apps/web/app/dev/image-output-validation/**
packages/template-schema/**
packages/template-engine/**
packages/scene-renderer/**
packages/browser-live-preview/**
test/image-output-validation/**
```

Historical remediation/round documents are NON-NORMATIVE.

Do not import superseded runtime-mount/network-transition/old-profile semantics
from historical documents.

---

# 3. Mandatory preflight audit

Before implementation, explicitly verify the ACTIVE docs are sufficient to
implement all of these without invention:

```text
Golden Manifest exact schema/path/hash rules
golden root/profile directory exact cleanliness rules
validate command exact behavior
update command exact behavior
inspect command exact behavior
Update Transfer V1 exact schema/path/hash rules
Inspect Diagnostic JSON exact current version/schema
Inspect Result V3 exact schema/path/hash rules
exchange exact allowed file/directory sets
host-side transfer verification
host-side safe writer
rollback/journal behavior
manifest-last commit ordering
orphan/extra file behavior
failure code/stage mapping
cleanup precedence
.gitignore artifact policy
initial golden creation policy
```

Also verify current source code can support the required behavior through the
existing Task-2/Task-3 foundations.

If ANY implementation-significant field, filename, directory, ordering rule,
hash source, failure mapping, cleanup precedence, writer rule, or command
behavior is ambiguous or contradictory:

```text
STOP
do not guess
do not partially implement
report the exact ACTIVE-document contradiction/gap
Task 4 remains NOT STARTED
```

---

# 4. Frozen Task 3 identities

Do NOT change these unless a direct verified Task-4 requirement explicitly
requires a profile-affecting semantic change, in which case STOP rather than
silently changing them.

```text
resourceManifestSha256 =
e549cd631119e377308910021a80b6e023dcd83b3b5a2ca41c25435b8e64eede

fixtureRegistrySha256 =
4383aee8065d95d26e85d2bbb4ad30cc9a89ea2d7259e23633a909d622ed4970

profileFingerprintSha256 =
726837e5b87a94acb94357ef82efd39932c9985732a95237b069862bdd6b2acf

activeProfileId =
linux-x64-726837e5b87a

environmentBootstrapSha256 =
62103af4a9e2bc21ae38fd1d1b447ad5a69a7cbb3466da899bbb919fbbf7b3c4
```

Authoritative raster environment remains:

```text
linux/amd64
Playwright 1.63.0
Chromium 153.0.8010.12
Node v24.20.0
locale en-US
timezone UTC
DPR 1
rasterContractId pw-1.63.0-noble-amd64-v1
```

---

# 5. Task 4 ownership

Task 4 owns exactly the currently ACTIVE V1 forms of:

```text
Golden Manifest
initial canonical goldens
validate
update
inspect
Update Transfer V1
Inspect Diagnostic JSON
Inspect Result V3
golden compare orchestration
diff PNG generation
exchange output verification
safe host write-back
golden rollback transaction
inspect artifact write-back
.gitignore artifact rule
```

Do NOT transfer ownership of these to Task 5.

Task 5 may harden them later, but Task 4 must provide the complete functional V1
implementation required by the ACTIVE plan.

---

# 6. Canonical command matrix

The canonical public/private tooling command matrix remains exactly:

```text
prepare
profile-probe
validate
update
inspect
```

Task 4 may now implement the three commands that were intentionally not
implemented by Task 2/3:

```text
validate
update
inspect
```

Do NOT add a sixth command.

Do NOT rename:

```text
prepare
profile-probe
```

Do NOT change their semantics.

---

# 7. Command input model

Follow ACTIVE V1 exactly.

At a minimum preserve these already-frozen distinctions:

```text
validate:
  source/bootstrap/profile/resources/fixtures
  + active expected goldens
  read-only runtime
  no repository write-back payload

update:
  source/bootstrap/profile/resources/fixtures
  no old golden authority
  read-only runtime
  approved exchange output only
  host verifies then writes repository goldens transactionally

inspect:
  source/bootstrap/profile/resources/fixtures
  + active expected goldens
  read-only runtime
  approved exchange output only
  host verifies then writes diagnostic artifacts
```

Use the CURRENT sanitized directory build-context model.

The real repository MUST NOT become the Docker build context.

Do NOT reintroduce runtime source/input mounts or Docker socket access.

---

# 8. Exact-six golden coverage

Golden ownership must cover the exact Task-3 fixture/time matrix and no
self-authorizing subset.

Required tuples:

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

Exactly eight canonical golden PNGs are expected for the active profile unless
the ACTIVE V1 naming contract explicitly encodes the same eight entries through
a different one-to-one filename rule.

No seventh fixture.

No omitted required time.

No extra canonical time.

Golden coverage MUST be validated against the fixture registry, not trusted from
the Golden Manifest alone.

---

# 9. Golden root

Use the exact ACTIVE V1 path contract.

Expected conceptual root:

```text
test/image-output-validation/goldens/<activeProfileId>/
```

but the exact manifest filename and exact golden filenames MUST come from the
ACTIVE normative document.

Do not invent filenames.

Implement the exact root/profile cleanliness policy:

```text
missing required file -> fail
unexpected/orphan file -> fail according to ACTIVE mapping
unsafe path -> fail
symlink/reparse -> fail
wrong active profile layout -> fail
```

Do not silently ignore extra files.

Do not scan or mutate unrelated sibling user paths.

---

# 10. Golden Manifest

Implement the exact CURRENT ACTIVE `Golden Manifest` schema.

Requirements:

```text
strict schema
no unknown keys
active profile binding exact
fixture/time coverage exact
logical dimensions exact
expected PNG raw SHA-256 exact
canonical ordering exact
safe relative filenames only
no absolute paths
no URL/path escape
```

Use the ACTIVE canonical serialization/hash algorithm.

Do not assume raw pretty-JSON file bytes are the semantic manifest hash unless
the ACTIVE contract says so.

If current docs distinguish:

```text
manifest semantic/canonical hash
golden PNG raw byte hashes
```

preserve that distinction exactly.

---

# 11. Validate command

Implement:

```text
image:validate
```

or the exact existing package-script/CLI surface already specified by ACTIVE
V1.

Validate must:

```text
verify current environment/profile
verify resources/fixtures
verify Golden Manifest
verify exact golden root cleanliness
render all eight required tuples
use actual Browser Bridge
decode expected golden in same browser realm
compare actual vs expected decoded RGBA exactly
require mismatchPixelCount == 0 for pass
perform no repository writes
perform no inspect artifact write-back
perform no golden update
clean all owned runtime state
```

A passing validate is exact-pixel validation, not perceptual comparison.

No threshold/tolerance.

No SSIM.

No anti-alias tolerance.

---

# 12. Same-realm oracle

Reuse the existing Browser Bridge foundation.

Do NOT create a Node-side second pixel oracle.

The canonical comparison path remains:

```text
render committed frame
→ preEncode getImageData
→ PNG encode
→ actual same-realm PNG decode
→ preEncode vs decoded-actual exact equality
→ expected golden same-realm PNG decode
→ actual decoded RGBA vs expected decoded RGBA exact equality
```

Preserve:

```text
createImageBitmap
premultiplyAlpha = "none"
colorSpaceConversion = "none"
intrinsic dimensions verified before draw
Canvas 2D readback
```

The static alpha sentinel checks remain active.

---

# 13. Validate failure semantics

Use the exact ACTIVE failure code/stage matrix.

Profile selection is split exactly: malformed/invalid/ambiguous registry or
bootstrap metadata is `profile_manifest_failure / profile_bootstrap`; a valid
registry with zero exact runtime matches is
`unsupported_environment / profile_bootstrap`.

At minimum preserve already-frozen distinctions such as:

```text
golden manifest structural/integrity failure
golden missing
dimension mismatch
PNG signature/MIME/decode failure
alpha mismatch
pixel golden mismatch
filesystem path/read failure
unsupported environment/profile mismatch
browser/resource/controller failures
cleanup failure
```

Do not collapse all failures to one generic code.

Do not invent new codes if an ACTIVE code exists.

Primary failure must remain primary if cleanup also fails; cleanup may be
secondary according to the existing canonical precedence.

---

# 14. Update command

Implement the ACTIVE `update` command exactly.

Update is the sole mechanism in Task 4 that creates/replaces canonical goldens.

Requirements:

```text
does not trust old goldens
renders the exact eight required tuples
produces exact PNG bytes from the pinned environment
builds the exact Golden Manifest from generated outputs
writes only to approved exchange
does not write directly from container into repository
```

Container success alone must never authorize repository mutation.

---

# 15. Update Transfer V1

Implement the exact CURRENT ACTIVE `Update Transfer V1`.

Do NOT reuse historical superseded transfer shapes.

The transfer must be strict and must bind, as required by ACTIVE V1:

```text
schema version
command identity
runId/profileId as applicable
payload file identities
raw byte SHA-256 values
manifest identity/hash
exact entry set/cardinality
```

Use exact filenames/layout from ACTIVE docs.

Unknown files/directories:

```text
reject
```

Unsafe path/symlink/reparse:

```text
reject
```

No absolute path.

No caller-controlled repository destination.

---

# 16. Host-side update verification

Before any repository write, host must verify the complete staged exchange.

Required order must follow ACTIVE V1 and include:

```text
safe path ancestry
final-leaf validation
exact file/directory set
raw hashes
schema
profile identity
coverage/cardinality
manifest integrity
PNG MIME/signature/decode-relevant structural requirements
```

Do not partially write while validation is still in progress.

---

# 17. Golden write transaction

Implement the exact ACTIVE V1 safe-writer/rollback contract.

Core invariant:

```text
render everything first
stage everything first
verify everything first
then mutate repository transactionally
```

Golden update must follow the canonical ordering, including the already-frozen
principle:

```text
PNGs before manifest
manifest last
```

On failure:

```text
rollback to the exact prior repository golden state
```

No half-updated golden set.

No orphan temp/journal files.

No broad recursive deletion outside the exact owned golden destination.

Use host filesystem semantics for reparse/symlink safety.

Pre-live clarification: original restoration bytes MUST be persisted and read-back verified under
`<host-run-root>/task4-update-rollback/originals/` before repository mutation. The rollback boundary
starts before directory creation; `createdDirectories` and `createdTemporaryFiles` own every Task 4
repository mutation. Existing manifest/flat exact contents/referenced PNG SHA/signature integrity
must pass before update writes. Any failure, including obsolete-owned-file cleanup after manifest
write, restores the exact prior committed set; the original write failure stays primary.

---

# 18. Initial goldens

Task 4 owns initial golden creation.

Do NOT hand-author PNGs.

Generate them only through the exact pinned live environment and the implemented
update path.

The initial canonical golden set is accepted only after:

```text
update succeeds
host write-back succeeds
golden root cleanliness passes
validate immediately passes against the newly-written set
cleanup passes
```

If Codex cannot access Docker, do NOT fabricate or approximate initial goldens.

Report:

```text
LIVE USER-HOST GOLDEN GENERATION REQUIRED
```

and provide exact user-host commands.

---

# 19. Inspect command

Implement the ACTIVE `inspect` command exactly.

Inspect must:

```text
read the active expected goldens
render actual frame
perform the same exact browser comparison
produce diagnostic output through exchange only
host verify exchange
write only under approved .artifacts root
never alter canonical goldens
```

Use the exact ACTIVE path:

```text
.artifacts/image-output-validation/<activeProfileId>/
```

or its exact normative equivalent.

No arbitrary caller-selected destination.

---

# 20. Inspect artifact cardinality

Preserve the currently frozen Task-4 behavior.

For a matching tuple:

```text
exactly 3 inspect files
actual PNG
expected PNG
diagnostic JSON
```

For a mismatching tuple:

```text
exactly 4 inspect files
actual PNG
expected PNG
diff PNG
diagnostic JSON
```

Do not emit an empty/fake diff PNG on match.

Do not emit extra logs/stacks as artifact files.

---

# 21. Inspect Diagnostic JSON V1

Use `ImageValidationInspectDiagnosticV1` with `schemaVersion: 1` and the exact
ACTIVE schema. `diffSha256` is nullable: match requires zero mismatches, null,
and no diff PNG; pixel mismatch requires at least one mismatch, a lowercase
raw-diff-PNG SHA-256, and a diff PNG.

The currently frozen behavior includes:

```text
diffSha256 = null on match
actualSha256 = raw actual PNG SHA-256
expectedSha256 = raw expected PNG SHA-256
diffSha256 = raw diff PNG SHA-256 only when diff exists
```

Also preserve the exact ACTIVE fields for:

```text
profileId
fixtureId
timeMs
outcome
```

and any other fields already frozen by ACTIVE V1.

No absolute path.

No stack trace.

No secret/environment dump.

Do not use a historical diagnostic version if ACTIVE V1 has superseded it.

---

# 22. Diff PNG

On pixel mismatch:

```text
diff pixel = [255,0,255,255]
```

or the exact CURRENT ACTIVE diff algorithm if more specific.

Matching pixels follow the ACTIVE representation.

Generate diff in the same browser realm/Canvas path required by the canonical
contract.

Do not add image libraries such as Sharp/Canvas.

No external dependency.

---

# 23. Inspect Result V3

Implement the exact CURRENT `Inspect Result V3`.

Strict schema.

Exact entry ordering/cardinality.

Exact profile/run binding.

Exact raw artifact SHA-256 binding.

No unknown keys.

No path traversal.

Do not use Inspect Result V1/V2 historical shapes.

---

# 24. Inspect host write-back

Container writes approved exchange only.

Host validates complete staged inspect result before writing.

Write only to:

```text
.artifacts/image-output-validation/<activeProfileId>/
```

according to ACTIVE V1.

Implement complete replacement of the active profile artifact directory. Before
mutation, accept only an absent destination or a safe real directory containing
only canonical regular artifact filenames for the exact tuple matrix. Reject
unsafe/reparse paths as `filesystem_path_failure / host_writeback` and safe but
unexpected entries as `filesystem_write_failure / host_writeback`.

Stage the complete verified set under
`.artifacts/image-output-validation/.inspect-stage-<runId>` and reserve
`.inspect-backup-<runId>`; both must be absent and safely owned. For an absent
destination, rename stage to the active profile. For an existing destination,
rename destination to backup, stage to destination, then remove backup. This
must remove a stale mismatch diff when the new tuple matches. Failures restore
the exact old destination according to ACTIVE V1; writeback remains primary and
rollback failure is secondary. Success leaves neither transaction directory.

Do not mutate:

```text
test/image-output-validation/goldens/**
```

from inspect.

---

# 25. .gitignore

Task 4 owns the required `.gitignore` behavior for inspect artifacts.

Add exactly this repository-root line:

```gitignore
.artifacts/image-output-validation/
```

Do NOT ignore canonical goldens.

Do NOT replace the exact Task 4 line with a broader `.artifacts/` rule.

Do NOT broadly ignore:

```text
test/
docs/
scripts/
```

or other unrelated repository content.

---

# 26. Task 3 resources and exact mapping

Reuse the live-certified Task-3 mappings.

Do not regress:

```text
templateDependency font mapping
catalog font mapping
static-core explicit top-left anchors
image/device mapping
font readiness
resource finalization
quiescence
```

Run Task-3 live/focused regressions as required by the repository gates.

---

# 27. Resource lifecycle

All validate/update/inspect render execution must preserve:

```text
serial Browser Bridge request execution
generation ownership
resource session ownership
exactly-once finalizers
tracked async operations
RESOURCE_QUIESCENCE_TIMEOUT_MS = 15000
late ImageBitmap close
late result discard
```

Successful teardown order remains:

```text
stop work
→ controller dispose
→ resource quiescence
→ page close
→ context close
→ browser close
→ server stop
```

Do not bypass this for update/inspect.

---

# 28. Docker/runtime security

Preserve the live-certified foundation:

```text
exact derived image ID execution
--network none
--read-only
--shm-size=1gb
tmpfs /tmp
--init
root 0:0
no Docker socket
no source/runtime mount
no browser-cache mount
fixed Next loopback server
fixed sanitized environment
```

Update/inspect may use only the exact ACTIVE exchange mechanism.

Do not weaken the runtime boundary to make write-back easier.

---

# 29. Run ownership / cleanup

Preserve:

```text
32 lowercase hex runId
owned run root
owned container name
exact CID ownership verification
run-unique image tag
exact derived image ID
tag-only image cleanup
no global prune
```

No stale/global scavenger.

Every early failure after run-root creation must still enter the existing
top-level cleanup/finalization boundary.

---

# 30. Safe filesystem rules

Reuse the existing canonical safe filesystem primitives wherever possible.

Do not create a parallel weaker writer.

All host write-back paths must reject:

```text
absolute path
..
.
empty segment
wrong case where canonical checks require exact case
symlink
junction/reparse redirection
unsafe final leaf
destination outside exact owned root
unexpected file/directory
```

Do not follow attacker-controlled links.

---

# 31. Source-files / build context

Update:

```text
scripts/image-validation/source-files.json
```

only for real new Task-4 source files that must enter the sanitized build
context.

Keep:

```text
sorted
unique
exact path set
```

The semantic build-context identity must update through the canonical algorithm
if and only if source-file content/set changes.

Do not include:

```text
goldens
inspect artifacts
host exchange temp roots
```

as generic source files unless the ACTIVE command-specific context contract
requires them through its dedicated validation-input mechanism.

---

# 32. Package/dependency policy

Expected:

```text
no new external dependency
```

Do not add:

```text
sharp
canvas
pixelmatch
pngjs
@playwright/test
puppeteer
```

Use existing browser/Canvas/Playwright foundation.

If a new dependency appears unavoidable:

```text
STOP
report why
do not install it
```

Package/lockfile should remain unchanged unless an existing canonical package
script for validate/update/inspect is explicitly required and absent.

If package scripts are added, they must not change dependencies.

---

# 33. CLI/package scripts

Implement the exact documented command surface.

If root package scripts are already specified by ACTIVE V1, add exactly those.

Do not invent alternate aliases.

Expected conceptual names are likely:

```text
image:validate
image:validate:update
image:validate:inspect
```

but the ACTIVE current docs are authoritative.

If exact package-script naming is not frozen:

```text
STOP
do not invent names
```

---

# 34. Validate/update/inspect stdout/stderr

Use the exact ACTIVE success schemas:

```text
ImageValidationValidateSuccessOutputV1
ImageValidationUpdateSuccessOutputV1
ImageValidationInspectSummaryOutputV1
```

Success JSON is recursively key-sorted compact UTF-8 without BOM and with
exactly one LF. Validate success reports the active profile, `match`, and eight
tuples. Update emits its eight-entry created/replaced/unchanged/removed and
manifest-changed summary only after host transaction success. Inspect match
reports 8 tuples, zero mismatches, and 24 artifacts. Trusted inspect mismatch
with successful artifact writeback emits the summary on stdout, the primary
`pixel_golden_mismatch / pixel_compare` JSON line on stderr, and exits nonzero;
its artifact count is `3 * tupleCount + mismatchCount`.

Every ordinary failure has empty stdout, one canonical primary failure JSON
line on stderr followed by deterministic same-shaped secondary lines, and a
nonzero exit. A mismatch plus writeback failure has empty stdout and preserves
the mismatch primary with host-writeback secondary. No ANSI, progress text,
extra blank line, absolute path, stack, binary/base64, secret, or environment
dump is allowed.

---

# 35. Tests — contracts

Add comprehensive focused tests for:

```text
Golden Manifest strict schema
exact eight-entry coverage
missing entry
extra entry
duplicate entry
wrong time
wrong dimensions
wrong raw PNG SHA
wrong profile
unsafe filename/path
unknown key
non-canonical ordering
```

Use actual canonical schema/version.

---

# 36. Tests — validate

Test at least:

```text
all eight match -> success
one RGBA mismatch -> pixel_golden_mismatch
golden missing -> exact canonical failure
golden manifest invalid -> exact canonical failure
golden root orphan/extra -> exact canonical failure
dimension mismatch
PNG signature/MIME/decode failure
unsupported profile
no repository writes on pass
no repository writes on failure
```

Use mocks only for narrow failure-path unit tests.

Final correctness remains pinned live browser execution.

---

# 37. Tests — update transfer

Test:

```text
exact transfer accepted
unknown file rejected
missing file rejected
extra file rejected
bad SHA rejected
bad manifest binding rejected
unsafe filename rejected
symlink/reparse rejected where platform-testable
wrong run/profile rejected
partial transfer rejected
```

Do not trust container success alone.

---

# 38. Tests — golden writer / rollback

Test transactionally:

```text
new golden set success
replacement success
write failure before manifest
write failure during PNG set
manifest write failure
rollback restores prior exact bytes
no orphan temp/journal
manifest committed last
unrelated sibling content untouched
```

Use deterministic fault injection.

Do not test rollback by weakening path safety.

---

# 39. Tests — inspect

Test:

```text
match -> exactly 3 files
mismatch -> exactly 4 files
match diffSha256 == null
mismatch diffSha256 matches raw diff PNG
actual/expected SHA are raw PNG byte hashes
Inspect Result V3 strict schema
unexpected artifact rejected
artifact root exact
goldens unchanged
absent artifact destination installs successfully
existing canonical destination is completely replaced
old mismatch diff disappears when the new result matches
old match gains a diff when the new result mismatches
unexpected file, subdirectory, symlink/reparse, stage collision, or backup collision refuses before mutation
failure before swap preserves old state
failure after old-to-backup restores old state
failure after new install but before backup cleanup attempts rollback
success leaves no stage/backup transaction directory
```

---

# 40. Tests — cleanup precedence

Test failure + cleanup combinations.

Required invariant:

```text
primary validation/update/inspect failure remains primary
cleanup failure recorded secondarily
```

If write-back/rollback precedence has a more specific ACTIVE rule, follow it
exactly.

---

# 41. Live Task 4 gates

Codex sandbox Docker is NOT authoritative.

If Docker is unavailable in Codex:

```text
do not mark Task 4 live-certified
provide exact Windows PowerShell commands
```

At minimum user-host live certification must execute:

```text
prepare
profile-probe
update initial goldens
validate against generated goldens
inspect a match case
```

Execute the exact private safe mismatch proof with
`APP_PROMO_TASK4_LIVE_MISMATCH=1` and
`scripts/image-validation/test/task4-live-mismatch.test.mjs`. It uses only a launcher-owned shadow
validation projection: projected `animated@500` receives projected `animated@0` bytes and only the
projected manifest/hash controls change. It must observe exactly one mismatch and 25 artifacts,
prove committed golden hashes unchanged, then run normal inspect for 24 match artifacts/no diff and
normal validate. It is not a sixth CLI command and normal commands cannot activate the seam.

---

# 42. Initial golden acceptance gate

Task 4 is NOT complete merely because `update` wrote files.

Required final sequence:

```text
1. clean baseline
2. prepare PASS
3. profile-probe PASS
4. update PASS
5. golden root exact/clean
6. validate PASS
7. inspect PASS for required live case(s)
8. no leftover container
9. no run-unique image
10. no host run root
11. no unexpected exchange/temp artifact
12. repository gates PASS
```

If any step fails:

```text
Task 4 remains incomplete
do not start Task 5
```

---

# 43. Repository gates

Run the complete standard gate set:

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

Run any newly-added Task-4 focused tests explicitly if they are not already
included by `image:validate:test`.

No skipped failures.

---

# 44. Documentation updates

On successful implementation but before user-host live completion, set:

```text
Phase 5 Task 4 — IMPLEMENTED, LIVE CERTIFICATION PENDING
Phase 5 Task 5 — NOT STARTED
```

Only after the full user-host Task-4 live acceptance gate succeeds may status
become:

```text
Phase 5 Task 4 — COMPLETE AND LIVE-CERTIFIED
Phase 5 Task 5 — NOT STARTED
```

Update consistently:

```text
docs/plans/CURRENT_STATE.md
docs/index.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
```

Do not mark Phase 5 complete.

---

# 45. Scope exclusions

Do NOT implement:

```text
Task 5 CI hardening
Template Studio
production render/export
FFmpeg production pipeline
billing
auth
database
migrations
Store Validator behavior beyond existing frozen product scope
new template features
new fixture class
new raster profile
```

---

# 46. Completion report

Return exactly these sections.

## Files Changed

## Preflight Audit

Confirm ACTIVE V1 was implementation-ready.

If not, STOP report instead of this completion structure.

## Golden Manifest

Report exact version/schema ownership, path, entry count and canonical hash rules.

## Golden Coverage

Report all eight exact tuples.

## Validate

Report exact command surface, pass/failure semantics and repository write boundary.

## Update

Report exact command surface and generated transfer behavior.

## Update Transfer

Report schema/version, exact payload cardinality and verification.

## Safe Host Golden Writer

Report destination, transaction order, manifest-last behavior and rollback tests.

## Initial Goldens

Report generated profile root and exact number of PNGs.

If Docker unavailable:

```text
LIVE USER-HOST GOLDEN GENERATION REQUIRED
```

## Inspect

Report exact command surface.

## Inspect Artifacts

Report match and mismatch cardinality.

## Diagnostic JSON

Report exact current schema/version and raw SHA semantics.

## Inspect Result V3

Report strict validation and write-back behavior.

## .gitignore

Report exact artifact ignore rule.

## Failure Mapping

Report codes/stages used by validate/update/inspect.

## Cleanup / Ownership

Report container/image/run-root/exchange ownership.

## Focused Tests

Report file/test counts.

## Repository Gates

Report every required gate.

## Dependencies

State:

```text
new external dependencies: none
```

and report package/lockfile status.

## Live User-Host Commands

Provide exact PowerShell commands for the required live Task-4 certification.

## Live Validation Status

Use exactly one:

```text
LIVE USER-HOST VALIDATION REQUIRED
```

or, only with actual evidence:

```text
LIVE USER-HOST VALIDATION PASSED
```

## Documentation Status

Before live pass:

```text
Phase 5 — Implementation in progress
Phase 5 Task 4 — IMPLEMENTED, LIVE CERTIFICATION PENDING
Phase 5 Task 5 — NOT STARTED
```

After live pass:

```text
Phase 5 — Implementation in progress
Phase 5 Task 4 — COMPLETE AND LIVE-CERTIFIED
Phase 5 Task 5 — NOT STARTED
```

## Scope Audit

## Known Issues

For a successful fully-live-certified Task 4:

```text
None within Task 4 scope.
```

## Final Decision

Use exactly one:

**Phase 5 Task 4 implementation is complete; user-host live certification is pending. Do not start Task 5.**

or

**Phase 5 Task 4 is COMPLETE AND LIVE-CERTIFIED. Review this report before starting Task 5.**

or

**Phase 5 Task 4 remains incomplete. Do not start Task 5.**

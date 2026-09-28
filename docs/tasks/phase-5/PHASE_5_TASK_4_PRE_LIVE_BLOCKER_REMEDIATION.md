# Codex Task — Phase 5 Task 4 Pre-Live Blocker Remediation
## Rollback Journal, Safe Live Mismatch Proof, Inspect Exact-Set, Failure Mapping & Missing Tests

## Purpose

Task 4 implementation exists, but the independent pre-live audit found seven
blockers. This task fixes ONLY those blockers.

Do NOT start Task 5.
Do NOT run user-host live certification in Codex.
Do NOT commit.

After this task, run the pre-live audit again. User-host Docker certification
remains blocked until that re-audit is clean.

---

# 1. Incoming pre-live blockers

Close exactly:

```text
B1. ACTIVE V1 rollback-journal storage is ambiguous.

B2. Host golden writer does not fully implement the exact transaction journal:
    - directory creation can occur outside rollback try boundary
    - createdDirectories not fully tracked
    - createdTemporaryFiles not fully tracked
    - temp sibling cleanup can escape rollback ownership
    - previous committed golden integrity not fully verified before mutation

B3. Exact safe LIVE mismatch/inspect certification procedure is missing.

B4. Inspect Result V3 mismatch tuples are not constrained to the canonical
    exact-eight fixture/time set.

B5. Missing referenced committed golden PNG can escape canonical
    golden_missing/profile_bootstrap framing.

B6. Required command-boundary stdout/stderr framing tests are incomplete.

B7. Required transaction/fault-injection/path-safety tests are incomplete.
```

---

# 2. Current repository state

Expected branch:

```text
main
```

Expected last committed documentation/preflight baseline:

```text
9087939
docs: resolve phase 5 task 4 preflight blockers
```

Task 4 implementation is intentionally UNCOMMITTED.

The working tree may therefore already contain Task 4 implementation changes,
tests, docs/status changes, package scripts, `.gitignore`, source-files updates,
and this/audit task document.

Before changing anything:

```text
git status --short
git diff --name-status
git diff --check
```

Audit the current diff.

If any unrelated Phase 5 Task 5/product/database/migration/production-export
change is present:

```text
STOP
report exact unexpected path
```

Do NOT require a clean worktree.

---

# 3. Mandatory authority

Read CURRENT versions first:

```text
AGENTS.md
docs/index.md
docs/plans/CURRENT_STATE.md
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md

docs/tasks/phase-5/PHASE_5_TASK_4_GOLDEN_ORACLE_VALIDATION_COMMANDS_SAFE_WRITEBACK.md
docs/tasks/phase-5/PHASE_5_TASK_4_PREFLIGHT_DOCUMENTATION_BLOCKERS_FIX.md
docs/tasks/phase-5/PHASE_5_TASK_4_PREFLIGHT_BASELINE_AUTHORIZATION_FIX.md
docs/tasks/phase-5/PHASE_5_TASK_4_PRE_LIVE_IMPLEMENTATION_AUDIT.md
```

Inspect actual current implementation:

```text
scripts/image-validation/task4-contracts.mjs
scripts/image-validation/task4-context.mjs
scripts/image-validation/task4-runtime.mjs
scripts/image-validation/task4-host.mjs
scripts/image-validation/cli.mjs
scripts/image-validation/source-files.json
scripts/image-validation/test/**
package.json
.gitignore
```

Historical remediation files are NON-NORMATIVE.

The exact decisions in THIS task are intentional additions/clarifications to
CURRENT ACTIVE V1.

---

# 4. Canonical decision — rollback journal storage

Resolve the ACTIVE ambiguity now.

Task 4 update rollback is NOT memory-only.

Canonical rule:

```text
rollback metadata may be mirrored in memory for execution,
but every original target byte sequence needed for restoration MUST be persisted
under the current launcher-owned OS-temp run root BEFORE the first repository
mutation that could require those bytes.
```

Exact rollback root:

```text
<host-run-root>/task4-update-rollback/
```

It is host-only.

It is NOT:

```text
inside the repository
inside the container
inside the exchange
inside the golden profile directory
```

It is owned by the current `runId` through the already-owned host run root.

No caller path override.

---

# 5. UpdateDirectoryJournalV1 exact active semantics

Retain/activate the journal fields:

```ts
interface UpdateDirectoryJournalV1 {
  readonly goldenRootExisted: boolean;
  readonly profileDirectoryExisted: boolean;

  readonly createdDirectories: readonly string[];
  readonly createdTemporaryFiles: readonly string[];
}
```

Paths are validated repository-relative/internal transaction paths only.

In addition, the rollback implementation MUST maintain an internal original-file
record for every pre-existing target that may be replaced or removed:

```ts
interface UpdateOriginalFileBackupV1 {
  readonly relativePath: string;
  readonly backupRelativePath: string;
  readonly byteLength: number;
  readonly sha256: string;
}
```

`backupRelativePath` is relative to:

```text
<host-run-root>/task4-update-rollback/
```

and uses only launcher-generated names.

No caller-derived backup path.

The exact public/canonical `UpdateDirectoryJournalV1` does not need to expose
raw bytes.

---

# 6. OS-temp original-byte persistence

Before mutating a pre-existing target:

```text
1. safe-read original bytes
2. compute raw byteLength + SHA-256
3. write those bytes to the owned rollback root
4. safe-read the backup bytes
5. verify byteLength + SHA-256 equal the original
6. only then allow repository mutation
```

Use deterministic launcher-owned backup names.

Recommended exact form:

```text
originals/<zero-padded-index>.bin
```

where index follows deterministic transaction target order.

Do NOT use original filename as an uncontrolled backup path.

The rollback root and `originals/` directory themselves are run-owned temp
state and are removed by the top-level owned run-root cleanup after the
transaction has finished/rolled back.

---

# 7. Transaction begins BEFORE directory creation

The update transaction `try/finally` / rollback boundary MUST begin before any
Task-4-owned repository directory or same-directory temporary file is created.

This includes first-generation creation of:

```text
test/image-output-validation/goldens/
test/image-output-validation/goldens/<activeProfileId>/
```

when absent.

There must be no repository mutation before transaction rollback ownership is
active.

---

# 8. createdDirectories exact behavior

Whenever update creates a missing repository directory:

```text
create
→ verify safe ancestry/final leaf/realpath
→ append exact validated relative path to createdDirectories
```

Only directories created by THIS transaction may be removed by rollback.

Rollback order:

```text
deepest first
```

Removal requires:

```text
still the exact owned directory
not symlink/reparse
empty
```

Never recursively delete.

If unexpectedly non-empty:

```text
do not delete recursively
record secondary rollback/cleanup diagnostic
```

If initial profile directory was absent and rollback succeeds:

```text
profile directory must again be absent
```

If the golden root was transaction-created and is then empty:

```text
it must also be removed
```

---

# 9. createdTemporaryFiles exact behavior

Every repository same-directory temp sibling used for atomic writes MUST be
registered BEFORE writing bytes:

```text
createdTemporaryFiles += tempRelativePath
```

After successful atomic rename:

```text
remove that temp path from createdTemporaryFiles
```

On failure:

```text
rollback owns every still-registered temp file
```

A temp cleanup failure MUST NOT make the file invisible to rollback ownership.

No unjournaled Task-4 temp sibling may remain.

---

# 10. Prior committed golden integrity before mutation

If the active profile golden directory already exists, Task 4 update may mutate
it only if it is a valid previously committed owned golden set.

Before the first repository mutation verify:

```text
manifest.json safely readable
Golden Manifest schema exact
profile/resource/fixture bindings exact
required tuple set exact
profile directory exact contents
no unexpected file/subdirectory
every referenced PNG exists as safe regular file
every referenced PNG raw SHA-256 == manifest sha256
every referenced PNG signature == canonical PNG signature
```

A missing referenced PNG:

```text
golden_missing
stage = profile_bootstrap
```

A present PNG with SHA/signature/manifest-integrity corruption:

```text
golden_manifest_failure
```

with the exact ACTIVE stage from the exhaustive matrix.

Unsafe path stays filesystem-path domain.

Do NOT overwrite/repair a dirty existing golden directory.

---

# 11. Golden writer rollback invariants

Preserve:

```text
render all first
verify transfer all first
verify existing destination all first
persist rollback originals all first
then mutate
```

Commit:

```text
1. atomically write/replace all required PNGs
2. atomically write/replace manifest.json LAST
3. only after manifest commit, remove obsolete prior-manifest-owned PNGs
```

Before-manifest failure:

```text
restore every replaced prior target from OS-temp backup
remove every transaction-created final target
remove every owned temp sibling
restore absent-directory state where applicable
old manifest remains authoritative
```

Manifest-write failure:

```text
restore PNGs
restore prior manifest if platform operation partially changed it
remove owned temps/directories
```

Rollback failure:

```text
original filesystem_write_failure / host_writeback stays primary
rollback/cleanup failures are secondary sanitized diagnostics
never report success
```

No broad cleanup.

---

# 12. Canonical safe live mismatch proof

Freeze one exact user-host live procedure.

It MUST NOT mutate committed canonical goldens.

Use a private TEST-ONLY live mismatch harness.

Exact opt-in environment variable:

```text
APP_PROMO_TASK4_LIVE_MISMATCH=1
```

Exact focused test path:

```text
scripts/image-validation/test/task4-live-mismatch.test.mjs
```

This is NOT a sixth CLI command.

It MUST NOT be reachable from normal:

```text
image:validate
image:validate:update
image:validate:inspect
```

without the explicit test opt-in.

---

# 13. Live mismatch shadow-golden algorithm

Prerequisite:

```text
canonical Task 4 initial goldens already exist
normal image:validate passes
normal image:validate:inspect match passes
```

Test-only live mismatch setup:

```text
target tuple = animated@500
donor tuple  = animated@0
```

Both are frozen 128x128 tuples.

Before Docker launch:

```text
1. safe-read committed active Golden Manifest and both target/donor PNGs
2. prove target and donor filenames are canonical
3. prove both dimensions are 128x128 from manifest
4. prove target SHA != donor SHA
5. snapshot raw SHA-256 of every committed golden profile file for post-test
   immutability proof
```

Then build the NORMAL private validation-input projection in the launcher-owned
host run root.

Only inside that private projection:

```text
copy donor animated@0 PNG bytes over the projected expected bytes for
animated@500

construct a SHADOW projected Golden Manifest where ONLY:
  animated@500.sha256
is changed to the donor raw PNG SHA-256

all profile/resource/fixture bindings, filename, width, height and tuple coverage
remain unchanged
```

The repository Golden Manifest and repository PNGs MUST remain untouched.

Recompute the normal validation-input projection control hashes for the shadow
projection using the existing canonical projection algorithm.

No extra mount.

No caller path.

No production CLI override.

---

# 14. Live mismatch execution requirements

The test-only harness must run the SAME:

```text
derived Task 4 validation image
--network none
--read-only runtime
actual Browser Bridge
actual render pipeline
same-realm expected decode
Inspect Result V3 generation
exchange verification
host inspect artifact writer
cleanup ownership
```

as normal Task 4 inspect, except for the test-only private expected-golden
projection described above.

Expected semantic result:

```text
exactly one mismatch
fixtureId = animated
timeMs = 500
primary = pixel_golden_mismatch / pixel_compare
```

If more/fewer mismatches occur:

```text
live mismatch proof FAILS
```

Expected mismatch artifact count:

```text
3 * 8 + 1 = 25
```

Expected:

```text
animated--t500.diff.png exists
its raw SHA matches diagnostic diffSha256
all seven matching tuples have no diff
```

The command/test expects the semantic mismatch; therefore the test itself may
PASS only if the inspect mismatch contract is observed exactly.

---

# 15. Live mismatch repository immutability proof

After the controlled mismatch run:

```text
re-enumerate committed golden profile directory
recompute raw SHA-256 for every committed file
require exact equality to the pre-test snapshot
```

No restore step should be required because committed goldens were never mutated.

Then user-host certification runs NORMAL:

```text
pnpm image:validate:inspect
```

again.

Expected:

```text
match
24 artifact files
no diff PNG
```

This proves live complete-replacement stale-diff removal.

Then:

```text
pnpm image:validate
```

must still pass.

---

# 16. Live mismatch cleanup

The opt-in live test uses only ordinary run-owned:

```text
container
run-unique image tag
host run root
exchange
private shadow validation projection
```

Top-level cleanup must leave:

```text
no owned container
no run-unique image
no host run root
no shadow projection
no exchange residue
```

`.artifacts/...` is expected repository-local ignored diagnostic output and is
not classified as temp leakage.

---

# 17. Inspect Result V3 — canonical mismatch subset

Fix parser/verification.

Define the canonical tuple-key set from the verified fixture registry:

```text
fixtureId + timeMs
```

For current V1 it is exactly eight tuples.

`outcome.mismatches` MUST be:

```text
a subset of the canonical tuple set
unique by fixtureId/timeMs
sorted in canonical tuple order
```

Reject:

```text
unknown fixtureId
known fixtureId + unknown timeMs
duplicate tuple
unsorted tuple
tuple not in exact registry
```

Do NOT merely validate identifier syntax.

---

# 18. Inspect Result V3 — files derived from semantic result

For every canonical tuple:

```text
actual PNG required
expected PNG required
diagnostic JSON required
diff PNG required iff that tuple is in outcome.mismatches
```

No other artifact.

Thus:

```text
artifactFileCount =
3 * canonicalTupleCount + outcome.mismatches.length
```

For current V1:

```text
24 + mismatchCount
```

The host summary MUST derive `artifactFileCount` from the verified exact staged
file set/semantic mismatch set.

Do NOT trust a caller/container-declared count independently.

Every mismatch summary must correspond to:

```text
diagnostic outcome = pixel_mismatch
diff present
diagnostic diffSha256 == raw diff SHA
```

Every non-mismatch tuple must correspond to:

```text
diagnostic outcome = match
diff absent
diagnostic diffSha256 = null
```

---

# 19. Missing referenced golden failure mapping

Fix command-context building.

When Golden Manifest has a required referenced PNG path and the safe path itself
is valid but the file is absent:

```text
golden_missing
stage = profile_bootstrap
```

This mapping must occur before a generic raw fs error escapes to top-level CLI
framing.

Do NOT let it become:

```text
unsupported_environment / oci_launcher
```

Other cases:

```text
unsafe path/reparse
→ canonical filesystem_path_failure

present but unreadable due non-missing I/O
→ canonical filesystem_read_failure

present but SHA/signature/manifest integrity invalid
→ golden_manifest_failure
```

Use the exact ACTIVE stages for those rows.

Also cover missing `manifest.json` according to the existing ACTIVE matrix.

---

# 20. Top-level generic failure fallback

Audit `cli.mjs`.

A generic catch MUST NOT silently reclassify known Task 4 domain errors.

Known structured `ImageValidationFailureV1` / canonical Task-4 failures must
preserve their:

```text
code
stage
message
secondary diagnostics
```

Only genuinely unclassified launcher failures may use the existing generic
fallback.

Do not broaden `unsupported_environment / oci_launcher`.

---

# 21. Required CLI byte-level tests

Add focused tests that execute the command boundary or an exact injected child
boundary and assert RAW bytes.

Cover:

### Validate success

```text
stdout = one canonical compact success JSON + LF
stderr = empty
exit 0
```

### Validate failure

```text
stdout = empty
stderr = one primary canonical compact failure JSON + LF
exit nonzero
```

### Update success

```text
stdout exact canonical summary + LF
stderr empty
exit 0
```

### Update writeback failure

```text
stdout empty
stderr canonical primary + optional deterministic secondary lines
exit nonzero
```

### Inspect match

```text
stdout canonical match summary + LF
stderr empty
exit 0
```

### Inspect trusted pixel mismatch + successful artifact write

```text
stdout canonical pixel_mismatch summary + LF
stderr primary pixel_golden_mismatch line + LF
exit nonzero
```

### Inspect pixel mismatch + artifact writeback failure

```text
stdout empty
stderr mismatch primary first
stderr host_writeback secondary after it
exit nonzero
```

### Secondary cleanup

Verify deterministic line ordering.

For all byte tests:

```text
no CR
no ANSI
no prefix prose
no extra blank line
no trailing spaces
exactly one LF per JSON line
canonical key ordering
```

---

# 22. Required golden transaction fault injection

Add deterministic tests for at least:

```text
initial golden profile directory absent -> success

directory creation failure before first file
profile-directory creation success then later failure
golden-root creation success then later failure

first PNG temp create failure
mid-PNG write failure
mid-PNG temp cleanup failure
PNG atomic rename failure
manifest temp create/write failure
manifest atomic rename failure

obsolete prior-owned PNG deletion failure

rollback original restore failure
rollback temp removal failure
rollback directory removal failure
```

Assert:

```text
primary failure stable
rollback failures secondary
prior exact file bytes restored when rollback succeeds
initial absent state restored when rollback succeeds
no unowned file deleted
no broad recursive cleanup
no orphan owned temp when cleanup succeeds
manifest-last ordering
```

---

# 23. Required existing-golden integrity tests

Before update mutation, test:

```text
valid prior set accepted
missing referenced PNG -> golden_missing/profile_bootstrap
SHA-mismatched prior PNG -> golden_manifest_failure
bad PNG signature -> golden_manifest_failure
extra regular file -> golden_manifest_failure
orphan PNG -> golden_manifest_failure
subdirectory -> golden_manifest_failure or exact active path mapping
symlink/reparse -> filesystem path failure
```

Prove destination has not been mutated when preflight rejects it.

---

# 24. Required Inspect Result V3 tests

Add:

```text
unknown mismatch fixture rejected
known fixture + unsupported time rejected
duplicate mismatch tuple rejected
unsorted mismatch tuples rejected
known one-mismatch exact set accepted
declared/derived artifact count cannot drift
mismatch missing diff rejected
match with diff rejected
mismatch diagnostic with null diffSha rejected
match diagnostic with non-null diffSha rejected
```

---

# 25. Required live mismatch test structure

Create:

```text
scripts/image-validation/test/task4-live-mismatch.test.mjs
```

and only the minimal private test-support files necessary.

Normal test suite behavior when env var absent:

```text
test is skipped or live test body is not executed
no Docker
no repository golden mutation
```

With:

```text
APP_PROMO_TASK4_LIVE_MISMATCH=1
```

it performs Sections 13–16.

Do NOT add another root package script unless ACTIVE V1 explicitly requires one.

The user can invoke the exact Vitest path directly.

---

# 26. Source manifest

If new runtime/test-support source files must enter the derived Docker build
context, update:

```text
scripts/image-validation/source-files.json
```

exactly.

Rules:

```text
sorted
unique
real build/runtime need only
```

Do not add docs, goldens or `.artifacts` as generic source projection files.

If `task4-live-mismatch.test.mjs` itself is host-only and does not need to be in
the image, do not add it merely because it exists.

---

# 27. Documentation synchronization

Update ACTIVE:

```text
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/tasks/phase-5/PHASE_5_TASK_4_GOLDEN_ORACLE_VALIDATION_COMMANDS_SAFE_WRITEBACK.md
docs/plans/CURRENT_STATE.md
docs/index.md
```

Freeze:

```text
OS-temp rollback original-byte persistence
transaction boundary before directory creation
createdDirectories
createdTemporaryFiles
existing golden integrity preflight
exact test-only live mismatch shadow projection
animated@500 target / animated@0 donor
canonical mismatch subset validation
missing golden mapping
required test additions
```

Status remains:

```text
Phase 5 — Implementation in progress
Phase 5 Task 4 — IMPLEMENTED, LIVE CERTIFICATION PENDING
Phase 5 Task 5 — NOT STARTED
```

Do NOT mark Task 4 complete.

---

# 28. Do not alter frozen identities

These remain unchanged:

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

If any change is required:

```text
STOP
report why
```

Do not silently regenerate Task 3 catalog/profile.

---

# 29. Dependency policy

Expected:

```text
new external dependencies: none
```

Do not add PNG/image libraries.

Do not change `pnpm-lock.yaml`.

Use:

```text
Node built-ins
existing Playwright/browser path
existing Task 2/3/4 helpers
```

---

# 30. Non-Docker focused gates

Run at least:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm image:validate:test
pnpm test
pnpm build
pnpm security:secrets
git diff --check
```

Also:

```text
Scene Renderer canonical visual regression
dependency audit
```

Run new Task 4 focused test files directly if needed.

Do NOT claim user-host live certification from these tests.

---

# 31. Mandatory pre-live re-audit

After implementation/gates, re-run the logic of:

```text
docs/tasks/phase-5/PHASE_5_TASK_4_PRE_LIVE_IMPLEMENTATION_AUDIT.md
```

Do NOT modify files during that re-audit.

All A–L audits must pass.

Only then report:

```text
AUTHORIZED — run the Task 4 user-host live certification.
```

If any audit remains blocked:

```text
NOT AUTHORIZED
```

---

# 32. Completion report

Return exactly these sections.

## Files Changed

## Incoming Blockers

List B1–B7.

## Rollback Journal

Report:

```text
OS-temp rollback root
original-byte persistence
createdDirectories
createdTemporaryFiles
transaction start boundary
rollback ordering
```

## Existing Golden Integrity

Report exact mutation-preflight checks and failure mappings.

## Inspect Result V3

Report canonical mismatch subset enforcement and derived exact file set.

## Missing Golden Mapping

Report exact:

```text
golden_missing / profile_bootstrap
```

proof.

## CLI Framing Tests

Report raw-byte cases and counts.

## Transaction Fault-Injection Tests

Report covered failure points.

## Safe Live Mismatch Harness

Report exactly:

```text
env gate
test path
target animated@500
donor animated@0
shadow projection only
repository golden hashes unchanged
expected one mismatch
25 mismatch artifacts
normal inspect restores 24 match artifacts
```

Do NOT claim it was live-executed if Docker was unavailable.

## Focused Tests

Report files/tests.

## Repository Gates

Report all gates.

## Frozen Identity

Confirm all five values unchanged.

## Dependencies

State:

```text
new external dependencies: none
pnpm-lock.yaml: unchanged
```

## Pre-Live Re-Audit

Report A–L.

## User-Host Live Authorization

Use exactly one:

```text
AUTHORIZED — run the Task 4 user-host live certification.
```

or:

```text
NOT AUTHORIZED — fix the remaining blocker(s) before any Task 4 user-host live run.
```

## Documentation Status

Use:

```text
Phase 5 — Implementation in progress
Phase 5 Task 4 — IMPLEMENTED, LIVE CERTIFICATION PENDING
Phase 5 Task 5 — NOT STARTED
```

## Scope Audit

## Known Issues

If all non-live blockers are closed:

```text
User-host Docker live certification remains pending.
```

## Final Decision

Use exactly one:

**Task 4 pre-live blockers are resolved and the implementation passes re-audit. User-host live certification may proceed.**

or

**Task 4 still has pre-live blocker(s). Do not run user-host live certification or start Task 5.**

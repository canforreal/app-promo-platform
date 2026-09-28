# Codex Task — Phase 5 Task 4 Live Certification Closure

## Purpose

Close Phase 5 Task 4 after successful user-host Docker/Chromium live certification.

This is a DOCUMENTATION / STATUS closure task only.

Do NOT change Task 4 implementation semantics.
Do NOT regenerate goldens.
Do NOT modify the live-certified golden PNG bytes or manifest.
Do NOT start Task 5.
Do NOT commit.

The repository is intentionally uncommitted because Task 4 implementation,
tests, documentation, package scripts, `.gitignore`, source manifest changes,
and the newly generated canonical goldens are waiting for final closure review.

---

# 1. Authoritative user-host live evidence

The following sequence completed successfully in normal Windows PowerShell with
Docker Desktop active.

## Docker

```text
Docker client/server available
Linux containers
Architecture: x86_64
Docker info exit = 0
```

## Prepare

```text
pnpm image:validate:prepare
PREPARE EXIT=0
```

## Profile probe

```text
pnpm image:validate:profile-probe -- --json
PROFILE_PROBE EXIT=0
```

Observed authoritative attestation remained:

```json
{
  "arch": "x64",
  "chromiumExecutableSha256": "8c599d43aec53f2460a31ae2f4af6bd863f8258b34ff519564bc5d4726bfaa1e",
  "chromiumVersion": "153.0.8010.12",
  "deviceScaleFactor": 1,
  "environmentBootstrapSha256": "62103af4a9e2bc21ae38fd1d1b447ad5a69a7cbb3466da899bbb919fbbf7b3c4",
  "linuxContainerImage": {
    "digest": "sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27",
    "repository": "mcr.microsoft.com/playwright",
    "tag": "v1.63.0-noble"
  },
  "locale": "en-US",
  "nodeVersion": "v24.20.0",
  "osIdentity": "sha256:b38fdf08b70a6b7b9092dbb3bde51411a61cc10d234bc5f4d75d592e9def6bef",
  "platform": "linux",
  "playwrightVersion": "1.63.0",
  "rasterContractId": "pw-1.63.0-noble-amd64-v1",
  "timezone": "UTC",
  "version": 1
}
```

---

# 2. Initial canonical golden generation

Command:

```text
pnpm image:validate:update
```

Result:

```json
{
  "command": "update",
  "createdCount": 8,
  "entryCount": 8,
  "manifestChanged": true,
  "profileId": "linux-x64-726837e5b87a",
  "removedObsoleteCount": 0,
  "replacedCount": 0,
  "schemaVersion": 1,
  "unchangedByteCount": 0
}
```

Exit:

```text
UPDATE EXIT=0
```

Exact generated canonical profile root:

```text
test/image-output-validation/goldens/linux-x64-726837e5b87a/
```

Exact contents observed:

```text
animated--t0.png
animated--t500.png
animated--t1000.png
group-responsive--t0.png
media-device--t0.png
static-core--t0.png
text-font--t0.png
transition--t500.png
manifest.json
```

Counts:

```text
GOLDEN_PNG_COUNT=8
GOLDEN_MANIFEST_COUNT=1
GOLDEN_TOTAL_FILES=9
```

These files are now the canonical Phase 5 Task 4 golden set.

Do NOT rewrite or regenerate them in this closure task.

---

# 3. Exact validate after initial update

Command:

```text
pnpm image:validate
```

Result:

```json
{
  "command": "validate",
  "outcome": "match",
  "profileId": "linux-x64-726837e5b87a",
  "schemaVersion": 1,
  "validatedTupleCount": 8
}
```

Exit:

```text
VALIDATE_AFTER_UPDATE EXIT=0
```

---

# 4. Initial live inspect match

Command:

```text
pnpm image:validate:inspect
```

Result:

```json
{
  "artifactFileCount": 24,
  "command": "inspect",
  "mismatchCount": 0,
  "outcome": "match",
  "profileId": "linux-x64-726837e5b87a",
  "schemaVersion": 1,
  "tupleCount": 8
}
```

Exit:

```text
INSPECT_MATCH_INITIAL EXIT=0
```

Observed exact artifact state:

```text
ARTIFACT_COUNT=24
DIFF_COUNT=0
```

---

# 5. Live controlled mismatch certification

The exact opt-in live mismatch harness was run:

```text
APP_PROMO_TASK4_LIVE_MISMATCH=1
node .\node_modules\vitest\vitest.mjs run .\scripts\image-validation\test\task4-live-mismatch.test.mjs
```

Result:

```text
1 test file passed
1 test passed

Task 4 private live mismatch proof
✓ uses a shadow projection and leaves committed goldens immutable

LIVE_MISMATCH EXIT=0
```

This is authoritative user-host Docker/Chromium evidence for the canonical
shadow-projection mismatch path.

Do not replace this proof with a mock/fake-exchange test in documentation.

---

# 6. Complete-replacement / stale-diff live proof

After the controlled mismatch proof, normal inspect was run again:

```text
pnpm image:validate:inspect
```

Result:

```json
{
  "artifactFileCount": 24,
  "command": "inspect",
  "mismatchCount": 0,
  "outcome": "match",
  "profileId": "linux-x64-726837e5b87a",
  "schemaVersion": 1,
  "tupleCount": 8
}
```

Exit:

```text
INSPECT_MATCH_AFTER_MISMATCH EXIT=0
```

Final artifact state:

```text
ARTIFACT_COUNT=24
DIFF_COUNT=0
```

Therefore the live run proves:

```text
inspect complete replacement works
stale mismatch diff is absent after returning to a match
```

---

# 7. Final canonical golden immutability / validation proof

Final command:

```text
pnpm image:validate
```

Result:

```json
{
  "command": "validate",
  "outcome": "match",
  "profileId": "linux-x64-726837e5b87a",
  "schemaVersion": 1,
  "validatedTupleCount": 8
}
```

Exit:

```text
FINAL_VALIDATE EXIT=0
```

This proves the controlled live mismatch harness did not corrupt the committed
canonical golden set.

---

# 8. Cleanup evidence

After all live commands:

```text
owned validation containers remaining = 0
run-unique validation image tags remaining = 0
host validation run-root residue = 0
```

The exact checks returned empty output for:

```text
docker ps -a --filter "name=app-promo-image-validation-"
docker image ls --filter "reference=app-promo-image-validation:*"
$TEMP/app-promo-image-validation children
```

`.artifacts/image-output-validation/` is expected ignored diagnostic output and
is not host temp residue.

---

# 9. Git/diff evidence

Final live sequence also ran:

```text
git diff --check
```

Result:

```text
PASS
```

LF -> CRLF messages are Git working-copy warnings only and are not
`git diff --check` failures.

The working tree is intentionally uncommitted.

Expected Task 4 changes include:

```text
.gitignore
package.json
Task 4 implementation/runtime/context/writer/CLI files
Task 4 tests
source-files.json
Task 4 canonical docs/status
Task 4 task/audit/remediation task documents
test/image-output-validation/goldens/**
```

Inspect `.artifacts` must remain ignored and must not be staged into the future
Task 4 commit.

---

# 10. Frozen Task 3 / Task 4 profile identity

These values remain unchanged:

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

Do NOT modify them.

---

# 11. Required canonical status changes

After this closure documentation task:

```text
Phase 5 — Implementation in progress

Phase 5 Task 2 — COMPLETE AND LIVE-CERTIFIED

Phase 5 Task 3 — COMPLETE AND LIVE-CERTIFIED

Phase 5 Task 4 — COMPLETE AND LIVE-CERTIFIED

Phase 5 Task 5 — NOT STARTED
```

Task 4 is no longer:

```text
IMPLEMENTED, LIVE CERTIFICATION PENDING
```

Do NOT mark Phase 5 complete.

Do NOT start Task 5.

---

# 12. Documents to update

At minimum inspect/update status and completion evidence in:

```text
docs/plans/CURRENT_STATE.md
docs/index.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/tasks/phase-5/PHASE_5_TASK_4_GOLDEN_ORACLE_VALIDATION_COMMANDS_SAFE_WRITEBACK.md
```

If repository convention indexes task files, add this closure task to the
appropriate index/status area.

Do not rewrite historical remediation documents merely to make old status text
current.

---

# 13. No implementation mutation

This closure task MUST NOT modify:

```text
apps/**
packages/**
scripts/image-validation/**
test/image-output-validation/**
package.json
pnpm-lock.yaml
.gitignore
CI
database
migrations
```

In particular:

```text
do not regenerate golden PNGs
do not rewrite manifest.json
do not rerun image:validate:update
do not change source-files.json
do not change Task 4 tests
```

If any implementation/golden/profile file changes during this closure task:

```text
STOP
report unexpected mutation
```

---

# 14. Closure gates

Run:

```text
pnpm format:check
git diff --check
```

Also run repository-native documentation/index/link consistency checks.

If repository convention requires broader docs-only gates, run them.

Do not rerun Docker merely for status closure.

Do not claim a new live result beyond the supplied authoritative evidence.

---

# 15. Final worktree audit

Before completion report:

```text
git status --short
git diff --check
git diff --name-status
```

Confirm closure-task semantic edits are documentation/status only.

The overall working tree will still contain the reviewed Task 4 implementation
and generated canonical goldens waiting for commit.

Do NOT commit.

---

# 16. Completion report

Return exactly these sections.

## Documents Changed

List only files changed by THIS closure task.

## Live Certification Evidence

Report:

```text
Docker info = PASS
prepare = PASS
profile-probe = PASS
update = PASS
validate-after-update = PASS
inspect-match-initial = PASS
live controlled mismatch = PASS
inspect-match-after-mismatch = PASS
final validate = PASS
```

## Golden Set

Report:

```text
profileId = linux-x64-726837e5b87a
PNG count = 8
manifest count = 1
total profile files = 9
```

List the exact eight PNG names.

## Inspect Proof

Report:

```text
initial match artifacts = 24
initial diff count = 0
controlled live mismatch proof = PASS
post-mismatch normal inspect artifacts = 24
post-mismatch diff count = 0
```

## Golden Immutability

State that final normal validate passed after the shadow-projection mismatch
proof.

## Cleanup

Report:

```text
containers = 0
run-unique images = 0
host run roots = 0
```

## Frozen Identity

Report all five frozen values unchanged.

## Documentation Status

Use exactly:

```text
Phase 5 — Implementation in progress
Phase 5 Task 2 — COMPLETE AND LIVE-CERTIFIED
Phase 5 Task 3 — COMPLETE AND LIVE-CERTIFIED
Phase 5 Task 4 — COMPLETE AND LIVE-CERTIFIED
Phase 5 Task 5 — NOT STARTED
```

## Closure Gates

Report docs/status gates.

## Scope Audit

Confirm:

```text
no Task 4 source semantic change
no test semantic change
no golden regeneration
no profile/resource/fixture identity change
no package/lockfile/.gitignore change
no Task 5 work
```

## Git Status

Report branch and state that the full Task 4 implementation/goldens/closure are
still intentionally uncommitted.

## Known Issues

For successful closure:

```text
None within Phase 5 Task 4 scope.
```

## Final Decision

Use exactly:

**Phase 5 Task 4 is COMPLETE AND LIVE-CERTIFIED. Task 5 remains NOT STARTED. Review this closure report before committing Task 4 or starting Task 5.**

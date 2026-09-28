# Codex Task — Phase 5 Task 5 User-Host Live Certification Recording
## Record successful local Docker/Chromium certification; hosted CI remains pending

## Purpose

Record the successful Task 5 USER-HOST Docker/Chromium live certification in
canonical Phase 5 documentation.

This is a DOCUMENTATION / STATUS task only.

Do NOT modify Task 5 implementation.
Do NOT rerun Docker.
Do NOT trigger hosted CI.
Do NOT modify or regenerate goldens.
Do NOT start Task 6.
Do NOT commit.

Task 5 is NOT COMPLETE yet because CURRENT canonical contract requires:

```text
Z2 — at least one actual hosted CI PASS before Task 5 can be COMPLETE.
```

---

# 1. Authoritative user-host evidence

The following Task 5 user-host sequence has now succeeded across the completed
live runs.

## Docker / Buildx

```text
Docker Desktop available
Docker Engine linux/amd64
docker version = PASS
docker buildx version = PASS
```

Observed host tooling included:

```text
Docker Engine 29.8.0
Docker Desktop 4.92.0
Buildx v0.37.1
```

These tool versions are evidence only. They are NOT raster identity.

Raster identity remains the frozen derived-image/profile contract.

---

# 2. Prepare

Canonical command:

```text
pnpm image:validate:prepare
```

Observed:

```text
PREPARE EXIT=0
```

---

# 3. Raw profile-probe reproducibility

Two REAL profile probes were executed consecutively.

The proof compared RAW stdout byte buffers.

It did NOT use:

```text
TrimEnd
trim
PowerShell Out-String normalization
Bash command substitution
JSON parse + reserialize
```

The successful proof emitted:

```text
RAW_PROFILE_PROBE_EQUALITY=PASS
```

The actual canonical probe payload remained:

```json
{"arch":"x64","chromiumExecutableSha256":"8c599d43aec53f2460a31ae2f4af6bd863f8258b34ff519564bc5d4726bfaa1e","chromiumVersion":"153.0.8010.12","deviceScaleFactor":1,"environmentBootstrapSha256":"62103af4a9e2bc21ae38fd1d1b447ad5a69a7cbb3466da899bbb919fbbf7b3c4","linuxContainerImage":{"digest":"sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27","repository":"mcr.microsoft.com/playwright","tag":"v1.63.0-noble"},"locale":"en-US","nodeVersion":"v24.20.0","osIdentity":"sha256:b38fdf08b70a6b7b9092dbb3bde51411a61cc10d234bc5f4d75d592e9def6bef","platform":"linux","playwrightVersion":"1.63.0","rasterContractId":"pw-1.63.0-noble-amd64-v1","timezone":"UTC","version":1}
```

The two raw stdout sequences were byte-identical.

---

# 4. Validate

Canonical committed-golden validation passed:

```text
pnpm image:validate
```

Observed result:

```json
{"command":"validate","outcome":"match","profileId":"linux-x64-726837e5b87a","schemaVersion":1,"validatedTupleCount":8}
```

Observed:

```text
VALIDATE EXIT=0
```

---

# 5. Task 5 live hardening proof

The exact opt-in live test ran with:

```text
APP_PROMO_TASK5_LIVE_HARDENING=1
```

Test:

```text
scripts/image-validation/test/task5-live-hardening.test.mjs
```

Observed:

```text
Test Files  1 passed (1)
Tests       1 passed (1)

Task 5 private live external-request proof
uses the shadow-only external request and leaves goldens immutable

TASK5_LIVE_HARDENING EXIT=0
```

This is real user-host Docker/Chromium evidence.

Do NOT describe it as a mock-only proof.

---

# 6. Canonical failure path proven live

The Task 5 live hardening proof exercises the real browser/runtime external
request rejection path.

The canonical failure domain remains:

```text
browser_resource_failure
stage = external_request
```

The remediation's canonical raw failure framing remains:

```text
code,message,stage
```

Do NOT change the serializer/parser contract in this recording task.

---

# 7. Golden immutability

Before/after live certification snapshots covered the exact active profile set:

```text
animated--t0.png
animated--t500.png
animated--t1000.png
group-responsive--t0.png
manifest.json
media-device--t0.png
static-core--t0.png
text-font--t0.png
transition--t500.png
```

Observed:

```text
GOLDEN_IMMUTABILITY=PASS
```

Task 5 did NOT update or regenerate canonical goldens.

---

# 8. Cleanup / residue

After certification:

```text
OWNED_CONTAINER_COUNT=0
RUN_UNIQUE_IMAGE_COUNT=0
HOST_RUN_ROOT_RESIDUE_COUNT=0
```

No owned validation container remains.

No run-unique Task 5 validation image tag remains.

No host run-root residue remains.

Do not add global-prune language.

---

# 9. Diff check

Observed:

```text
git diff --check = PASS
```

Windows LF/CRLF working-copy notices are warnings only and were not
`git diff --check` failures.

---

# 10. Frozen identity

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

Do not change them.

---

# 11. Hosted CI is still required

CURRENT canonical completion decision:

```text
Z2 — one actual hosted CI PASS is required before Task 5 can be COMPLETE.
```

User-host live certification success does NOT close Task 5.

Do NOT claim:

```text
Task 5 COMPLETE
Task 5 CLOSED
Phase 5 COMPLETE
```

Hosted CI has not yet run against the final Task 5 commit.

---

# 12. Canonical status after this recording task

Keep the formal Task 5 status:

```text
Phase 5 — Implementation in progress
Phase 5 Task 2 — COMPLETE AND LIVE-CERTIFIED
Phase 5 Task 3 — COMPLETE AND LIVE-CERTIFIED
Phase 5 Task 4 — COMPLETE AND LIVE-CERTIFIED
Phase 5 Task 5 — IMPLEMENTED, CERTIFICATION PENDING
Phase 5 Task 6 — NOT STARTED
```

Add an explicit subordinate note:

```text
Task 5 user-host Docker/Chromium live certification — PASSED
Task 5 hosted CI certification — PENDING
```

Do not invent a new top-level state if the repository's status vocabulary does
not already define one.

---

# 13. Documents to update

At minimum inspect/update:

```text
docs/plans/CURRENT_STATE.md
docs/index.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/tasks/phase-5/PHASE_5_TASK_5_CI_SECURITY_DETERMINISM_LIFECYCLE_HARDENING.md
```

If repository convention indexes this recording task, include:

```text
docs/tasks/phase-5/PHASE_5_TASK_5_USER_HOST_LIVE_CERTIFICATION_RECORD.md
```

Do not rewrite historical remediation files.

---

# 14. No implementation mutation

This task MUST NOT modify:

```text
.github/workflows/**
apps/**
packages/**
scripts/image-validation/**
test/image-output-validation/**
package.json
pnpm-lock.yaml
.gitignore
database
migrations
```

In particular:

```text
do not modify CI
do not rerun/update goldens
do not change browser bridge
do not change hardening tests
do not change source-files.json
```

If any non-doc file changes:

```text
STOP
report exact unexpected mutation
```

---

# 15. Documentation gates

Run:

```text
pnpm format:check
git diff --check
```

Also run repository-native:

```text
docs/index AVAILABLE-target consistency
changed-document local link consistency
Task 5 status consistency
```

Do not rerun Docker.

Do not trigger hosted CI.

---

# 16. Final worktree audit

Before reporting:

```text
git status --short
git diff --name-status
git diff --check
```

Confirm THIS recording task changed documentation/status only.

The full Task 5 implementation remains intentionally uncommitted and will be
committed only after this report is reviewed.

---

# 17. Completion report

Return exactly these sections.

## Documents Changed

List only files modified by THIS recording task.

## User-Host Live Evidence

Report:

```text
Docker = PASS
Buildx = PASS
prepare = PASS
raw profile-probe equality = PASS
validate = PASS
Task 5 live hardening = PASS
```

## Raw Profile Reproducibility

Report:

```text
two real probes
raw Buffer equality
exact one-LF framing
no normalization
PASS
```

## External Request Live Proof

Report:

```text
real Docker/Chromium proof = PASS
canonical failure domain = browser_resource_failure / external_request
```

## Golden Immutability

Report:

```text
exact golden set = 8 PNG + manifest
before/after bytes unchanged
PASS
```

## Cleanup

Report:

```text
owned containers = 0
run-unique images = 0
host run-root residue = 0
```

## Frozen Identity

Report all five frozen values unchanged.

## Hosted CI Requirement

State exactly:

```text
Z2 — one actual hosted CI PASS is still required before Task 5 can be COMPLETE.
```

## Documentation Status

Use:

```text
Phase 5 — Implementation in progress
Phase 5 Task 2 — COMPLETE AND LIVE-CERTIFIED
Phase 5 Task 3 — COMPLETE AND LIVE-CERTIFIED
Phase 5 Task 4 — COMPLETE AND LIVE-CERTIFIED
Phase 5 Task 5 — IMPLEMENTED, CERTIFICATION PENDING
Phase 5 Task 6 — NOT STARTED

Task 5 user-host Docker/Chromium live certification — PASSED
Task 5 hosted CI certification — PENDING
```

## Closure Gates

## Scope Audit

Confirm:

```text
documentation/status only
no implementation change
no CI change
no golden change
no dependency/lockfile change
no Task 6 work
```

## Git Status

State that Task 5 implementation + docs remain intentionally uncommitted.

## Known Issues

Use:

```text
One actual hosted CI PASS remains required before Task 5 can be completed.
```

## Final Decision

Use exactly:

**Task 5 user-host live certification is PASSED. Task 5 remains IMPLEMENTED, CERTIFICATION PENDING until one actual hosted CI PASS is obtained. Task 6 remains NOT STARTED.**

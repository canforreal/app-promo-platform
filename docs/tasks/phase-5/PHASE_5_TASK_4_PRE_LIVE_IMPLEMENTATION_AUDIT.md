# Codex Task — Phase 5 Task 4 Pre-Live Implementation Audit
## Verify Task 4 implementation report against ACTIVE V1 before any user-host Docker run

## Purpose

This is a REVIEW-ONLY audit.

Task 4 implementation has been reported complete with user-host live
certification pending. Before any user-host `update / validate / inspect` run,
independently verify the implementation and report against the CURRENT ACTIVE V1
contract.

Do NOT change files in this task.
Do NOT generate goldens.
Do NOT run Docker.
Do NOT start Task 5.
Do NOT commit.

If a discrepancy is confirmed, report it as a blocker and STOP.

---

# 1. Repository state

Expected implementation-start baseline:

```text
07ba645
```

Expected documentation/preflight commit:

```text
9087939
```

The working tree is expected to contain the uncommitted Task 4 implementation.

First record:

```text
git status --short
git diff --name-status
git diff --check
```

Do NOT require a clean worktree; Task 4 implementation is intentionally
uncommitted.

Reject unrelated changes outside Task 4 scope.

---

# 2. Mandatory authority

Read CURRENT versions of:

```text
AGENTS.md
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/CURRENT_STATE.md
docs/index.md
docs/tasks/phase-5/PHASE_5_TASK_4_GOLDEN_ORACLE_VALIDATION_COMMANDS_SAFE_WRITEBACK.md
docs/tasks/phase-5/PHASE_5_TASK_4_PREFLIGHT_DOCUMENTATION_BLOCKERS_FIX.md
docs/tasks/phase-5/PHASE_5_TASK_4_PREFLIGHT_BASELINE_AUTHORIZATION_FIX.md
```

Then inspect the actual Task 4 implementation and tests:

```text
scripts/image-validation/**
package.json
.gitignore
test/image-output-validation/**
apps/web/app/dev/image-output-validation/**
```

Historical remediation documents are NON-NORMATIVE unless the CURRENT ACTIVE
authority explicitly retains the contract.

---

# 3. Audit A — Golden rollback journal storage

The implementation report states:

```text
Existing bytes are journaled in memory and restored on pre-commit failure.
```

Determine the CURRENT ACTIVE V1 requirement.

Search ACTIVE authority for:

```text
rollback journal
OS-temp
in-memory
journal
rollback
manifest last
```

Then inspect the actual writer implementation.

Answer exactly one:

```text
A1 — ACTIVE V1 requires an OS-temp rollback journal and implementation uses it.
PASS.

A2 — ACTIVE V1 explicitly permits/requires in-memory rollback bytes and
implementation matches.
PASS.

A3 — ACTIVE V1 requires OS-temp rollback journal but implementation keeps the
rollback journal only in process memory.
BLOCKER.

A4 — ACTIVE V1 is ambiguous about rollback journal storage.
BLOCKER — documentation ambiguity.
```

Do not infer that "rollback works" is sufficient if storage location is frozen.

If BLOCKER, cite exact ACTIVE section and exact implementation function/file.

---

# 4. Audit B — Golden transaction semantics

Independently verify:

```text
all render outputs completed before repository mutation
all exchange verification completed before repository mutation
existing golden destination precondition checked
PNGs committed before manifest
manifest committed last
obsolete prior-manifest-owned PNG policy exact
failure before manifest restores exact prior state
manifest failure restores exact prior state
rollback failure remains secondary
no unknown file is deleted
no broad recursive cleanup
```

Report any mismatch.

---

# 5. Audit C — User-host live mismatch requirement

The Task 4 plan requires user-host live certification to include:

```text
prepare
profile-probe
update
validate
inspect match
safe mismatch/inspect proof without corrupting canonical goldens
```

The implementation completion report supplied:

```text
pnpm vitest run scripts/image-validation/test/task4-safety.test.mjs
```

as the "safe mismatch/write-back proof".

Determine whether CURRENT ACTIVE V1 explicitly allows a focused Vitest safety
test to satisfy the LIVE mismatch/inspect proof.

Answer exactly one:

```text
C1 — ACTIVE V1 explicitly defines the Vitest command as sufficient live
mismatch proof.
PASS.

C2 — ACTIVE V1 defines another exact controlled user-host mismatch procedure.
REPORT exact procedure.

C3 — ACTIVE V1 requires a live mismatch/inspect proof but does not define an
exact safe procedure.
BLOCKER — live certification procedure incomplete.

C4 — The supplied Vitest command is not a live Docker/Chromium inspect mismatch
proof and therefore cannot satisfy the live gate.
BLOCKER.
```

Do NOT invent a destructive mismatch procedure.

Do NOT modify canonical goldens to create a mismatch unless CURRENT ACTIVE V1
already defines an exact reversible procedure.

---

# 6. Audit D — Initial golden generation and validation order

Verify actual command implementation supports exactly:

```text
prepare
profile-probe
update
golden root exact/clean
validate
inspect match
cleanup
```

`update` must be capable of the first generation when the profile golden
directory is absent.

`validate` and `inspect` must require committed expected goldens.

No golden PNG may be generated by tests or host-side image libraries.

---

# 7. Audit E — Golden Manifest serialization

The implementation report states:

```text
recursively canonicalized keys
two-space indentation
one final LF
```

Verify this exactly matches ACTIVE Golden Manifest V1.

Also verify:

```text
manifest filename = manifest.json
8 entries exactly
entry order exact
raw PNG SHA-256
profileFingerprintSha256 exact
resourceManifestSha256 exact
fixtureRegistrySha256 exact
unknown keys rejected
```

If ACTIVE control-file compact JSON rules do NOT apply to Golden Manifest,
state that distinction explicitly.

---

# 8. Audit F — Inspect artifact exact set

Verify actual implementation follows CURRENT rule:

```text
match tuple:
  actual.png
  expected.png
  diagnostic JSON
  NO diff.png

mismatch tuple:
  actual.png
  expected.png
  diff.png
  diagnostic JSON
```

Therefore:

```text
artifactFileCount = 3 * tupleCount + mismatchCount
```

For all-match current V1:

```text
tupleCount = 8
artifactFileCount = 24
```

Verify:

```text
diffSha256 = null on match
stale diff removed by complete replacement
stage/backup directories are run-owned
unexpected existing artifact refuses mutation
rollback semantics exact
```

---

# 9. Audit G — Failure mapping spot-check

Against the ONE ACTIVE exhaustive matrix, verify at least:

```text
valid registry + zero exact runtime match
→ unsupported_environment / profile_bootstrap

malformed profile registry
→ profile_manifest_failure / profile_bootstrap

missing committed golden
→ exact active code/stage

committed golden SHA/signature/decode/dimension corruption
→ exact active code/stage

actual PNG MIME/signature/decode/dimension failure
→ exact active code/stage

pixel mismatch
→ pixel_golden_mismatch / pixel_compare

untrusted update/inspect transfer
→ exact active host-writeback failure

inspect pixel mismatch + writeback failure
→ mismatch primary + writeback secondary
```

Do not rely on the completion report; inspect implementation and ACTIVE matrix.

---

# 10. Audit H — CLI output bytes

Verify exact success/failure framing for:

```text
image:validate
image:validate:update
image:validate:inspect
```

Check:

```text
canonical object key ordering
compact JSON where required
exactly one LF
no CR
no ANSI
no extra stdout
ordinary failure stdout empty
primary stderr first
secondary stderr deterministic after primary
trusted inspect pixel mismatch summary behavior exact
exit codes exact
```

Inspect actual CLI tests.

---

# 11. Audit I — Package / lockfile / dependencies

Verify:

```text
package.json changed only for the three canonical Task 4 scripts
pnpm-lock.yaml unchanged
new external dependencies = none
```

Also verify exact script names match ACTIVE V1.

---

# 12. Audit J — .gitignore

Verify exact line exists:

```text
.artifacts/image-output-validation/
```

Verify canonical goldens remain trackable and are not covered by a new broad
ignore rule.

---

# 13. Audit K — Source manifest/build context

Verify every real new Task 4 source file needed in the derived image is included
in:

```text
scripts/image-validation/source-files.json
```

with sorted/unique exact paths.

Verify command-specific goldens/inspect artifacts are NOT incorrectly added as
generic source projection files.

---

# 14. Audit L — Tests and repository gates

Do not trust only the completion-report totals.

Confirm the Task 4 focused tests actually cover:

```text
strict Golden Manifest
8-tuple coverage
validate no-write
update transfer exact set
golden rollback/fault injection
inspect complete replacement
stale diff
artifact path safety
stdout/stderr framing
failure precedence
cleanup
```

You may re-run non-Docker focused tests if necessary.

Do NOT run Docker in this audit.

---

# 15. Final decision rule

Only authorize the user-host live run if ALL audits A–L are clean.

If any blocker exists:

```text
DO NOT RUN USER-HOST LIVE TASK 4 YET
```

and provide the smallest exact fix required.

---

# 16. Completion report

Return exactly these sections.

## Working Tree Scope

## Audit A — Rollback Journal

State A1/A2/A3/A4.

## Audit B — Golden Transaction

## Audit C — Live Mismatch Proof

State C1/C2/C3/C4.

## Audit D — Initial Golden Flow

## Audit E — Golden Manifest

## Audit F — Inspect Exact Set

## Audit G — Failure Mapping

## Audit H — CLI Framing

## Audit I — Dependencies / Package Scripts

## Audit J — .gitignore

## Audit K — Source Manifest

## Audit L — Tests

## Blockers

Use:

```text
None
```

only if no discrepancy exists.

## User-Host Live Authorization

Use exactly one:

```text
AUTHORIZED — run the Task 4 user-host live certification.
```

or:

```text
NOT AUTHORIZED — fix the blocker(s) before any Task 4 user-host live run.
```

## Final Decision

Use exactly one:

**Task 4 implementation passes the pre-live audit. User-host live certification may proceed.**

or

**Task 4 implementation has pre-live blocker(s). Do not run the user-host live certification yet.**

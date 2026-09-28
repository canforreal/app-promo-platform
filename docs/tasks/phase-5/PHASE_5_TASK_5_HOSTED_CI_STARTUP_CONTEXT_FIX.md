# Codex Task — Phase 5 Task 5 Hosted CI Startup Context Fix
## Fix GitHub Actions pre-run validation failure; keep Task 5 certification pending

## Purpose

The first real hosted GitHub Actions run for Task 5 failed BEFORE any job started.

This task fixes only that hosted-CI startup/configuration defect.

Do NOT start Task 6.
Do NOT change Task 5 runtime/image/browser semantics.
Do NOT rerun or regenerate goldens.
Do NOT add dependencies.
Do NOT commit automatically.

---

# 1. Authoritative hosted CI evidence

Repository:

```text
canforreal/app-promo-platform
```

Task 5 implementation commit:

```text
059ccb3d015ff1963f0a33c02a4d95a592fa3d85
feat: implement phase 5 task 5 hardening
```

Hosted Actions run:

```text
run id: 36404866511
run number: 1
event: push
status: completed
conclusion: failure
```

Critical observation:

```text
jobs = []
```

The run completed immediately without scheduling the `quality` job.

Therefore this is a workflow pre-run validation/evaluation failure, NOT a
failing repository test step.

---

# 2. Root cause

Current `.github/workflows/ci.yml` declares at `jobs.quality.env`:

```yaml
STORAGE_ROOT: ${{ runner.temp }}/app-promo/storage
TEMP_STORAGE_ROOT: ${{ runner.temp }}/app-promo/tmp
```

GitHub Actions context availability does NOT allow the `runner` context in:

```text
jobs.<job_id>.env
```

`runner` becomes available only in runner-executed job/step locations where the
workflow schema permits it.

The official context-availability contract allows at `jobs.<job_id>.env` only:

```text
github
needs
strategy
matrix
vars
secrets
inputs
```

This workflow defect already existed in the Task 4 baseline (`e1b7fee`);
Task 5's first actual hosted run surfaced it.

Do NOT classify this as a Phase 5 raster/profile defect.

---

# 3. Canonical fix

Remove ONLY these two invalid job-level env entries:

```yaml
STORAGE_ROOT: ${{ runner.temp }}/app-promo/storage
TEMP_STORAGE_ROOT: ${{ runner.temp }}/app-promo/tmp
```

Keep every other existing job-level environment variable unchanged.

Then add one runner-executed step AFTER the pnpm/Node setup step and BEFORE any
repository command that needs storage paths:

```yaml
- name: Configure runner-local storage paths
  shell: bash
  run: |
    echo "STORAGE_ROOT=${RUNNER_TEMP}/app-promo/storage" >> "$GITHUB_ENV"
    echo "TEMP_STORAGE_ROOT=${RUNNER_TEMP}/app-promo/tmp" >> "$GITHUB_ENV"
```

Use the GitHub-provided default runner environment variable:

```text
RUNNER_TEMP
```

and the official:

```text
GITHUB_ENV
```

environment file so the values are available to all subsequent steps in the
same job.

Do NOT hard-code:

```text
/home/runner/...
/tmp/...
```

Do NOT use `${{ runner.temp }}` inside `jobs.quality.env`.

---

# 4. Step ordering

The intended beginning of the job becomes conceptually:

```text
checkout
→ pnpm/setup
→ Configure runner-local storage paths
→ pnpm install --frozen-lockfile
→ all existing quality / integration / Phase 5 steps
```

The storage-path step does not need the repository dependencies installed.

Do not reorder unrelated existing gates.

---

# 5. Preserve Task 5 hosted CI semantics

Keep unchanged:

```text
permissions: contents: read
actions/checkout@v7
pnpm/setup@v1
pnpm 11.19.0
Node 24
pnpm install --frozen-lockfile

repository quality gates
PostgreSQL service
prepare
two raw profile probes
cmp --silent
exact framing verification
validate
Task 5 live hardening proof
owned cleanup verification
```

Do NOT add:

```text
image:validate:update
global Docker prune
deployment
release
publish
write permission
```

---

# 6. GitHub Action versions are NOT the blocker

Do NOT downgrade or replace the actions merely to fix this issue.

Current official actions include:

```text
actions/checkout@v7
pnpm/setup@v1
```

The observed failure is the invalid pre-run context location, not an unavailable
action version.

---

# 7. Regression test

Extend the existing Task 5 workflow static hardening test.

The test must verify against the real:

```text
.github/workflows/ci.yml
```

that:

```text
jobs.quality.env does NOT contain:
  ${{ runner.temp }}

the job-level env block does NOT define:
  STORAGE_ROOT using runner context
  TEMP_STORAGE_ROOT using runner context

workflow contains:
  Configure runner-local storage paths
  RUNNER_TEMP
  GITHUB_ENV

workflow still contains:
  pnpm install --frozen-lockfile
  image:validate:prepare
  two image:validate:profile-probe invocations
  cmp --silent
  image:validate

workflow still does NOT contain:
  image:validate:update
  docker system prune
  docker image prune
  docker container prune
```

Do not add a YAML parser dependency.

Use the existing deterministic static-test approach.

---

# 8. Scope

Expected implementation files:

```text
.github/workflows/ci.yml
scripts/image-validation/test/task5-hardening.test.mjs
```

Documentation/status only if needed to record:

```text
hosted CI attempt #1 failed before job scheduling
root cause fixed
hosted CI certification remains PENDING until a new actual hosted PASS
```

Allowed docs if required:

```text
docs/plans/CURRENT_STATE.md
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/tasks/phase-5/PHASE_5_TASK_5_CI_SECURITY_DETERMINISM_LIFECYCLE_HARDENING.md
docs/index.md
```

Do NOT change:

```text
apps/**
packages/**
scripts/image-validation runtime implementation
test/image-output-validation/**
canonical goldens
profiles/resources/fixtures
package.json
pnpm-lock.yaml
.gitignore
database
migrations
Task 6 files
```

---

# 9. Frozen identity

Reconfirm unchanged:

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

Canonical Task 4 golden bytes remain untouched.

---

# 10. Local gates

Run:

```text
pnpm format:check
pnpm lint
pnpm image:validate:test
git diff --check
```

Run the narrowed Task 5 hardening test directly if useful.

Do NOT run Docker for this configuration-only fix.

Do NOT claim hosted CI PASS locally.

---

# 11. Status

Before the next hosted run, status remains:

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

Record, if repository status convention requires it:

```text
Hosted CI attempt #1 — FAILED BEFORE JOB SCHEDULING
Cause — invalid runner context usage in jobs.quality.env
Fix — applied, hosted rerun/new push pending
```

Do NOT mark Task 5 complete.

---

# 12. Completion report

Return exactly these sections.

## Files Changed

## Hosted CI Failure Evidence

Report:

```text
run id = 36404866511
run number = 1
commit = 059ccb3
conclusion = failure
jobs scheduled = 0
```

## Root Cause

State exactly:

```text
`${{ runner.temp }}` was referenced from `jobs.quality.env`, where the runner
context is not allowed by GitHub Actions context availability rules.
```

Also state that this defect existed before Task 5 and was surfaced by the first
real hosted execution.

## Workflow Fix

Report removal of the two invalid job-level entries and the exact new
`RUNNER_TEMP` → `GITHUB_ENV` step.

## Regression Test

## Preserved CI Semantics

Confirm all Task 5 authoritative hosted CI steps remain intact and `update`
remains absent.

## Gates

## Frozen Identity

## Dependencies

State:

```text
new external dependencies: none
pnpm-lock.yaml: unchanged
```

## Documentation Status

Use:

```text
Phase 5 Task 5 — IMPLEMENTED, CERTIFICATION PENDING
Task 5 user-host Docker/Chromium live certification — PASSED
Task 5 hosted CI certification — PENDING
Phase 5 Task 6 — NOT STARTED
```

## Scope Audit

## Next Action

Use exactly:

**Commit this hosted-CI startup fix, push `main`, and inspect the new actual GitHub Actions run. Task 5 cannot be completed until that hosted run passes.**

## Final Decision

Use exactly:

**Hosted CI startup blocker fixed locally. Task 5 remains certification-pending until a new actual hosted CI run passes.**

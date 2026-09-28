# Codex Task — Phase 5 Task 6 Audit Remediation Round 1
## Resolve exactly the three Low findings from the independent Phase 5 final audit

## Purpose

Apply a narrow remediation for the three Low findings reported by the first
Phase 5 Task 6 independent audit.

The audit result was:

```text
Blocker: 0
High: 0
Medium: 0
Low: 3
```

This task MUST resolve only:

```text
P5T6-L01 — stale two-representation test description
P5T6-L02 — obsolete post-Task-5 next-action wording
P5T6-L03 — stale CURRENT_STATE verification aggregate
```

Do NOT broaden scope.

Do NOT close Phase 5 in this task.

Do NOT mark Task 6 complete.

Do NOT start Template Studio.

Do NOT modify production behavior.

Do NOT commit or push automatically.

After remediation, the independent Task 6 audit MUST be run again from the
beginning. Closure is allowed only after a reviewed:

```text
Blocker 0 / High 0 / Medium 0 / Low 0
```

result.

---

# 1. Baseline

Expected HEAD before remediation:

```text
0903f6d66dd4d797bf20af8253778b9bdd006c7e
```

Commit subject:

```text
docs: close phase 5 task 5 certification
```

Current status before this remediation:

```text
Phase 5 — Implementation in progress
Task 2 — COMPLETE AND LIVE-CERTIFIED
Task 3 — COMPLETE AND LIVE-CERTIFIED
Task 4 — COMPLETE AND LIVE-CERTIFIED
Task 5 — COMPLETE AND LIVE-CERTIFIED
Task 6 — NOT STARTED
```

The first Task 6 audit is NOT clean yet because Low findings remain.

---

# 2. Audit findings to remediate

## P5T6-L01 — stale closed-set test description

File:

```text
scripts/image-validation/test/docker-contract.test.mjs
```

Current test title:

```text
accepts only the two frozen local base-image representations
```

But the executable test correctly iterates over three values:

```text
PLAYWRIGHT_IMAGE_DIGEST
PLAYWRIGHT_LINUX_AMD64_MANIFEST_DIGEST
PLAYWRIGHT_LINUX_AMD64_CONFIG_DIGEST
```

Canonical ACTIVE V1 contract is the closed:

```text
{ index, manifest, config }
```

set.

### Required fix

Rename the test title only.

Preferred exact wording:

```text
accepts only the three frozen local base-image representations
```

Do NOT change:

```text
test body
accepted IDs
production code
base-image verification semantics
```

This is evidence-description alignment only.

---

# 3. P5T6-L02 — obsolete post-Task-5 next action

Two current-state locations contain obsolete workflow guidance after the Task 5
closure commit is already HEAD.

## A. CURRENT_STATE.md

File:

```text
docs/plans/CURRENT_STATE.md
```

The bottom current-action area already correctly says:

```text
Prepare/review the canonical Phase 5 Task 6 scope before implementation.
```

But it still follows with obsolete wording equivalent to:

```text
Review and commit the Task 5 documentation-only closure first.
```

That action is already complete at HEAD `0903f6d...`.

### Required fix

Remove the obsolete Task 5 closure instruction.

Replace the current action section with wording that reflects the actual next
gate:

```text
Run the independent Phase 5 Task 6 final audit gate.
Do not close Phase 5 or start Template Studio unless the audit reaches
Blocker 0 / High 0 / Medium 0 / Low 0 and the result is reviewed.
```

Keep:

```text
Task 6 — NOT STARTED
Phase 5 — Implementation in progress
```

during remediation.

Do NOT change clearly historical paragraphs merely because they contain old
"pending" language.

The historical line describing an earlier checkpoint such as:

```text
Next recommended task: run the focused user-host Docker Desktop pre-push live check...
```

may remain ONLY if its surrounding context clearly establishes that it is a
historical checkpoint.

Do not bulk-rewrite historical evidence.

## B. PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md

File:

```text
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
```

Current ending still says:

```text
Next: review and commit the Task 5 documentation-only closure...
```

That is now false as a current instruction.

### Required fix

Replace the ending with:

```text
Next: run the independent Phase 5 Task 6 final audit gate. Phase 5 may close
only after the audit reaches Blocker 0 / High 0 / Medium 0 / Low 0 and the
result is reviewed. Do not begin Template Studio automatically.
```

Do NOT mark Task 6 complete.

Do NOT mark Phase 5 complete.

---

# 4. P5T6-L03 — stale CURRENT_STATE verification aggregate

File:

```text
docs/plans/CURRENT_STATE.md
```

The active `## Verification` summary currently contains older aggregate values:

```text
Repository: 106 files, 1582 tests passed by package-result sum.
Secret scan: 517 repository files and available browser artifacts passed.
```

The independent Task 6 audit produced current repository evidence:

```text
Repository: 109 files, 1600 tests passed by package-result sum.
Secret scan: 627 repository files and available browser artifacts passed.
```

### Required fix

Refresh ONLY the active aggregate summary to:

```text
Repository: 109 files, 1600 tests passed by package-result sum.
Secret scan: 627 repository files and available browser artifacts passed.
```

Do not rewrite older dated/historical gate entries that intentionally record
their then-current counts.

If the current local gate rerun in this remediation produces a different
aggregate:

```text
STOP
report the discrepancy
do not invent a number
```

The values must be evidence-backed.

---

# 5. Allowed files

This remediation should change only:

```text
scripts/image-validation/test/docker-contract.test.mjs
docs/plans/CURRENT_STATE.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/tasks/phase-5/PHASE_5_TASK_6_AUDIT_REMEDIATION_ROUND_1.md
```

The last file is this task record if copied into the repository.

If any other file appears necessary:

```text
STOP
report exact reason before changing it
```

---

# 6. Forbidden scope

Do NOT modify:

```text
.github/workflows/**
apps/**
packages/**
scripts/image-validation/*.mjs
```

except:

```text
scripts/image-validation/test/docker-contract.test.mjs
```

Also do NOT modify:

```text
test/image-output-validation/**
package.json
pnpm-lock.yaml
turbo.json
database/**
migrations/**
goldens
profiles
fixtures
resources
bootstrap
public exports
production runtime behavior
```

No dependency changes.

No CI changes.

No Docker contract behavior changes.

No Task 6 closure status changes.

---

# 7. Regression proof for L01

Run the focused test containing the renamed description.

At minimum:

```text
pnpm exec vitest run scripts/image-validation/test/docker-contract.test.mjs
```

or the repository-equivalent direct Vitest invocation if `pnpm exec` is not
the repo convention.

Expected:

```text
all docker-contract tests PASS
```

Confirm the diff in this test file changes only the test description.

If executable assertions or imports change:

```text
STOP
report unexpected scope expansion
```

---

# 8. Documentation proof for L02/L03

Verify the current-action text no longer says:

```text
review and commit Task 5 closure first
focused pre-push live check is next
Task 5 certification is pending
```

in CURRENT status sections.

Historical occurrences are allowed only when clearly described as historical.

Verify the active summary contains:

```text
Repository: 109 files, 1600 tests passed by package-result sum.
Secret scan: 627 repository files and available browser artifacts passed.
```

---

# 9. Gates

Run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm image:validate:test
git diff --check
```

Also run the focused Docker-contract test.

Because this remediation changes only one test description plus docs, no Docker
live rerun is required.

Do NOT rerun expensive Docker/Chromium certification unless an unexpected code
change appears.

---

# 10. Status preservation

After this remediation, status MUST still be:

```text
Phase 5 — Implementation in progress
Task 2 — COMPLETE AND LIVE-CERTIFIED
Task 3 — COMPLETE AND LIVE-CERTIFIED
Task 4 — COMPLETE AND LIVE-CERTIFIED
Task 5 — COMPLETE AND LIVE-CERTIFIED
Task 6 — NOT STARTED
```

Do NOT write:

```text
Task 6 COMPLETE
Phase 5 COMPLETE
Phase 5 CLOSED
Template Studio STARTED
```

The remediation itself does not satisfy the final audit gate.

---

# 11. Re-audit requirement

After this remediation is reviewed and committed, the next task is:

```text
rerun PHASE_5_TASK_6_FINAL_AUDIT_AND_PHASE_CLOSURE.md
```

from the new remediation HEAD.

The entire audit must be rerun.

Do not simply assert:

```text
the three known findings are fixed, therefore 0/0/0/0
```

The new audit must independently verify the full Phase 5 surface again.

---

# 12. Worktree audit

Before reporting:

```text
git status --short
git diff --name-status
git diff --check
```

Expected modified tracked files:

```text
M scripts/image-validation/test/docker-contract.test.mjs
M docs/plans/CURRENT_STATE.md
M docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
```

Expected untracked task file, if copied into repo:

```text
?? docs/tasks/phase-5/PHASE_5_TASK_6_AUDIT_REMEDIATION_ROUND_1.md
```

No other change is allowed.

---

# 13. Completion report

Return exactly these sections.

## Files Changed

## Finding P5T6-L01

Report:

```text
test description corrected = yes
test behavior changed = no
production behavior changed = no
```

## Finding P5T6-L02

Report the old and new current next-action meaning.

## Finding P5T6-L03

Report exact previous and refreshed aggregate values.

## Focused Test

Report Docker-contract test result.

## Local Gates

Report:

```text
format
lint
typecheck
image-validation
diff-check
```

## Scope Audit

Confirm:

```text
no production code change
no CI change
no dependency/lockfile change
no frozen identity change
no golden/profile/bootstrap change
no Task 6 closure
no Template Studio work
```

## Status

Use exactly:

```text
Phase 5 — Implementation in progress
Task 2 — COMPLETE AND LIVE-CERTIFIED
Task 3 — COMPLETE AND LIVE-CERTIFIED
Task 4 — COMPLETE AND LIVE-CERTIFIED
Task 5 — COMPLETE AND LIVE-CERTIFIED
Task 6 — NOT STARTED
```

## Remaining Findings

Use:

```text
Known audit findings addressed by this remediation:
P5T6-L01
P5T6-L02
P5T6-L03

Final finding count is NOT asserted here.
A full independent Task 6 re-audit is still required.
```

## Git Status

State that remediation remains uncommitted for review.

## Next Action

Use exactly:

**Review and commit this narrow remediation, then rerun the full independent Phase 5 Task 6 audit. Do not close Phase 5 and do not start Template Studio yet.**

## Final Decision

Use exactly:

**The three known Low findings from the first Task 6 audit have been narrowly remediated. Phase 5 remains in progress and is not eligible for closure until the full independent Task 6 audit is rerun and returns Blocker 0 / High 0 / Medium 0 / Low 0.**

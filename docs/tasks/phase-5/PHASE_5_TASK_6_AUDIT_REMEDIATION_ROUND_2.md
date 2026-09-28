# Codex Task — Phase 5 Task 6 Audit Remediation Round 2
## Remove unstable secret-scan file-count drift from the active verification summary

## Purpose

Resolve the single remaining Low finding from the second independent Phase 5 Task 6 audit.

Second audit result:

```text
Blocker: 0
High: 0
Medium: 0
Low: 1
```

Finding:

```text
P5T6-L01 — Active secret-scan aggregate is stale on remediation HEAD
```

This remediation must fix the ROOT CAUSE instead of incrementing the count again.

Do NOT replace:

```text
627
```

with:

```text
628
```

as a bare current-state number.

That would remain unstable because adding or removing documentation/task files changes the scanner's
repository-file count.

The active verification summary must express stable evidence, not a moving repository inventory.

Do NOT change production behavior.
Do NOT change CI.
Do NOT change dependencies or lockfile.
Do NOT change frozen identities.
Do NOT change goldens/profiles/bootstrap.
Do NOT close Phase 5.
Do NOT mark Task 6 complete.
Do NOT start Template Studio.
Do NOT commit or push automatically.

---

# 1. Baseline

Expected local HEAD before this remediation:

```text
c775243c328dfad4fe5b6ce7e74272b917d4037c
```

Subject:

```text
fix: resolve phase 5 task 6 audit findings
```

Current status must remain:

```text
Phase 5 — Implementation in progress
Task 2 — COMPLETE AND LIVE-CERTIFIED
Task 3 — COMPLETE AND LIVE-CERTIFIED
Task 4 — COMPLETE AND LIVE-CERTIFIED
Task 5 — COMPLETE AND LIVE-CERTIFIED
Task 6 — NOT STARTED
```

---

# 2. Finding to resolve

File:

```text
docs/plans/CURRENT_STATE.md
```

Current active verification summary contains a line equivalent to:

```text
Secret scan: 627 repository files and available browser artifacts passed.
```

The second audit measured:

```text
628 repository files and available browser artifacts passed.
```

The difference is not a security failure.

The scanner passed.

The count changed because the repository gained an additional Task 6 documentation file.

Therefore the defect is:

```text
an unstable inventory count is being presented as active current-state evidence
```

not:

```text
secret scanning failed
```

---

# 3. Required correction

Replace the unstable active verification line with stable wording.

Preferred exact wording:

```text
- Secret scan: passed on the current repository and available browser artifacts; the scanned-file
  count is execution evidence, not a frozen Phase 5 identity.
```

Equivalent wording is acceptable only if it clearly communicates all three facts:

```text
1. secret scan = PASS
2. it covers the current repository + available browser artifacts
3. exact file count is not a canonical/frozen status value
```

Do NOT place a bare changing number in the active summary.

---

# 4. Historical counts

Historical task/checkpoint entries may retain exact counts such as:

```text
517
520
524
627
628
```

ONLY when they are clearly tied to the historical run/checkpoint in which they were observed.

Do NOT rewrite historical evidence merely to make every number identical.

The active `## Verification` summary is the only required correction.

---

# 5. Allowed files

Expected changed files:

```text
docs/plans/CURRENT_STATE.md
docs/tasks/phase-5/PHASE_5_TASK_6_AUDIT_REMEDIATION_ROUND_2.md
```

The second file is this task record if copied into the repository.

If any other file appears necessary:

```text
STOP
report the exact reason before changing it
```

---

# 6. Forbidden scope

Do NOT modify:

```text
.github/workflows/**
apps/**
packages/**
scripts/**
test/**
package.json
pnpm-lock.yaml
turbo.json
database/**
migrations/**
goldens
profiles
fixtures
resources
environment bootstrap
public exports
```

No implementation/test behavior change is required.

---

# 7. Verification

Run:

```text
pnpm format:check
git diff --check
```

Also verify the active `## Verification` section no longer contains a current bare secret-scan count.

A repository-wide search for:

```text
Secret scan:
```

must distinguish:

```text
ACTIVE summary
HISTORICAL checkpoint evidence
```

Historical exact counts are allowed when clearly contextualized.

---

# 8. Status preservation

After remediation, status MUST still be:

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

---

# 9. Re-audit requirement

After this remediation is reviewed and committed, rerun:

```text
docs/tasks/phase-5/PHASE_5_TASK_6_FINAL_AUDIT_AND_PHASE_CLOSURE.md
```

from the new remediation HEAD.

The full audit must be repeated independently.

Do NOT infer `0/0/0/0` merely because this known finding is fixed.

---

# 10. Worktree audit

Before reporting:

```text
git status --short
git diff --name-status
git diff --check
```

Expected tracked modification:

```text
M docs/plans/CURRENT_STATE.md
```

Expected untracked task file, if copied into the repository:

```text
?? docs/tasks/phase-5/PHASE_5_TASK_6_AUDIT_REMEDIATION_ROUND_2.md
```

No other change is allowed.

---

# 11. Completion report

Return exactly these sections.

## Files Changed

## Finding P5T6-L01

Report:

```text
secret scan behavior changed = no
secret scan result = PASS
unstable active file-count removed = yes
historical count evidence preserved = yes
```

## Root Cause Resolution

State:

```text
The active verification summary no longer treats a documentation-sensitive scanned-file count as a
frozen current-state value. Secret-scan PASS remains the stable evidence.
```

## Local Gates

Report:

```text
format
diff-check
```

## Scope Audit

Confirm:

```text
documentation-only
no production code change
no test behavior change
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
Known finding addressed by this remediation:
P5T6-L01

Final finding count is NOT asserted here.
A full independent Task 6 re-audit is still required.
```

## Git Status

State that remediation remains uncommitted for review.

## Next Action

Use exactly:

**Review and commit this documentation-only remediation, then rerun the full independent Phase 5 Task 6 audit. Do not close Phase 5 and do not start Template Studio yet.**

## Final Decision

Use exactly:

**The remaining Low finding was remediated at its root by removing the unstable active secret-scan count. Phase 5 remains in progress and is not eligible for closure until the full independent Task 6 audit is rerun and returns Blocker 0 / High 0 / Medium 0 / Low 0.**

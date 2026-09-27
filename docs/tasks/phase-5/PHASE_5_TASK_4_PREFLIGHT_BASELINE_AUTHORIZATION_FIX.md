# Codex Task — Phase 5 Task 4 Preflight Baseline Authorization Fix
## Permit the reviewed Task 4 documentation remediation without weakening the implementation baseline

## Purpose

This is a DOCUMENTATION-ONLY guard correction.

Current Task 4 preflight still says that every change after the Task 3 baseline
commit `07ba645` must be limited to the Task 4 planning document itself.

That rule is now stale because a reviewed Task 4 preflight documentation
remediation intentionally changed the canonical Phase 5 architecture/plan/status
documents before implementation.

The guard must be updated so it:

```text
preserves 07ba645 as the Task 3 implementation baseline
requires a clean worktree before Task 4 implementation begins
allows only the specifically reviewed Task 4 planning/remediation documentation
between 07ba645 and the implementation-start HEAD
still rejects any source/test/resource/profile/package/lockfile/.gitignore/CI change
```

Do NOT implement Task 4 in this task.
Do NOT start Task 5.

---

# 1. Current expected working tree

This guard-fix task is being run after the Task 4 preflight documentation
remediation and before that remediation is committed.

The working tree may contain ONLY:

```text
M  docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
M  docs/index.md
M  docs/plans/CURRENT_STATE.md
M  docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
M  docs/tasks/phase-5/PHASE_5_TASK_4_GOLDEN_ORACLE_VALIDATION_COMMANDS_SAFE_WRITEBACK.md

?? docs/tasks/phase-5/PHASE_5_TASK_4_PREFLIGHT_DOCUMENTATION_BLOCKERS_FIX.md
?? docs/tasks/phase-5/PHASE_5_TASK_4_PREFLIGHT_BASELINE_AUTHORIZATION_FIX.md
```

The second untracked path is this task document itself.

If any OTHER path is modified/untracked/staged:

```text
STOP
report exact unexpected path
```

Do not auto-clean it.

---

# 2. Baseline ancestor

Keep:

```text
07ba645
feat: complete phase 5 task 3 live-certified validation catalog
```

as the immutable implementation baseline ancestor.

Require:

```text
git merge-base --is-ancestor 07ba645 HEAD
```

to exit `0`.

Do NOT require:

```text
HEAD == 07ba645
```

Do NOT pin Task 4 implementation to any future docs-only commit hash.

---

# 3. Exact approved pre-implementation documentation set

Replace the stale rule that permits only the Task 4 planning document after
`07ba645`.

The only paths permitted to differ from `07ba645` BEFORE Task 4 implementation
starts are:

```text
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md

docs/index.md

docs/plans/CURRENT_STATE.md

docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md

docs/tasks/phase-5/PHASE_5_TASK_4_GOLDEN_ORACLE_VALIDATION_COMMANDS_SAFE_WRITEBACK.md

docs/tasks/phase-5/PHASE_5_TASK_4_PREFLIGHT_DOCUMENTATION_BLOCKERS_FIX.md

docs/tasks/phase-5/PHASE_5_TASK_4_PREFLIGHT_BASELINE_AUTHORIZATION_FIX.md
```

This allowlist is exact.

Do NOT generalize it to:

```text
docs/**
docs/tasks/phase-5/**
all Markdown files
all documentation
```

No unrelated documentation is authorized by this guard.

---

# 4. Mandatory implementation-start preflight algorithm

Rewrite the beginning of:

```text
docs/tasks/phase-5/PHASE_5_TASK_4_GOLDEN_ORACLE_VALIDATION_COMMANDS_SAFE_WRITEBACK.md
```

so Task 4 implementation preflight uses this logic.

## Step A — Working tree

At the moment Task 4 implementation is about to begin:

```text
git status --short
```

MUST be empty.

If not empty:

```text
STOP
do not implement Task 4
report exact blocker
```

The remediation/guard-fix documents themselves therefore must be committed
before implementation begins.

## Step B — Task 3 implementation baseline ancestry

Run:

```text
git merge-base --is-ancestor 07ba645 HEAD
```

Must exit `0`.

Otherwise:

```text
STOP
```

## Step C — Exact post-baseline path audit

Run:

```text
git diff --name-only 07ba645..HEAD
```

Every returned path MUST be a member of the exact approved documentation set in
Section 3.

If any returned path is outside that set:

```text
STOP
do not implement Task 4
report each unexpected path
```

## Step D — Explicit forbidden path classes

Even if a future filename accidentally resembles documentation, before Task 4
implementation there must be NO post-`07ba645` changes under:

```text
apps/**
packages/**
scripts/**
test/**
.github/**
```

and no changes to:

```text
package.json
pnpm-lock.yaml
pnpm-workspace.yaml
turbo.json
tsconfig.base.json
.gitignore
```

If present:

```text
STOP
```

This is defense in depth in addition to the exact allowlist.

## Step E — Status/state check

Verify canonical docs still say:

```text
Phase 5 Task 2 — COMPLETE AND LIVE-CERTIFIED
Phase 5 Task 3 — COMPLETE AND LIVE-CERTIFIED
Phase 5 Task 4 — NOT STARTED
Task 4 preflight documentation blockers resolved
Phase 5 Task 5 — NOT STARTED
```

Task 4 implementation may begin only after all steps pass.

---

# 5. Why this does not weaken the baseline

Add a concise explanation to the Task 4 preflight:

```text
07ba645 remains the immutable Task 3 implementation baseline.

Post-baseline changes are allowed only for the exact reviewed Task 4
documentation remediation set.

No source/test/resource/profile/package/lockfile/.gitignore/CI mutation is
authorized before Task 4 implementation.

This permits canonical documentation repair without moving or redefining the
implementation baseline.
```

Do not replace the baseline with the newest docs commit hash.

Do not create another self-referential exact-HEAD requirement.

---

# 6. Keep the four resolved blocker decisions

Do NOT alter or revert the canonical decisions just added for:

```text
valid registry + zero exact runtime match
→ unsupported_environment / profile_bootstrap

inspect complete-replacement transaction

.artifacts/image-output-validation/

validate/update/inspect stdout/stderr framing

match diffSha256 = null
match has no diff PNG
artifactFileCount = 3*tupleCount + mismatchCount
```

This task changes only baseline authorization/preflight wording.

---

# 7. Files allowed to change in this guard-fix task

Expected semantic change:

```text
docs/tasks/phase-5/PHASE_5_TASK_4_GOLDEN_ORACLE_VALIDATION_COMMANDS_SAFE_WRITEBACK.md
```

Optional status/index touch ONLY if repository convention requires indexing this
guard-fix task:

```text
docs/index.md
docs/plans/CURRENT_STATE.md
```

This task document itself may be added:

```text
docs/tasks/phase-5/PHASE_5_TASK_4_PREFLIGHT_BASELINE_AUTHORIZATION_FIX.md
```

Do NOT modify canonical architecture/Phase 5 plan semantics further unless
required solely to reference this guard fix.

Absolutely no implementation files.

---

# 8. Verification

After editing, verify the Task 4 plan no longer contains the stale meaning:

```text
post-07ba645 diff may contain only
PHASE_5_TASK_4_GOLDEN_ORACLE_VALIDATION_COMMANDS_SAFE_WRITEBACK.md
```

The exact behavior must instead be:

```text
post-07ba645 diff may contain only the exact reviewed documentation allowlist
```

Search for and eliminate contradictory active preflight wording.

---

# 9. Documentation gates

Run:

```text
pnpm format:check
pnpm lint
pnpm security:secrets
git diff --check
```

Run repository-native docs/index consistency checks.

Do not run or modify Task 4 implementation.

---

# 10. Completion report

Return exactly these sections.

## Files Changed

## Incoming Guard Problem

State the stale rule that allowed only the Task 4 plan after `07ba645`.

## Baseline Decision

State:

```text
07ba645 remains immutable Task 3 implementation baseline ancestor.
No exact HEAD pin.
```

## Approved Documentation Allowlist

List all exact seven paths from Section 3.

## Implementation-Start Preconditions

Report:

```text
clean working tree
07ba645 ancestor
07ba645..HEAD exact path allowlist
forbidden source/test/resource/package/.gitignore/CI diff = none
Task 2/3 complete
Task 4 not started
Task 5 not started
```

## Resolved Blocker Preservation

Confirm none of the four documentation-remediation decisions changed.

## Documentation Gates

## Scope Audit

Confirm:

```text
no source implementation
no tests implementation
no resource/profile/golden changes
no .gitignore change
no package/lockfile change
no Task 5 work
```

## Status

Use exactly:

```text
Phase 5 Task 4 — NOT STARTED
Task 4 preflight documentation blockers — RESOLVED
Task 4 preflight baseline authorization — RESOLVED
Task 5 — NOT STARTED
```

## Next Action

Use exactly:

**Commit the Task 4 documentation remediation and baseline-authorization documents together, verify a clean worktree, then re-run `PHASE_5_TASK_4_GOLDEN_ORACLE_VALIDATION_COMMANDS_SAFE_WRITEBACK.md` from mandatory preflight.**

## Final Decision

Use exactly one:

**Task 4 preflight baseline authorization is resolved. Task 4 implementation has NOT started.**

or

**Task 4 preflight baseline authorization remains incomplete. Do not start Task 4 implementation or Task 5.**

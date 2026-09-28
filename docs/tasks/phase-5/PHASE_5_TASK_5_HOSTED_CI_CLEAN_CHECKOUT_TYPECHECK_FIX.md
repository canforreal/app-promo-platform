# Codex Task — Phase 5 Task 5 Hosted CI Clean-Checkout Typecheck Fix
## Fix clean-checkout workspace type resolution before continuing hosted CI certification

## Purpose

Hosted CI attempt #2 successfully scheduled the `quality` job, proving the prior
GitHub Actions startup-context defect is fixed.

The run then failed at the normal repository `pnpm typecheck` gate on a clean
checkout.

This task fixes ONLY that clean-checkout typecheck defect.

Do NOT start Task 6.
Do NOT change Task 5 raster/browser/golden semantics.
Do NOT change canonical Phase 5 identities.
Do NOT rerun/update goldens.
Do NOT add external dependencies.
Do NOT commit automatically.
Do NOT claim hosted CI PASS locally.

---

# 1. Authoritative hosted CI evidence

Repository:

```text
canforreal/app-promo-platform
```

Commit:

```text
6c40f33085728bc242532fa44f189cdda3582eec
fix: correct phase 5 hosted ci runner context
```

Hosted Actions run:

```text
run id = 36407738583
run number = 2
status = completed
conclusion = failure
```

The `quality` job DID schedule and start.

These steps passed before the failure:

```text
Set up job
Initialize containers
Check out repository
Set up Node.js and pnpm
Configure runner-local storage paths
Install frozen dependencies
Audit high-severity dependencies
Check formatting
Lint
```

Failure:

```text
Typecheck
```

All later steps were skipped.

Therefore the previous `runner.temp` startup blocker is RESOLVED.

---

# 2. Exact hosted error

GitHub-hosted clean checkout produced:

```text
@app-promo/testing:typecheck

src/fake-mail-provider.ts(5,8):
TS2307: Cannot find module '@app-promo/shared'
or its corresponding type declarations.

src/fake-payment-provider.ts(7,8):
TS2307: Cannot find module '@app-promo/billing'
or its corresponding type declarations.

src/fake-storage-provider.ts(6,8):
TS2307: Cannot find module '@app-promo/storage'
or its corresponding type declarations.
```

`@app-promo/testing#typecheck` exited `2`.

---

# 3. Verified root cause

Current package contracts:

```text
@app-promo/testing
depends on:
  @app-promo/shared
  @app-promo/billing
  @app-promo/storage
```

Those workspace packages publish their TypeScript declarations through:

```text
types = ./dist/index.d.ts
exports["."].types = ./dist/index.d.ts
```

The current Turbo graph is:

```json
"typecheck": {
  "dependsOn": ["^typecheck"]
}
```

But package `typecheck` scripts use:

```text
tsc --noEmit
```

Therefore on a CLEAN checkout:

```text
dependency typecheck
→ no dist declarations emitted
→ @app-promo/testing imports resolve to missing ./dist/index.d.ts
→ TS2307
```

Local typecheck previously passed because prior local builds had already left
dependency `dist/**` outputs in the working tree.

This is a repository clean-checkout task-graph defect, not a Task 5 raster,
Docker, profile, golden, or browser defect.

---

# 4. Canonical fix

Fix the repository task graph, NOT only GitHub CI ordering.

Update:

```text
turbo.json
```

from:

```json
"typecheck": {
  "dependsOn": ["^typecheck"]
}
```

to exactly:

```json
"typecheck": {
  "dependsOn": ["^build", "^typecheck"]
}
```

Rationale:

```text
- workspace package public type entrypoints point to dist declarations
- typechecking a dependent package therefore requires dependency build outputs
- ^build builds ONLY dependencies before a package's typecheck
- ^typecheck preserves dependency typechecking
- the root `pnpm typecheck` becomes clean-checkout safe everywhere, not only CI
```

Do NOT reorder the CI workflow merely to hide this repository command defect.

Do NOT replace type imports with ad-hoc relative source imports.

Do NOT add broad tsconfig path aliases solely for this issue.

Do NOT change package `types`/`exports` contracts.

---

# 5. Dependency/build graph safety audit

Before applying the change, inspect all workspace package dependencies and
confirm:

```text
adding ^build to typecheck creates no Turbo dependency cycle
```

Specifically verify:

```text
build dependsOn = ^build
typecheck dependsOn = ^build + ^typecheck
```

is acyclic for the existing workspace graph.

If any actual cycle is found:

```text
STOP
report the exact package cycle
do not choose another fix silently
```

---

# 6. Clean-checkout proof is mandatory

Do NOT validate this fix only in the current working tree because local `dist/**`
may exist.

Use an isolated clean repository state.

Preferred safe methods:

```text
temporary git worktree at current commit + uncommitted fix applied there
or
temporary clean copy containing tracked files + fix
```

Do NOT delete the user's local build outputs as the primary proof.

The proof must begin with no workspace package `dist/**` outputs.

Verify explicitly:

```text
no package dist output is supplying stale declarations before test
```

Then run:

```text
pnpm install --frozen-lockfile
pnpm typecheck
```

or use the already-installed store/cache in a way that still preserves clean
workspace outputs.

Expected:

```text
18-package typecheck PASS
```

Also verify that required dependency `dist/index.d.ts` files are produced through
the Turbo dependency build graph during the command.

---

# 7. Local current-worktree regression

After isolated clean-checkout proof, run normal repository gates in the actual
working tree:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm image:validate:test
git diff --check
```

No skipped failure.

You may run broader standard gates if inexpensive, but Docker is not required for
this focused fix.

---

# 8. Hosted CI regression test

Extend or add deterministic static coverage proving:

```text
turbo.json typecheck dependsOn includes:
  ^build
  ^typecheck
```

The test should inspect the actual parsed `turbo.json`, not only search arbitrary
text if existing test infrastructure can parse JSON with Node built-ins.

Also preserve workflow assertions:

```text
pnpm typecheck remains in CI
Build all workspaces remains in CI
image:validate:update remains absent
```

Do NOT solve this by removing/skipping typecheck from CI.

---

# 9. Preserve CI gate order

Keep the existing CI order unless another CURRENT canonical requirement says
otherwise:

```text
format
lint
typecheck
tests
...
build
...
Phase 5 hosted gates
```

The task-graph fix makes `typecheck` self-sufficient on a clean checkout.

The later explicit full build gate remains valuable and MUST stay.

---

# 10. Scope

Expected implementation files:

```text
turbo.json
scripts/image-validation/test/task5-hardening.test.mjs
```

Documentation/status may record hosted attempt #2 and the clean-checkout defect:

```text
docs/plans/CURRENT_STATE.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/tasks/phase-5/PHASE_5_TASK_5_CI_SECURITY_DETERMINISM_LIFECYCLE_HARDENING.md
```

plus this task document.

Do NOT change:

```text
.github/workflows/ci.yml
apps/**
packages/** source/package manifests
scripts/image-validation runtime implementation
test/image-output-validation/**
goldens
profiles
resources
fixtures
package.json
pnpm-lock.yaml
.gitignore
database
migrations
Task 6
```

The CI workflow itself is not broken at this point; the repository typecheck
command is.

---

# 11. Frozen Phase 5 identity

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

Eight golden PNGs + Golden Manifest remain byte-identical.

---

# 12. Dependencies

Expected:

```text
new external dependencies: none
package.json: unchanged
pnpm-lock.yaml: unchanged
```

If dependency changes appear necessary:

```text
STOP
report why
```

---

# 13. Status

Task 5 remains:

```text
Phase 5 — Implementation in progress

Task 2 — COMPLETE AND LIVE-CERTIFIED
Task 3 — COMPLETE AND LIVE-CERTIFIED
Task 4 — COMPLETE AND LIVE-CERTIFIED

Task 5 — IMPLEMENTED, CERTIFICATION PENDING
Task 5 user-host Docker/Chromium live certification — PASSED
Task 5 hosted CI certification — PENDING

Task 6 — NOT STARTED
```

Record hosted evidence:

```text
Attempt #1:
FAILED BEFORE JOB SCHEDULING
fixed by 6c40f33

Attempt #2:
job scheduled correctly
startup fix confirmed
failed at repository typecheck
clean-checkout dependency declaration build defect
```

Do NOT mark Task 5 COMPLETE.

---

# 14. Next hosted run

After this focused fix passes local + isolated clean-checkout proof:

```text
commit
push main
inspect actual hosted CI attempt #3
```

Do NOT merely rerun attempt #2 against the same commit, because this fix changes
repository content and must be represented by a new commit.

Task 5 can complete only after an actual hosted run on the fixed commit passes.

---

# 15. Completion report

Return exactly these sections.

## Files Changed

## Hosted CI Attempt #2 Evidence

Report:

```text
run id = 36407738583
commit = 6c40f33
job scheduling = PASS
startup-context fix = CONFIRMED
failure step = Typecheck
```

## Exact Typecheck Errors

Report the three TS2307 package resolutions.

## Root Cause

State:

```text
workspace public type entrypoints resolve through dist declarations, while
Turbo typecheck depended only on ^typecheck and dependency typecheck uses
--noEmit; clean checkout therefore had no dependency declarations for
@app-promo/testing.
```

## Turbo Graph Fix

Report exact:

```json
"typecheck": {
  "dependsOn": ["^build", "^typecheck"]
}
```

## Cycle Audit

## Clean-Checkout Proof

Report:

```text
initial dependency dist outputs absent
pnpm typecheck result
dependency declaration outputs generated by graph
```

## Current Worktree Gates

## Hosted CI Regression Test

## Preserved CI Semantics

Confirm workflow remains unchanged by this fix.

## Frozen Identity

## Dependencies

State:

```text
new external dependencies: none
package.json: unchanged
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

**Commit the clean-checkout typecheck fix, push `main`, and inspect hosted CI attempt #3. Do not start Task 6.**

## Final Decision

Use exactly:

**Hosted CI attempt #2 exposed a clean-checkout typecheck graph defect. The focused fix is ready for a new hosted CI run; Task 5 remains certification-pending.**

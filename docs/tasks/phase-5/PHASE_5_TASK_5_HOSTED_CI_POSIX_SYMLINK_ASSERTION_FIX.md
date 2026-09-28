# Codex Task — Phase 5 Task 5 Hosted CI POSIX Symlink Assertion Fix
## Fix the single Linux-only Task 5 hardening assertion; do not change production semantics

## Purpose

Hosted CI attempt #3 confirmed that the previous clean-checkout typecheck fix works.

The run progressed through:

```text
workflow startup
dependency installation
dependency audit
format
lint
typecheck
unit/foundation tests
```

and failed only inside:

```text
pnpm image:validate:test
```

This task fixes the single POSIX/Linux-specific test expectation mismatch.

Do NOT start Task 6.
Do NOT change production image-validation semantics.
Do NOT change CI workflow.
Do NOT change frozen profiles/resources/fixtures/goldens.
Do NOT add dependencies.
Do NOT commit automatically.

---

# 1. Authoritative hosted evidence

Repository:

```text
canforreal/app-promo-platform
```

Hosted CI attempt #3:

```text
run id = 36409954705
run number = 3
commit = a29b638d587be4e19bc43736e2bb091beedfbb3d
status = completed
conclusion = failure
```

The following important gates PASSED:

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
Typecheck
Run unit and foundation tests
```

Therefore:

```text
hosted CI startup-context fix = CONFIRMED
clean-checkout typecheck graph fix = CONFIRMED
```

The failure occurred only at:

```text
Run Phase 5 deterministic hardening tests
```

---

# 2. Exact failing test

File:

```text
scripts/image-validation/test/task5-hardening.test.mjs
```

Test:

```text
Task 5 source and context isolation
→ rejects missing, extra, byte-length, symlink and non-regular context mutations
```

Hosted result:

```text
expected error matching:
/symbolic link/u

received:
"Sanitized context file type is invalid."
```

Failing assertion is in the POSIX-only symlink branch.

---

# 3. Verified production behavior

Current production verifier:

```text
verifyContextFileIdentitiesV1(...)
```

uses:

```js
const info = await lstat(target);

if (!info.isFile() || info.isSymbolicLink() || info.nlink !== 1)
  throw new Error("Sanitized context file type is invalid.");
```

Therefore a symlink is correctly rejected by production code, but this verifier's
canonical message is the generic closed message:

```text
Sanitized context file type is invalid.
```

The failing test expected a different message:

```text
symbolic link
```

which this production path does not emit.

Do NOT modify production code solely to satisfy this test.

---

# 4. Additional exact-set behavior

The same symlink also passes through a different production verifier:

```text
verifyContextExactSetsV1(...)
```

whose recursive enumeration rejects:

```js
if (info.isSymbolicLink() || (info.isFile() && info.nlink !== 1))
  throw new Error("Sanitized context contains a redirected entry.");
```

This means there are two valid security boundaries with intentionally different
closed messages:

```text
identity verifier:
Sanitized context file type is invalid.

exact-set/enumeration verifier:
Sanitized context contains a redirected entry.
```

Do not collapse or rewrite these production boundaries.

---

# 5. Canonical test fix

Inside the existing POSIX-only symlink branch:

```js
if (process.platform !== "win32") {
  ...
}
```

change the identity-verifier assertion from:

```js
.rejects.toThrow(/symbolic link/u);
```

to the exact production contract:

```js
.rejects.toThrow(/file type/u);
```

Then strengthen the symlink proof by ALSO exercising:

```text
verifyContextExactSetsV1
```

against the same live symlink and requiring:

```text
/redirected entry/u
```

Conceptually:

```js
await expect(
  verifyContextFileIdentitiesV1(
    context.contextRoot,
    context.manifest.files,
  ),
).rejects.toThrow(/file type/u);

await expect(
  verifyContextExactSetsV1(
    context.contextRoot,
    context.contextFileSet,
    context.contextDirectorySet,
  ),
).rejects.toThrow(/redirected entry/u);
```

Then retain existing cleanup:

```text
remove symlink
remove link target
```

This preserves and strengthens the real security proof instead of weakening it.

---

# 6. Cross-platform intent

Windows currently skips actual symlink creation in this test:

```text
process.platform === "win32"
```

POSIX/Linux executes the real symlink proof.

The test must remain deterministic across:

```text
Windows local development
Linux GitHub-hosted runner
```

Do NOT introduce a platform-specific production message.

Do NOT branch expected production semantics by OS.

Only the ability to create the test symlink remains platform-gated.

---

# 7. Scope

Expected implementation change:

```text
scripts/image-validation/test/task5-hardening.test.mjs
```

Status docs may record hosted attempt #3:

```text
docs/plans/CURRENT_STATE.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
```

plus this task document:

```text
docs/tasks/phase-5/PHASE_5_TASK_5_HOSTED_CI_POSIX_SYMLINK_ASSERTION_FIX.md
```

Do NOT change:

```text
.github/workflows/ci.yml
turbo.json
apps/**
packages/**
scripts/image-validation/context.mjs
scripts/image-validation/filesystem.mjs
scripts/image-validation/host.mjs
scripts/image-validation/runtime*.mjs
scripts/image-validation/hardening.mjs
test/image-output-validation/**
package.json
pnpm-lock.yaml
.gitignore
Task 6 files
```

If production runtime code appears to require a change:

```text
STOP
report why
do not modify it silently
```

---

# 8. Local regression gates

Run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm image:validate:test
git diff --check
```

Also run the focused test directly.

Expected focused result:

```text
Task 5 hardening = 21/21 PASS
```

Expected full image-validation result after this fix:

```text
all non-Docker tests PASS
only the two intentional Docker-opt-in tests SKIP
```

Exact total may remain:

```text
143 passed
2 skipped
```

unless an existing test count legitimately changes due to this task.

---

# 9. POSIX proof is mandatory before reporting

Because the bug manifested only on Linux/POSIX, do not rely solely on Windows
local execution.

Use one of these safe proof methods:

```text
WSL/Linux environment if already available
or
a minimal Linux container capable of executing the focused Node/Vitest test
or
another existing repository-native POSIX test mechanism
```

The proof must execute the actual symlink branch.

Do NOT run the expensive Task 5 Docker/Chromium live validation for this test-only
fix.

If no safe POSIX environment is available locally:

```text
state that explicitly
do not claim POSIX proof
```

The next hosted CI run will remain the authoritative POSIX proof.

---

# 10. Preserve hosted CI evidence

Record:

```text
Attempt #1:
workflow failed before job scheduling

Attempt #2:
job scheduling fixed
failed at clean-checkout Typecheck

Attempt #3:
Typecheck PASS
unit/foundation tests PASS
failed only at POSIX symlink hardening assertion
```

Do NOT rewrite history as if earlier runs passed.

---

# 11. Frozen identity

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

Canonical:

```text
8 PNG + Golden Manifest
```

remain unchanged.

---

# 12. Dependencies

Expected:

```text
new external dependencies: none
package.json: unchanged
pnpm-lock.yaml: unchanged
```

---

# 13. Documentation status

Keep:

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

Do NOT mark Task 5 COMPLETE.

---

# 14. Next action after this fix

After review:

```text
commit focused test fix
push main
hosted CI attempt #4
```

Task 5 completes only if the actual hosted run reaches the end and concludes:

```text
success
```

---

# 15. Completion report

Return exactly these sections.

## Files Changed

## Hosted CI Attempt #3 Evidence

Report:

```text
run id = 36409954705
commit = a29b638
startup = PASS
typecheck = PASS
unit/foundation tests = PASS
failure step = Run Phase 5 deterministic hardening tests
```

## Exact Failure

Report:

```text
expected = /symbolic link/u
actual = "Sanitized context file type is invalid."
```

## Root Cause

State:

```text
The production identity verifier correctly rejects symlinks with its canonical
generic file-type error; the POSIX-only test incorrectly expected a message that
this production path never emits.
```

## Test Fix

Report both assertions:

```text
verifyContextFileIdentitiesV1 → /file type/u
verifyContextExactSetsV1 → /redirected entry/u
```

## Production Semantics

State:

```text
production runtime code changed = no
security rejection semantics weakened = no
```

## POSIX Proof

## Current Worktree Gates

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

**Commit the POSIX symlink assertion fix, push `main`, and inspect hosted CI attempt #4. Do not start Task 6.**

## Final Decision

Use exactly:

**Hosted CI attempt #3 confirmed the prior fixes and exposed one Linux-only test expectation mismatch. The focused test fix is ready for hosted CI attempt #4; Task 5 remains certification-pending.**

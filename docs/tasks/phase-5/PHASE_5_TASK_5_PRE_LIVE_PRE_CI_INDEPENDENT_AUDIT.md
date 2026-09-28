# Codex Task — Phase 5 Task 5 Pre-Live / Pre-CI Independent Audit
## Verify Task 5 hardening implementation before user-host Docker and hosted CI certification

## Purpose

This is a REVIEW-ONLY audit.

Task 5 implementation has been reported complete with:

```text
user-host Docker live certification pending
hosted CI execution evidence pending
```

Before running either certification path, independently verify the CURRENT Task 5
implementation against ACTIVE Phase 5 V1 and the actual repository.

Do NOT modify files.
Do NOT run Docker.
Do NOT run hosted CI.
Do NOT generate/update goldens.
Do NOT commit.
Do NOT start Task 6.

If any blocker is confirmed:

```text
NOT AUTHORIZED
```

for user-host Task 5 live certification until fixed.

---

# 1. Repository state

Expected committed Task 4 baseline:

```text
e1b7fee
feat: complete phase 5 task 4 live-certified image validation
```

Task 5 implementation is intentionally uncommitted.

First record:

```text
git status --short
git diff --name-status
git diff --check
git log -3 --oneline
```

Do NOT require a clean worktree.

Verify all current changes are within Task 5 scope or the Task 5 instruction itself.

Unexpected product/Task6/database/migration/export changes:

```text
BLOCKER
```

---

# 2. Mandatory authority

Read CURRENT versions of:

```text
AGENTS.md
docs/index.md
docs/plans/CURRENT_STATE.md
ARCHITECTURE.md
docs/product/PRODUCT_SPEC.md

docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_DOCUMENTATION_REVIEW.md

docs/tasks/phase-5/PHASE_5_TASK_5_CI_SECURITY_DETERMINISM_LIFECYCLE_HARDENING.md
docs/tasks/phase-5/PHASE_5_TASK_4_LIVE_CERTIFICATION_CLOSURE.md
```

Then inspect actual implementation:

```text
.github/workflows/ci.yml

scripts/image-validation/hardening.mjs
scripts/image-validation/host.mjs
scripts/image-validation/runtime.mjs
scripts/image-validation/source-files.json
scripts/image-validation/test/task5-hardening.test.mjs
scripts/image-validation/test/task5-live-hardening.test.mjs

apps/web/app/dev/image-output-validation/browser-bridge.ts
apps/web/app/dev/image-output-validation/browser-bridge.test.ts

package.json
pnpm-lock.yaml
.gitignore
test/image-output-validation/goldens/**
test/image-output-validation/profiles.json
test/image-output-validation/resources/manifest.json
test/image-output-validation/fixtures/registry.json
```

Historical remediation documents are NON-NORMATIVE.

---

# 3. Audit A — Task 5 scope / frozen identities

Verify no Task 5 change modifies:

```text
resource manifest
fixture registry
profile identity
golden PNG bytes
golden manifest semantic bindings
Task 4 command semantics
Task 4 writer semantics
public product package APIs
```

Recompute/verify these remain exact:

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

Also compare Task 4 committed golden bytes against `e1b7fee`.

Any drift:

```text
BLOCKER
```

---

# 4. Audit B — source / secret isolation

Inspect actual source allowlist and hardening tests.

Verify tests genuinely prove:

```text
forbidden listed secret path rejected
unlisted secret-like file invisible
absolute path rejected
traversal rejected
duplicate rejected
unsorted rejected
forbidden segments rejected
wrong-root entry rejected
```

Confirm tests do not merely inspect string literals while bypassing the real projection builder.

Confirm no secret contents are printed/read unnecessarily.

Report PASS/BLOCKER with exact source/test evidence.

---

# 5. Audit C — build context / tamper

Verify actual hardening exercises the CURRENT semantic context identity path.

Confirm rejection of:

```text
missing expected source
unexpected extra source
symlink/reparse where platform-testable
non-regular file
copy/readback SHA drift
byteLength drift
case/path drift as applicable
```

Confirm canonical tar-byte determinism was NOT reintroduced.

---

# 6. Audit D — base + derived image identity

Verify Task 5 tests exercise actual launcher/verification helpers, not a parallel mock-only implementation.

Base:

```text
immutable repository@digest
linux/amd64
expected selected image .Id
Os linux
Architecture amd64
mutable/wrong identity rejection
```

Derived:

```text
buildx --platform linux/amd64
--load
--iidfile
run-unique tag
exact derived image ID
exact labels
exact runtime image ownership
foreign resource rejection
```

No global prune.

No cleanup of unverified container/image.

---

# 7. Audit E — runtime network/read-only boundaries

Inspect real runtime argv.

Require actual production Task 5 path still has:

```text
--network none
--read-only
--shm-size=1gb
--init
/tmp tmpfs
```

Reject evidence of:

```text
--privileged
--ipc=host
Docker socket
repo RW mount
runtime source/input mount
browser-cache mount
extra network attachment
```

Confirm tests cover the real argv builder.

---

# 8. Audit F — environment sanitization

Inspect real child environment construction.

Verify hostile parent values cannot leak for representative:

```text
HTTP_PROXY
HTTPS_PROXY
ALL_PROXY
NO_PROXY
NODE_OPTIONS
NEXT_*
NEXT_PUBLIC_*
APP_*
npm_*
PNPM_*
```

while required fixed canonical env survives, including:

```text
PLAYWRIGHT_BROWSERS_PATH
LANG
LC_ALL
```

Flag any over-broad pass-through.

---

# 9. Audit G — validation route gate

Verify ordinary non-validation production build/runtime does NOT expose:

```text
/dev/image-output-validation
```

and validation build/runtime does.

Tests must exercise the actual gate/source condition.

No unrelated routing change.

---

# 10. Audit H — external browser request proof

Inspect implementation + test.

Verify:

```text
unexpected external HTTP(S) request
→ aborted before network success
→ browser_resource_failure
→ stage = external_request
```

The test must not actually depend on public internet availability.

If the Task 5 live hardening test claims to prove this in real Chromium, verify
the test reaches the actual Browser Bridge/page interception path.

---

# 11. Audit I — Browser Bridge wire hardening

Verify deterministic malformed-wire coverage for the real bridge:

```text
wrong version
unknown op
invalid requestId
invalid generation
missing required field
unexpected field where strict
stale generation
invalid mapping payload
```

Confirm no public Browser Live Preview API was added/changed solely for testing.

---

# 12. Audit J — late async / finalizer / quiescence

Inspect actual bridge implementation and tests.

Verify late:

```text
toBlob
Blob.arrayBuffer()
createImageBitmap
```

settle through retained continuations.

Verify:

```text
late bitmap close exactly once
late Blob discarded
late ArrayBuffer discarded
no second primary failure
tracked operation settles
```

Finalizers:

```text
font/image/device obligations exactly once
no double-finalize
no missing ack
```

Order:

```text
controller dispose
→ quiescence wait
→ successful page close
```

And:

```text
RESOURCE_QUIESCENCE_TIMEOUT_MS = 15000
```

still exact.

---

# 13. Audit K — profile reproducibility

Verify local deterministic tests validate profile derivation.

Inspect live test and CI workflow.

Require:

```text
two consecutive real profile probes
byte-for-byte canonical JSON equality
```

Do not accept comparison after semantic JSON reformatting if CURRENT contract
requires canonical stdout bytes.

Confirm no timestamps/random data enter the attestation.

---

# 14. Audit L — update transfer tamper

Verify hardening targets the real Task 4 transfer verifier/writer.

At minimum confirm rejection BEFORE golden mutation for:

```text
result.sha256 tamper
result.json tamper
wrong command/profile/hash binding
descriptor duplicate/order/missing/extra
payload missing/extra
payload SHA/length drift
unsafe relative path
manifest binding drift
PNG set drift
```

Prove test snapshots canonical golden bytes before/after rejected tamper.

No second writer.

---

# 15. Audit M — inspect transfer tamper

Verify real Inspect Result V3 verifier rejects:

```text
result/hash tamper
unknown mismatch tuple
duplicate mismatch
unsorted mismatch
mismatchCount drift
missing diff
extra diff on match
diagnostic SHA drift
actual/expected SHA drift
extra/missing artifact
unsafe path
wrong profile/run binding
```

Confirm artifact destination remains unchanged on untrusted transfer.

Confirm mismatch-primary/writeback-secondary precedence is preserved.

---

# 16. Audit N — cleanup / foreign ownership / concurrency

Inspect tests for real ownership functions.

Verify two different run IDs cannot:

```text
accept each other's CID
accept each other's container name
accept labels
delete each other's tag
delete each other's run root
consume each other's exchange
```

Verify abnormal points are covered:

```text
before Docker spawn
after spawn before CID
after CID before ownership proof
after ownership proof
server/browser/render/transfer/writeback/quiescence failures
normal completion
```

No:

```text
global prune
kill-by-pattern
arbitrary user-path recursive deletion
```

---

# 17. Audit O — failure taxonomy / redaction

Verify any data-driven taxonomy test uses the CURRENT ACTIVE exhaustive matrix
or a source mechanically synchronized with it.

It must not simply assert a hand-copied subset.

Check canonical output never exposes:

```text
secret values
full environment
absolute sensitive paths
binary/base64 resources
stack traces
```

while preserving required safe identifiers.

---

# 18. Audit P — CI workflow semantics

Inspect `.github/workflows/ci.yml`.

Verify the Task 5 change extends the existing canonical CI rather than replacing
unrelated quality behavior.

Require:

```text
permissions: contents: read
pnpm install --frozen-lockfile
normal repository quality gates preserved
Phase 5 prepare present
profile-probe #1 present
profile-probe #2 present
byte-equality comparison present
image:validate present
Task 5 external-request/live-hardening proof if CURRENT V1 requires it
image:validate:update ABSENT
global docker prune ABSENT
deployment/release/publish ABSENT
```

Confirm CI does not use runner OS/browser as the raster identity.

The committed profile + exact Docker contract must remain authoritative.

---

# 19. Audit Q — CI shell correctness

This is critical.

GitHub Actions Linux shell is normally Bash.

Inspect every newly added workflow command for:

```text
PowerShell-only syntax
Windows path syntax
cmd.exe syntax
incorrect shell assumptions
bad multiline quoting
bad capture of profile-probe output
newline trimming that invalidates byte equality
```

Ensure the actual workflow syntax is valid for the configured runner/shell.

If `shell: pwsh` is deliberately configured, verify that is valid on the chosen
runner and does not change canonical validation behavior.

No hidden dependence on the user's Windows machine.

---

# 20. Audit R — CI Docker assumptions

Verify the chosen hosted runner actually provides the Docker capabilities the
workflow assumes, or the workflow explicitly sets them up in a repository-
approved way.

Do not treat the runner image itself as raster identity.

Check:

```text
docker CLI
buildx
linux/amd64 --load
container execution
```

workflow assumptions for internal consistency.

If the workflow needs privileged/nested-Docker behavior not available by
default, report a blocker rather than assuming success.

---

# 21. Audit S — CI cleanup behavior

Verify CI cleanup checks do not accidentally fail because of unrelated runner
Docker state.

Cleanup checks must be scoped only to Phase 5-owned:

```text
container names/labels
run-unique tags
host run-root
```

No expectation that the entire Docker daemon has zero containers/images.

No global cleanup.

---

# 22. Audit T — CI golden immutability

CI must NOT run update.

Also verify no test/hardening helper used in CI can overwrite committed goldens.

If a live mismatch proof is used, it must use the Task 4 shadow-projection
mechanism or another CURRENT-approved non-mutating path.

---

# 23. Audit U — package/lock/dependencies

Verify:

```text
pnpm-lock.yaml unchanged
no new external dependency
package.json has no unrelated Task 5 script/dependency drift
```

If no package.json Task 5 change is necessary, confirm none occurred.

---

# 24. Audit V — source-files manifest

Verify `source-files.json` is:

```text
sorted
unique
exact
```

and includes only new Task 5 runtime/build files that actually need to enter the
derived image.

Host-only tests and CI files should not be added unless needed by the image
build.

Verify no golden/artifact/secret path was added.

---

# 25. Audit W — Task 4 regression

Re-run or inspect evidence for:

```text
8 committed golden PNG bytes unchanged from e1b7fee
manifest unchanged from e1b7fee
validate semantics unchanged
inspect all-match cardinality = 24
conditional diff semantics unchanged
Task 4 safe live mismatch contract unchanged
Task 4 OS-temp rollback semantics unchanged
```

Any golden byte drift is a blocker.

---

# 26. Audit X — focused test quality

Do not accept counts alone.

Verify the 123 passing tests materially cover all Task 5 ownership categories.

Identify mock-only areas that still require live proof.

Verify exactly which two Docker-only tests are skipped by default and what each
proves.

---

# 27. Audit Y — user-host live command correctness

Review the completion report's PowerShell live block.

Check for:

```text
profile-probe capture actually contains only canonical JSON
pnpm banners accidentally included/excluded
TrimEnd behavior compatible with intended byte comparison
golden snapshot path correct
golden snapshot includes manifest + 8 PNGs
env variable always removed via finally
cleanup filters scoped correctly
run-root check exact
```

If the supplied block would produce false pass/fail, provide corrected exact
PowerShell in the report.

Do NOT execute it in this audit.

---

# 28. Audit Z — hosted CI completion requirement

Read CURRENT ACTIVE Task 5 completion language.

Determine exactly one:

```text
Z1 — Task 5 may be marked COMPLETE after implementation + user-host live
     certification; hosted CI execution is deferred to Task 6.

Z2 — Task 5 requires at least one actual hosted CI PASS before COMPLETE.

Z3 — ACTIVE V1 is ambiguous whether hosted CI execution evidence is mandatory
     for Task 5 completion.
```

If Z3:

```text
BLOCKER — documentation ambiguity
```

Do not decide silently.

If Z2 and no hosted run exists:

```text
Task 5 remains certification pending even after local live PASS.
```

---

# 29. Audit AA — Task 6 boundary

Verify no Task 6 final audit/closure logic was implemented or status-started.

No Phase 5 COMPLETE marker.

---

# 30. Non-Docker verification

You MAY re-run deterministic non-Docker gates needed to validate the audit:

```text
pnpm image:validate:test
git diff --check
```

and narrowly targeted test files.

Do NOT run Docker.
Do NOT mutate files.

---

# 31. Authorization rule

Authorize the user-host Task 5 live certification only if audits A–AA are clean
and no blocker exists.

Use:

```text
AUTHORIZED — run Task 5 user-host live certification.
```

Otherwise:

```text
NOT AUTHORIZED — fix pre-live/pre-CI blocker(s) first.
```

Hosted CI authorization/completion must be reported separately according to
Audit Z.

---

# 32. Completion report

Return exactly these sections.

## Working Tree Scope

## Audit A — Frozen Identity / Task 4 Baseline

## Audit B — Source / Secret Isolation

## Audit C — Build Context / Tamper

## Audit D — Image Identity / Ownership

## Audit E — Runtime Isolation

## Audit F — Environment Sanitization

## Audit G — Route Gate

## Audit H — External Request

## Audit I — Browser Bridge Wire

## Audit J — Async / Quiescence / Finalizers

## Audit K — Profile Reproducibility

## Audit L — Update Transfer Tamper

## Audit M — Inspect Transfer Tamper

## Audit N — Cleanup / Concurrency / Foreign Ownership

## Audit O — Failure Taxonomy / Redaction

## Audit P — CI Semantics

## Audit Q — CI Shell Correctness

## Audit R — CI Docker Assumptions

## Audit S — CI Cleanup Scope

## Audit T — CI Golden Immutability

## Audit U — Dependencies / Lockfile

## Audit V — Source Manifest

## Audit W — Task 4 Regression

## Audit X — Test Quality

## Audit Y — User-Host Live Command Review

State either:

```text
LIVE COMMANDS VALID AS WRITTEN
```

or provide exact corrected PowerShell.

## Audit Z — Hosted CI Completion Requirement

State exactly Z1, Z2, or Z3 with CURRENT authority evidence.

## Audit AA — Task 6 Boundary

## Blockers

Use:

```text
None
```

only if truly none.

## User-Host Live Authorization

Use exactly one:

```text
AUTHORIZED — run Task 5 user-host live certification.
```

or:

```text
NOT AUTHORIZED — fix pre-live/pre-CI blocker(s) first.
```

## Hosted CI Status

State exact factual status and whether hosted CI is required before Task 5 can
be complete.

## Final Decision

Use exactly one:

**Task 5 implementation passes the independent pre-live/pre-CI audit. User-host live certification may proceed.**

or

**Task 5 implementation has pre-live/pre-CI blocker(s). Do not run Task 5 live certification or start Task 6.**

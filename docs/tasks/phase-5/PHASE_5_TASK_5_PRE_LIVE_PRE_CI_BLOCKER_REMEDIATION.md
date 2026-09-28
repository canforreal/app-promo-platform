# Codex Task — Phase 5 Task 5 Pre-Live / Pre-CI Blocker Remediation
## Close Independent Audit Blockers Before Any User-Host Docker or Hosted-CI Certification

## Purpose

The independent Task 5 pre-live/pre-CI audit correctly returned:

```text
NOT AUTHORIZED
```

This task fixes ONLY the audited Task 5 blockers.

Do NOT start Task 6.
Do NOT run user-host Docker certification in Codex.
Do NOT trigger hosted CI from this task.
Do NOT update/regenerate canonical goldens.
Do NOT commit.

After implementation and deterministic gates, re-run the independent
`PHASE_5_TASK_5_PRE_LIVE_PRE_CI_INDEPENDENT_AUDIT.md` logic from scratch.

Only a clean re-audit may authorize user-host Task 5 live certification.

---

# 1. Incoming blockers — exact list

Close ALL twelve audited blockers:

```text
B1  Runtime failure serializer and strict parser disagree on canonical JSON key order.

B2  Browser resource ownership has pre-transfer bitmap/finalizer gaps and
    failed-initialization controller cleanup gaps.

B3  Source/secret isolation mutation matrix is incomplete and one test reads
    secret contents unnecessarily.

B4  Build-context tamper test does not prove rejection through the real
    identity-verification path.

B5  Hostile parent-environment isolation is not tested through the real
    child-environment builder.

B6  Browser Bridge malformed-wire / stale-generation / mapping mutation
    coverage is incomplete.

B7  Update Transfer V1 tamper matrix is incomplete.

B8  Inspect Result V3 / diagnostic / artifact tamper matrix is incomplete.

B9  Concurrent run / foreign ownership / abnormal cleanup matrix is incomplete.

B10 Failure taxonomy hardening does not mechanically prove operation →
    code/stage/precedence against the real source behavior.

B11 CI and user-host two-probe comparison do not compare raw stdout bytes.

B12 External-request live/CI proof cannot currently reach its canonical
    browser_resource_failure / external_request result because of B1.
```

Do not close one by weakening another contract.

---

# 2. Repository state / baseline

Immutable Task 4 live-certified implementation baseline:

```text
e1b7fee
feat: complete phase 5 task 4 live-certified image validation
```

Require:

```text
git merge-base --is-ancestor e1b7fee HEAD
```

to exit `0`.

Task 5 implementation is intentionally UNCOMMITTED.

Do NOT require a clean worktree.

Before editing record:

```text
git status --short
git diff --name-status
git diff --check
git log -3 --oneline
```

Current diff may contain ONLY legitimate Task 5 source/test/CI/docs changes and
Task 5 audit/remediation task documents.

If there is any unrelated:

```text
Task 6
Template Studio
production export
database
migration
billing
auth
new raster profile
new fixture/golden
```

change:

```text
STOP
report exact path
```

Do not auto-clean or reset the user's Task 5 work.

---

# 3. Mandatory authority

Read CURRENT versions:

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
docs/tasks/phase-5/PHASE_5_TASK_5_PRE_LIVE_PRE_CI_INDEPENDENT_AUDIT.md

docs/tasks/phase-5/PHASE_5_TASK_4_LIVE_CERTIFICATION_CLOSURE.md
docs/tasks/phase-5/PHASE_5_TASK_4_PRE_LIVE_BLOCKER_REMEDIATION.md
```

Inspect actual implementation:

```text
.github/workflows/ci.yml

scripts/image-validation/**
apps/web/app/dev/image-output-validation/browser-bridge.ts
apps/web/app/dev/image-output-validation/browser-bridge.test.ts

package.json
pnpm-lock.yaml
.gitignore

test/image-output-validation/**
```

Historical remediation files remain NON-NORMATIVE.

---

# 4. Frozen lower-layer identity — must not change

These remain exact:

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

Also preserve byte-identically:

```text
8 Task 4 golden PNGs
Task 4 golden manifest
profiles.json
resource manifest/resources
fixture registry/fixtures
```

If any frozen value or committed golden byte changes:

```text
STOP
do not regenerate
report exact reason
```

---

# 5. B1/B12 — one canonical runtime failure serializer

## Canonical decision

The canonical machine failure object has exactly:

```ts
interface ImageValidationCommandFailureOutputV1 {
  readonly code: ImageValidationFailureCodeV1;
  readonly stage: ImageValidationFailureStageV1;
  readonly message: string;
}
```

Canonical compact JSON object-key order is recursive lexical order.

For these three keys, raw JSON order MUST therefore be:

```text
code
message
stage
```

Exact successful canonical failure line example shape:

```json
{"code":"browser_resource_failure","message":"<sanitized>","stage":"external_request"}
```

followed by exactly one LF.

Do NOT loosen the strict parser to accept noncanonical permutations merely to
make the current serializer pass.

Fix the REAL runtime failure serialization path so it emits the same canonical
bytes required everywhere else.

Reuse one existing canonical JSON helper if possible.

Do not create two competing serializers.

---

# 6. Runtime failure serializer regression tests

Add raw-byte tests proving real runtime failure serialization for at least:

```text
browser_resource_failure / external_request
cleanup_failure / resource_quiescence
one ordinary renderer/resource failure
```

Assertions:

```text
exact key order = code,message,stage
compact JSON
UTF-8
no BOM
one final LF
no CR
no ANSI
no prose prefix
strict parser round-trips the exact emitted line
```

Also test the strict parser rejects:

```text
code,stage,message
message,code,stage
unknown key
missing key
extra newline/prose
```

Do not weaken canonical framing.

---

# 7. B12 — external-request proof after serializer fix

The existing production browser interception behavior remains:

```text
unexpected external HTTP(S) request
→ abort
→ browser_resource_failure
→ stage = external_request
```

After B1 is fixed:

```text
task5-live-hardening.test.mjs
```

must reach and validate the REAL canonical failure, not a generic process error.

Do not add a test-only alternate error path.

Do not depend on public internet success/failure.

The request must be blocked by the validation browser interception path.

---

# 8. B2 — explicit pre-transfer resource ownership

Freeze one exact ownership rule for Browser Bridge initialization:

```text
before successful mapping registration:
  Phase 5 Browser Bridge owns the prepared resource/finalizer

after successful mapping registration:
  ownership transfers to the resource session
```

A resource must have exactly ONE owner at every point.

No ownership gap.

No double-finalize.

---

# 9. Prepared bitmap retained-finalizer contract

For prepared image/device resources using an `ImageBitmap` or equivalent
closeable browser object:

Before calling:

```text
setImageMapping
setDeviceMapping
```

register a local exactly-once retained finalizer owned by the Browser Bridge.

If mapping registration succeeds:

```text
transfer finalizer obligation to resource session
mark local retained obligation transferred
local cleanup must not close it again
```

If mapping registration throws/rejects before transfer:

```text
Bridge invokes retained finalizer
ImageBitmap.close() exactly once
session must not later close the same bitmap
```

If preparation itself fails before bitmap exists:

```text
no bitmap finalizer obligation exists
```

Apply the same ownership principle to any font/image/device wrapper with a
pre-transfer finalizer obligation.

Do NOT invent a new public Browser Live Preview API.

Private bridge helpers are allowed.

---

# 10. Failed initialization controller cleanup

During `initialize_fixture`, controller ownership must not be lost between
controller creation and final successful activation.

Use a local initialization ownership state.

If controller creation succeeds but any later initialization step fails,
including:

```text
initial render
font readiness
resource readiness
receipt validation
bridge state publication
```

then cleanup order MUST include:

```text
controller.dispose()
→ resource finalizer acknowledgements / quiescence
→ session.dispose() as required by existing ownership contract
→ retained pre-transfer cleanup
```

before initialization failure returns.

Do not call `session.dispose()` first in a way that skips controller disposal.

No double controller dispose if ownership already transferred to the active
fixture state.

---

# 11. Browser resource ownership tests

Add deterministic failure injection around the REAL bridge code for:

```text
image bitmap created -> setImageMapping fails
device bitmap created -> setDeviceMapping fails
font prepared -> font mapping registration fails
controller created -> initial render fails
controller created -> font readiness fails
controller created -> later initialize validation fails
normal initialize -> normal dispose
failure -> repeated outer cleanup
```

Assert:

```text
bitmap close exactly once
controller dispose exactly once
session dispose according to ownership exactly once
finalizer acknowledgement exactly once
quiescence reached when success is required
no missing transferred obligation
no duplicate cleanup
primary initialization error remains primary
```

---

# 12. B3 — complete source/secret mutation matrix

Extend hardening tests through the REAL source-files parser / projection builder.

Explicitly cover every currently frozen deny family.

At minimum:

```text
.env
.env.local
.env.production
.env.production.local
.env.development
.env.development.local
.env.test
.env.test.local

.npmrc
.netrc
.git-credentials

id_rsa
id_dsa
id_ecdsa
id_ed25519

.pem
.key
.p12
.pfx
.jks
.keystore

credentials.json
credentials.<x>.json
service-account.json
service-account.<x>.json
service_account.json
service_account.<x>.json

.git
node_modules
.next
dist
coverage
.turbo
.artifacts
```

Also test:

```text
wrong root
absolute path
..
.
empty segment
duplicate
unsorted
case/path drift where platform policy applies
```

Use separate cases where needed.

---

# 13. Unlisted secret invisibility test must not read secret contents

For an unlisted local secret-like file:

```text
create a test-only sentinel file under a temporary repository fixture
run the real projection builder
prove the resulting projection/context enumeration does NOT contain its path
prove no source identity/control entry references it
```

Do NOT read the secret bytes back merely to compare them.

It is sufficient to prove non-inclusion by path/set enumeration.

Do not print sentinel secret bytes.

---

# 14. B4 — real post-copy/build-context tamper rejection

Current test must not merely mutate a copied file and compare hashes manually.

Add a test that:

```text
1. builds sanitized source/context through the real builder
2. mutates one copied expected file AFTER its manifest/source identity was fixed
3. invokes the SAME identity/context verifier used by the production path
4. requires that verifier to reject
```

Use the canonical failure code/stage.

Similarly add real-verifier cases for:

```text
missing expected source
unexpected extra source
byteLength drift
SHA drift
symlink/reparse if platform-testable
non-regular file
case drift where applicable
```

Do not reintroduce canonical tar-byte identity.

---

# 15. B5 — hostile parent environment injection

Test the REAL child-environment construction path.

Before invoking it, create a controlled hostile parent env containing
representative values for:

```text
HTTP_PROXY
HTTPS_PROXY
ALL_PROXY
NO_PROXY

NODE_OPTIONS

NEXT_HOSTILE
NEXT_PUBLIC_HOSTILE

APP_HOSTILE

npm_config_hostile
npm_command
npm_config_user_agent

PNPM_HOME
PNPM_PACKAGE_NAME
```

Then assert the exact environment passed to Next/Chromium/runtime contains ONLY
ACTIVE-authorized keys/values.

Required fixed operational values must survive exactly:

```text
PLAYWRIGHT_BROWSERS_PATH
LANG
LC_ALL
TZ or canonical timezone handoff if ACTIVE uses it
```

Do not mutate the real developer process environment globally without restoring
it in `finally`.

Prefer dependency-injected environment objects if current code supports them.

---

# 16. B6 — Browser Bridge malformed-wire matrix

Extend REAL `browser-bridge.test.ts` coverage for:

```text
wrong protocol/version
unknown op
invalid requestId
missing requestId
invalid generation type
missing required op field
unknown top-level field if strict
initialize unexpected field
render unexpected field
dispose unexpected field
stale generation
future generation
duplicate/disordered request behavior according to current serial contract
invalid template/runtime payload
invalid resource manifest subset
invalid mapping/resource payload
comparison payload unknown field
```

Use the exact current private bridge schema.

Do NOT invent a new wire version.

Do NOT change public Browser Live Preview exports.

---

# 17. B7 — Update Transfer V1 complete tamper matrix

Use the REAL Task 4 transfer verifier and writer with isolated test roots.

Cover at minimum:

```text
result.sha256 wrong
result.sha256 grammar invalid
raw result.json byte tamper
unknown result key
wrong schemaVersion
wrong command
wrong profileId
wrong profileFingerprintSha256
wrong resourceManifestSha256
wrong fixtureRegistrySha256

files[] unsorted
files[] duplicate relativePath
missing descriptor
extra descriptor
descriptor byteLength drift
descriptor SHA drift
unsafe relativePath
absolute path
traversal path

payload missing file
payload extra file
payload SHA drift
payload byteLength drift
payload symlink/reparse if platform-testable

manifest binding drift
manifest tuple coverage drift
manifest filename drift
manifest PNG SHA drift
wrong PNG exact-set
```

For EVERY rejected tamper case:

```text
snapshot target golden directory bytes before verification
run verifier/writeback attempt
require canonical rejection BEFORE mutation
snapshot after
require byte-for-byte equality
```

Do not use the real committed golden destination for mutation tests.

Use an isolated test root with the real writer/verifier code path.

---

# 18. B8 — Inspect Result V3 complete tamper matrix

Use the REAL inspect transfer verifier/writer.

Cover:

```text
result.sha256 wrong
raw result.json tamper
unknown key
wrong schemaVersion/command
wrong profileId/profile fingerprint/resource/fixture binding

unknown mismatch tuple
unsupported time
duplicate mismatch
unsorted mismatch
mismatchCount drift
primaryFailure drift

missing actual
missing expected
missing diagnostic
missing diff for mismatch
extra diff on match
extra arbitrary artifact
descriptor missing/extra/duplicate/unsorted

diagnostic actualSha256 drift
diagnostic expectedSha256 drift
diagnostic diffSha256 drift
diagnostic mismatchPixelCount drift
diagnostic outcome drift

actual PNG raw SHA drift
expected PNG raw SHA drift
diff PNG raw SHA drift

unsafe path
wrong run/profile binding where applicable
symlink/reparse if platform-testable
```

For EVERY untrusted-transfer rejection:

```text
snapshot inspect destination bytes/set
attempt verify/writeback
require rejection before destination mutation
compare after == before byte-for-byte
```

Keep trusted pixel mismatch + writeback secondary precedence tests.

---

# 19. B9 — two-run foreign ownership matrix

Create two deterministic run identities:

```text
runA
runB
```

with distinct:

```text
runId
container name
CID
labels
run-unique tag
derived image ID where needed
run root
exchange root
```

Using the REAL ownership/cleanup helpers prove:

```text
A cannot accept B's CID
A cannot accept B's container name
A cannot accept B's labels
A cannot clean B's container
A cannot delete B's run tag
A cannot delete B's run root
A cannot consume B's exchange

and vice versa
```

Do not rely on only one mismatched field.

Test each ownership dimension.

---

# 20. B9 — abnormal cleanup matrix

Add deterministic injected-failure coverage for representative lifecycle points:

```text
before Docker spawn
spawn failure before CID
CID file created but invalid
CID known but ownership not verified
ownership verified before server spawn
server start/readiness failure
browser launch/context failure
fixture initialize failure
render failure
external-request failure
encode/decode failure
transfer verification failure
writeback failure
rollback secondary failure
resource-quiescence failure
normal completion
```

Assertions:

```text
foreign/unverified resources untouched
verified owned resources cleaned
tag-only cleanup exact
run-root cleanup exact
no global prune
no kill by name pattern
no arbitrary recursive path cleanup
primary/secondary precedence exact
```

---

# 21. B10 — operation → source → code/stage/precedence proof

Do not satisfy Task 5 merely by comparing the union of codes/stages.

Build a deterministic data-driven test whose entries identify:

```text
operationId
real production helper/path exercised
trigger/fault injection
expected primary code
expected stage
expected precedence class
```

The test must invoke actual production helpers or the actual command boundary.

It must NOT be only a hand-copied list of `{code, stage}` pairs.

At minimum cover one real source path for every ACTIVE operation family:

```text
repository/source/context
base image
derived image
oci launcher/CID ownership
bootstrap/profile/resource/fixture/golden preflight
server/browser/page
bridge/resource mapping
render/frame/encode/blob/decode
pixel compare
update transfer
inspect transfer
host writeback
rollback
quiescence
container cleanup
image cleanup
host run-root cleanup
command total timeout
```

For cleanup precedence include:

```text
no-primary cleanup failure
primary + cleanup failure
```

If ACTIVE operation matrix and real source semantics disagree:

```text
STOP
report canonical mismatch
```

Do not silently edit taxonomy to make tests green.

---

# 22. B11 — raw profile-probe byte equality in CI

Do NOT use Bash command substitution for equality.

Command substitution strips trailing newlines and therefore is not raw-byte
equality.

Use files in runner temp.

Canonical CI pattern:

```bash
probe_dir="${RUNNER_TEMP}/app-promo-image-validation-probe"
mkdir -p "${probe_dir}"

pnpm --silent image:validate:profile-probe -- --json > "${probe_dir}/probe-1.json"
pnpm --silent image:validate:profile-probe -- --json > "${probe_dir}/probe-2.json"

cmp --silent "${probe_dir}/probe-1.json" "${probe_dir}/probe-2.json"
```

Then validate exact output framing WITHOUT rewriting the files:

```text
non-empty
valid UTF-8
exactly one JSON line
exactly one final LF
no CR
JSON body parses
```

Use Node standard library if convenient.

Do not normalize with:

```text
TrimEnd
trim
command substitution
JSON parse + reserialize
```

for the equality proof.

Cleanup the probe temp directory as owned CI temp state.

---

# 23. Raw profile-probe byte equality — user-host PowerShell

Replace the prior `Out-String).TrimEnd()` proof.

Use a Node verifier or raw temporary files.

The exact live-certification block must compare `Buffer` bytes.

Approved pattern conceptually:

```text
spawn the canonical pnpm profile-probe command twice
capture stdout as Buffer
require Buffer.equals()
require one LF
require no CR
require only one line
parse JSON body
```

Do not compare normalized strings.

If using the audit-provided Node `spawnSync` verifier, preserve its raw-buffer
semantics and make quoting robust for Windows PowerShell.

---

# 24. CI semantics after fixes

Keep:

```text
permissions: contents: read
pnpm install --frozen-lockfile
existing quality gates
prepare
probe #1
probe #2
raw cmp
validate
Task 5 required proof
```

Keep absent:

```text
image:validate:update
deployment
release
publish
global docker prune
golden mutation
```

Fix B1/B12 so external-request proof can pass through the REAL canonical
runtime failure path.

---

# 25. CI Docker assumptions

Do not change raster identity to runner identity.

Retain the pinned derived-image model.

Do not add privileged Docker or nested daemon unless CURRENT ACTIVE V1 explicitly
requires it.

No new hosted-runner assumption should be introduced by this remediation.

---

# 26. Hosted CI completion contract

The independent audit resolved:

```text
Z2
```

Canonical Task 5 completion REQUIRES at least one actual hosted CI PASS.

Therefore after this remediation:

```text
Task 5 may become IMPLEMENTED, CERTIFICATION PENDING
```

and after user-host Docker PASS but before hosted CI PASS:

```text
Task 5 remains CERTIFICATION PENDING
```

Task 5 MUST NOT be marked COMPLETE until an actual hosted CI run passes.

Do not fabricate hosted evidence.

Task 6 remains NOT STARTED.

---

# 27. Source manifest

If implementation adds a REAL runtime/build helper needed inside the derived
image, update:

```text
scripts/image-validation/source-files.json
```

exactly.

Keep:

```text
sorted
unique
minimum exact set
```

Do not add:

```text
CI workflow
host-only tests
docs
goldens
.artifacts
secrets
```

unless actually required inside the image, which normally they are not.

---

# 28. Dependencies

Expected:

```text
new external dependencies: none
pnpm-lock.yaml: unchanged
```

Do not add YAML parsers, security libraries, image libraries, or Docker wrappers
for this remediation.

Use Node built-ins and current helpers.

If an external dependency seems required:

```text
STOP
report why
```

---

# 29. Documentation synchronization

Update ACTIVE docs only where needed to record/fix:

```text
canonical runtime failure serialization order
pre-transfer resource ownership
failed initialization controller cleanup
raw profile-probe byte equality
hosted CI Z2 completion requirement
Task 5 certification status
```

Files:

```text
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/CURRENT_STATE.md
docs/index.md
docs/tasks/phase-5/PHASE_5_TASK_5_CI_SECURITY_DETERMINISM_LIFECYCLE_HARDENING.md
```

Do not rewrite historical remediation docs.

Status after successful remediation but before live/hosted CI evidence:

```text
Phase 5 — Implementation in progress
Phase 5 Task 2 — COMPLETE AND LIVE-CERTIFIED
Phase 5 Task 3 — COMPLETE AND LIVE-CERTIFIED
Phase 5 Task 4 — COMPLETE AND LIVE-CERTIFIED
Phase 5 Task 5 — IMPLEMENTED, CERTIFICATION PENDING
Phase 5 Task 6 — NOT STARTED
```

---

# 30. Deterministic non-Docker gates

Run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm image:validate:test
pnpm test
pnpm build
pnpm security:secrets
```

Also:

```text
Scene Renderer canonical visual regression
dependency audit
import/public-export boundary tests
git diff --check
```

Do not run Docker merely to make the remediation report look complete.

---

# 31. Required focused test results

The focused Task 5 suite must materially prove B1–B10.

Report counts, but counts are not enough.

Explicitly list coverage for:

```text
canonical runtime serializer/parser roundtrip
full secret deny families
real source/context tamper verifier
hostile env injection
Bridge malformed wire matrix
pre-transfer finalizer ownership
failed controller init cleanup
Update Transfer mutation matrix
Inspect Transfer mutation matrix
two-run foreign ownership matrix
abnormal cleanup matrix
operation/source/taxonomy/precedence matrix
raw CI probe comparison static assertion
```

Docker-only live tests may remain skipped by default.

---

# 32. Mandatory independent re-audit

After implementation and non-Docker gates, re-run the logic of:

```text
docs/tasks/phase-5/PHASE_5_TASK_5_PRE_LIVE_PRE_CI_INDEPENDENT_AUDIT.md
```

from scratch.

Do not use this remediation completion report as proof.

Audits A–AA must be independently clean.

Only then:

```text
AUTHORIZED — run Task 5 user-host live certification.
```

If any blocker remains:

```text
NOT AUTHORIZED
```

---

# 33. User-host certification commands — generate only after clean re-audit

If re-audit authorizes live testing, return ONE exact Windows PowerShell block.

It must include:

```text
Docker availability
golden raw snapshot before
prepare
raw-byte profile probe #1/#2 equality
validate
APP_PROMO_TASK5_LIVE_HARDENING=1 test
env cleanup in finally
golden raw snapshot after == before
owned container residue = 0
run-unique image residue = 0
host run-root residue = 0
git diff --check
```

Do NOT include:

```text
image:validate:update
```

Task 5 never updates goldens.

---

# 34. Hosted CI after user-host PASS

Because Z2 is authoritative:

After user-host PASS, Task 5 still requires:

```text
at least one actual hosted GitHub Actions CI PASS
```

against the Task 5 implementation.

Do not start Task 6 before that hosted PASS and final Task 5 closure.

Do not claim a local run is hosted CI evidence.

---

# 35. Scope exclusions

Do NOT implement:

```text
Task 6
Phase 5 final closure
Template Studio
production render/export
new profile
new fixture
new golden
new media format
new public package API
database
migration
billing
auth
```

---

# 36. Completion report

Return exactly these sections.

## Files Changed

## Incoming Blockers

List B1–B12 and mark CLOSED/OPEN.

## Runtime Failure Framing

Report exact canonical raw line order:

```text
code,message,stage
```

and strict parser round-trip tests.

## Browser Resource Ownership

Report:

```text
pre-transfer owner
post-transfer owner
bitmap close behavior
controller-init failure cleanup
exactly-once finalizer/ack behavior
```

## Source / Secret Isolation

Report every deny family tested and confirm secret contents are not read for
the invisibility proof.

## Build Context Tamper

Report real production verifier mutation cases.

## Environment Sanitization

Report hostile parent env injection results.

## Browser Bridge Wire

Report malformed/stale/mapping matrix.

## Update Transfer Tamper

Report mutation cases and golden unchanged proof.

## Inspect Transfer Tamper

Report mutation cases and artifact destination unchanged proof.

## Cleanup / Concurrency

Report runA/runB cross-ownership and abnormal lifecycle matrix.

## Failure Taxonomy / Precedence

Explain how operation IDs are tied to real production helpers and expected
code/stage/precedence.

## CI Raw Probe Equality

Report exact file + `cmp` / raw-byte mechanism.

## External Request Proof

Confirm real runtime emitted and parser accepted:

```text
browser_resource_failure / external_request
```

in deterministic tests.

Do NOT claim Docker live proof unless actually run.

## Focused Tests

## Repository Gates

## Frozen Identity / Task 4 Regression

Confirm all five identities and 8 PNG + manifest bytes unchanged.

## Dependencies

State:

```text
new external dependencies: none
pnpm-lock.yaml: unchanged
```

## Independent Re-Audit

Report A–AA individually.

## User-Host Live Authorization

Use exactly one:

```text
AUTHORIZED — run Task 5 user-host live certification.
```

or:

```text
NOT AUTHORIZED — fix remaining blocker(s) first.
```

## Hosted CI Requirement

State exactly:

```text
Z2 — one actual hosted CI PASS is required before Task 5 can be COMPLETE.
```

## Live User-Host Commands

Include only if authorized.

## Documentation Status

Use:

```text
Phase 5 — Implementation in progress
Phase 5 Task 2 — COMPLETE AND LIVE-CERTIFIED
Phase 5 Task 3 — COMPLETE AND LIVE-CERTIFIED
Phase 5 Task 4 — COMPLETE AND LIVE-CERTIFIED
Phase 5 Task 5 — IMPLEMENTED, CERTIFICATION PENDING
Phase 5 Task 6 — NOT STARTED
```

## Scope Audit

## Known Issues

If all pre-live blockers are closed:

```text
User-host Docker live certification and one actual hosted CI PASS remain pending.
```

## Final Decision

Use exactly one:

**Task 5 pre-live/pre-CI blockers are resolved and the independent re-audit is clean. User-host live certification may proceed; Task 5 still requires an actual hosted CI PASS before completion.**

or

**Task 5 still has pre-live/pre-CI blocker(s). Do not run Task 5 live certification or start Task 6.**

# Codex Task — Phase 5 Task 5
## CI, Security, Determinism & Lifecycle Hardening

## Current status

Phase 5 Task 5 — COMPLETE AND LIVE-CERTIFIED. Task 6 is NOT STARTED.

Task 5 final user-host Docker/Chromium live certification — PASSED.
Task 5 hosted GitHub Actions certification — PASSED in run `36426191848` (run number 8) on final
implementation commit `eba3f5852aa34b4fe60f0db0649994ad9e061259`.
Z2 — SATISFIED.

Mandatory A–AF preflight passed against ACTIVE V1 and the `e1b7fee` immutable ancestor. The private
hardening implementation and existing-workflow CI integration are complete without dependency,
public-contract, writer, profile, resource, fixture, or golden changes. User-host Docker/Chromium
live certification is PASSED; actual hosted-CI execution evidence also PASSED, so Task 5 is
COMPLETE AND LIVE-CERTIFIED.
The pre-live remediation aligns the runtime serializer with the strict canonical
`code,message,stage` framing, closes Bridge pre-transfer/failure cleanup ownership, compares both CI
profile probes as raw files with `cmp`, and preserves hosted-CI completion policy Z2.

The successful user-host sequence passed Docker and Buildx availability, prepare, two consecutive
raw-byte-identical profile probes, committed-golden validate, and the private real-Chromium external-
request rejection proof. It preserved the exact eight PNGs plus manifest and all frozen identities;
cleanup reported zero owned containers, run-unique images, and host run-root residue.

Final hosted CI run `36426191848` completed successfully on commit
`eba3f5852aa34b4fe60f0db0649994ad9e061259`. All 25 authoritative steps passed, including pinned
prepare, raw profile-probe reproducibility, committed-golden validate for all eight tuples, real
external-request rejection, and owned cleanup. The final decision is: Phase 5 Task 5 is COMPLETE
under the CURRENT canonical completion contract. Task 6 remains NOT STARTED.

## Purpose

Implement ONLY Phase 5 Task 5:

```text
CI, Security, Determinism & Lifecycle Hardening
```

Task 5 hardens the already live-certified Phase 5 validation system. It does NOT
redesign Tasks 2–4 and does NOT introduce product features.

Do NOT start Task 6.
Do NOT start Template Studio.
Do NOT start production export/render infrastructure.

---

# 1. Immutable baseline

The live-certified Task 4 repository baseline is:

```text
e1b7fee
feat: complete phase 5 task 4 live-certified image validation
```

This commit MUST remain the immutable Task 4 implementation baseline ancestor.

Do NOT require:

```text
HEAD == e1b7fee
```

because this Task 5 instruction document may be committed after it.

Before Task 5 implementation begins require:

```text
git status --short
```

to be empty.

Require:

```text
git merge-base --is-ancestor e1b7fee HEAD
```

to exit `0`.

Then inspect:

```text
git diff --name-only e1b7fee..HEAD
```

Before Task 5 implementation begins, post-baseline changes may contain ONLY
reviewed Task 5 planning/documentation paths:

```text
docs/tasks/phase-5/PHASE_5_TASK_5_CI_SECURITY_DETERMINISM_LIFECYCLE_HARDENING.md
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/CURRENT_STATE.md
docs/index.md
```

No pre-implementation source/test/package/lockfile/CI/golden/profile/resource
change is allowed.

Any other post-`e1b7fee` path before implementation:

```text
STOP
report exact path
do not implement Task 5
```

---

# 2. Required current status

Canonical status before implementation:

```text
Phase 5 — Implementation in progress
Phase 5 Task 2 — COMPLETE AND LIVE-CERTIFIED
Phase 5 Task 3 — COMPLETE AND LIVE-CERTIFIED
Phase 5 Task 4 — COMPLETE AND LIVE-CERTIFIED
Phase 5 Task 5 — NOT STARTED
```

If Task 4 is not recorded as COMPLETE AND LIVE-CERTIFIED:

```text
STOP
```

Task 6 remains NOT STARTED.

---

# 3. Mandatory reading order

Read CURRENT files in this order:

```text
AGENTS.md
docs/index.md
docs/plans/CURRENT_STATE.md
ARCHITECTURE.md
docs/product/PRODUCT_SPEC.md

docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_DOCUMENTATION_REVIEW.md

docs/tasks/phase-5/PHASE_5_TASK_4_GOLDEN_ORACLE_VALIDATION_COMMANDS_SAFE_WRITEBACK.md
docs/tasks/phase-5/PHASE_5_TASK_4_PRE_LIVE_BLOCKER_REMEDIATION.md
docs/tasks/phase-5/PHASE_5_TASK_4_LIVE_CERTIFICATION_CLOSURE.md
```

Then inspect actual current implementation:

```text
package.json
pnpm-lock.yaml
pnpm-workspace.yaml
.gitignore

.github/workflows/**

scripts/image-validation/**
test/image-output-validation/**

apps/web/app/dev/image-output-validation/**

packages/template-schema/**
packages/template-engine/**
packages/scene-renderer/**
packages/browser-live-preview/**
```

Historical remediation documents are NON-NORMATIVE.

Do not reintroduce superseded models such as:

```text
runtime source bind mounts
runtime validation-input bind mounts
long-lived network-enabled runtime
network disconnect handshake
Prepared Metadata V3 .next rehash model
host Windows raster profile
a second golden writer
```

---

# 4. Mandatory implementation-readiness preflight

Before coding, independently audit CURRENT ACTIVE V1 and actual source for exact
Task 5 requirements.

At minimum verify there is one implementation-ready answer for:

```text
A. source/build-context secret isolation
B. source-files allowlist and deny rules
C. tar/context traversal/tamper rejection
D. exact base image identity verification
E. exact derived image ownership verification
F. linux/amd64 + buildx --load behavior
G. per-RUN network policy
H. runtime --network none proof
I. runtime --read-only proof
J. tmpfs writable boundaries
K. shm boundary
L. runtime environment sanitization
M. validation route gate
N. container labels / command / profile / run ownership
O. CID ownership and abnormal cleanup
P. browser external-request rejection
Q. Browser Bridge wire validation
R. late async result settlement
S. resource quiescence
T. finalizer exactly-once acknowledgement
U. profile-probe reproducibility
V. control-file canonical byte rules
W. Update Transfer V1 tamper rejection
X. Inspect Result V3 tamper rejection
Y. update/inspect host writeback remains Task 4-owned
Z. container/image/run-root cleanup ownership
AA. cleanup failure precedence
AB. concurrent run-tag isolation / cleanup
AC. authoritative Linux CI flow
AD. CI profile/digest handoff
AE. CI committed-golden validation
AF. Task 6 boundary
```

If ANY implementation-significant detail is contradictory or missing:

```text
STOP BEFORE IMPLEMENTATION
do not choose a preferred interpretation
do not silently broaden security policy
report exact ACTIVE-document gap
Task 5 remains NOT STARTED
```

Continue the full preflight audit even if one blocker is found, so all blockers
are reported together.

---

# 5. Frozen lower-layer contracts

Task 5 hardens; it does not redefine.

Do NOT change semantics of:

```text
Template Schema
Template Engine
Scene Graph 1.1
Scene Renderer
Browser Live Preview public APIs
Task 2 environment/bootstrap/image model
Task 3 resource manifest
Task 3 fixture registry
Task 3 profile
Task 4 Golden Manifest
Task 4 validate/update/inspect public command semantics
Task 4 update writer
Task 4 inspect writer
Task 4 live mismatch shadow-projection contract
```

Task 4 remains the sole runtime repository writer for:

```text
canonical goldens
golden manifests
inspect artifacts
```

Task 5 MUST NOT introduce another writer.

---

# 6. Frozen identities

These MUST remain unchanged:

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
54f1f380b104dfe438c4ec6c506edf301dd2504f5d68634709c84e31fe7ed5bf
```

Also retain:

```text
Playwright 1.63.0
Chromium 153.0.8010.12
linux/amd64
mcr.microsoft.com/playwright:v1.63.0-noble
base digest sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27
rasterContractId pw-1.63.0-noble-amd64-v1
locale en-US
timezone UTC
DPR 1
```

If any Task 5 change would alter a frozen identity:

```text
STOP
report why
do not regenerate profile/resources/fixtures/goldens
```

---

# 7. Task 5 ownership

Task 5 owns hardening and proof for:

```text
build-context/source secret isolation
non-allowlisted-file invisibility
tar/context traversal and tamper rejection
base/derived image identity and ownership
linux/amd64 build/load behavior
runtime network-none proof
runtime read-only proof
tmpfs/shm writable-boundary proof
runtime environment sanitization
route-gate hardening
label/env/control-file exactness
CID ownership abnormal cleanup
external browser-request rejection
Browser Bridge malformed-wire rejection
late async settlement
resource quiescence
finalizer exactly-once behavior
profile reproducibility
transfer tamper rejection
concurrent run/tag cleanup isolation
container/image/run-root leak hardening
failure taxonomy exhaustive regression
authoritative Linux CI flow
```

Task 5 does NOT own:

```text
new rendering features
new fixture classes
new goldens
new raster profiles
new command names
new output formats
new golden writer semantics
Template Studio
production export
```

---

# 8. Source projection / secret isolation hardening

Add deterministic tests proving the real repository is not leaked into the
sanitized build context.

Cover exact ACTIVE secret deny rules and at minimum:

```text
.env*
.npmrc
.netrc
.git-credentials
private-key extensions
credential/service-account JSON patterns
.git
node_modules
.next
dist
coverage
.turbo
.artifacts
```

Test BOTH:

```text
forbidden path explicitly listed in source-files.json -> rejected
unlisted local secret-like file exists in repository -> invisible, not copied
```

Do not read secret file contents merely to prove exclusion when filename/path
proof is sufficient.

Do not log secret bytes.

---

# 9. Exact source-files allowlist hardening

Prove:

```text
sorted
unique
non-empty
exact repository-relative POSIX paths
no . or ..
no absolute path
no wrong-root entry
no case drift where exact-case checks apply
```

Add mutation tests for:

```text
duplicate
unsorted
traversal
absolute
forbidden segment
forbidden basename/extension
unexpected legitimate source omitted
```

Use existing canonical failure code/stage.

Do not invent another manifest format.

---

# 10. Build-context / tar traversal and tamper

Harden the current sanitized directory/tar/context builder.

Test rejection of:

```text
../ traversal
absolute paths
duplicate archive entries
unexpected extra entry
missing expected entry
symlink
junction/reparse where platform-testable
non-regular file
path case mismatch
manifest byteLength mismatch
manifest SHA mismatch
post-copy/readback mismatch
```

If CURRENT implementation no longer defines canonical tar-byte identity, do NOT
reintroduce it.

Prove semantic context identity only through the ACTIVE Build Context Manifest /
Source Identity model.

---

# 11. Host file-mode independence

Where ACTIVE V1 defines normalized context permissions, test that irrelevant
host checkout file-mode differences do not change semantic validation identity.

Do not add platform-dependent chmod assumptions on Windows.

Follow current canonical normalization algorithm exactly.

---

# 12. Base-image identity hardening

Test the exact base-image preflight path.

At minimum:

```text
pull uses immutable repository@digest
pull uses exact platform linux/amd64
inspect targets the same immutable compound reference
inspect does not use the API-1.49-only --platform flag
observed .Id is exactly the frozen index, manifest, or config digest
observed .Os == linux
observed .Architecture == amd64
wrong ID rejected
wrong OS rejected
wrong architecture rejected
mutable tag-only launch rejected
```

Do not require direct raw config-digest inspect if CURRENT Task 2 explicitly
superseded that behavior.

---

# 13. Derived-image ownership hardening

Prove:

```text
buildx --platform=linux/amd64
--load
--iidfile
run-unique tag
exact derived image ID captured
required labels exact
normal-profile labels bind profile/resource/fixture/context identities
runtime executes exact derived image ID
container .Image ownership exact
container .Config.Image contract exact according to ACTIVE V1
```

Tamper any one ownership field and ensure cleanup does NOT act on an unverified
foreign container/image.

No global image prune.

---

# 14. Concurrent tag/run ownership

Add deterministic concurrent-ownership tests.

At minimum prove two independent run IDs cannot:

```text
accept each other's CID
accept each other's container name
accept each other's labels
delete each other's run-unique tag
delete each other's run root
consume each other's exchange
```

Use mocks/fakes for destructive concurrency where appropriate.

If a real Docker concurrency stress is required by ACTIVE V1, include it only in
the user-host live gate, not normal unit tests.

---

# 15. Runtime network-none proof

Harden the exact runtime argv:

```text
--network none
```

for every runtime command requiring browser execution.

Prove runtime does NOT regain:

```text
default bridge
host network
network reconnect
extra network attachment
```

Do not resurrect the old disconnect-handshake architecture.

Use the CURRENT direct `--network none` model.

---

# 16. Browser external-request rejection

Prove Browser interception is defense in depth even with network-none runtime.

Add a controlled test that attempts an unexpected external HTTP/HTTPS request
from the validation page/browser path.

Expected canonical behavior:

```text
request aborted
browser_resource_failure
stage = external_request
```

No external network success.

Do not contact a real third-party endpoint.

Use a deterministic non-routable/example target or route interception mechanism
consistent with ACTIVE V1.

---

# 17. Read-only runtime / writable boundaries

Prove runtime uses:

```text
--read-only
--network none
--shm-size=1gb
--init
```

and only canonical writable temporary mounts.

At minimum verify `/tmp` tmpfs contract.

Do NOT add:

```text
--privileged
--ipc=host
Docker socket mount
repository RW mount
browser-cache mount
source/input runtime mount
```

If CURRENT ACTIVE V1 freezes additional tmpfs paths, test them exactly.

---

# 18. Runtime environment sanitization

Test the exact environment allowlist.

Inject hostile/unexpected parent variables in host test setup, including
representative:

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

Only explicitly canonical variables may reach the derived validation process.

Do not break required fixed operational ENV inherited from the pinned Playwright
base image, especially:

```text
PLAYWRIGHT_BROWSERS_PATH
LANG
LC_ALL
```

Follow ACTIVE V1 exactly.

---

# 19. Validation route gate

Prove the private validation route:

```text
/dev/image-output-validation
```

is available only in the validation build/runtime path defined by ACTIVE V1.

Ordinary production build/runtime must not accidentally expose the route.

Do not change product routing semantics outside the existing gate.

---

# 20. Control-file canonical bytes

Regression-test exact canonical serialization/hash rules for all Phase 5
control files owned by Tasks 2–4, including as applicable:

```text
Source Identity V1
Build Context Manifest V1
Prepared Runtime V1
environment bootstrap canonical hash
validation-input projection control
Update Transfer V1 result.json/result.sha256
Inspect Result V3 result.json/result.sha256
Diagnostic JSON V1
```

Test:

```text
unknown keys
BOM
trailing bytes/LF where forbidden
wrong canonical key order where raw canonical bytes are required
wrong SHA grammar
wrong raw SHA
wrong byteLength
```

Do not unify pretty Golden Manifest serialization with compact control-file
serialization; they are intentionally different contracts.

---

# 21. Browser Bridge wire hardening

Fuzz/mutate the private Browser Bridge V1 boundary with deterministic invalid
requests:

```text
unknown op
invalid requestId
invalid generation
wrong version
missing required field
unknown field where strict
stale generation
duplicate/disordered request as applicable
invalid fixture/resource mapping payload
```

Require canonical error framing.

Do not add a new public package API.

---

# 22. Late async settlement

Add deterministic tests for timeout/abandonment of:

```text
toBlob
Blob.arrayBuffer()
createImageBitmap
```

Verify retained cleanup continuation.

Required behavior:

```text
late ImageBitmap -> close exactly once
late Blob -> discarded
late ArrayBuffer -> discarded
tracked operation -> settled
original primary timeout/failure remains authoritative
```

No late result may mutate repository state or publish a second primary failure.

---

# 23. Resource finalizer exactly-once / quiescence

Stress resource mappings for:

```text
font
image
device
```

Verify:

```text
every successfully transferred finalizer obligation acknowledged exactly once
no double-finalize
no missing acknowledgement
controller disposed before quiescence wait
quiescence before successful page close
RESOURCE_QUIESCENCE_TIMEOUT_MS = 15000
timeout preserves existing primary as primary
no-primary quiescence timeout -> cleanup_failure/resource_quiescence
```

Include failure during:

```text
mapping registration
render
encode
decode
dispose
```

as relevant.

---

# 24. Profile reproducibility

Prove repeated profile probe results in the exact frozen environment are
deterministic.

Non-Docker tests must verify canonical derivation from a fixed attestation.

User-host live certification must include repeated profile-probe evidence.

Unless CURRENT ACTIVE V1 freezes another exact repeat count, Task 5 uses:

```text
2 consecutive user-host profile-probe executions
```

and requires canonical JSON payload equality.

Ignore wall-clock/process timing.

---

# 25. Transfer tamper hardening — update

Mutate verified Update Transfer V1 cases:

```text
result.sha256 wrong
result.json byte tamper
unknown key
wrong command
wrong profileId
wrong profile fingerprint
wrong resource hash
wrong fixture hash
unsorted files
duplicate file descriptor
missing descriptor
extra descriptor
payload missing
payload extra file
payload raw SHA mismatch
payload byteLength mismatch
unsafe relative path
symlink/reparse payload
wrong manifest binding
wrong PNG set
```

Expected:

```text
reject before repository mutation
filesystem_write_failure / host_writeback
```

according to ACTIVE matrix.

Prove canonical goldens remain byte-identical.

---

# 26. Transfer tamper hardening — inspect

Mutate Inspect Result V3 and diagnostic payload:

```text
result.sha256 wrong
result.json tamper
unknown mismatch tuple
duplicate mismatch
unsorted mismatch
mismatch count drift
missing diff for mismatch
diff present for match
diagnostic SHA drift
actual/expected SHA drift
extra artifact
missing artifact
unsafe path
wrong profile/run binding
```

Reject before artifact destination mutation.

Preserve mismatch-primary/writeback-secondary precedence where applicable.

---

# 27. Golden/read-only regression

Task 5 must prove again that:

```text
validate does not mutate goldens
validate does not mutate inspect artifacts
inspect never mutates goldens
update remains the only golden mutator
```

Do NOT create or update canonical golden content in Task 5.

The committed Task 4 goldens must remain byte-identical to baseline.

Record hashes before/after Task 5 testing if useful.

---

# 28. Cleanup/leak hardening

Stress all owned cleanup classes:

```text
container
run-unique image tag
host run root
exchange
rollback root
inspect stage
inspect backup
browser
context
page
server
tracked async operations
resource finalizers
```

Test failure at representative lifecycle points:

```text
before Docker spawn
after Docker spawn but before CID
after CID before ownership verification
after ownership verification
server startup
browser launch
fixture initialization
render
encode/decode
transfer verification
writeback
rollback
quiescence
normal completion
```

No cleanup of unverified foreign resources.

No global prune.

No kill-by-name-pattern.

No arbitrary recursive user-path cleanup.

---

# 29. Cleanup failure precedence

Exhaustively regression-test:

```text
primary exists
→ primary remains primary
→ cleanup failures secondary

no primary
→ cleanup_failure with exact stage
```

Cover at least:

```text
container_cleanup
image_cleanup
host_run_root
resource_quiescence
host_writeback rollback secondary paths
```

Use only current closed code/stage union.

---

# 30. Failure taxonomy exhaustive test

Build a data-driven test from the CURRENT ACTIVE exhaustive operation matrix.

Goal:

```text
every active operation has exactly one primary code/stage after precedence
every closed failure code is used or intentionally allowed
every closed stage is used or intentionally allowed
no stale historical code/stage remains active
```

Do not change the taxonomy merely to make a test pass.

If actual source and ACTIVE matrix disagree:

```text
STOP
report canonical mismatch
```

unless the mismatch is an obvious Task 5 hardening bug already covered by the
frozen contract.

---

# 31. Redaction hardening

Failure output/logs must not expose:

```text
secret contents
environment dump
absolute sensitive host paths
raw command lines containing secrets
binary/base64 resource contents
stack traces in canonical machine output
```

Add focused redaction tests.

Do not hide useful safe identifiers needed by the frozen diagnostics contract.

---

# 32. Authoritative Linux CI — inspect existing CI first

Inspect:

```text
.github/workflows/**
```

Do NOT create a parallel CI system if the repository already has a canonical
quality workflow.

Prefer extending the existing canonical CI workflow/job structure.

If ACTIVE V1 freezes an exact workflow path/name, use it.

If the repository has no CI workflow and ACTIVE V1 does not specify where to
create one:

```text
STOP
report ambiguity
```

Do not invent another CI platform.

---

# 33. CI runtime foundation

CI must use the repository's already-supported Node/pnpm setup and:

```text
pnpm install --frozen-lockfile
```

Do not change dependency versions merely for Task 5.

Do not add external dependencies unless ACTIVE V1 explicitly requires them.

Expected:

```text
new external dependencies = none
pnpm-lock.yaml unchanged
```

---

# 34. CI authoritative raster identity

The CI validation must rely on the committed Phase 5 profile/bootstrap and exact
digest-pinned Playwright environment.

Do NOT use runner identity such as:

```text
ubuntu-latest
ubuntu-24.04
```

as the raster identity.

The actual raster identity remains the pinned Linux OCI contract.

CI must not silently substitute:

```text
host Chrome
system Chromium
mutable Playwright tag
```

---

# 35. CI command flow

Follow CURRENT ACTIVE V1 exactly.

At minimum the Phase 5 authoritative CI flow must include the committed-golden
validation path equivalent to:

```text
prepare
profile-probe / profile agreement as required by CURRENT V1
validate
```

Do NOT run:

```text
image:validate:update
```

in CI.

CI never rewrites committed goldens.

CI may run focused security/hardening tests before/after validate according to
existing repository quality-gate ordering.

If ACTIVE V1 specifies exact job/step order, use it exactly.

---

# 36. CI permissions and secrets

Use least privilege.

Do not require repository secrets for Phase 5 image validation unless CURRENT
repository infrastructure already requires a documented one.

Do not expose credentials to Docker build context.

Do not upload canonical inspect artifacts by default unless ACTIVE V1 explicitly
requires it.

Do not add deployment/release/publish permissions.

---

# 37. CI caching

Do not cache:

```text
derived validation images
golden outputs
inspect artifacts
host run roots
exchange payloads
rollback journals
```

beyond an explicitly reviewed canonical policy.

Existing safe pnpm cache behavior may remain.

Do not let cache identity become raster identity.

---

# 38. CI cleanup

CI must execute the same owned cleanup semantics as local validation.

A failed validation must not intentionally leave:

```text
owned validation container
run-unique image tag
host run root
exchange
```

Add CI-side post/final checks only if compatible with the existing launcher
cleanup contract.

Do not use global Docker prune as cleanup.

---

# 39. CI failure behavior

Any authoritative Phase 5 validation mismatch or unsupported environment must
fail the CI job.

Do not auto-update goldens.

Do not downgrade exact pixel mismatch to warning.

Do not allow CI to continue as success after cleanup-only primary failure.

---

# 40. CI workflow static tests

If the repository already has workflow-lint/test infrastructure, use it.

Otherwise add deterministic repository tests that inspect the relevant workflow
YAML/text sufficiently to assert frozen Phase 5 invariants without adding a YAML
dependency.

At minimum verify:

```text
frozen-lockfile install
no image:validate:update
authoritative validate path present
no mutable browser substitution
no broad Docker prune
```

Do not write a fragile full YAML parser from scratch.

---

# 41. No performance benchmark invention

Task 5 is security/determinism/lifecycle hardening.

Do NOT invent wall-clock performance budgets.

Do NOT add flaky timing benchmarks.

Use deterministic invariants:

```text
bounded tracked-operation count
exact finalizer count
exact cleanup ownership
exact file set
exact hash equality
exact repeat output
```

Existing timeout safety ceilings remain safety ceilings, not performance targets.

---

# 42. Package/import/public-export boundaries

Run existing repository boundary tests.

Task 5 must not expose private image-validation tooling through public product
package exports.

No new public API should be necessary.

If a private helper needs reuse, keep it under the tooling boundary.

---

# 43. Task 4 regression protection

Task 5 must retain all live-certified Task 4 behavior:

```text
8 canonical goldens
Golden Manifest
validate exact match
inspect 24 files on all-match
conditional diff PNG
safe shadow mismatch test
OS-temp rollback
complete inspect replacement
exact CLI framing
```

Do not regenerate the eight golden PNGs.

Do not change their bytes.

---

# 44. Normal focused test expectations

Extend:

```text
pnpm image:validate:test
```

to include Task 5 deterministic non-Docker hardening tests according to the
existing test-discovery convention.

Do not make the normal focused suite require Docker unless the repository
already defines that behavior.

Live Docker stress remains a separate user-host certification gate when Codex
cannot execute Docker authoritatively.

---

# 45. Repository gates

Run the complete standard gate set:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm image:validate:test
pnpm test
pnpm build
pnpm security:secrets
```

Also run:

```text
Scene Renderer canonical visual regression
dependency audit
git diff --check
existing import/public-export boundary tests
```

No skipped failure.

---

# 46. User-host Docker live certification requirement

If Codex Docker is unavailable/unreliable:

```text
do not mark Task 5 live-certified
```

Provide exact PowerShell commands.

At minimum Task 5 live certification must prove, using CURRENT implementation:

```text
Docker available
prepare PASS
profile-probe #1 PASS
profile-probe #2 PASS
probe canonical payloads equal
validate PASS
controlled external-request rejection proof PASS
runtime network-none/read-only proof PASS
cleanup/leak stress PASS
no owned container residue
no run-unique image residue
no host run-root residue
canonical golden hashes unchanged
```

If ACTIVE V1 requires additional live proof, include it.

Do not run update merely as a Task 5 certification step.

---

# 47. CI execution evidence

Distinguish:

```text
CI workflow implementation/static validation
```

from:

```text
actual hosted CI run evidence
```

If an actual hosted CI run is required by CURRENT ACTIVE completion criteria but
cannot be executed from Codex/local environment:

```text
Task 5 implementation may be complete
Task 5 CI certification remains pending
do not mark Task 5 COMPLETE
```

Do not fabricate a GitHub Actions pass.

If CURRENT ACTIVE V1 allows local equivalence plus workflow validation for Task 5
and reserves actual CI observation for Task 6, state that exact rule from the
source.

Do not choose silently.

---

# 48. Documentation status during implementation

After implementation + non-live gates pass, but before every required live/CI
certification is satisfied:

```text
Phase 5 — Implementation in progress
Phase 5 Task 4 — COMPLETE AND LIVE-CERTIFIED
Phase 5 Task 5 — IMPLEMENTED, CERTIFICATION PENDING
Phase 5 Task 6 — NOT STARTED
```

Only after all CURRENT Task 5 completion gates pass may status become:

```text
Phase 5 Task 5 — COMPLETE
```

or:

```text
Phase 5 Task 5 — COMPLETE AND LIVE-CERTIFIED
```

whichever exact wording CURRENT repository convention requires.

Do NOT mark Phase 5 complete.

---

# 49. Documentation synchronization

Update as required:

```text
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/CURRENT_STATE.md
docs/index.md
```

Do not rewrite historical remediation docs.

Do not mark Task 6 started.

---

# 50. Forbidden scope

Do NOT implement:

```text
Phase 5 Task 6 final closure
Template Studio
production render/export
FFmpeg export
Remotion integration
auth
billing
database
migrations
new media formats
new browser matrix
new raster profile
new fixture class
new golden set
new product UI
```

---

# 51. Pre-submission security self-audit

Answer YES/NO:

```text
A. real repo never becomes Docker build context?
B. unlisted secret-like file remains invisible?
C. forbidden listed secret path rejected?
D. traversal/tamper context rejected?
E. exact base image identity enforced?
F. exact derived image ownership enforced?
G. foreign CID/container never cleaned?
H. runtime network none enforced?
I. runtime read-only enforced?
J. writable paths limited to canonical tmpfs/exchange?
K. unexpected external browser request rejected?
L. parent env sanitized?
M. route gate retained?
N. control bytes/hash tamper rejected?
O. Browser Bridge malformed wire rejected?
P. late async results settle safely?
Q. every transferred finalizer exactly once?
R. quiescence bounded and ordered?
S. profile probe reproducible?
T. update transfer tamper cannot mutate goldens?
U. inspect transfer tamper cannot mutate artifacts?
V. validate/inspect cannot mutate goldens?
W. cleanup cannot delete foreign resources?
X. no global Docker prune?
Y. failure precedence exact?
Z. canonical machine output redacted?
AA. CI never updates goldens?
AB. CI uses exact Phase 5 raster contract rather than host runner identity?
AC. pnpm-lock unchanged?
AD. frozen Task 3/4 identities unchanged?
AE. Task 6 remains not started?
```

Any required item NO:

```text
Task 5 incomplete
```

---

# 52. Completion report

Return exactly these sections.

## Files Changed

## Preflight Audit

Report all A–AF readiness areas and any blockers.

## Baseline

Report:

```text
Task 4 baseline = e1b7fee
ancestor check
pre-implementation diff allowlist
```

## Source / Secret Isolation

## Build Context / Traversal

## Base Image Identity

## Derived Image / Ownership

## Runtime Isolation

Report:

```text
network none
read-only root
tmpfs
shm
env sanitization
route gate
```

## Browser / Bridge Security

## Async / Quiescence Hardening

## Profile Reproducibility

## Transfer Tamper Hardening

Separate update and inspect.

## Cleanup / Leak Hardening

## Failure Taxonomy / Redaction

## CI Integration

Report:

```text
workflow path
job/steps changed
frozen-lockfile
authoritative validation flow
no update in CI
permissions
cleanup
```

## CI Evidence

Distinguish static/local validation from actual hosted CI execution.

## Task 4 Regression

Confirm canonical golden bytes/manifest/profile remain unchanged.

## Focused Tests

Report files/tests/skips.

## Repository Gates

## Dependencies

State:

```text
new external dependencies: none
pnpm-lock.yaml: unchanged
```

unless a canonical contradiction forced STOP before implementation.

## Security Self-Audit

Report A–AE.

## Live User-Host Commands

Provide one exact PowerShell block for any required Task 5 live certification.

## Live / CI Certification Status

Use exact factual status; do not claim evidence not executed.

## Documentation Status

## Scope Audit

## Known Issues

## Final Decision

Use exactly one:

**Phase 5 Task 5 implementation is complete; required live/CI certification is pending. Do not start Task 6.**

or

**Phase 5 Task 5 is COMPLETE under the CURRENT canonical completion contract. Task 6 remains NOT STARTED.**

or

**Phase 5 Task 5 remains incomplete. Do not start Task 6.**

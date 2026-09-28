# Codex Task — Phase 5 Task 6 Final Audit & Phase Closure
## Independent Phase-Wide Audit Gate — Audit First, No Remediation, No Closure Mutation

## Purpose

Perform the independent final Phase 5 audit required by the canonical Phase 5 plan.

This execution is the **audit gate** for:

```text
Phase 5 Task 6 — Final Audit & Phase Closure
```

It is intentionally split from closure mutation.

The audit must first establish whether Phase 5 is actually eligible to close.

If ANY finding exists at any severity:

```text
Blocker > 0
or High > 0
or Medium > 0
or Low > 0
```

then:

```text
STOP
do not fix
do not update status
do not create a completion audit
do not mark Phase 5 complete
```

Return the findings for human review.

Only after a reviewed audit result of:

```text
Blocker 0
High 0
Medium 0
Low 0
```

may a separate documentation-only Task 6 closure step be executed.

This separation is mandatory to keep the final audit independent from remediation and closure.

Do NOT start Template Studio.
Do NOT start production render/export infrastructure.
Do NOT change implementation.
Do NOT commit.
Do NOT push.

---

# 1. Repository / baseline

Repository:

```text
C:\Users\pc\Desktop\app-promo-platform
```

Final Task 5 implementation commit:

```text
eba3f5852aa34b4fe60f0db0649994ad9e061259
```

Task 5 documentation closure commit:

```text
0903f6d66dd4d797bf20af8253778b9bdd006c7e
```

Hosted CI #8:

```text
run id = 36426191848
commit = eba3f5852aa34b4fe60f0db0649994ad9e061259
conclusion = SUCCESS
```

Hosted CI #9:

```text
run id = 36428789557
commit = 0903f6d66dd4d797bf20af8253778b9bdd006c7e
conclusion = SUCCESS
```

Task 5 is already:

```text
COMPLETE AND LIVE-CERTIFIED
```

Current Phase 5 status:

```text
Phase 5 — Implementation in progress

Task 2 — COMPLETE AND LIVE-CERTIFIED
Task 3 — COMPLETE AND LIVE-CERTIFIED
Task 4 — COMPLETE AND LIVE-CERTIFIED
Task 5 — COMPLETE AND LIVE-CERTIFIED
Task 6 — NOT STARTED
```

Task 6 must not change this status during this audit-only execution.

---

# 2. Canonical sources to read first

Read in this order:

```text
AGENTS.md
docs/index.md
docs/plans/CURRENT_STATE.md
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_DOCUMENTATION_REVIEW.md
docs/tasks/phase-5/PHASE_5_TASK_5_FINAL_CERTIFICATION_CLOSURE.md
```

Then inspect only other files needed to verify the audit claims.

Do not load unrelated future-phase documentation unless a concrete Phase 5 boundary question requires it.

The canonical Phase 5 plan states:

```text
Task 6 — Final Audit & Phase Closure

Independently audit source, tests, fixtures/resources/goldens/manifests,
declarations, lockfile, CI, security, filesystem behavior, public boundaries,
and docs. Close only at zero findings. Do not begin Template Studio automatically.
```

---

# 3. Source-of-truth discipline

Use the repository's normal source hierarchy.

Do not silently resolve contradictions by preference.

For every contradiction:

```text
identify both sources
identify which source has higher authority
record the contradiction as a finding if the lower source remains materially misleading
```

Historical task/remediation files may contain superseded observations.

Do not treat a clearly marked historical state as an ACTIVE contradiction.

Do treat stale wording as a finding if it can reasonably be read as current normative behavior.

---

# 4. Audit independence

This audit MUST NOT:

```text
fix code
fix tests
edit docs
rename files
delete files
add tests
regenerate fixtures
regenerate resources
regenerate profiles
regenerate goldens
change CI
change dependencies
change lockfile
change configuration
change package exports
change public API
start Task 6 implementation beyond the audit itself
```

The repository must remain byte-for-byte unchanged by the audit.

If a test command itself mutates repository files unexpectedly:

```text
record a finding
restore nothing
stop after capturing exact evidence
```

Do not hide the mutation.

---

# 5. Severity model

Use exactly these severities.

## Blocker

A finding that prevents Phase 5 closure because it can cause or prove one or more of:

```text
incorrect committed-golden validation
nondeterministic raster output
unsafe source/secret exposure
unsafe filesystem mutation
wrong profile/environment identity
cross-user or arbitrary-path exposure
runtime network escape
authoritative CI false-positive
writer corruption/data loss
public API contamination
production/local-test boundary violation
canonical source contradiction that makes implementation meaning ambiguous
required Phase 5 gate not actually proven
```

## High

A serious correctness/security/determinism/lifecycle defect that is not currently proven to corrupt the canonical result but materially weakens a Phase 5 guarantee.

## Medium

A real implementation/test/documentation gap that does not currently break the principal safety/correctness contract but should be fixed before Phase 5 is considered closed.

## Low

A concrete, reproducible quality/documentation/maintenance issue that is within Phase 5 scope and should not remain at final closure.

Do NOT create "Info" findings.

Observations that require no change belong in the evidence section, not finding counts.

---

# 6. Audit Domain A — Phase scope and boundary

Verify Phase 5 is still exactly:

```text
Local/Test Image Output Validation
PNG-only technical validation
not production export
not Template Studio
not queue/worker production rendering
not FFmpeg/video export
not billing/credits
```

Audit for accidental implementation or documentation drift into:

```text
Template Studio
Template Factory
production Render Pipeline
video export
production worker rendering
billing
new user-facing product features
```

Verify no Phase 5 component became an unintended production export surface.

---

# 7. Audit Domain B — dependency direction / package boundaries

Verify the architectural dependency direction remains compatible with the completed rendering stack:

```text
template-schema
→ template-engine
→ scene-renderer
→ browser live preview / private Phase 5 validation host
```

Check for:

```text
reverse dependencies
circular dependencies
private validation code leaking into public packages
Scene Renderer depending on browser validation host
Template Engine depending on renderer/browser code
```

Confirm Phase 5 did not alter the intended public package dependency architecture.

---

# 8. Audit Domain C — public API / export boundary

Inspect package exports, entrypoints, browser/public modules, and web integration.

Verify Phase 5 validation internals remain private.

Audit for accidental public exposure of:

```text
private validation route
private Browser Bridge V1
validation host/runtime helpers
golden writer
diagnostic artifacts
Task 4/Task 5 private seams
Docker-specific contracts
local filesystem paths
```

Confirm no public package export or supported application API was unintentionally expanded by Phase 5.

---

# 9. Audit Domain D — source / build-context integrity

Audit:

```text
scripts/image-validation/source-files.json
sanitized context construction
exact file set
exact directory set
canonical path ordering
file type checks
symlink / redirected-entry handling
byteLength + SHA checks
post-copy re-verification
mode normalization
context tamper tests
secret exclusion
```

Verify command-specific build contexts contain only authorized files.

Verify no runtime source/input mount bypass exists.

Verify no host repository path can be injected through user-controlled data.

---

# 10. Audit Domain E — secrets and environment isolation

Verify:

```text
secret-deny matrix
environment sanitization
npm/git/netrc/SSH credential exclusion
certificate/keystore/service-account exclusion
.git exclusion
node_modules/.next/dist/coverage/.turbo/.artifacts exclusion where canonical
browser/Next child env allowlists
no inherited proxy/env bypass
no secret-bearing diagnostic output
```

Audit both static tests and production paths.

Check that logs/failure framing do not leak:

```text
tokens
credentials
private host paths
stack traces
Docker auth data
repository-secret contents
```

---

# 11. Audit Domain F — frozen OCI / raster environment identity

Verify the final three-level model is consistently implemented and documented:

```text
OCI index:
sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27

linux/amd64 manifest:
sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7

linux/amd64 config:
sha256:2c1f4e0fd6450f43ddb46d60c2a6df30855a8588e165b1f2559fb0eda8d7ff35
```

Verify production base preflight requires:

```text
docker version
exact immutable tag@index pull
--platform=linux/amd64
successful pull
inspect SAME immutable compound reference
exactly one image
Os == linux
Architecture == amd64
.Id in CLOSED {index, manifest, config} set
```

Verify:

```text
no mutable-tag fallback
no broad arbitrary-ID acceptance
no inspect --platform API-1.49 dependency
no pre-existing-image bypass
```

Verify derived-image identity remains exact singular `.Id == derivedImageId`.

---

# 12. Audit Domain G — Environment Bootstrap / profile contract

Verify current exact canonical bootstrap:

```text
playwrightVersion = 1.63.0
locale = en-US
timezone = UTC
deviceScaleFactor = 1
rasterContractId = pw-1.63.0-noble-amd64-v1

environmentBootstrapSha256 =
54f1f380b104dfe438c4ec6c506edf301dd2504f5d68634709c84e31fe7ed5bf
```

Verify bootstrap explicitly distinguishes:

```text
index digest
linux/amd64 manifest digest
linux/amd64 config digest
```

Verify stale singular:

```text
expectedLinuxAmd64ImageId
```

is rejected from ACTIVE V1.

Audit profile identity:

```text
activeProfileId =
linux-x64-726837e5b87a

profileFingerprintSha256 =
726837e5b87a94acb94357ef82efd39932c9985732a95237b069862bdd6b2acf

osIdentity =
sha256:b38fdf08b70a6b7b9092dbb3bde51411a61cc10d234bc5f4d75d592e9def6bef
```

Verify bootstrap-hash correction did not silently alter the raster profile identity.

---

# 13. Audit Domain H — resources and licenses

Audit all Phase 5 deterministic resources.

Verify:

```text
resource manifest exactness
resource file SHA/byte integrity
font/image/device resources
license files
no network resource dependency
no mutable external URL
no unauthorized resource type
```

Required frozen resource manifest:

```text
resourceManifestSha256 =
e549cd631119e377308910021a80b6e023dcd83b3b5a2ca41c25435b8e64eede
```

Confirm the runtime consumes only integrity-bound local resources.

---

# 14. Audit Domain I — exact-six fixtures / tuple set

Verify the exact fixture registry is still canonical and unambiguous.

Frozen fixture registry:

```text
fixtureRegistrySha256 =
4383aee8065d95d26e85d2bbb4ad30cc9a89ea2d7259e23633a909d622ed4970
```

Verify exact logical tuples:

```text
static-core @ 0
text-font @ 0
media-device @ 0
group-responsive @ 0
animated @ 0
animated @ 500
animated @ 1000
transition @ 500
```

Audit:

```text
fixture IDs
template/runtime paths
hashes
dimensions
timings
canonical ordering
resource dependencies
sentinel expectations
```

No extra or missing tuple may silently participate in validation.

---

# 15. Audit Domain J — Browser Bridge / resource lifecycle

Audit the private Phase 5 Browser Bridge and relevant reused Browser Live Preview resource adapters.

Verify:

```text
window.__APP_PROMO_IMAGE_VALIDATION_V1__
route-private exposure
version/op validation
requestId exactness
generation semantics
stale/future generation rejection
fixture ownership
resource manifest ownership
comparison contract
mapping/finalizer lifecycle
failed-initialize cleanup
late async settlement
bitmap exactly-once close/ack behavior
quiescence deadline
```

Audit real resource paths, not only mocks.

Confirm public Browser Live Preview API remains unchanged.

---

# 16. Audit Domain K — renderer / PNG / decoded-pixel oracle

Verify the validation path actually exercises the real pipeline:

```text
Template Schema
→ Template Engine
→ resolved Scene Graph
→ Scene Renderer
→ Canvas/browser surface
→ PNG encode
→ PNG decode
→ decoded RGBA comparison
```

Audit:

```text
same-realm createImageBitmap
premultiply behavior
color-space behavior
intrinsic dimensions
scratch decode surface
alpha sentinel
preEncode vs decoded-pixel integrity
PNG signature/MIME checks
exact width/height
```

Verify no alternate mock renderer can satisfy the authoritative validation path.

---

# 17. Audit Domain L — Golden Manifest / committed goldens

Verify exact active golden set:

```text
animated--t0.png
animated--t500.png
animated--t1000.png
group-responsive--t0.png
media-device--t0.png
static-core--t0.png
text-font--t0.png
transition--t500.png
manifest.json
```

Audit manifest:

```text
profileId
profileFingerprintSha256
resourceManifestSha256
fixtureRegistrySha256
entry set
file names
fixture IDs
timeMs
width
height
PNG SHA256
canonical ordering
```

Verify every committed PNG byte matches its manifest SHA.

Verify no unmanifested PNG or duplicate tuple exists.

Verify exactly 8 PNG entries.

---

# 18. Audit Domain M — validate / update / inspect semantics

Audit all three Task 4 command families.

## Validate

Must be read-only and:

```text
match all 8 tuples
return exact canonical success framing
never mutate goldens
```

## Update

Must remain the ONLY canonical golden writer.

Audit:

```text
transaction starts before repository directory creation
existing golden preflight integrity
OS-temp rollback originals
createdDirs/temp journal
original-byte restoration
write ordering
manifest replacement
failure rollback
```

## Inspect

Audit:

```text
complete replacement semantics
artifact exact-set ownership
match artifact count
mismatch artifact count
diff creation only when required
write isolation
rollback/tamper behavior
```

Confirm no second writer exists elsewhere.

---

# 19. Audit Domain N — filesystem and path safety

Audit all Phase 5 filesystem behavior for:

```text
path traversal
absolute path injection
drive-prefix handling
UNC paths where relevant
symlinks
junction/reparse behavior where relevant
non-regular files
TOCTOU-sensitive identity rechecks
owned root boundaries
rollback root ownership
exchange-root ownership
artifact-root ownership
```

Confirm deletion/cleanup never crosses owned boundaries.

---

# 20. Audit Domain O — Docker build/runtime isolation

Verify build/run contract exactly.

Build:

```text
linux/amd64
immutable Playwright base
buildx
--load
--iidfile
run-unique tag
dependency-install network only where canonical
later build stages networkless where canonical
```

Runtime:

```text
--network=none
--read-only
--shm-size=1gb
bounded /tmp tmpfs
--init
root UID/GID 0:0
no docker.sock
no privileged mode
no host IPC
no runtime repo/input mounts
only canonical exchange mount for update/inspect
```

Audit that tests prove these exact constraints.

---

# 21. Audit Domain P — server/browser/request isolation

Audit:

```text
Next local validation server
127.0.0.1 / canonical port
route gate
direct verified Next CLI launch
external request rejection
non-network scheme policy
browser request interception
no DNS/network escape
```

Confirm a real external request reaches:

```text
browser_resource_failure / external_request
```

and cannot be misclassified as a successful validation.

---

# 22. Audit Domain Q — failure taxonomy / framing

Verify canonical failure serializer/parser:

```text
raw key order = code,message,stage
compact UTF-8
exact one LF
no CR
closed code union
closed stage union
```

Audit operation → code → stage ownership.

Verify malformed/unexpected/prose/multi-line outputs cannot be accepted as canonical runtime failure records.

Verify primary/secondary failure precedence is deterministic and documented.

---

# 23. Audit Domain R — timeouts / cancellation / quiescence

Audit all relevant deadlines:

```text
command total timeout
server startup
browser launch
browser context
page setup
navigation
frame commit
encode
decode
resource quiescence
cleanup step
container state transition
```

Verify no async operation can outlive ownership and mutate state after success/failure is finalized.

Audit failed initialization and finalizers explicitly.

---

# 24. Audit Domain S — container/image/run-root ownership and cleanup

Audit:

```text
runId exact format
container name
CID file
container ID ownership
derived image ID ownership
Phase 5 label exact set
run-unique image tag
host run-root
exchange root
foreign ownership rejection
```

Verify abnormal lifecycle matrix covers failure at all meaningful stages.

Verify:

```text
no broad docker prune
no deletion by loose prefix without ownership proof
no cross-run cleanup
```

---

# 25. Audit Domain T — concurrency / run isolation

Audit at least runA/runB separation across:

```text
runId
container name
CID
derived image
labels
run root
exchange root
artifact output
cleanup
```

Verify simultaneous or overlapping runs cannot consume/delete each other's state.

---

# 26. Audit Domain U — CI authority

Audit:

```text
.github/workflows/ci.yml
```

Verify the authoritative CI flow remains:

```text
frozen dependency install
dependency audit
format
lint
typecheck
unit/foundation
Phase 5 deterministic hardening
build
secret safety
storage smoke
PostgreSQL integration
migrations
queue integration
prepare
two raw profile probes
raw byte equality
validate committed goldens
real external-request rejection
owned cleanup
```

Verify:

```text
no image:validate:update in CI
no continue-on-error on authoritative gates
no hidden bypass
permissions remain minimal
runner-local storage setup is valid
probe comparison is raw-byte comparison
cleanup runs against owned objects
```

Cross-check against successful hosted CI #8 and #9 evidence.

---

# 27. Audit Domain V — clean checkout behavior

Verify the repository works from a clean checkout without hidden local build artifacts.

Specifically audit:

```text
turbo typecheck dependency graph
workspace dist declaration requirements
build/typecheck ordering
generated local state assumptions
ignored artifacts
```

The earlier clean-checkout failure must remain permanently covered.

---

# 28. Audit Domain W — dependency / lockfile integrity

Audit:

```text
package.json
pnpm-lock.yaml
workspace package manifests
```

Verify Phase 5 dependency policy:

```text
exact root dev dependency playwright@1.63.0
no Puppeteer
no second browser automation framework
no native Canvas/image-diff dependency
no paid service dependency
```

Verify lockfile matches manifests and frozen installation succeeds.

Run:

```text
pnpm install --frozen-lockfile
```

only if needed and safe in the current environment.

Prefer CI #9 evidence plus local lockfile consistency if reinstalling would create unnecessary work.

Do not modify the lockfile.

---

# 29. Audit Domain X — generated/build artifacts / git hygiene

Audit tracked/untracked/ignored behavior for:

```text
dist/**
.next/**
.turbo/**
coverage/**
.artifacts/**
image-validation temp outputs
golden inspect artifacts
run roots
```

Verify no temporary diagnostic script/job remains.

Verify no Task 5 temporary diagnostic CI job remains.

Verify no committed transient Docker artifacts exist.

---

# 30. Audit Domain Y — documentation consistency

Audit at minimum:

```text
AGENTS.md
ARCHITECTURE.md
docs/index.md
docs/plans/CURRENT_STATE.md
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_DOCUMENTATION_REVIEW.md
docs/tasks/phase-5/PHASE_5_TASK_2_IMMUTABLE_VALIDATION_IMAGE_BROWSER_CAPTURE_FOUNDATION.md
docs/tasks/phase-5/PHASE_5_TASK_3_DETERMINISTIC_RESOURCES_EXACT_SIX_FIXTURES_FINAL_PROFILE.md
docs/tasks/phase-5/PHASE_5_TASK_4_GOLDEN_ORACLE_VALIDATION_COMMANDS_SAFE_WRITEBACK.md
docs/tasks/phase-5/PHASE_5_TASK_5_CI_SECURITY_DETERMINISM_LIFECYCLE_HARDENING.md
docs/tasks/phase-5/PHASE_5_TASK_5_FINAL_CERTIFICATION_CLOSURE.md
```

Verify:

```text
Task 5 COMPLETE AND LIVE-CERTIFIED
Task 6 NOT STARTED
Phase 5 implementation in progress
Z2 satisfied
hosted CI run 36426191848 final implementation evidence
closure CI run 36428789557 success where referenced
three-level OCI identity wording
closed {index,manifest,config} set
bootstrap SHA 54f1...
profile/golden frozen identities
production-export separation
```

Historical failed attempts must remain clearly historical.

No stale current `pending` wording may contradict current status.

---

# 31. Audit Domain Z — docs/index and local link integrity

Verify:

```text
every AVAILABLE target exists
no duplicate canonical path ownership
no broken local links in Phase 5 docs
no missing Task 6 task reference requirement unless intentionally not indexed yet
```

Do not add this Task 6 file to `docs/index.md` during audit.

That may happen only in the later closure/update step after audit review.

---

# 32. Audit Domain AA — repository-wide stale identity search

Repository-wide search for:

```text
expectedLinuxAmd64ImageId
EXPECTED_LINUX_AMD64_IMAGE_ID
62103af4a9e2bc21ae38fd1d1b447ad5a69a7cbb3466da899bbb919fbbf7b3c4
bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7
2c1f4e0fd6450f43ddb46d60c2a6df30855a8588e165b1f2559fb0eda8d7ff35
eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27
```

Classify every occurrence as:

```text
ACTIVE correct
HISTORICAL correct
STALE/INCORRECT
```

A stale/incorrect active occurrence is a finding.

Do not bulk-replace.

---

# 33. Audit Domain AB — frozen file integrity

Prove these have not drifted unexpectedly since final Task 5 certification:

```text
test/image-output-validation/profiles.json
test/image-output-validation/goldens/linux-x64-726837e5b87a/*.png
test/image-output-validation/goldens/linux-x64-726837e5b87a/manifest.json
test/image-output-validation/environment-bootstrap.json
resource manifest
fixture registry
resource files
fixture template/runtime files
```

Record exact hashes/counts.

Do NOT regenerate any file.

---

# 34. Audit Domain AC — standard repository gates

Run at minimum:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm security:secrets
pnpm audit:dependencies
pnpm image:validate:test
git diff --check
```

Also run any repository-native Scene Renderer visual gate required by current docs.

If a gate is prohibitively expensive only because it duplicates already-authoritative hosted CI #9 evidence, you may still run it if practical; otherwise explicitly cite the hosted evidence and explain why it was not duplicated locally.

Do not silently omit a gate.

---

# 35. Audit Domain AD — live/Docker authority

Task 6 must verify that the final required live evidence already exists and matches current HEAD ancestry.

Required existing evidence:

```text
final user-host Docker/Chromium certification = PASS
hosted CI #8 final implementation = PASS
hosted CI #9 closure commit = PASS
```

Do NOT automatically rerun the expensive Docker live suite during the audit.

Rerun only if the audit discovers a reason that invalidates prior evidence.

If current HEAD contains implementation changes after the certified implementation commit that affect Phase 5 runtime behavior:

```text
Blocker
existing live certification no longer proves current implementation
```

Documentation-only closure commit does not invalidate runtime certification.

---

# 36. Audit Domain AE — git ancestry / commit scope

Verify:

```text
eba3f585... is ancestor of 0903f6d...
0903f6d... is current expected Phase 5 closure baseline
```

Audit the diff:

```text
eba3f585..0903f6d
```

and confirm it is documentation/status only.

If implementation changed between the final certified implementation commit and closure HEAD:

```text
Blocker
```

---

# 37. Audit Domain AF — Task 6 / future-phase boundary

Verify Task 6 audit itself has not started:

```text
Template Studio implementation
Render Pipeline implementation
Template Factory implementation
production exporter
video rendering
```

Verify canonical next-phase required docs remain governed by docs/index rules.

Do not treat a future `REQUIRED BEFORE PHASE` document being absent as a Phase 5 defect unless Phase 5 explicitly requires it for closure.

---

# 38. Worktree integrity before audit

Before running gates:

```text
git status --short
git rev-parse HEAD
git log -3 --oneline
git diff --check
```

Expected HEAD:

```text
0903f6d66dd4d797bf20af8253778b9bdd006c7e
```

If HEAD differs:

```text
do not assume equivalence
inspect ancestry and changed scope
report exact result
```

If worktree is dirty before the audit:

```text
record exact pre-existing changes
do not overwrite them
```

A dirty worktree does not automatically fail the audit if changes are only this untracked task instruction file, but any unrelated mutation must be understood before continuing.

---

# 39. Repository must remain unchanged

Capture before/after:

```text
git status --short
git diff --name-status
git diff --cached --name-status
```

At audit end, there must be no audit-created repository mutation.

If this task file itself is copied into:

```text
docs/tasks/phase-5/PHASE_5_TASK_6_FINAL_AUDIT_AND_PHASE_CLOSURE.md
```

before Codex runs, that file is an intentional pre-existing worktree change and must be excluded from "audit-created mutation" comparison.

Do not modify its bytes during the audit.

---

# 40. Finding format

Every finding MUST use this exact structure:

```text
ID:
Severity:
Domain:
Canonical requirement:
Observed evidence:
Why this matters:
Exact file(s):
Exact symbol/path/line where practical:
Reproduction / verification:
Remediation direction:
Closure impact:
```

IDs:

```text
P5T6-B01...
P5T6-H01...
P5T6-M01...
P5T6-L01...
```

Do not merge independent defects into one finding merely to reduce counts.

Do not split one root cause into many artificial findings.

---

# 41. Evidence standard

A finding must be supported by one or more of:

```text
source inspection
test evidence
command output
hash comparison
CI evidence
documentation contradiction
reproducible runtime behavior
```

Do not create speculative findings.

If something cannot be verified:

```text
state the verification gap
classify severity based on the missing required evidence only if the requirement itself demands proof
```

---

# 42. No-remediation rule

If a finding is discovered:

```text
continue the audit far enough to discover other independent findings
```

but DO NOT fix it.

Exception:

If continuing would risk destructive mutation or invalidate evidence:

```text
STOP early
report why
```

Do not alter code or docs to make tests pass during this audit.

---

# 43. Closure decision

The audit may return only one of two decisions.

## Decision A — Eligible for closure

Only if:

```text
Blocker 0
High 0
Medium 0
Low 0
```

Use:

```text
PHASE 5 TASK 6 AUDIT GATE — PASS
PHASE 5 ELIGIBLE FOR DOCUMENTATION-ONLY CLOSURE
```

Do NOT update Phase 5 status in this execution.

Do NOT create `PHASE_5_COMPLETION_AUDIT.md` yet.

The human reviewer will inspect this report first.

## Decision B — Not eligible for closure

If any finding exists:

```text
PHASE 5 TASK 6 AUDIT GATE — FAIL
PHASE 5 NOT ELIGIBLE FOR CLOSURE
```

Task 6 remains NOT STARTED / audit not closed.

A separate remediation task must be prepared after human review.

---

# 44. Required completion report

Return exactly these sections.

## Baseline

Report:

```text
HEAD
Task 5 implementation commit ancestry
Task 5 closure commit
worktree pre-state
```

## Canonical Sources Reviewed

## Audit Method

## Gate Results

List every command and:

```text
PASS
FAIL
NOT RUN — with exact reason
```

## Hosted / Live Evidence Revalidated

Report:

```text
User-host final live certification
CI #8 run 36426191848
CI #9 run 36428789557
ancestry relationship
```

## Frozen Identity Verification

Report:

```text
playwrightVersion
index digest
manifest digest
config digest
environmentBootstrapSha256
resourceManifestSha256
fixtureRegistrySha256
profileFingerprintSha256
activeProfileId
osIdentity
```

## Golden / Fixture / Resource Integrity

Report exact counts/hashes.

## Public Boundary Audit

## Security / Secret Audit

## Filesystem / Cleanup Audit

## CI Audit

## Documentation Audit

## Findings

Use separate subsections:

```text
### Blocker
### High
### Medium
### Low
```

List findings with required exact structure.

If none:

```text
None.
```

## Finding Counts

Use exactly:

```text
Blocker: N
High: N
Medium: N
Low: N
```

## Repository Mutation Check

State:

```text
audit-created repository mutation = none
```

or exact mutation if not true.

## Task / Phase Status

Do NOT change status.

Report current repository status as observed:

```text
Phase 5 — Implementation in progress
Task 2 — COMPLETE AND LIVE-CERTIFIED
Task 3 — COMPLETE AND LIVE-CERTIFIED
Task 4 — COMPLETE AND LIVE-CERTIFIED
Task 5 — COMPLETE AND LIVE-CERTIFIED
Task 6 — NOT STARTED
```

## Closure Eligibility

If and only if all counts are zero:

```text
PHASE 5 TASK 6 AUDIT GATE — PASS
PHASE 5 ELIGIBLE FOR DOCUMENTATION-ONLY CLOSURE
```

Otherwise:

```text
PHASE 5 TASK 6 AUDIT GATE — FAIL
PHASE 5 NOT ELIGIBLE FOR CLOSURE
```

## Next Action

If all counts are zero, use exactly:

**Return this audit report for human review. Do not close Phase 5 or start Template Studio yet. After review, execute a separate documentation-only Task 6 closure step.**

If any finding exists, use exactly:

**Return this audit report for human review. Prepare a separate remediation task for the reported findings. Do not close Phase 5 and do not start Template Studio.**

## Final Decision

If all counts are zero, use exactly:

**Phase 5 Task 6 independent audit found Blocker 0 / High 0 / Medium 0 / Low 0. Phase 5 is eligible for a separate documentation-only closure step, but remains in progress until that closure is reviewed and committed.**

If any finding exists, use exactly:

**Phase 5 Task 6 independent audit found unresolved findings. Phase 5 remains in progress and is not eligible for closure. Task 6 closure and Template Studio must not start until remediation is reviewed and the audit is clean.**

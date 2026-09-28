# Codex Task — Phase 5 Task 5 Cross-Store Base `.Id` Closed-Set Correction
## Final user-host evidence correction after Docker Desktop returned OCI index digest

## Purpose

Apply this task ON TOP OF the current uncommitted worktree produced by:

```text
PHASE_5_TASK_5_FROZEN_BASE_IMAGE_IDENTITY_MODEL_CORRECTION.md
```

Do NOT revert that worktree.

The hosted diagnostic established the correct three-level OCI identity model:

```text
index digest    = eff16...
manifest digest = bc6...
config digest   = 2c1...
```

The focused user-host pre-push check then exposed one additional cross-store fact:

```text
Docker Desktop 4.92.0 / Engine 29.8.0
docker image inspect <exact immutable compound reference>

.Id =
sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27
```

Therefore the current two-ID base-image acceptance set:

```text
{ linux/amd64 manifest digest, linux/amd64 config digest }
```

is still too narrow.

This task corrects ONLY that cross-store representation rule.

Do NOT start Task 6.
Do NOT commit.
Do NOT push.
Do NOT regenerate goldens.
Do NOT change dependencies.
Do NOT change the already-corrected bootstrap schema unless a real contradiction is found.

---

# 1. Authoritative user-host evidence

The focused user-host run used:

```text
Docker Client 29.8.0
Docker Server 29.8.0
Docker Desktop 4.92.0
Server OS/Arch = linux/amd64
Buildx = v0.37.1
```

The exact immutable reference was:

```text
mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27
```

Direct user-host inspect returned:

```text
.Id =
sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27

.Os = linux
.Architecture = amd64
```

This is the OCI INDEX digest representation.

The current preflight rejected it because the accepted set contained only:

```text
manifest digest = bc6...
config digest   = 2c1...
```

That rejection caused:

```text
pnpm image:validate:prepare
→ unsupported_environment / base_image
```

The subsequent profile-probe and validate failures are cascading failures from the
same base-image preflight rejection.

---

# 2. Important interpretation of the previous PowerShell output

The prior interactive PowerShell paste printed lines such as:

```text
PREPARE=PASS
BASE_IDENTITY_CLOSED_SET=PASS
VALIDATE=PASS
TASK5_USER_HOST_PRE_PUSH_LIVE_CHECK=PASS
```

AFTER earlier `throw` failures.

Those later PASS markers are NOT valid evidence.

Why:

```text
the commands were pasted into an interactive PowerShell session as separate
statements; a terminating error stopped the current statement but subsequent
already-pasted statements still executed
```

Canonical evidence from that run is:

```text
prepare = FAIL
base closed-set check = FAIL
profile probes = NOT PRODUCED
validate = FAIL
golden/profile immutability = PASS
cleanup = PASS
```

Do not record the false later PASS markers as certification evidence.

---

# 3. Combined cross-store evidence

## GitHub-hosted classic/overlay2 runner

Hosted diagnostic run #7 observed:

```text
storageDriver = overlay2
containerdSnapshotter = false

local .Id =
sha256:2c1f4e0fd6450f43ddb46d60c2a6df30855a8588e165b1f2559fb0eda8d7ff35
```

That is the OCI CONFIG digest.

## User Docker Desktop

Focused user-host check observed:

```text
local .Id =
sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27
```

That is the OCI INDEX digest.

## Frozen OCI chain

Raw hosted registry evidence already proved:

```text
index:
sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27

linux/amd64 manifest:
sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7

config:
sha256:2c1f4e0fd6450f43ddb46d60c2a6df30855a8588e165b1f2559fb0eda8d7ff35
```

All three identities belong to the same frozen immutable OCI graph.

---

# 4. Final ACTIVE V1 base local-ID contract

After a successful exact immutable platform-bound pull, the exact immutable
compound reference is inspected.

The selected inspect object MUST satisfy:

```text
exactly one object
.Os == "linux"
.Architecture == "amd64"
```

Its local `.Id` MUST belong to this CLOSED frozen set:

```text
{
  OCI index digest,
  linux/amd64 OCI manifest digest,
  linux/amd64 OCI config digest
}
```

Exact values:

```text
sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27

sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7

sha256:2c1f4e0fd6450f43ddb46d60c2a6df30855a8588e165b1f2559fb0eda8d7ff35
```

Any other `.Id` MUST fail.

---

# 5. Why the three-ID set is not a security relaxation

The preflight still requires, in strict order:

```text
1. Docker daemon availability
2. exact immutable tag@index reference
3. exact --platform=linux/amd64 pull
4. successful pull
5. inspect of the SAME exact immutable compound reference
6. exact .Os == linux
7. exact .Architecture == amd64
8. local .Id in the closed three-value frozen set
```

A pre-existing arbitrary local image cannot bypass the immutable pull.

No mutable tag-only acceptance exists.

No fallback pull exists.

No alternate digest exists.

No arbitrary local `.Id` is accepted.

The three values are not alternatives from unrelated images; they are the three
cryptographically linked identities already proven for the exact pinned OCI
graph.

---

# 6. Production implementation

Inspect the current uncommitted worktree first.

The prior correction should already have introduced explicit concepts equivalent
to:

```text
PLAYWRIGHT_IMAGE_DIGEST
PLAYWRIGHT_LINUX_AMD64_MANIFEST_DIGEST
PLAYWRIGHT_LINUX_AMD64_CONFIG_DIGEST
assertBaseImageInspectionV1(...)
```

Do NOT discard that structure.

Update the base-only accepted local-ID set to include the index digest as well.

Preferred logic:

```js
const BASE_IMAGE_ACCEPTED_LOCAL_IDS = new Set([
  PLAYWRIGHT_IMAGE_DIGEST,
  PLAYWRIGHT_LINUX_AMD64_MANIFEST_DIGEST,
  PLAYWRIGHT_LINUX_AMD64_CONFIG_DIGEST,
]);
```

or equivalent frozen logic.

The generic derived-image assertion MUST remain exact singular-ID equality.

Do not change:

```text
derived image .Id == derivedImageId
```

---

# 7. Base inspect argv

Keep the final base preflight argv exactly:

```text
docker image pull
--platform=linux/amd64
<exact immutable tag@index reference>

docker image inspect
<same exact immutable tag@index reference>
```

Do NOT:

```text
add --platform to image inspect
inspect only index digest
inspect only manifest digest
inspect only config digest
use mutable tag-only reference
```

The cross-store normalization belongs in the base inspection assertion, not in
changing the immutable inspect target.

---

# 8. Environment Bootstrap V1

The prior task corrected the bootstrap schema to distinguish:

```text
linuxContainerImage.digest              = OCI index digest
linuxAmd64ManifestDigest                = linux/amd64 manifest digest
linuxAmd64ConfigDigest                  = config digest
```

KEEP that model.

Do NOT add another redundant field for "local Docker Id".

Local `.Id` is explicitly an image-store representation and is NOT part of
portable raster profile identity.

Expected canonical bootstrap SHA remains:

```text
54f1f380b104dfe438c4ec6c506edf301dd2504f5d68634709c84e31fe7ed5bf
```

Recompute it as a regression check.

If it changes in this task:

```text
STOP
report unexpected bootstrap mutation
```

---

# 9. Profile / golden identity

Must remain byte-for-byte unchanged from the current corrected worktree:

```text
test/image-output-validation/profiles.json
8 PNG goldens
Golden Manifest
```

Must remain:

```text
profileFingerprintSha256 =
726837e5b87a94acb94357ef82efd39932c9985732a95237b069862bdd6b2acf

activeProfileId =
linux-x64-726837e5b87a

resourceManifestSha256 =
e549cd631119e377308910021a80b6e023dcd83b3b5a2ca41c25435b8e64eede

fixtureRegistrySha256 =
4383aee8065d95d26e85d2bbb4ad30cc9a89ea2d7259e23633a909d622ed4970

osIdentity =
sha256:b38fdf08b70a6b7b9092dbb3bde51411a61cc10d234bc5f4d75d592e9def6bef
```

Do NOT regenerate.

---

# 10. Required regression tests

Add/update focused tests proving ALL of these.

## A. Hosted classic-store representation

Must PASS:

```text
.Id = config digest 2c1...
Os = linux
Architecture = amd64
```

## B. User Docker Desktop representation

Must PASS:

```text
.Id = index digest eff16...
Os = linux
Architecture = amd64
```

## C. Platform-manifest representation

Must PASS:

```text
.Id = manifest digest bc6...
Os = linux
Architecture = amd64
```

## D. Arbitrary ID

Must FAIL:

```text
sha256:<any other 64-hex value>
```

## E. Wrong OS

Must FAIL.

## F. Wrong architecture

Must FAIL.

## G. Multiple inspect objects

Must FAIL.

## H. Pull anti-bypass

If immutable pull fails:

```text
base inspect cannot produce acceptance
```

## I. Derived image

Must STILL reject:

```text
derived image Id != exact derivedImageId
```

Do not reuse the three-ID base acceptance logic for derived images.

---

# 11. Historical evidence correction

Update status/history documents to record user-host evidence accurately:

```text
Hosted run #7:
overlay2 local .Id = config digest 2c1...

User-host Docker Desktop pre-push attempt:
Docker Engine 29.8.0 / Desktop 4.92.0
exact immutable reference inspect succeeded
local .Id = OCI index digest eff16...
prepare failed only because active closed set omitted the index representation
```

Also record:

```text
the first pre-push live attempt is FAILED / NOT CERTIFIED
```

Do NOT record the later interactive PowerShell PASS marker as a real success.

Explain that the script continued because it was pasted interactively statement by
statement.

---

# 12. ACTIVE V1 documentation

Update all ACTIVE wording that currently says the base local `.Id` closed set is:

```text
{ manifest, config }
```

to:

```text
{ index, manifest, config }
```

At minimum inspect:

```text
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/CURRENT_STATE.md
docs/index.md
docs/tasks/phase-5/PHASE_5_TASK_5_CI_SECURITY_DETERMINISM_LIFECYCLE_HARDENING.md
docs/tasks/phase-5/PHASE_5_TASK_2_IMMUTABLE_VALIDATION_IMAGE_BROWSER_CAPTURE_FOUNDATION.md
docs/tasks/phase-5/PHASE_5_TASK_3_DETERMINISTIC_RESOURCES_EXACT_SIX_FIXTURES_FINAL_PROFILE.md
docs/tasks/phase-5/PHASE_5_TASK_4_GOLDEN_ORACLE_VALIDATION_COMMANDS_SAFE_WRITEBACK.md
docs/plans/PHASE_5_DOCUMENTATION_REVIEW.md
```

Do not bulk-rewrite historical task evidence.

Preserve historical observations and mark superseded assumptions clearly.

---

# 13. Temporary diagnostic cleanup must stay removed

The previous task removed:

```text
phase5-base-image-diagnostic job
scripts/image-validation/diagnose-base-image.mjs
scripts/image-validation/test/diagnose-base-image.test.mjs
```

KEEP them removed.

Do not re-add diagnostic CI.

---

# 14. Scope

Expected code changes should be limited to the already-uncommitted identity-model
work plus the focused cross-store correction.

Potentially touched code:

```text
scripts/image-validation/constants.mjs
scripts/image-validation/docker.mjs
scripts/image-validation/host.mjs
scripts/image-validation/contracts.mjs
scripts/image-validation/test/contracts.test.mjs
scripts/image-validation/test/docker-contract.test.mjs
scripts/image-validation/test/task5-hardening.test.mjs
scripts/image-validation/test/task3-catalog.test.mjs
test/image-output-validation/environment-bootstrap.json
```

Docs as needed for consistency.

Do NOT change:

```text
apps/**
packages/**
database/**
migrations/**
turbo.json
package.json
pnpm-lock.yaml
profiles.json
PNG goldens
Golden Manifest
Task 6 implementation
```

---

# 15. Local gates

Run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm image:validate:test
git diff --check
```

Run focused identity/bootstrap tests.

Expected:

```text
all non-Docker tests PASS
```

Do NOT claim Docker live PASS from Codex unless real Docker is actually available.

---

# 16. Pre-push live-check delivery requirement

After Codex finishes, do NOT commit or push.

The next human-run live check MUST be delivered as an actual `.ps1` file, not as
a long block intended to be pasted statement-by-statement into an interactive
PowerShell session.

The live checker must:

```text
exit immediately on first failed invariant
never print PASS after a failed gate
return process exit code 1 on failure
return process exit code 0 only after every gate passes
```

Do not create the `.ps1` unless repository convention wants helper scripts checked
in; the human review layer may generate it externally.

---

# 17. Status

Keep:

```text
Phase 5 — Implementation in progress

Task 2 — COMPLETE AND LIVE-CERTIFIED
Task 3 — COMPLETE AND LIVE-CERTIFIED
Task 4 — COMPLETE AND LIVE-CERTIFIED

Task 5 — IMPLEMENTED, CERTIFICATION PENDING
Task 5 hosted CI certification — PENDING
Task 6 — NOT STARTED
```

The failed pre-push check does not close or roll back prior completed Tasks 2–4.

---

# 18. Completion report

Return exactly these sections.

## Files Changed

## User-Host Evidence

Report:

```text
Docker Engine = 29.8.0
Docker Desktop = 4.92.0
base inspect = PASS
user-host local .Id = OCI index digest eff16...
prepare = FAIL before this correction
profile probes = NOT PRODUCED
validate = FAIL before this correction
cleanup = PASS
golden/profile immutability = PASS
```

## Proven Cross-Store Difference

Report:

```text
hosted overlay2 local .Id = config digest 2c1...
user Docker Desktop local .Id = index digest eff16...
```

## Final Base `.Id` Closed Set

Report index / manifest / config exact values.

## Base Preflight

Report final exact argv and invariant sequence.

## Derived Image Safety

## Environment Bootstrap

Confirm unchanged from the immediately previous corrected worktree and report exact
canonical SHA.

## Profile / Golden Immutability

## Regression Tests

## Local Gates

## Diagnostic Cleanup

## Documentation Consistency

## Dependencies

Use:

```text
new external dependencies = none
package.json = unchanged
pnpm-lock.yaml = unchanged
```

## Scope Audit

## Documentation Status

Use:

```text
Phase 5 Task 5 — IMPLEMENTED, CERTIFICATION PENDING
Task 5 hosted CI certification — PENDING
Phase 5 Task 6 — NOT STARTED
```

## Next Action

Use exactly:

**Run a new fail-fast user-host Docker Desktop pre-push live check from an executable `.ps1` file. Do not commit or push yet. Do not start Task 6.**

## Final Decision

Use exactly:

**The user-host run proved a second valid Docker-store representation: the exact OCI index digest. The final base-image local-ID contract is the closed `{index, manifest, config}` set. The current worktree must be re-tested with a true fail-fast `.ps1` before any commit or hosted certification push.**

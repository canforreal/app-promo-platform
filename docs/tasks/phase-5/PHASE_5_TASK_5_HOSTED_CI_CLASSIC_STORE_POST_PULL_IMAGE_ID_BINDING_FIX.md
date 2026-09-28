# Codex Task — Phase 5 Task 5 Hosted CI Classic-Store Post-Pull Image-ID Binding Fix
## Bind local base-image verification to the successful immutable pull without relying on compound tag@digest addressability

## Purpose

Hosted CI attempt #5 confirmed that removing the API-1.49-only
`docker image inspect --platform` flag was necessary but not sufficient.

The run still fails only at the Phase 5 base-image preflight.

This task fixes the remaining local-image-store addressability incompatibility
while preserving the exact frozen base-image identity.

Do NOT start Task 6.
Do NOT change the frozen Playwright image/version/digest/config ID.
Do NOT add fallback tags, fallback platforms, or relaxed identity checks.
Do NOT change goldens/profile/resource/fixture identities.
Do NOT add dependencies.
Do NOT commit automatically.

---

# 1. Authoritative hosted CI attempt #5 evidence

Repository:

```text
canforreal/app-promo-platform
```

Hosted run:

```text
run id = 36414608766
run number = 5
commit = 777da3742fbbf0af9294522db9efcb5d477c7647
status = completed
conclusion = failure
```

All repository gates through queue integration PASSED again:

```text
startup
checkout
Node/pnpm setup
runner-local storage setup
frozen install
dependency audit
format
lint
typecheck
unit/foundation tests
Phase 5 deterministic hardening tests
full build
secret safety
storage smoke
PostgreSQL integration
migration apply
migration repeat-safety
migration status
queue integration
```

Failure remains:

```text
Prepare pinned Phase 5 validation image
```

Canonical failure:

```json
{"code":"unsupported_environment","message":"The frozen linux/amd64 Playwright base image could not be verified.","stage":"base_image"}
```

All later Phase 5 hosted steps were skipped.

---

# 2. What attempt #5 proves

Attempt #4 used:

```text
docker image inspect --platform=linux/amd64 <tag@index-digest>
```

and failed because GitHub's Docker API is 1.48 while that flag requires 1.49+.

Attempt #5 removed the `--platform` flag and still failed:

```text
docker image pull --platform=linux/amd64 <tag@index-digest>
docker image inspect <tag@index-digest>
```

Therefore the remaining failure is NOT the removed API-1.49 flag.

The remaining compatibility problem is the local image store's ability to
address the pulled selected image through the original compound
`tag@multi-platform-index-digest` reference.

---

# 3. External identity evidence

The Microsoft Artifact Registry entry for the frozen image confirms:

```text
repository:
mcr.microsoft.com/playwright

tag:
v1.63.0-noble

OCI index digest:
sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27

linux/amd64 config/image ID:
sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7
```

Do not change either digest.

Docker's local image ID is the SHA-256 of the image configuration and is
content-addressable.

Classic/legacy image-store behavior can successfully pull a digest-pinned image
while failing to resolve the original compound `tag@digest` string through a
subsequent local `image inspect`.

The fix must account for that representation difference without relaxing
identity.

---

# 4. Canonical security model after this fix

The base-image proof becomes a strict SEQUENCE-BOUND proof:

```text
STEP 1
docker image pull
  --platform=linux/amd64
  mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16...

MUST SUCCEED.

STEP 2
docker image inspect
  sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7

MUST SUCCEED only after STEP 1 succeeded.

STEP 3
The returned object MUST be exactly one image and MUST satisfy:

.Id ==
sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7

.Os == "linux"

.Architecture == "amd64"
```

This is NOT a fallback.

This is NOT permission to skip the immutable pull.

The expected ID inspect MUST NEVER be treated as sufficient if the pull failed.

The correctness proof is:

```text
successful exact immutable linux/amd64 pull
AND
presence of the exact frozen content-addressed config/image ID
AND
exact Linux/amd64 OS/architecture
```

---

# 5. Why inspecting the expected ID is now allowed

Previous ACTIVE V1 wording prohibited using the expected config/image ID as a
standalone correctness target.

That prohibition was intended to prevent this unsafe model:

```text
"expected ID happens to exist locally"
→ accept base image without proving the immutable pull
```

That unsafe model remains forbidden.

The new model is different:

```text
immutable digest + linux/amd64 pull MUST succeed first
THEN the exact expected content-addressed ID is inspected
```

Therefore the ID is a post-pull local selected-object proof, not a replacement
for registry/digest binding.

Document this distinction explicitly.

---

# 6. Exact implementation change

Update:

```text
scripts/image-validation/docker.mjs
```

Import the frozen expected ID if necessary.

Keep `pullArgsV1()` unchanged:

```js
export function pullArgsV1() {
  return [
    "image",
    "pull",
    `--platform=${TARGET_PLATFORM}`,
    PLAYWRIGHT_BASE_IMAGE_REFERENCE,
  ];
}
```

Change `baseInspectArgsV1()` to target the exact expected selected image/config
ID:

```js
export function baseInspectArgsV1() {
  return [
    "image",
    "inspect",
    EXPECTED_LINUX_AMD64_IMAGE_ID,
  ];
}
```

Do not pass `--platform`.

Do not target:

```text
mutable tag only
tag@index-digest compound reference
another repo digest
another image ID
```

---

# 7. `verifyBaseImageV1` sequencing must stay strict

Update/confirm:

```text
scripts/image-validation/host.mjs
```

The exact logical sequence MUST remain:

```text
docker version
→ exact immutable platform pull
→ inspect expected frozen image/config ID
→ assert exact ID/OS/architecture
```

If the pull throws:

```text
STOP
unsupported_environment / base_image
```

Do NOT attempt to accept an already-present expected ID.

If inspect fails after a successful pull:

```text
unsupported_environment / base_image
```

If identity fields mismatch:

```text
unsupported_environment / base_image
```

No fallback.

If no host.mjs change is needed because the existing sequence already has this
behavior through `baseInspectArgsV1()`, leave host.mjs unchanged.

---

# 8. Regression tests

Update:

```text
scripts/image-validation/test/docker-contract.test.mjs
```

Require:

```js
expect(pullArgsV1()).toEqual([
  "image",
  "pull",
  "--platform=linux/amd64",
  EXPECTED_IMMUTABLE_REFERENCE,
]);
```

Require:

```js
expect(baseInspectArgsV1()).toEqual([
  "image",
  "inspect",
  EXPECTED_LINUX_AMD64_IMAGE_ID,
]);
```

Explicitly prove:

```text
pull target contains @sha256:<index digest>
pull target contains the frozen tag
pull remains --platform=linux/amd64
inspect has no --platform
inspect target is exact frozen config/image ID
inspect target is not mutable tag
```

Update the `verifyBaseImageV1` call-sequence test to expect:

```text
docker version
pullArgsV1()
baseInspectArgsV1()
```

Do NOT retain the old assertion:

```text
successCalls.flat().not.toContain(expectedBaseId)
```

because that assertion encodes the now-invalid prohibition.

Replace it with a stronger sequencing assertion proving:

```text
the expected ID appears only in the post-successful-pull inspect argv
```

and never in the pull argv.

---

# 9. Pull-failure anti-bypass test

Add an explicit unit test:

```text
when exact immutable pull fails
→ baseInspectArgsV1 is never executed
→ existing local expected ID cannot cause acceptance
→ result is unsupported_environment / base_image
```

This regression is mandatory because it proves the new ID-target inspect cannot
become a standalone bypass.

Also retain tests for:

```text
wrong image ID
wrong OS
wrong architecture
multiple inspect objects
```

---

# 10. Task 5 hardening coverage

Update:

```text
scripts/image-validation/test/task5-hardening.test.mjs
```

or an equivalent existing deterministic test to freeze:

```text
exact immutable index reference remains fixed
exact target platform remains linux/amd64
exact expected selected image/config ID remains fixed
base inspect uses that ID
pull failure cannot be bypassed
```

No real Docker execution is required in ordinary unit tests.

---

# 11. Canonical architecture documentation

Update ACTIVE V1 in:

```text
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
```

Replace the attempt-#5 model:

```text
immutable platform pull
→ local inspect of the same tag@index-digest compound reference
```

with:

```text
immutable platform pull
→ post-pull inspect of exact frozen content-addressed image/config ID
→ exact ID/OS/architecture assertion
```

State clearly:

```text
- expected ID inspect alone is NOT authority
- successful immutable pull is mandatory
- expected ID is used only after successful pull
- there is no fallback
- no mutable tag-only correctness gate exists
- RepoDigests remain diagnostic-only
```

Historical sections may retain prior commands only when clearly labeled as
historical failed hosted-CI attempts.

---

# 12. Failure-matrix consistency

Keep:

```text
unsupported_environment / base_image
```

for:

```text
immutable pull failure
post-pull exact-ID inspect failure
missing selected object
wrong ID
wrong OS
wrong architecture
```

Do not add a new failure code/stage.

---

# 13. Hosted CI history record

Record:

```text
Attempt #1
FAILED before job scheduling.

Attempt #2
startup fixed; failed clean-checkout typecheck.

Attempt #3
typecheck fixed; failed POSIX symlink expectation.

Attempt #4
all repository gates through queue passed;
failed base-image preflight due API-1.49-only inspect flag.

Attempt #5
API-1.49 flag removed;
all repository gates through queue passed again;
base-image preflight still failed because the local selected object is not
portably addressable through the compound tag@index reference.
```

Do not mark attempt #5 as a different failure stage. It remains:

```text
unsupported_environment / base_image
```

---

# 14. Scope

Expected implementation files:

```text
scripts/image-validation/docker.mjs
scripts/image-validation/test/docker-contract.test.mjs
scripts/image-validation/test/task5-hardening.test.mjs
```

`host.mjs` only if sequencing tests expose an actual need.

Expected docs/status files as needed:

```text
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/CURRENT_STATE.md
docs/tasks/phase-5/PHASE_5_TASK_5_CI_SECURITY_DETERMINISM_LIFECYCLE_HARDENING.md
docs/index.md
```

plus:

```text
docs/tasks/phase-5/PHASE_5_TASK_5_HOSTED_CI_CLASSIC_STORE_POST_PULL_IMAGE_ID_BINDING_FIX.md
```

Do NOT change:

```text
.github/workflows/ci.yml
turbo.json
apps/**
packages/**
scripts/image-validation/context.mjs
scripts/image-validation/runtime*.mjs
test/image-output-validation/**
package.json
pnpm-lock.yaml
.gitignore
database
migrations
Task 6 files
```

---

# 15. Frozen identities

Reconfirm unchanged:

```text
playwrightVersion =
1.63.0

image tag =
v1.63.0-noble

OCI index digest =
sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27

expected linux/amd64 image/config ID =
sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7

rasterContractId =
pw-1.63.0-noble-amd64-v1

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

Eight PNG goldens + Golden Manifest remain byte-identical.

---

# 16. Local gates

Run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm image:validate:test
git diff --check
```

Focused:

```text
docker-contract.test.mjs
task5-hardening.test.mjs
```

If Docker is available in the Codex environment:

```text
pnpm image:validate:prepare
```

If not:

```text
state Docker live proof unavailable
do not claim PASS
```

Do not update goldens.

---

# 17. User-host re-certification note

Because this task changes the authoritative base-image preflight semantics,
the existing user-host Task 5 live certification predates the final base-preflight
implementation.

Do NOT erase that evidence.

Record:

```text
previous user-host live certification = historical PASS
final base-preflight compatibility change = requires focused re-check before
final Task 5 closure
```

Do NOT rerun that user-host proof inside Codex unless Docker access actually
exists and the task explicitly permits it.

After hosted CI passes, the human workflow should run at least the final
base-image prepare/profile/validate proof against the final commit before Task 5
closure if canonical closure rules require final-code user-host parity.

---

# 18. Status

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

Do NOT mark Task 5 complete.

---

# 19. Next hosted action

After review:

```text
commit focused base-image binding fix
push main
inspect hosted CI attempt #6
```

Attempt #6 must pass through:

```text
prepare
raw profile probe x2
validate
external-request proof
owned cleanup
```

and all preceding repository gates.

---

# 20. Completion report

Return exactly these sections.

## Files Changed

## Hosted CI Attempt #5 Evidence

Report:

```text
run id = 36414608766
commit = 777da37
all repository gates through queue integration = PASS
failure step = Prepare pinned Phase 5 validation image
failure = unsupported_environment / base_image
```

## Attempt #5 Interpretation

State:

```text
Removing the API-1.49-only inspect flag was not sufficient; the remaining
incompatibility is local compound tag@index-digest addressability after a
platform-specific immutable pull.
```

## New Base-Image Proof

Report exact sequence:

```text
immutable linux/amd64 pull
→ exact expected image/config ID inspect
→ exact ID/OS/architecture assertion
```

## Anti-Bypass Proof

Confirm:

```text
pull failure prevents inspect acceptance
pre-existing expected ID alone cannot pass verification
no fallback exists
```

## Regression Tests

## Local Gates

## Docker Live Proof

Use PASS only if actually executed.

## Documentation Consistency

## Frozen Identity

## Dependencies

State:

```text
new external dependencies: none
package.json: unchanged
pnpm-lock.yaml: unchanged
```

## User-Host Certification Status

State that prior user-host proof remains historical evidence but final
base-preflight compatibility semantics changed after it.

## Documentation Status

Use:

```text
Phase 5 Task 5 — IMPLEMENTED, CERTIFICATION PENDING
Task 5 hosted CI certification — PENDING
Phase 5 Task 6 — NOT STARTED
```

## Scope Audit

## Next Action

Use exactly:

**Commit the sequence-bound post-pull image-ID binding fix, push `main`, and inspect hosted CI attempt #6. Do not start Task 6.**

## Final Decision

Use exactly:

**Hosted CI attempt #5 proved that compound tag@index-digest local inspection is not portable enough for the frozen base preflight. The sequence-bound exact-ID proof preserves immutable pull authority and is ready for hosted CI attempt #6 after review.**

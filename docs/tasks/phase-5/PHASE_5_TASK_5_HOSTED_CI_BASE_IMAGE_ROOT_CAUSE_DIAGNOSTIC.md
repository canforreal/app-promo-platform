# Codex Task — Phase 5 Task 5 Hosted CI Base-Image Root-Cause Diagnostic
## Stop speculative fixes; collect authoritative Docker/MCR evidence on the GitHub-hosted runner

## Purpose

Hosted CI attempt #6 still fails at the exact same canonical boundary:

```text
Prepare pinned Phase 5 validation image
→ unsupported_environment / base_image
```

Two successive compatibility changes did not resolve the hosted runner failure.

Do NOT make another base-image semantic change in this task.

This task is DIAGNOSTIC ONLY.

Its goal is to produce enough authoritative evidence from the actual GitHub-hosted
runner to identify the exact failing Docker sub-operation and the local image-store
representation before any further production change is proposed.

Do NOT start Task 6.
Do NOT change frozen identities.
Do NOT change goldens.
Do NOT change the authoritative Phase 5 base-image contract.
Do NOT modify production base-image verification logic in this task.
Do NOT commit automatically.

---

# 1. Authoritative hosted CI attempt #6 evidence

Repository:

```text
canforreal/app-promo-platform
```

Hosted run:

```text
run id = 36416507429
run number = 6
commit = 4f0e392ba8bb8250b5833d67984c8fcbc57084fb
status = completed
conclusion = failure
```

All normal repository gates before Phase 5 prepare PASSED:

```text
startup
checkout
Node/pnpm setup
runner-local storage setup
frozen dependency install
dependency audit
format
lint
typecheck
unit/foundation tests
Phase 5 deterministic hardening tests
full workspace build
secret safety
storage smoke
PostgreSQL integration
migration apply
migration repeat-safety
migration status
queue integration
```

Failure:

```json
{"code":"unsupported_environment","message":"The frozen linux/amd64 Playwright base image could not be verified.","stage":"base_image"}
```

All later Phase 5 hosted gates were skipped.

---

# 2. Why this diagnostic round is mandatory

Current `verifyBaseImageV1()` intentionally collapses several distinct failures
into the same canonical public error:

```text
exact immutable pull failure
post-pull local inspect failure
Docker inspect JSON parse failure
missing local selected object
wrong image ID
wrong OS
wrong architecture
```

All become:

```text
unsupported_environment / base_image
```

That closed external taxonomy is correct for production, but it means the current
hosted logs do NOT tell us which internal operation failed.

Therefore attempt #6 does NOT prove whether the failure is:

```text
A. exact pull
B. local addressability
C. local image-ID representation
D. local inspect result semantics
E. frozen expected-ID mismatch
F. another Docker-store representation issue
```

Do not infer one of these without measurement.

---

# 3. External research already confirmed

Treat these as research facts to record, not as permission to change the contract:

```text
GitHub runner image:
ubuntu-24.04
image version:
20260920.314.1

Docker Client:
28.0.4

Docker Server:
28.0.4

Docker API observed in hosted runs:
1.48

Docker Buildx:
0.37.1
```

Official Docker behavior:

```text
docker image pull --platform
requires API 1.32+

docker image inspect --platform
requires API 1.49+
```

Official Microsoft Artifact Registry currently confirms the frozen Playwright
artifacts:

```text
repository:
mcr.microsoft.com/playwright

tag:
v1.63.0-noble

OCI index digest:
sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27

linux/amd64 config digest:
sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7
```

Docker image-store implementations can expose image identity differently.
Do NOT assume the local Docker `.Id` must be the config digest without measuring
the actual hosted runner.

---

# 4. Diagnostic architecture

Add a TEMPORARY, isolated GitHub Actions diagnostic job.

The diagnostic job MUST run on its OWN GitHub-hosted VM so it cannot mutate the
authoritative `quality` job's Docker state.

Do NOT add diagnostic commands to the existing quality job.

Do NOT make the diagnostic job a dependency of `quality`.

Conceptually:

```yaml
jobs:
  quality:
    ... unchanged ...

  phase5-base-image-diagnostic:
    name: Phase 5 base-image diagnostic
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    permissions:
      contents: read
    steps:
      - checkout
      - execute diagnostic script
```

The diagnostic job is temporary evidence collection and MUST be removed after the
root cause is closed.

The authoritative `quality` job remains unchanged by this diagnostic task.

---

# 5. Diagnostic script

Create a temporary script:

```text
scripts/image-validation/diagnose-base-image.mjs
```

It MUST import frozen values from:

```text
scripts/image-validation/constants.mjs
```

Do NOT duplicate the frozen values manually in the script.

Use direct argv child-process execution.

Do NOT use:

```text
shell: true
eval
command-string concatenation
PowerShell
bash parsing for Docker JSON
```

The script is diagnostic-only but should follow the repository's direct-argv
security discipline.

---

# 6. Diagnostic output format

Emit newline-delimited compact JSON records to stdout.

Every record must have at least:

```json
{
  "diagnostic": "phase5_base_image",
  "operation": "...",
  "outcome": "success|failure|observation"
}
```

Keep output deterministic where possible.

Never emit environment dumps.

Never emit credentials.

Never emit Docker auth config.

Never emit GitHub token material.

Public image references and public digest/ID values are allowed.

---

# 7. Required measurements — runner / Docker

Collect:

```text
docker client version
docker client API version
docker server version
docker server API version
Docker storage driver
Docker DriverStatus
Docker architecture
Docker OS type
```

Use Docker's own structured `--format` support where available.

Record whether DriverStatus indicates:

```text
io.containerd.snapshotter.v1
```

or another storage model.

Do not assume classic or containerd store from Docker version alone.

---

# 8. Required measurement — pre-pull local state

Before pulling the Playwright base:

Run a read-only local image listing filtered to:

```text
mcr.microsoft.com/playwright
```

Use:

```text
docker image ls
--no-trunc
--digests
--format
```

Capture only normalized fields needed to establish:

```text
repository
tag
digest
image ID
```

Record whether any matching Playwright image already exists.

This is needed to prove whether a pre-existing expected ID can affect later
observations.

---

# 9. Required measurement — exact immutable pull

Execute EXACTLY the current canonical pull:

```text
docker image pull
--platform=linux/amd64
mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27
```

Record:

```text
exit code
signal
stdout byte length
stderr byte length
```

Also emit a SANITIZED diagnostic excerpt sufficient to determine the Docker
failure if the command fails.

Redact:

```text
tokens
authorization headers
credential-helper payloads
home-directory credential paths if they contain sensitive material
```

Do NOT collapse pull failure into a generic message inside the diagnostic job.

The script itself should continue gathering safe observations when possible.

---

# 10. Required measurement — post-pull local image inventory

If pull succeeds, run the same filtered local image listing again:

```text
docker image ls --no-trunc --digests --format ...
```

Emit normalized rows.

This is critical.

We need the ACTUAL hosted runner values for:

```text
repository
tag
digest
image ID
```

Do not infer them from external registry metadata.

---

# 11. Required measurement — candidate addressability matrix

After a successful pull, test these local inspect targets INDEPENDENTLY:

## Candidate A — current frozen compound reference

```text
mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27
```

## Candidate B — repository@immutable index digest

```text
mcr.microsoft.com/playwright@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27
```

## Candidate C — expected config digest / historical image ID

```text
sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7
```

For each candidate:

```text
docker image inspect <candidate>
```

Record:

```text
success/failure
exit code
```

On success, emit ONLY:

```text
.Id
.Os
.Architecture
.RepoDigests
```

Do not dump all Docker Config or environment values.

---

# 12. Required measurement — actual listed IDs

For every unique full image ID reported by the post-pull `docker image ls`
inventory:

```text
docker image inspect <actual-listed-id>
```

Record the same safe fields:

```text
.Id
.Os
.Architecture
.RepoDigests
```

This determines whether the hosted runner's local image ID is:

```text
config digest
manifest digest
index digest
another representation
```

Do not force it to match the current architecture assumption during diagnostics.

---

# 13. Required measurement — registry-side OCI structure

Use the already-installed Buildx:

```text
docker buildx imagetools inspect --raw <frozen immutable reference>
```

Parse the JSON with Node.

Require the top-level object to be an OCI/Docker index/list.

Locate EXACTLY ONE descriptor with:

```text
platform.os = linux
platform.architecture = amd64
```

Record:

```text
top-level digest/reference under test
selected linux/amd64 manifest digest
selected descriptor mediaType
selected descriptor size
```

Then inspect that exact child manifest remotely:

```text
docker buildx imagetools inspect --raw
mcr.microsoft.com/playwright@<selected-linux-amd64-manifest-digest>
```

Parse and record:

```text
manifest mediaType
config.digest
config.mediaType
```

Compare `config.digest` to:

```text
sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7
```

Do NOT alter frozen values in this task even if a mismatch appears.

A mismatch is a STOP finding requiring review.

---

# 14. Diagnostic result classification

At the end emit ONE summary record using exactly one classification:

```text
pull_failed
compound_ref_not_addressable
repo_digest_not_addressable
expected_config_id_not_addressable
local_id_representation_differs
identity_fields_mismatch
registry_frozen_identity_mismatch
all_measured_paths_consistent
diagnostic_inconclusive
```

The diagnostic job itself should exit non-zero ONLY when:

```text
the diagnostic script crashes
registry frozen identity mismatches
required evidence cannot be collected after a successful pull
```

Expected addressability failures are observations, not script crashes.

---

# 15. No production semantic changes

This task MUST NOT change:

```text
scripts/image-validation/docker.mjs
scripts/image-validation/host.mjs
scripts/image-validation/context.mjs
scripts/image-validation/runtime*.mjs
scripts/image-validation/hardening.mjs
turbo.json
apps/**
packages/**
test/image-output-validation/**
package.json
pnpm-lock.yaml
goldens
profiles
fixtures
resources
database
migrations
```

Do NOT change the active canonical base-image algorithm yet.

This task exists specifically to prevent another speculative change.

---

# 16. CI workflow rule

The existing authoritative `quality` job should remain byte-for-byte unchanged
unless adding the independent diagnostic job necessarily changes surrounding
YAML formatting.

Do NOT:

```text
skip prepare
allow quality failure
continue-on-error the quality job
remove any existing gate
reorder any existing quality step
change permissions of quality
```

The workflow will still fail at the known `prepare` blocker until the final fix
is implemented.

That is expected for this diagnostic run.

---

# 17. Tests for the diagnostic script

Add deterministic unit tests for:

```text
JSON record shape
Docker listing parser
inspect parser
registry index parser
exact-one linux/amd64 selection
config digest extraction
sanitization/redaction
classification logic
```

Use fixtures/mocked command results.

Do not require Docker in ordinary unit tests.

---

# 18. Documentation recording

Update only status/history documents as needed:

```text
docs/plans/CURRENT_STATE.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
```

Record:

```text
Attempt #6:
all repository gates through queue integration PASS
prepare FAILED
unsupported_environment / base_image
current public failure taxonomy insufficient to locate the internal failing
Docker operation
root-cause diagnostic run required before further semantic changes
```

Do NOT modify the ACTIVE canonical architecture algorithm in this diagnostic task.

Do NOT claim a new root cause before hosted diagnostic evidence exists.

---

# 19. Local gates

Run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm image:validate:test
git diff --check
```

Run focused tests for the new diagnostic parser/classifier.

Do NOT run Docker if unavailable.

Do NOT claim hosted diagnostic evidence locally.

---

# 20. Scope audit

Expected changed files should be limited to:

```text
.github/workflows/ci.yml
scripts/image-validation/diagnose-base-image.mjs
scripts/image-validation/test/diagnose-base-image.test.mjs
docs/plans/CURRENT_STATE.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/tasks/phase-5/PHASE_5_TASK_5_HOSTED_CI_BASE_IMAGE_ROOT_CAUSE_DIAGNOSTIC.md
```

If another file appears necessary:

```text
STOP
report the reason
```

---

# 21. Task status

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

# 22. Completion report

Return exactly these sections.

## Files Changed

## Attempt #6 Evidence

Report:

```text
run id = 36416507429
commit = 4f0e392
all repository gates through queue integration = PASS
prepare = FAIL
failure = unsupported_environment / base_image
```

## Why No New Production Fix Was Applied

State:

```text
The canonical public failure collapses multiple internal Docker failures, so a
new semantic change would be speculative without hosted-runner measurement.
```

## Diagnostic Job Design

## Diagnostic Measurements

List every measurement the hosted diagnostic job will collect.

## Security / Redaction

## Regression Tests

## Local Gates

## Production Scope

State:

```text
production base-image verification changed = no
frozen identity changed = no
goldens changed = no
CI quality gate order changed = no
```

## Documentation Status

Use:

```text
Phase 5 Task 5 — IMPLEMENTED, CERTIFICATION PENDING
Task 5 hosted CI certification — PENDING
Phase 5 Task 6 — NOT STARTED
```

## Next Action

Use exactly:

**Commit and push this diagnostic-only change once. Inspect the dedicated hosted diagnostic job before proposing any further base-image semantic fix. Do not start Task 6.**

## Final Decision

Use exactly:

**No further base-image fix will be guessed. Attempt #6 confirms the blocker remains at `base_image`; the next hosted run is an evidence-gathering diagnostic run only.**

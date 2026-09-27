# Codex Task — Phase 5 Task 2 Live Docker Validation Gate

## Purpose

Task 2 implementation is present and all repository/static gates passed, but the
authoritative live Docker/browser validation could not run because Docker/buildx
was unavailable on the implementation host.

This task does NOT implement new Phase 5 functionality.

It exists only to certify the already-implemented Task 2 against the live
runtime requirements before Task 3 starts.

## Status Before This Task

```text
Phase 5 — Implementation in progress

Task 2 implementation — PRESENT
Task 2 static/repository gates — PASS
Task 2 live Docker certification — NOT EXECUTED
Task 3 — NOT STARTED
```

Do not modify Task 2 behavior unless a real implementation defect is discovered.

Do not start Task 3.

---

## 1. Required Environment

Run on a host where all are available:

```text
Docker Engine / Docker Desktop
docker CLI
docker buildx
linux/amd64 container execution support
pnpm 11.19.0
Node >=24
```

Verify first:

```text
docker version
docker buildx version
docker info
```

If Docker/buildx is unavailable, STOP and report:

```text
Task 2 live Docker certification remains NOT EXECUTED.
Do not start Task 3.
```

Do not change source files merely to bypass an unavailable environment.

---

## 2. No-Change Baseline

Before live validation:

```text
git status --short
git diff --check
```

Record the current changed-file set.

The intended result of this task is no source change.

If the live run exposes a real Task 2 defect, fix only that defect, rerun all
Task 2 and repository gates, and report the exact change.

---

## 3. Base Image Preflight

Run the canonical Task 2 base-image preflight.

It must prove:

```text
immutable index reference:
mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27

target:
linux/amd64

expected local linux/amd64 image/config ID:
sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7

Os:
linux

Architecture:
amd64
```

No fallback image/version/platform.

`.RepoDigests` remains diagnostic only.

Any mismatch:

```text
Task 2 certification FAIL
Do not start Task 3.
```

---

## 4. Mandatory Prepare Smoke

Run exactly:

```text
pnpm image:validate:prepare
```

Require successful completion of the canonical live sequence, including:

```text
sanitized context creation
base-image validation
derived image build
derived image label/identity validation
root UID/GID 0:0
read-only runtime
network none
/tmp tmpfs
/tmp/home validation
Next startup
readiness endpoint
Playwright Chromium launch
browser context/page
loopback-only request interception
private validation route
Browser Bridge V1 discovery
zero fixture initialization
resource/async quiescence before page close
page/context/browser close
Next shutdown
container cleanup
run-tag cleanup
host-run-root cleanup
```

Exit must be success.

Capture only sanitized evidence; do not dump absolute secret-bearing host paths.

---

## 5. Profile Probe

Run exactly:

```text
pnpm image:validate:profile-probe -- --json
```

Require:

```text
exit success
stdout = exactly one canonical JSON object + final LF
no ANSI on stdout
human diagnostics only on stderr
no exchange mount
no repository write
```

Validate attestation schema and capture at minimum:

```text
environmentBootstrapSha256
platform/os identity
Node version
Playwright version = 1.63.0
Chromium executable SHA-256
browser.version()
locale
timezone
deviceScaleFactor
rasterContractId
base image identity fields required by ACTIVE NORMATIVE V1
```

Do NOT create Task 3 `profiles.json`.

---

## 6. Runtime Isolation Proof

From the owned running/finished container evidence, verify:

```text
runtime image == exact derived image ID
network mode == none
root filesystem == read-only
runtime UID/GID == 0:0
shm == canonical 1 GiB
/tmp is the canonical tmpfs
no repository/source/bootstrap/validation-input mounts
no Docker socket mount
no browser cache mount
prepare/profile-probe have no exchange mount
```

Container Phase 5 labels must equal:

```text
inherited exact image Phase 5 labels
+
run-id
+
derived-image-id
```

No extra Phase 5-prefixed labels.

---

## 7. Browser / Environment Proof

Verify live:

```text
LANG=C.UTF-8
LC_ALL=C.UTF-8
PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
```

Verify:

```text
chromium.executablePath()
```

resolves to the pinned official-image browser and the executable is an existing
readable regular file.

Verify no browser download command ran.

Verify browser external HTTP/HTTPS request attempts are rejected by the private
interception layer even though Docker networking is already none.

---

## 8. Cleanup Proof

After each command:

```text
owned container absent
run-unique image tag removed
unrelated/pre-existing Docker images untouched
owned host-run-root removed
no global Docker prune performed
```

A cleanup failure means Task 2 certification fails even when rendering/browser
work succeeded, according to canonical primary/secondary precedence.

---

## 9. Repository Regression Gates

After live Docker validation run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm security:secrets
```

Run the canonical Scene Renderer visual regression suite.

Run Task 2 focused tests.

Run:

```text
git diff --check
```

Dependency audit must remain clean.

---

## 10. Scope Audit

Verify NO Task 3/4/5 scope appeared:

```text
no final profiles.json
no canonical resources
no exact-six fixture registry/content
no golden PNGs
no Golden Manifest
no validate/update/inspect host orchestration
no production render pipeline
no database/migrations
```

---

## Certification Decision

Task 2 may be certified COMPLETE only if ALL are true:

```text
[ ] Docker/buildx actually available
[ ] base-image preflight passed live
[ ] derived image built live
[ ] mandatory prepare smoke passed live
[ ] Chromium launched live
[ ] Browser Bridge discovered live
[ ] runtime isolation verified live
[ ] stdout-only profile probe passed live
[ ] live environment attestation validated
[ ] cleanup verified live
[ ] Task 2 focused tests pass
[ ] repository gates pass
[ ] scope audit clean
```

Otherwise:

```text
Task 2 — INCOMPLETE / LIVE CERTIFICATION PENDING
Do not start Task 3.
```

---

# Completion Report

Report exactly:

## Environment

## Git Baseline

## Base Image Preflight

Include expected and observed:

```text
index reference
linux/amd64 image/config ID
Os
Architecture
```

## Prepare Smoke

## Profile Probe

Do not expose unnecessary absolute host paths.

## Runtime Isolation

## Browser Environment

## Cleanup Verification

## Task 2 Tests

## Repository Gates

## Scope Audit

## Files Changed During Certification

Expected:

```text
None
```

If non-none, explain each change and why live validation required it.

## Certification Decision

Successful:

```text
Phase 5 Task 2 — COMPLETE AND LIVE-CERTIFIED
Task 3 may be prepared, subject to completion-report review.
```

Unsuccessful:

```text
Phase 5 Task 2 — INCOMPLETE
Do not start Task 3.
```

## Final Decision

Successful:

**Phase 5 Task 2 live Docker certification passed. Review this report before starting Task 3.**

Unsuccessful:

**Phase 5 Task 2 live Docker certification did not pass. Do not start Task 3.**

# Codex Task — Phase 5 Pre-Implementation Final Contract Fix
## Resolve H1–H2 and M1–M3 Without Changing the Architecture

Latest independent review result:

```text
Blocker: 0
High:    2
Medium:  3
Low:     0
```

Implementation gate remains:

```text
CLOSED
```

The Phase 5 architecture is now stable.

DO NOT redesign it.

This task resolves ONLY the five remaining implementation-significant
ambiguities:

```text
H1 — command-context membership
H2 — base-image preflight identity
M1 — runtime user / UID-GID
M2 — build-context file/directory exact-set
M3 — transfer file sorting comparator
```

This is DOCUMENTATION ONLY.

Do NOT implement Task 2.

Do NOT modify:

```text
production source
tests
scripts
Dockerfile
source-files.json
environment-bootstrap.json
fixtures
resources
goldens
profile/resource/golden/fixture manifests
.gitignore
package manifests
pnpm-lock.yaml
CI workflows
database
migrations
```

After this task, re-run the independent Phase 5 documentation review from the
beginning.

Implementation opens only at:

```text
Blocker: 0
High:    0
Medium:  0
Low:     0
```

---

# 1. Primary-Source Verification

Verify these official/current sources before editing:

```text
Docker image pull:
https://docs.docker.com/reference/cli/docker/image/pull/

Docker image inspect:
https://docs.docker.com/reference/cli/docker/image/inspect/

Docker buildx imagetools inspect:
https://docs.docker.com/reference/cli/docker/buildx/imagetools/inspect/

Docker image list / image IDs:
https://docs.docker.com/reference/cli/docker/image/ls/

Playwright Docker:
https://playwright.dev/docs/docker

Microsoft Artifact Registry Playwright:
https://mcr.microsoft.com/en-us/product/playwright
```

Record in the completion report that the following were verified:

```text
- docker image pull supports --platform.
- docker image inspect supports Os / Architecture and image ID.
- image IDs are content-addressed local image identities.
- a multi-platform index digest and the platform-specific image/config ID are
  different identities and must not be conflated.
- Playwright's official image runs browsers as root by default.
- root is documented as acceptable for trusted test code; Chromium sandbox is
  disabled in that mode.
```

---

# 2. Fixed Phase 5 V1 Base Identity

Retain the already-frozen values:

```text
Playwright package:
1.63.0

Repository:
mcr.microsoft.com/playwright

Tag:
v1.63.0-noble

OCI index digest:
sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27

Immutable index reference:
mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27

Target platform:
linux/amd64

Raster contract:
pw-1.63.0-noble-amd64-v1
```

Also freeze the MCR-published Linux/amd64 CONFIG digest:

```text
expectedLinuxAmd64ImageId =
sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7
```

This is the expected local Docker image ID/config identity for the frozen
linux/amd64 platform member.

Task 2 MUST NOT choose or discover a different expected identity.

---

# H1 — ONE COMMAND-CONTEXT MATRIX

# 3. Environment Bootstrap Is Common To All Five Contexts

Freeze:

```text
test/image-output-validation/environment-bootstrap.json
```

as a COMMON build-context input for:

```text
prepare
profile-probe
validate
update
inspect
```

There is no command where the bootstrap is omitted.

This resolves the architecture/plan contradiction.

---

# 4. Exact Command Context Matrix

The ACTIVE normative architecture and Phase 5 plan MUST contain the same single
matrix:

| Input | prepare | profile-probe | validate | update | inspect |
|---|---:|---:|---:|---:|---:|
| source/tooling allowlist | yes | yes | yes | yes | yes |
| Environment Bootstrap V1 | yes | yes | yes | yes | yes |
| profiles.json | no | no | yes | yes | yes |
| resource manifest + referenced resources/licenses | no | no | yes | yes | yes |
| fixture registry + referenced template/runtime files | no | no | yes | yes | yes |
| active-profile golden manifest + expected PNGs | no | no | yes | no | yes |

No additional command-dependent validation input exists in Phase 5 V1.

---

# 5. Prepare / Probe Terminology

Canonical wording:

```text
prepare:
  additional validation input beyond the common bootstrap = none

profile-probe:
  additional validation input beyond the common bootstrap = none
```

Do NOT write:

```text
bootstrap exists only for prepare/probe
prepare has no bootstrap
probe has no bootstrap
```

anywhere in active authority.

---

# 6. Build Context Manifest Binding

Every command's:

```text
ImageValidationBuildContextManifestV1
```

contains the same:

```text
environmentBootstrapSha256
```

whose source file is physically present in that command's sanitized build
context.

No manifest hash may bind a file that is absent from the context.

---

# H2 — EXACT BASE-IMAGE PREFLIGHT

# 7. Distinguish Three Identities

The active V1 MUST explicitly distinguish:

```text
A. OCI index digest
B. linux/amd64 platform member
C. linux/amd64 image/config ID
```

For V1:

```text
index digest:
sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27

linux/amd64 expected local image/config ID:
sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7
```

Do NOT call these two digests interchangeable.

---

# 8. RepoDigests Is NOT The Correctness Authority

Freeze this explicitly:

```text
Docker `.RepoDigests` is diagnostic-only for Phase 5 V1.
```

Reason:

```text
multi-platform pulls may expose index or platform-child digest representations
depending on Docker/store behavior; Phase 5 does not use RepoDigests as its
identity gate.
```

Therefore the correctness proof is based on:

```text
exact immutable pull reference
+
explicit platform selection
+
expected local image/config ID
+
Os/Architecture
```

Do NOT add a hard requirement that `.RepoDigests` must equal one particular
string.

---

# 9. Exact Pull

Before derived-image build, host executes semantically:

```text
docker
image
pull
--platform=linux/amd64
mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27
```

No mutable tag-only pull.

No omitted platform.

---

# 10. Pull Failure

Failure to pull the exact index/platform pair:

```text
unsupported_environment
stage = base_image
```

Add closed stage:

```text
base_image
```

to the active matrix/union.

Do not fall back to another tag/version/platform.

---

# 11. Exact Local Inspect By Expected Image ID

After pull:

```text
docker
image
inspect
sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7
```

Parse the returned JSON object.

Require EXACT:

```text
.Id
==
sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7

.Os
==
"linux"

.Architecture
==
"amd64"
```

Any mismatch/missing object:

```text
unsupported_environment
stage = base_image
```

---

# 12. Reference-To-ID Resolution Check

Also execute semantically:

```text
docker
image
inspect
--platform=linux/amd64
mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27
```

Require the selected object's:

```text
.Id
==
expectedLinuxAmd64ImageId

.Os == "linux"
.Architecture == "amd64"
```

If the installed Docker API/CLI does not support platform-specific image
inspect required by this V1 contract:

```text
unsupported_environment
stage = base_image
```

Do NOT silently weaken the proof.

---

# 13. Already-Present Wrong Platform / Wrong Object

If an object exists locally under related Playwright names but:

```text
.Id differs
or
Os differs
or
Architecture differs
```

it is NOT accepted.

The exact pull is still performed.

After pull the exact Section 11–12 proof MUST pass.

If not:

```text
unsupported_environment / base_image
```

No tag cleanup of unrelated pre-existing Playwright images.

---

# 14. Docker Build FROM

The derived Dockerfile's authoritative base is STILL the immutable INDEX
reference:

```text
mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27
```

and the build is STILL:

```text
--platform=linux/amd64
```

Task 2 does NOT replace `FROM` with the config/image ID.

The config digest is the local platform-member identity check.

---

# 15. Base Identity Failure Matrix

Use exactly:

| Operation | Code | Stage |
|---|---|---|
| exact platform pull fails | `unsupported_environment` | `base_image` |
| expected config/image ID absent after pull | `unsupported_environment` | `base_image` |
| expected object `.Id` mismatch | `unsupported_environment` | `base_image` |
| expected object `.Os != linux` | `unsupported_environment` | `base_image` |
| expected object `.Architecture != amd64` | `unsupported_environment` | `base_image` |
| immutable index ref does not resolve to expected ID for linux/amd64 | `unsupported_environment` | `base_image` |

No overlapping generic image-install row.

---

# M1 — RUNTIME USER IS ROOT IN V1

# 16. Freeze Runtime User

Phase 5 V1 uses the official Playwright image's default browser user:

```text
root
UID = 0
GID = 0
```

This is intentional.

Reason:

```text
Phase 5 visits only the trusted validation route inside a network-none local/test
container.

Playwright documents root as acceptable for trusted test code.

Chromium sandbox remains disabled under root.
```

---

# 17. Dockerfile / docker run User Rules

Derived Dockerfile MUST NOT introduce:

```dockerfile
USER pwuser
USER 1000
```

or another runtime user.

`docker run` MUST NOT pass:

```text
--user
-u
```

Runtime therefore inherits:

```text
UID 0 / GID 0
```

from the pinned official image.

---

# 18. Runtime Identity Verification

At entrypoint startup BEFORE creating `/tmp/home`:

```text
process.getuid() === 0
process.getgid() === 0
```

where these Node APIs are available on Linux.

Otherwise:

```text
unsupported_environment
stage = runtime_identity
```

Add closed stage:

```text
runtime_identity
```

to matrix/union.

---

# 19. `/tmp/home`

Entrypoint creates:

```text
/tmp/home
```

as:

```text
root:root
mode 0700
```

and verifies:

```text
directory
no symlink
realpath exact
uid = 0
gid = 0
mode owner rwx only
```

Failure maps according to the existing host/runtime filesystem policy, with
stage:

```text
prepared_runtime
```

or exact existing runtime filesystem stage if already frozen.

Do not invent a pwuser ownership branch.

---

# 20. Chromium Sandbox

Retain:

```text
chromiumSandbox: false
```

in the exact Playwright launch contract.

Do NOT add seccomp/pwuser sandboxing in Phase 5 V1.

That would change the raster environment and requires a future reviewed profile
version.

---

# M2 — BUILD CONTEXT FILE SET AND DIRECTORY SET

# 21. Separate Files From Directories

Define:

```text
contextFileSet
contextDirectorySet
```

as two different sets.

Do NOT call both of them `entries`.

---

# 22. Context File Set

Exact:

```text
contextFileSet =
{
  __phase5/build-context.json
}
UNION
ImageValidationBuildContextManifestV1.files[].path
```

Every element MUST be:

```text
regular file
```

No directory appears in `files[]`.

No symlink/reparse/non-regular object.

---

# 23. Context Directory Set

Derive deterministically:

```text
contextDirectorySet =
{
  "."
}
UNION
every strict parent directory of every contextFileSet path
```

Example:

```text
file:
apps/web/app/layout.tsx

implies:
.
apps
apps/web
apps/web/app
```

Directory paths use normalized POSIX separators.

---

# 24. No Extra / Empty Directories

Final sanitized context MUST contain:

```text
exactly contextFileSet regular files
+
exactly contextDirectorySet directories
```

No other filesystem object.

Therefore:

```text
unreferenced empty directory = forbidden
extra directory = forbidden
extra file = forbidden
```

---

# 25. Enumeration Verification

Host recursively enumerates the sanitized context WITHOUT following links.

It creates two observed sets:

```text
observedFiles
observedDirectories
```

Require:

```text
observedFiles == contextFileSet
observedDirectories == contextDirectorySet
```

using exact normalized POSIX relative paths.

Mismatch:

```text
filesystem_write_failure
stage = build_context
```

before Docker is invoked.

---

# 26. Directory Permissions

Retain semantic mode normalization:

```text
POSIX:
  files 0644
  directories 0755

Windows:
  mode not part of buildContext hash
  Linux build normalizes copied tree before use
```

No directory metadata is added to `files[]`.

---

# M3 — ONE CANONICAL PATH SORT COMPARATOR

# 27. Comparator

Every canonical ordered path list in Phase 5 V1 uses:

```text
ascending Unicode code-unit order over normalized POSIX path strings
```

This includes at minimum:

```text
Build Context Manifest files
Repository Source Identity files
Resource Manifest resources where path ordering applies
Fixture Registry fixtures
Golden Manifest entries where path tie-breaker applies
Update Transfer files
Inspect Transfer files
Inspect mismatch summaries where fixture/path sorting applies
```

---

# 28. No Locale / Native Sort

Forbidden:

```text
localeCompare()
Intl.Collator
OS filename order
filesystem enumeration order
case-insensitive Windows ordering
culture-sensitive sorting
```

Canonical strings are compared exactly.

---

# 29. Reference Comparator

Freeze conceptual comparator:

```ts
function compareCanonicalPathV1(
  a: string,
  b: string
): -1 | 0 | 1 {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}
```

Inputs MUST already be normalized valid POSIX relative path strings.

Do NOT lowercase/casefold/Unicode-normalize before comparison.

---

# 30. Transfer Files Ordering

For:

```text
ImageValidationUpdateTransferResultV1.files
ImageValidationInspectTransferResultV3.files
```

sort exactly by:

```text
relativePath using compareCanonicalPathV1
```

Host requires the committed/staged array is already in this order.

Host MUST NOT silently sort malformed input before validation.

Unsorted transfer:

```text
filesystem_write_failure
stage = host_writeback
```

before destination mutation.

---

# 31. Cross-Document Synchronization

Update BOTH:

```text
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
```

so the command context matrix is identical.

Update review checklist for all five findings.

Update CURRENT_STATE to:

```text
Phase 5 — Documentation / Planning

Pre-implementation final contract fix applied.

Implementation gate remains CLOSED.

Next:
independent documentation review from the beginning.
```

Do NOT mark findings independently closed.

---

# 32. Remove Stale Active Text

Search active normative V1 and remove/rewrite any statement implying:

```text
environment bootstrap only prepare/probe
validate/update/inspect do not contain bootstrap
RepoDigests is authoritative identity proof
runtime user is unspecified
pwuser may be chosen by Task 2
directories and files use one exact-set variable
"sorted ascending" without comparator
locale-aware sorting allowed
```

Historical/non-normative text may remain only if clearly marked.

---

# 33. Failure Union / Matrix Sync

Add:

```text
base_image
runtime_identity
```

to the closed stage union and exhaustive matrix.

Ensure:

```text
set(matrix.stage)
==
ImageValidationFailureStageV1
```

after edits.

No duplicate conditions.

No orphan stage.

---

# 34. Independent Self-Audit

Before completion answer YES:

```text
A. Is Environment Bootstrap physically present in all five contexts?
B. Are architecture and plan matrices identical?
C. Is the OCI index digest distinct from the expected amd64 image/config ID?
D. Is the exact pull command fixed?
E. Is the exact expected amd64 image ID fixed?
F. Are Os and Architecture exact?
G. Is RepoDigests explicitly non-authoritative?
H. Can Task 2 perform base preflight without designing a digest relationship?
I. Is runtime user exactly root / 0:0?
J. Is docker run --user forbidden?
K. Is /tmp/home ownership exact?
L. Are context files and context directories separate sets?
M. Are extra/empty directories forbidden?
N. Is the path comparator exact and platform-independent?
O. Are update/inspect transfer arrays ordered by that exact comparator?
P. Can Task 2 now implement all five reviewed areas without making a new
   implementation-significant choice?
```

Any NO/unresolved:

```text
task incomplete
```

---

# Completion Gate

Complete only if:

```text
[ ] H1 command context closed
[ ] H2 base image preflight closed
[ ] M1 runtime user closed
[ ] M2 context exact-set closed
[ ] M3 transfer ordering closed
[ ] bootstrap included all five contexts
[ ] matrices synchronized
[ ] exact index digest retained
[ ] exact amd64 image/config ID pinned
[ ] exact docker pull --platform command frozen
[ ] exact image inspect proof frozen
[ ] RepoDigests non-authoritative rule explicit
[ ] base_image failure stage exact
[ ] root UID/GID exact
[ ] no --user override
[ ] chromiumSandbox false retained
[ ] /tmp/home root ownership exact
[ ] contextFileSet exact
[ ] contextDirectorySet exact
[ ] no extra directories
[ ] observed set comparison exact
[ ] Unicode code-unit comparator exact
[ ] no localeCompare
[ ] transfer array ordering exact
[ ] failure matrix/union symmetric
[ ] A–P all YES
[ ] implementation gate CLOSED
[ ] no implementation files changed
[ ] docs gates pass
```

---

# Documentation Gates

Run:

```text
pnpm format:check
pnpm lint
pnpm security:secrets
pnpm typecheck
pnpm test
pnpm build
pnpm test:visual
docs/index AVAILABLE-target consistency
local documentation-link consistency
git diff --check
```

If a repository-native gate cannot run because dependencies are unavailable,
report that limitation exactly; do not install unrelated dependencies in this
documentation task.

---

# Completion Report

Report EXACTLY:

## Documents Changed

## Incoming Findings

```text
Blocker: 0
High: 2
Medium: 3
Low: 0
```

## Primary-Source Verification

Report Docker pull/inspect and Playwright root-user facts.

## H1 — Command Context Matrix

## H2 — Base Image Preflight

Report:
- index digest
- expected linux/amd64 image/config ID
- pull command
- inspect rules
- RepoDigests non-authoritative status

## M1 — Runtime User

## M2 — Build Context Files / Directories

## M3 — Canonical Transfer Ordering

## Failure Matrix / Stage Union

## Final Self-Audit A–P

## Code / Dependencies

State exactly:

```text
No production code, tests, scripts, Dockerfile, source-files manifest,
environment-bootstrap, fixtures, resources, goldens, profile/resource/golden/
fixture manifests, .gitignore, package manifests, lockfiles, CI workflows,
database or migrations were changed.
```

## Gates

## Implementation Gate

State exactly:

```text
CLOSED — independent documentation review must be re-run.
```

## Known Issues

For successful application:

```text
No known pre-implementation contract omission; independent review has not yet
re-certified Phase 5.
```

## Final Decision

Use exactly:

**Phase 5 pre-implementation final contract fix applied. Re-run the independent documentation review. Do not begin implementation.**

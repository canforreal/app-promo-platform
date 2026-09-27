# Codex Task — Phase 5 Root-Cause Final Stabilization
## Pin the Runtime Environment, Remove Unnecessary Tar Determinism, and Close the Remaining V1 Contract Gaps

Latest independent review:

```text
Blocker: 2
High:    4
Medium:  2
Low:     0
```

Implementation gate remains:

```text
CLOSED
```

This task is the FINAL documentation stabilization pass before another
independent review.

It MUST NOT create a new architecture generation.

It keeps the simplified:

```text
sanitized host build context
→ immutable derived validation image
→ runtime --network none
→ read-only runtime
→ localhost Next + Playwright browser
→ PNG validation
→ controlled host write-back
```

architecture.

The root cause of the remaining findings is now proven to be a combination of:

```text
1. the raster environment was never actually pinned to concrete Playwright
   package/image values;

2. the contract incorrectly treated inherited Playwright Docker ENV as if it
   could be replaced by a tiny "only these ENV values" list;

3. transport-level tar-byte determinism was being specified even though the
   authoritative semantic identity is already the Build Context Manifest;

4. a few command/lifecycle/transfer mappings still have local contradictions.
```

This task fixes those causes directly.

---

# 1. Task Type

DOCUMENTATION ONLY.

Do NOT begin Phase 5 implementation.

Do NOT modify:

```text
packages/*
apps/*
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

Only canonical documentation/task/status files may change.

After this task:

```text
docs/plans/PHASE_5_DOCUMENTATION_REVIEW.md
```

must be re-run independently from the beginning.

Implementation opens only at:

```text
Blocker: 0
High:    0
Medium:  0
Low:     0
```

---

# 2. Mandatory Primary-Source Verification

Before editing, verify current primary sources.

Required:

```text
Playwright releases:
https://github.com/microsoft/playwright/releases

Playwright Docker docs:
https://playwright.dev/docs/docker

Playwright v1.63.0 Noble Dockerfile:
https://raw.githubusercontent.com/microsoft/playwright/v1.63.0/utils/docker/Dockerfile.noble

Microsoft Artifact Registry — Playwright:
https://mcr.microsoft.com/en-us/product/playwright

Dockerfile ENV inheritance:
https://docs.docker.com/reference/dockerfile

Docker build context:
https://docs.docker.com/build/concepts/context/

Docker buildx:
https://docs.docker.com/reference/cli/docker/buildx/build/

Docker run:
https://docs.docker.com/reference/cli/docker/container/run/

Docker stop:
https://docs.docker.com/reference/cli/docker/container/stop/

Docker kill:
https://docs.docker.com/reference/cli/docker/container/kill/

Docker rm:
https://docs.docker.com/reference/cli/docker/container/rm/
```

Record in the completion report that these exact facts were verified:

```text
A. Playwright v1.63.0 is the current official release selected for Phase 5 V1.

B. Official image:
   mcr.microsoft.com/playwright:v1.63.0-noble

C. Microsoft Artifact Registry publishes the immutable v1.63.0 Noble OCI index
   digest:
   sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27

D. The exact immutable base reference is:
   mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27

E. `--platform=linux/amd64` selects the linux/amd64 member of that immutable
   index during the Phase 5 build.

F. The Playwright v1.63.0 Noble Dockerfile uses Node 24 and explicitly sets:
   LANG=C.UTF-8
   LC_ALL=C.UTF-8
   PLAYWRIGHT_BROWSERS_PATH=/ms-playwright

G. The official image contains browser binaries and OS dependencies but does
   not provide the project Playwright npm dependency.

H. The project Playwright version must match the image version.

I. Dockerfile ENV values inherited from a base image persist into derived
   images unless overridden.

J. A known real-world Playwright/Turborepo issue exists where strict ENV
   filtering prevented browser discovery when PLAYWRIGHT_BROWSERS_PATH was not
   preserved; this supports making that variable an explicit operational
   requirement.
```

Do NOT choose another Playwright release in Task 2.

A future Playwright upgrade requires:

```text
documentation amendment
independent review
new environment profile / goldens
```

---

# 3. Freeze Exact Phase 5 V1 Environment

The ACTIVE normative V1 contract MUST freeze these exact values:

```text
playwrightVersion =
"1.63.0"

playwrightImageTag =
"v1.63.0-noble"

playwrightImageDigest =
"sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27"

playwrightBaseImageReference =
"mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27"

targetPlatform =
"linux/amd64"

rasterContractId =
"pw-1.63.0-noble-amd64-v1"
```

Do NOT leave:

```text
<playwrightVersion>
<digest>
latest
current
matching version
exact version chosen by Task 2
```

as implementation decisions.

---

# 4. Environment Bootstrap V1 — Exact Literals

The future Task 2 file:

```text
test/image-output-validation/environment-bootstrap.json
```

must use exact V1 values equivalent to:

```json
{
  "version": 1,
  "platform": "linux",
  "arch": "x64",
  "linuxContainerImage": {
    "repository": "mcr.microsoft.com/playwright",
    "tag": "v1.63.0-noble",
    "digest": "sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27"
  },
  "playwrightVersion": "1.63.0",
  "locale": "en-US",
  "timezone": "UTC",
  "deviceScaleFactor": 1,
  "rasterContractId": "pw-1.63.0-noble-amd64-v1"
}
```

If the current active schema differs, update the schema to make these values
unambiguous.

No caller override.

---

# 5. Task 2 Dependency Pin

Task 2 is authorized to add exactly:

```text
playwright@1.63.0
```

as the approved direct root devDependency.

No caret.

No tilde.

No `latest`.

Do NOT add:

```text
@playwright/test
playwright-core directly
puppeteer
sharp
canvas
```

unless a later reviewed contract explicitly requires one.

The official image browsers are used.

Task 2 MUST NOT run:

```text
playwright install
playwright install chromium
```

inside this official-image model.

---

# 6. Root Cause: Base Image ENV Must Be Preserved

The previous phrase:

```text
"the derived image/runtime contains only these environment variables"
```

is INVALID and MUST be removed.

The official Playwright base image contains operational ENV needed for its
browser installation.

The active V1 contract must distinguish:

```text
A. base operational ENV
B. Phase 5 semantic ENV
C. Docker/runtime incidental ENV
D. explicitly sanitized child-process ENV
```

---

# 7. Required Base Operational ENV

The derived image MUST preserve and verify:

```text
LANG=C.UTF-8
LC_ALL=C.UTF-8
PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
```

These values are explicit in the pinned v1.63.0 Noble Dockerfile.

The derived Dockerfile MAY restate them explicitly to make the Phase 5 contract
self-contained.

If runtime sees another value:

```text
unsupported_environment
stage = prepared_runtime
```

before Next/browser work.

---

# 8. PATH Policy

Do NOT invent `baseImageCanonicalPath`.

Do NOT hard-code a guessed Ubuntu PATH into the raster profile.

Because the base image is immutable by digest:

```text
runtimeBasePath = process.env.PATH
```

is treated as base operational configuration.

Entrypoint requires:

```text
typeof runtimeBasePath === "string"
runtimeBasePath.length > 0
no NUL
```

It is used unchanged as the `PATH` value in explicitly constructed Next and
browser child environments.

It is NOT a user/caller value.

It is pinned indirectly by the immutable base image.

No `baseImageCanonicalPath` term may remain active.

---

# 9. Runtime Entrypoint Environment

The entrypoint process may contain Docker/base-image incidental variables such
as:

```text
HOSTNAME
```

These are NOT semantic Phase 5 inputs.

The contract MUST NOT claim that the entrypoint environment contains only a
small exact key set.

Instead:

```text
entrypoint process environment:
  may contain Docker/base operational variables

child process environments:
  are explicitly constructed allowlists
```

No raster/fixture logic may read incidental environment keys.

---

# 10. `/tmp/home` Ownership

Runtime begins with the already-frozen `/tmp` tmpfs.

Before Next or Chromium:

```text
/tmp/home
```

MUST NOT exist.

Entrypoint creates it:

```text
directory
mode 0700
owned by the runtime user
```

Then verifies:

```text
directory
not symlink
realpath remains /tmp/home
```

Failure:

```text
filesystem_path_failure
stage = prepared_runtime
```

No persistent HOME directory is required.

---

# 11. Next Child ENV — Exact Allowlist

Next is still launched directly with:

```text
process.execPath
```

and the exact locked Next CLI path.

Next child env is constructed ONLY from:

```text
PATH = runtimeBasePath
HOME = "/tmp/home"
TMPDIR = "/tmp"

LANG = "C.UTF-8"
LC_ALL = "C.UTF-8"

NODE_ENV = "production"
NEXT_TELEMETRY_DISABLED = "1"
APP_PROMO_IMAGE_VALIDATION_BUILD = "1"

TZ = "UTC"
CI = "1"

PORT = "43175"
HOSTNAME = "127.0.0.1"
```

Do NOT include:

```text
PLAYWRIGHT_BROWSERS_PATH
PNPM_*
npm_*
npm_config_*
NODE_OPTIONS
proxy variables
NEXT_PUBLIC_*
other NEXT_*
other APP_*
Docker HOSTNAME
```

Next does not need Playwright browser discovery.

---

# 12. Playwright Controller Process Requirement

The runtime entrypoint itself runs the Playwright Node package and therefore
MUST have:

```text
PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
```

before:

```text
chromium.executablePath()
chromium.launch()
```

This is NOT passed as a user-configurable value.

The v1.63.0 package/image pair is exact.

---

# 13. Chromium Child ENV

Pass an explicit Playwright `launch({ env })` object.

Exact semantic keys:

```text
PATH = runtimeBasePath
HOME = "/tmp/home"
TMPDIR = "/tmp"
LANG = "C.UTF-8"
LC_ALL = "C.UTF-8"
TZ = "UTC"
```

Do NOT pass:

```text
PLAYWRIGHT_BROWSERS_PATH
NODE_ENV
NEXT_*
APP_*
CI
HOSTNAME
proxy variables
```

`PLAYWRIGHT_BROWSERS_PATH` is consumed by the Playwright Node process to locate
the executable before launch; it is not a browser-child semantic environment
input.

---

# 14. Remove Tar Byte Determinism As An Authority

The exact-byte POSIX-ustar contract is a SELF-INFLICTED source of unnecessary
complexity.

It is NOT needed for pixel correctness.

The authoritative command input identity is already:

```text
Build Context Manifest V1
+
raw SHA-256 of every approved input file
```

Therefore active V1 MUST stop claiming:

```text
"canonical tar bytes"
"tar bytes are deterministic authority"
"two zero blocks are part of buildContext identity"
```

---

# 15. Use Sanitized Directory Build Context

Host creates:

```text
<host-run-root>/context/
```

This directory contains EXACTLY:

```text
build-context manifest
source identity control file
approved source/tooling files
command-specific validation files
Validation.Dockerfile
```

No other entry.

The builder is invoked with:

```text
docker buildx build
...
<host-run-root>/context
```

NOT stdin tar.

The REAL repository directory is still never passed to Docker.

---

# 16. Sanitized Context Creation

Host:

1. creates run-owned context root,
2. safe-reads every approved original source file,
3. exclusive-creates exact destination,
4. writes exact bytes,
5. re-reads and verifies SHA/length,
6. enumerates final context,
7. requires exact equality with Build Context Manifest + fixed manifest file,
8. only then invokes Docker.

No symlink/reparse/non-regular entry.

---

# 17. Context File Modes

Semantic V1 source inputs MUST NOT depend on host executable bits.

On POSIX host:

```text
all context regular files → chmod 0644
all context directories → chmod 0755
```

On Windows:

```text
Docker context file mode is NOT part of buildContextSha256
```

Inside the derived Linux build, immediately after `COPY` and BEFORE source use,
a networkless normalization step sets:

```text
source/tooling regular files = 0644
directories = 0755
```

Scripts are invoked explicitly:

```text
node script.mjs
```

not through executable bit.

Therefore:

```text
same path + same bytes
→ same semantic Build Context identity
```

regardless of host executable flags.

No tar serialization contract is needed.

---

# 18. Build Context Hash Meaning

`buildContextSha256` hashes the canonical Build Context Manifest DATA.

It does NOT hash:

```text
host directory metadata
mtime
file mode
Docker transport bytes
Docker cache state
```

Those are not raster-profile inputs.

Retain exact manifest path/file hashes.

---

# 19. Inspect Artifact Cardinality — One Rule

The active contract MUST state EXACTLY:

For EVERY successfully compared tuple:

```text
actual PNG
expected PNG
diagnostic JSON
```

are produced.

For a tuple with:

```text
pixel_mismatch
```

ALSO produce:

```text
diff PNG
```

Therefore:

```text
match tuple    → exactly 3 artifact files
mismatch tuple → exactly 4 artifact files
```

Remove every statement that requires diff PNG for a matching tuple.

---

# 20. Diagnostic JSON V2

Supersede V1 if necessary so diff absence is explicit.

Freeze:

```ts
interface ImageValidationInspectDiagnosticV2 {
  readonly schemaVersion: 2;

  readonly profileId: string;
  readonly profileFingerprintSha256: string;

  readonly fixtureId: string;
  readonly timeMs: number;

  readonly width: number;
  readonly height: number;

  readonly outcome:
    | "match"
    | "pixel_mismatch";

  readonly mismatchPixelCount: number;

  readonly actualSha256: string;
  readonly expectedSha256: string;

  readonly diffSha256: string | null;
}
```

Invariants:

```text
match:
  mismatchPixelCount = 0
  diffSha256 = null

pixel_mismatch:
  mismatchPixelCount >= 1
  diffSha256 = lowercase SHA-256 of raw diff PNG bytes
```

---

# 21. Inspect Exact File Set

For every tuple:

```text
artifacts/<profileId>/<fixtureId>--t<timeMs>.actual.png
artifacts/<profileId>/<fixtureId>--t<timeMs>.expected.png
artifacts/<profileId>/<fixtureId>--t<timeMs>.json
```

Additionally for mismatch only:

```text
artifacts/<profileId>/<fixtureId>--t<timeMs>.diff.png
```

Inspect Result V3 `files[]` MUST equal EXACTLY the union of these conditional
sets.

No optional unexplained artifact.

---

# 22. Prepare Smoke Cleanup Order

The mandatory prepare smoke canonical order is corrected to:

```text
1. host verifies derived image
2. run owned container
3. runtime verifies baked control files
4. create /tmp/home
5. start Next
6. readiness
7. launch Chromium
8. create context
9. install interception
10. create page
11. navigate validation route
12. verify Browser Bridge version/execute
13. initialize NO fixture
14. stop issuing browser work
15. verify tracked async-operation count = 0
16. verify expected resource-finalizer count = 0
17. quiescence reached
18. close page
19. close context
20. close browser
21. stop Next
22. runtime exit 0
23. host verified container cleanup
24. host run-tag cleanup
25. host run-root cleanup
```

Thus successful page close never precedes quiescence.

---

# 23. General Successful Browser Cleanup Order

Retain one universal rule:

```text
stop new commands
→ controller dispose if created
→ wait resource quiescence
→ page close
→ context close
→ browser close
→ server stop
```

Prepare has no controller/resources, so quiescence is trivially:

```text
zero tracked operations
zero transferred resource finalizers
```

before page close.

---

# 24. Host Cleanup Constants

Freeze:

```text
CONTAINER_STOP_TIMEOUT_SECONDS = 5

CONTAINER_STATE_POLL_INTERVAL_MS = 100

CONTAINER_STATE_POLL_TIMEOUT_MS = 5_000

HOST_RUN_ROOT_CLEANUP_TIMEOUT_MS = 5_000
```

Retain existing:

```text
CLOSE_STEP_TIMEOUT_MS
```

only where not overlapping these exact host cleanup operations.

No vague:

```text
bounded inspect/wait
```

may remain.

---

# 25. Container Cleanup State Machine

Only after exact ownership proof.

Normal exited container:

```text
inspect
→ require Running=false
→ docker container rm <cid>
→ poll inspect every 100ms
→ must become not-found within 5s
```

Timeout/cancel:

```text
docker container stop --time 5 <cid>
→ poll state

if still Running after stop returns:
  docker container kill <cid>
  → poll until stopped/not-found up to 5s

if stopped and still present:
  docker container rm <cid>
  → poll until not-found up to 5s
```

Any host Docker command invocation is bounded by the existing command-level
process timeout policy.

No global prune.

---

# 26. Run-Unique Image Tag Cleanup

After container is confirmed absent:

```text
inspect runUniqueTag
→ require .Id == derivedImageId
→ docker image rm <runUniqueTag>
```

No force.

No image-ID removal.

Other tags/images untouched.

---

# 27. Host Run-Root Cleanup

Only after:

```text
container cleanup attempted
run-tag cleanup attempted
host writeback/rollback completed if applicable
```

revalidate:

```text
hostRunBase realpath
hostRunRoot lexical containment
runRoot name == runId
lstat runRoot
runRoot is a directory
runRoot is not symlink/reparse redirection
realpath(runRoot) == expected owned run root
```

Then remove ONLY:

```text
hostRunRoot
```

recursively.

No parent cleanup except:

```text
hostRunBase may remain permanently empty
```

Do NOT remove `os.tmpdir()` or hostRunBase as part of ordinary runs.

---

# 28. Run-Root Cleanup Failure Precedence

If no primary failure exists:

```text
run-root deletion failure
→ cleanup_failure
  stage = host_run_root
```

If a primary failure already exists:

```text
primary remains
run-root cleanup failure is secondary sanitized diagnostic
```

Add stage:

```text
host_run_root
```

to the active closed stage union/matrix.

---

# 29. Profile-Probe Executable Failure — One Owner

Remove overlap.

For command:

```text
profile-probe
```

ALL of these belong to ONE row:

```text
chromium.executablePath() throws
returned path empty/invalid
path missing
path not a regular file
path unreadable
raw executable SHA read fails
```

Primary:

```text
browser_installation_failure
stage = profile_probe
```

Do NOT additionally map them through generic:

```text
filesystem_read_failure
browser_installation
```

rows.

---

# 30. Prepare / Normal Browser Executable Failure

For:

```text
prepare
validate
update
inspect
```

the equivalent browser-executable installation verification failures map:

```text
browser_installation_failure
stage = browser_installation
```

The generic filesystem-read row explicitly EXCLUDES:

```text
Playwright browser executable verification
```

Thus conditions are disjoint.

---

# 31. Profile-Probe Browser Version Failure

After successful executable verification:

```text
browser launch failure
→ browser_launch_failure / profile_probe

browser.version() missing/invalid/mismatch
→ unsupported_environment / profile_probe
```

No generic overlap.

---

# 32. Exact Update Host Path Mapping

Container staged update payload prefix:

```text
payload/goldens/<profileId>/
```

maps EXACTLY to:

```text
<canonicalRepoRoot>/test/image-output-validation/goldens/<profileId>/
```

Mapping algorithm:

1. transfer exact-set validation succeeds,
2. strip literal leading:
   ```text
   "goldens/"
   ```
3. remaining safe relative path MUST start:
   ```text
   <activeProfileId>/
   ```
4. join ONLY under:
   ```text
   test/image-output-validation/goldens/
   ```
5. run canonical host containment/final-leaf checks,
6. only then begin golden transaction.

No other update payload prefix is accepted.

No direct arbitrary destination path appears in transfer metadata.

---

# 33. Freeze Final Environment Profile Inputs

Final authoritative profile identity MUST include:

```text
playwrightVersion = "1.63.0"

linuxContainerImage:
  repository = "mcr.microsoft.com/playwright"
  tag = "v1.63.0-noble"
  digest =
  "sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27"

rasterContractId =
"pw-1.63.0-noble-amd64-v1"
```

plus already-frozen:

```text
chromiumExecutableSha256
chromiumVersion
nodeVersion
locale
timezone
deviceScaleFactor
resourceManifestSha256
fixtureRegistrySha256
osIdentity
```

This means the Task 2 implementation may NOT select environment versions.

---

# 34. `osIdentity`

The existing immutable OCI-derived Linux `osIdentity` rule remains.

Ensure the changed rasterContractId and exact base reference are reflected in
profile fingerprinting.

---

# 35. Build Network Rules Remain

Do NOT reopen the already-validated rule:

```text
exactly one dependency install RUN may use --network=default

all subsequent RUN instructions use --network=none
```

The base-image resolution/pull by Docker itself is outside application RUN
instructions.

---

# 36. Runtime Network Rules Remain

Do NOT reopen:

```text
docker run --network none
```

from runtime start.

Next and browser communicate over loopback only.

Browser interception remains defense-in-depth.

---

# 37. Historical Cleanup

Search the ACTIVE normative section for stale concepts and remove/rewrite:

```text
Playwright version selected by Task 2
Docker digest selected by Task 2
matching version placeholder
only these image ENV variables
baseImageCanonicalPath
canonical tar bytes
canonical ustar byte identity
diff for every inspect tuple
quiescence after page close
bounded inspect/wait
profile-probe executable filesystem_read_failure overlap
undefined update destination prefix
```

Historical appendix may mention prior models only as non-normative history.

---

# 38. Task Ownership

## Task 2

Owns implementation of the now-CONCRETE:

```text
playwright@1.63.0 root devDependency
exact v1.63.0 Noble base reference/digest
environment-bootstrap exact values
sanitized directory context
context permission normalization
base operational ENV verification
/tmp/home preparation
prepare cleanup order
host run-root cleanup state machine
profile-probe executable verification
```

Task 2 does NOT choose environment versions.

## Task 3

Uses exact probe attestation and final fixed raster environment.

No environment-selection decision.

## Task 4

Uses the conditional 3/4 inspect artifact contract and exact update
payload→repository mapping.

## Task 5

Adds regression/hardening tests for:

```text
exact Playwright pin
base ENV preservation
PLAYWRIGHT_BROWSERS_PATH
context secret isolation
host file-mode independence
inspect artifact cardinality
prepare quiescence order
cleanup timing
profile-probe mapping disjointness
update prefix mapping
```

---

# 39. Independent Review Checklist Update

The next review MUST explicitly verify:

```text
A. playwrightVersion is a literal exact value
B. base image tag/digest is a literal exact value
C. MCR digest matches the official published artifact
D. v1.63.0 Dockerfile operational ENV is preserved
E. PLAYWRIGHT_BROWSERS_PATH cannot be filtered out
F. no baseImageCanonicalPath ambiguity
G. build context identity is manifest-semantic, not tar-byte identity
H. no canonical tar-byte claim remains
I. match inspect tuple has exactly 3 files
J. mismatch tuple has exactly 4 files
K. prepare quiescence precedes page close
L. cleanup timeouts/polling are exact
M. host run-root failure precedence is exact
N. profile-probe executable row is condition-disjoint
O. update path mapping is exact
P. Task 2 chooses no environment version/digest
```

---

# 40. CURRENT_STATE

After successful documentation application:

```text
Phase 5 — Documentation / Planning

Root-cause environment pinning and contract simplification applied.

Implementation gate remains CLOSED.

Next action:
run PHASE_5_DOCUMENTATION_REVIEW.md from the beginning.
```

---

# 41. No Implementation Changes

Repeat:

```text
No production code, tests, scripts, Dockerfile, source-files manifest,
environment-bootstrap, fixtures, resources, goldens, profile/resource/golden/
fixture manifests, .gitignore, package manifests, lockfiles, CI workflows,
database or migrations are changed by this task.
```

---

# 42. Documentation Gates

Run:

```text
pnpm format:check
pnpm lint
pnpm security:secrets
docs/index AVAILABLE-target consistency
local documentation-link consistency
git diff --check
```

Run repository-native docs checks.

---

# 43. Final Root-Cause Audit

Answer YES to ALL:

```text
1. Is the Playwright package version already chosen?
2. Is the official Playwright image tag already chosen?
3. Is its immutable digest already chosen?
4. Is linux/amd64 already chosen?
5. Can Task 2 implement bootstrap without selecting any raster environment?
6. Are required inherited base ENV variables explicit?
7. Can Playwright always locate the official image browser?
8. Are Next/browser child env boundaries explicit?
9. Is `/tmp/home` creation owned exactly?
10. Is buildContext identity independent from tar/file-mode transport?
11. Is there no byte-level tar serialization contract left?
12. Is inspect match-vs-mismatch artifact count unambiguous?
13. Does prepare prove quiescence before page close?
14. Are container cleanup poll/timeout rules exact?
15. Is host run-root cleanup exact?
16. Are profile-probe executable errors owned by one matrix row?
17. Is update payload destination mapping exact?
18. Are all previous validated PNG/resource/golden/network rules preserved?
19. Does active normative V1 avoid implementation dependency on historical text?
20. Can Task 2 now be implemented without inventing a value or algorithm?
```

Any NO:

```text
task incomplete
```

---

# Completion Gate

Complete only if:

```text
[ ] exact playwright 1.63.0 pinned
[ ] exact MCR noble tag pinned
[ ] exact MCR immutable digest pinned
[ ] exact rasterContractId pinned
[ ] environment bootstrap literals pinned
[ ] root devDependency version authorized exactly
[ ] inherited LANG/LC_ALL preserved
[ ] inherited PLAYWRIGHT_BROWSERS_PATH preserved
[ ] PATH policy clarified
[ ] /tmp/home ownership exact
[ ] Next child env exact
[ ] browser child env exact
[ ] tar-byte determinism removed as authority
[ ] sanitized directory context exact
[ ] file-mode normalization exact
[ ] buildContext hash semantics exact
[ ] inspect 3/4 cardinality exact
[ ] Diagnostic JSON diffSha nullable/invariant exact
[ ] prepare cleanup order exact
[ ] container cleanup constants exact
[ ] run-root cleanup exact
[ ] cleanup precedence exact
[ ] profile-probe executable mapping disjoint
[ ] normal executable mapping disjoint
[ ] update destination mapping exact
[ ] stale environment placeholders removed
[ ] Task ownership synchronized
[ ] review checklist synchronized
[ ] 20/20 root-cause audit YES
[ ] implementation gate CLOSED
[ ] no implementation files changed
[ ] docs gates pass
```

---

# Completion Report

Report EXACTLY:

## Documents Changed

## Root Cause

Explain the concrete causes discovered:
- environment version/digest never pinned,
- inherited Playwright ENV contradicted the tiny env contract,
- unnecessary tar-byte determinism,
- remaining local lifecycle/mapping contradictions.

## Internet / Primary-Source Research

Report:
- Playwright v1.63.0 selection
- exact MCR tag/digest
- v1.63.0 Noble Dockerfile operational ENV
- Docker ENV inheritance
- Playwright Docker matching-version requirement
- PLAYWRIGHT_BROWSERS_PATH evidence

## Exact Environment Pin

Report exact version, tag, digest, reference and rasterContractId.

## Base Operational Environment

Report LANG, LC_ALL, PLAYWRIGHT_BROWSERS_PATH, PATH policy and `/tmp/home`.

## Build Context Simplification

Confirm sanitized directory context and removal of canonical tar-byte authority.

## Inspect Artifact Contract

Report 3 files for match, 4 for mismatch and Diagnostic JSON V2.

## Prepare Cleanup Ordering

## Host Container / Run-Root Cleanup

## Failure-Matrix Disambiguation

## Update Path Mapping

## Preserved Contracts

## Task Ownership

## Root-Cause Audit

Report 20/20 answers.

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
No known root-cause stabilization omission; independent review has not yet
re-certified Phase 5.
```

## Final Decision

Use exactly:

**Phase 5 root-cause final stabilization applied. Re-run the independent documentation review. Do not begin implementation.**

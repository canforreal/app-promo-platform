# Phase 5 Independent Documentation Review

## Status

COMPLETE — PRE-IMPLEMENTATION REVIEW PASSED; PHASE 5 SUBSEQUENTLY COMPLETE AND CLOSED

The independent source-of-truth review certified the self-contained normative V1 contract with
final unresolved counts `Blocker 0 / High 0 / Medium 0 / Low 0`. Task 2 subsequently passed prepare
and profile-probe in the user-host Windows PowerShell + Docker Desktop environment and is COMPLETE
AND LIVE-CERTIFIED. Tasks 3 and 4 subsequently completed their user-host live certification. Task 5
subsequently passed its final fail-fast user-host certification and hosted GitHub Actions run
`36426191848` on final implementation commit `eba3f5852aa34b4fe60f0db0649994ad9e061259`.
Task 5 is COMPLETE AND LIVE-CERTIFIED and Z2 is SATISFIED. The later post-implementation Task 6
independent A–AF audit passed at `Blocker 0 / High 0 / Medium 0 / Low 0`; Task 6 is COMPLETE and
Phase 5 is COMPLETE AND CLOSED. This closure result is distinct from the pre-implementation review
recorded by this document.

## 1. Purpose

Independently determine whether Phase 5 can be implemented without inventing product, rendering,
security, Docker, browser, filesystem, or CI semantics. Review the final repository state rather
than completion reports. Do not stop at the first finding.

## 2. Required sources

Read and compare:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `ARCHITECTURE.md`
5. `docs/product/PRODUCT_SPEC.md`
6. `docs/plans/PHASE_4_COMPLETION_AUDIT.md`
7. `docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md`
8. `docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md`
9. `docs/architecture/SCENE_ENGINE.md`
10. `docs/architecture/SCENE_RENDERER.md`
11. `docs/architecture/LIVE_PREVIEW.md`
12. `docs/architecture/PROVIDERS.md`
13. `docs/security/SECURITY.md`
14. actual public TypeScript exports/declarations, package manifests, lockfile, web route structure,
    tests/fixtures/assets, CI configuration, `.gitignore`, and repository scripts
15. official Docker and Playwright primary documentation cited by the canonical architecture

Task/remediation completion reports are not authority.

## 3. Independence and mutation rule

The completed review started from source of truth and did not assume any previous finding was
closed. It did not change production source, tests, fixtures, resources/goldens, scripts, Dockerfile,
manifests, `.gitignore`, package manifests, lockfile, CI, database, or migrations, and it did not
begin Task 2. Only already-canonical non-semantic documentation/link corrections were permitted; a
new decision required a dedicated remediation task and would have kept the gate closed.

## 4. Active review matrix

The review must explicitly verify every item below.

### Scope and lower-layer boundary

- Phase 4 is COMPLETE AND CLOSED and canonical order remains Live Preview → Phase 5 → Template
  Studio → Production Render Infrastructure.
- PNG-only local/test output, no product/public export API, no queue/worker/storage/credits/video.
- Exact logical dimensions, alpha preservation, explicit time, committed-frame proof, and existing
  public Engine/Renderer/Browser Live Preview contracts are sufficient.
- Phase 3 command-trace regression stays mandatory and no duplicate Canvas/render engine exists.

### Sanitized build context

- Docker builder never receives the real repository directory or an unapproved local file.
- `source-files.json` is exact/non-recursive and covers every required Task 2 source/tooling file,
  including `Validation.Dockerfile`; deny rules exclude `.git`, `.env*`, `.npmrc`, credentials,
  caches, host installs/builds, untracked/unlisted files, and unrelated workspace content.
- Command context sets for prepare/probe/validate/update/inspect are exact and dependency-safe.
- Environment Bootstrap V1 is physically present and hash-bound in all five command contexts; the
  architecture and phase-plan matrices are byte-for-byte semantically identical.
- Validate/inspect include exact expected active-profile goldens; update contains no old golden.
- Build Context Manifest V1 schema/hash/exact set and the sanitized `<host-run-root>/context/`
  directory algorithm are complete, implementable on supported hosts, and cannot hide extra,
  symlink, reparse, or non-regular entries.
- `contextFileSet` and its strictly derived `contextDirectorySet` are separate; observed sets must
  match exactly and extra/empty directories are rejected.
- Context identity is semantic path/length/raw-SHA data, not Docker transport bytes or host modes;
  POSIX host modes and the networkless Linux `0644`/`0755` normalization are exact.
- Build receives no secret/SSH/credential channel.

### Build, package manager, and browser image

- Bootstrap fixes Playwright `1.63.0`, tag `v1.63.0-noble`, the official immutable digest,
  `linux/amd64`, locale/timezone/DPR, and `pw-1.63.0-noble-amd64-v1` with no Task 2 choice.
- Base-image preflight distinguishes the immutable OCI index, frozen Linux/amd64 manifest, and
  frozen config digests. It performs the exact platform pull and then inspects the same compound
  immutable reference without the API-1.49-only platform flag. `.Id` must be in the closed
  `{index digest, manifest digest, config digest}` set, while `.Os` and `.Architecture` remain exact;
  `.RepoDigests` is explicitly diagnostic-only.
- `pnpm@11.19.0` Corepack activation/verification and frozen install are exact.
- Workspace build order and validation-flagged Next build are feasible from a clean checkout.
- Exact direct root dependency is `playwright@1.63.0` without range or browser download.
- Official-image browser binaries/system dependencies are used; no browser install/download runs.
- The sole build family is direct-argv `docker buildx build --platform=linux/amd64 --load`, with the
  exact Dockerfile path, sanitized directory context, run-unique tag, image labels, and
  `<host-run-root>/derived-image.id` iidfile.
- The derived image is present in the local image store; inspect proves exact ID, Linux/amd64, and
  labels. BuildKit cache is non-authoritative.
- Exactly one application `RUN` uses `--network=default` for dependency activation/install; every
  later `RUN` explicitly uses `--network=none`.
- Cleanup verifies then removes only the run-unique tag without force. It never removes by image ID
  or prunes shared Docker state.

### Immutable runtime

- Runtime launches only by derived image ID through the exact private entrypoint and workdir, with
  exact CID/name/runId/label/image ownership proof.
- Runtime identity is exactly root UID 0/GID 0, Dockerfile/launcher user overrides are forbidden,
  Chromium keeps `chromiumSandbox:false`, and `/tmp/home` is root:root mode `0700`.
- Run root, random ID, name, non-existing cidfile, ownership-before-mutation, exact 5-second stop,
  100 ms polling/5-second state deadlines, tag cleanup, exact owned-root removal/precedence, and
  not-found verification are complete; `--rm`/pattern/prune are absent.
- Final container Phase 5 labels equal the inherited image Phase 5 labels plus only `run-id` and
  `derived-image-id`; the host verifies Docker metadata and runtime never inspects labels.
- `--network none` exists from process start; only loopback supports in-container Next/Chromium.
- No bridge creation, disconnect handshake, acknowledgement, reconnect, or network cleanup remains
  active in any canonical source.
- `--read-only`, `/tmp` tmpfs, and `--shm-size=1gb` are exact and sufficient; `--ipc=host` and broad
  writable roots are absent.
- Runtime performs no install/build/Next build/browser install and mounts no source/bootstrap/
  profile/resource/fixture/golden/validation/repository/cache input.
- Prepare/profile-probe/validate have no output mount; profile-probe is stdout-only; update/inspect
  alone have the launcher-owned exchange.
- Pinned base operational `LANG`, `LC_ALL`, and `PLAYWRIGHT_BROWSERS_PATH` survive derivation;
  runtime `PATH`, `/tmp/home`, explicit Chromium and Next child allowlists, argv, fixed loopback port,
  route gate, and readiness bytes match the active authority.
- Next `16.3.5` and `bin.next="./dist/bin/next"` are verified, realpath-contained, and launched with
  `process.execPath`; runtime does not invoke pnpm or inherit `PNPM_*`/`npm_*` keys.
- Browser request interception remains defense-in-depth and external HTTP(S) fails canonically.
- Prepared Runtime V1 has one exact purpose; Prepared Metadata V3, `prepared.json`, server-env hash,
  `.next` tree hash, and pre/post mutation gate are not active requirements.

### Commands and profile bootstrap

- Every command is executable from a clean checkout and builds/cleans one command-specific image.
- Prepare proves only build/runtime compatibility, always performs the exact mandatory 25-step
  runtime/browser/bridge-discovery smoke, and consumes no final profile/resources/fixtures/goldens.
- Probe works before `profiles.json`, has no exchange mount or temporary transfer, writes no
  repository file, and emits exactly one canonical attestation JSON plus LF on stdout.
- Task 3 can create resources/fixtures/final profile from Task 2 probe without Task 4.
- Validate is truly read-only; update is independent of old golden input; inspect processes every
  canonical tuple.
- Profile identity, exact-one selection, executable SHA, `browser.version()`, resource/fixture
  bindings, and Linux OCI-only authoritative raster policy remain consistent.

### PNG/oracle/resources/lifecycle

- Canvas `toBlob("image/png")` ownership, signature, same-realm decode, intrinsic-size-before-draw,
  pre-encode-versus-decoded equality, alpha sentinels, and decoded golden RGBA order are exact.
- Validate/inspect carry exact committed expected PNG bytes through the comparison-discriminated
  bridge; expected-versus-actual RGBA compare and inspect diff PNG encoding occur in that realm,
  with no second Node pixel oracle and receipt `sceneGraphVersion` literal `"1.1"`.
- The exact six fixture matrix, resource/fixture schemas/hashes, font code-point coverage/fallback
  rejection, image/font/device mappings/wrappers, and finalizer ownership match actual contracts.
- Public adapter chain remains exactly
  `createDocumentCanvasEnvironmentV1 → createBrowserDisplayCanvasTargetV1 →`
  `createBrowserCanvasSurfaceFactoryV1 → createBrowserLivePreviewControllerV1`.
- Late `createImageBitmap`/`toBlob`/`arrayBuffer`, Task 4 finalizer acknowledgements, controller
  disposal, quiescence deadline, and successful page-close ordering are complete.

### Transfers, writer, security, and taxonomy

- Update Transfer Result V1, Diagnostic JSON V2, and Inspect Result V3 are fully defined in the
  active authority, including result/hash/payload bytes, exact-set verification, safe destinations,
  all tuples/three base artifacts/mismatch-only deterministic diff/all-mismatch/first-primary rules, and primary/
  secondary precedence.
- Update/Inspect `files[]` and every canonical path list use ascending Unicode code-unit comparison
  over normalized POSIX paths; locale, OS, and filesystem-enumeration ordering are forbidden.
- Repository Source Identity V1, Build Context Manifest V1, and Prepared Runtime V1 have exact paths,
  discriminated schemas, canonical byte algorithms, hash scopes, and producer/consumer checks.
- Every exact image label, inherited container label, the two container-only labels, command/subject
  matrix, ownership proof, and unknown-label rejection rule is present.
- Private Browser Bridge V1 defines the exact global, initialize/render/dispose and error unions,
  standard-base64 PNG/RGBA/resource byte transfer, receipts, request/generation validation,
  serialization, timeout/late-result cleanup, and stale-generation behavior.
- Inspect uses only the four frozen relative paths, hashes raw PNG bytes, maps payload to the fixed
  artifact root, and binds every outer transfer-file SHA to its diagnostic PNG SHA.
- Golden Manifest V1, active-profile-only root, first-golden transaction/rollback, orphan policy,
  final-leaf/reparse/volume checks, and Task 4 sole-writer boundary remain complete.
- Secret/private bytes, URLs, paths, commands, and stacks cannot enter diagnostics.
- One authoritative operation matrix covers every active operation exactly once; its code and stage
  sets equal the closed bridge unions, timeout ownership is unique, and no overlapping active
  failure table or obsolete `oci_network_lockdown` mapping remains.
- `base_image` and `runtime_identity` are present in both the closed stage union and exhaustive
  matrix with no orphan or overlapping owner.
- Task 2–5 ownership and dependencies are exact, with no circular prerequisite.
- CI uses the same sanitized-build/derived-image launcher; dependency/public-export/import/secret
  and lower-layer regression gates remain specified.

### Mandatory root-cause final-stabilization self-audit

Answer all sixteen with evidence:

```text
A. Is `playwrightVersion` literal `1.63.0`?
B. Are the Noble tag and immutable MCR digest literal exact values?
C. Does primary-source evidence confirm the published digest and `linux/amd64` selection?
D. Are the v1.63.0 base operational `LANG`, `LC_ALL`, and browser path preserved?
E. Can `PLAYWRIGHT_BROWSERS_PATH` never be filtered out of the Playwright controller process?
F. Is `runtimeBasePath` defined without a guessed `baseImageCanonicalPath`?
G. Is build-context identity manifest-semantic rather than tar-byte identity?
H. Is every canonical tar-byte/termination requirement absent from active authority?
I. Does every matching inspect tuple have exactly three artifacts?
J. Does every mismatching inspect tuple have exactly four artifacts?
K. Does prepare prove zero tracked work/finalizers before page close?
L. Are cleanup stop, poll, container, tag, and run-root deadlines exact?
M. Is host-run-root cleanup failure precedence exact and present in the closed stage union?
N. Are profile-probe executable errors disjoint from generic filesystem/browser rows?
O. Is `goldens/<profileId>/...` mapped only to the canonical golden root?
P. Does Task 2 choose no environment version or digest?
```

Any unresolved/no answer is a finding and keeps the gate closed.

### Mandatory pre-implementation final-fix self-audit

Answer all sixteen with evidence:

```text
A. Is Environment Bootstrap physically present in all five contexts?
B. Are architecture and plan matrices identical?
C. Are the OCI index, amd64 manifest, and config digests distinct and exact?
D. Is the exact pull command fixed?
E. Is the closed index/manifest/config local-ID set fixed?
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
P. Can Task 2 implement all five reviewed areas without making a new implementation-significant choice?
```

Any unresolved/no answer is a finding and keeps the gate closed.

## 5. Severity

- **Blocker:** cannot safely/meaningfully implement or canonical sources fundamentally conflict.
- **High:** implementation-significant security/correctness/ownership gap likely creates divergent
  results or unsafe execution.
- **Medium:** meaningful deterministic/lifecycle/taxonomy ambiguity developers must invent.
- **Low:** non-semantic documentation/link/status defect that still prevents a clean freeze.

For each finding state severity, exact file/section, reason, and minimum correction. Report every
finding in one pass.

## 6. Gate result

The review ends with exact counts:

```text
Blocker: N
High:    N
Medium:  N
Low:     N
```

Only exact `0/0/0/0` could set Task 1 Complete and open Task 2. The completed review recorded that
exact result. Any nonzero count would have left:

```text
Implementation Gate: CLOSED
```

The passing review authorized only the documented Task 2 execution; it did not automatically
implement Task 2, begin Template Studio, or begin Production Render Infrastructure. Tasks 2–5 later
completed their required implementation and certification. The separate post-implementation Task 6
audit passed at `0/0/0/0`, closing Phase 5 without starting Template Studio or Production Render
Infrastructure.

## 7. Evidence required

The report must list inspected public exports, dependencies/package-manager declaration, source
and validation asset inventory, web routes, Docker/CI availability assumptions, official primary
sources, active doc links, gate commands, self-audit A–P answers, and final severity counts. Claims
about Docker, browser, codec, font, binary golden, filesystem, or CI behavior require repository
evidence, official primary documentation, or an explicit bounded canonical assumption.

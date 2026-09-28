# CURRENT_STATE.md

## Current Phase

Phase 5 — Local/Test Image Output Validation

Status: COMPLETE AND CLOSED

Phase 4 — Browser Live Preview remains COMPLETE AND CLOSED.

## Next Phase Preparation

Phase 6 — Template Studio architecture/plan: PREPARED, UNDER REMEDIATION ROUND 3.

The latest independent documentation/pre-implementation review FAILED at `Blocker 0 / High 1 /
Medium 2 / Low 0`. Documentation Remediation Round 3 addresses that finding set; a full independent
review must be rerun from the beginning. Template Studio production implementation is NOT STARTED,
and the Phase 6 implementation gate remains CLOSED.

## Phase 5 Planning

Phase 5 — Local/Test Image Output Validation: COMPLETE AND CLOSED.

Task 0 — Scope Recovery, Canonical Contract & Documentation Freeze: Complete. Task 1 — Independent
Documentation Review & Implementation Gate: Complete at final unresolved counts
`Blocker 0 / High 0 / Medium 0 / Low 0`. Task 2 — Immutable Validation Image & Browser Capture
Foundation: COMPLETE AND LIVE-CERTIFIED. Task 3 — Deterministic Resources, Exact-Six Fixtures &
Final Profile: COMPLETE AND LIVE-CERTIFIED. Task 4 — Golden Oracle, Validation Commands & Safe
Host Write-Back: COMPLETE AND LIVE-CERTIFIED. Task 5 — CI, Security, Determinism & Lifecycle
Hardening: COMPLETE AND LIVE-CERTIFIED. Task 6 — Final Audit & Phase Closure: COMPLETE. The final
independent A–AF audit passed at `Blocker 0 / High 0 / Medium 0 / Low 0`; Phase 5 is COMPLETE AND
CLOSED. Canonical closure evidence is recorded in `/docs/plans/PHASE_5_COMPLETION_AUDIT.md`.
Template Studio has not started.

Task 5 final user-host Docker/Chromium certification — PASSED. Task 5 hosted GitHub Actions
certification — PASSED in run `36426191848` (run number 8) on final implementation commit
`eba3f5852aa34b4fe60f0db0649994ad9e061259`. Z2 is SATISFIED.

Task 4 mandatory preflight documentation blockers are resolved by documentation-only remediation:
profile zero-match failure ownership, inspect complete-replacement/rollback semantics, the exact
inspect-artifact `.gitignore` rule, and validate/update/inspect output framing are now canonical.
The mandatory preflight passed and Task 4 is implemented. The implementation adds Golden Manifest
V1, all eight exact fixture/time goldens through the live-only update path, read-only validate,
diagnostic inspect, strict exchange verification, transactional host golden/artifact writers,
rollback coverage, and the exact `.artifacts/image-output-validation/` ignore rule. The user-host
Windows PowerShell + Docker Desktop authority completed prepare, profile-probe, initial eight-PNG
update, validate, matching inspect, the shadow-projection controlled-mismatch proof, a second
matching inspect, and final validate successfully. Task 4 is COMPLETE AND LIVE-CERTIFIED; Task 5
remains NOT STARTED.

The independent pre-live audit then found seven non-live blockers. They are now remediated without
changing Task 3 identities or adding dependencies: update rollback originals persist beneath the
owned OS-temp run root, repository mutation ownership begins before directory creation, existing
goldens receive full integrity preflight, Inspect Result V3 mismatches are bound to the canonical
tuple set, missing referenced PNGs preserve `golden_missing / profile_bootstrap`, raw CLI framing and
fault-injection coverage are present, and the private env-gated live mismatch proof uses only a
shadow validation projection. The Docker-free image-validation suite passes 110 tests with the one
live mismatch test skipped by default. Repository format, lint, typecheck, test, build, Scene
Renderer visual, secret, dependency-audit, and diff gates pass. The live run produced the canonical
`linux-x64-726837e5b87a` golden set (eight PNGs plus one manifest), both normal inspect runs produced
24 match artifacts and zero diffs, and final validate proved that the controlled mismatch left the
committed goldens unchanged. Cleanup left zero owned containers, run-unique images, or host run
roots. Task 4 is COMPLETE AND LIVE-CERTIFIED. At that closure checkpoint, Task 5 had not started.

Task 5 mandatory preflight passed across all A–AF readiness areas. The existing canonical CI
workflow now runs the Docker-free hardening suite, pinned prepare, two equal profile probes,
read-only committed-golden validation, the private live external-request rejection proof, and owned
cleanup checks without update, secrets, or broad prune. Private tooling enforces closed canonical
runtime failure envelopes and exact external-request failure ownership. The Browser Bridge now
settles late `toBlob`, `Blob.arrayBuffer()`, and `createImageBitmap` operations correctly and closes
a late bitmap exactly once. Deterministic coverage adds source/secret invisibility, source-list and
context tamper rejection, exact image/container ownership, runtime-isolation arguments, foreign
cleanup refusal, failure-matrix symmetry, CI policy, frozen-golden hashes, and async quiescence.
The focused suite passes 14 files and 142 tests; the Task 4 and Task 5 Docker-only tests remain
skipped in the normal suite. Frozen profile/resource/fixture/golden identities and `pnpm-lock.yaml`
remain unchanged. The user-host Task 5 certification subsequently passed real Docker/Chromium
prepare, two raw-byte-identical profile probes, committed-golden validate, and the private live
external-request hardening proof. The exact eight PNGs plus manifest remained byte-identical, and
cleanup left zero owned containers, run-unique images, or host run-root residue. Hosted CI
certification later passed under Z2 in run `36426191848`. Task 6 subsequently completed its clean
independent audit and documentation-only Phase 5 closure.

The recorded user-host authority used Docker Engine `29.8.0`, Docker Desktop `4.92.0`, and Buildx
`v0.37.1`; these are execution evidence, not raster identity. `prepare` and `validate` exited `0`,
validate reported `match` for all eight tuples, and the opt-in real-Chromium external-request test
passed `1/1` with `browser_resource_failure / external_request`. Two consecutive probe stdout
buffers were byte-identical canonical one-LF JSON without normalization.

Hosted CI attempt `36404866511` for commit `059ccb3` failed before job scheduling (`jobs = []`).
The cause was the unsupported `${{ runner.temp }}` reference in `jobs.quality.env`. The workflow
startup fix removes the two invalid job-level storage entries and publishes `RUNNER_TEMP`-derived
storage paths through `GITHUB_ENV` immediately after pnpm/Node setup. Local regression coverage is
present; a new actual hosted run remains pending, so Task 5 remains IMPLEMENTED, CERTIFICATION
PENDING.

Hosted CI attempt `36407738583` for commit `6c40f33` scheduled and started the quality job, proving
the startup-context fix. Setup, dependency audit, format, and lint passed; clean-checkout typecheck
then failed because workspace public type entrypoints resolve through dependency `dist/index.d.ts`
files while Turbo typecheck depended only on no-emit dependency typechecks. The repository graph is
now fixed at `dependsOn: ["^build", "^typecheck"]`. An isolated worktree with no initial workspace
`dist/**` outputs passed all 18 package typechecks and generated the required `shared`, `billing`,
and `storage` declarations through dependency builds. At that checkpoint, hosted CI certification
remained pending.

Hosted CI attempt `36409954705` for commit `a29b638` passed startup, install, audit, format, lint,
clean-checkout typecheck, and unit/foundation tests. It failed only in the POSIX symlink hardening
assertion because the identity verifier correctly returned its canonical generic file-type error
while the test expected a noncanonical symbolic-link message. The test now checks `/file type/u`
for identity verification and additionally checks `/redirected entry/u` through exact-set
enumeration on the same symlink. Production behavior is unchanged; hosted CI remains pending.

Hosted CI attempt `36412630813` for commit `c2425e2` passed every repository gate through queue
integration and failed only at Phase 5 prepare with `unsupported_environment / base_image`. The
hosted Docker daemon/client API is 1.48, while the canonical base inspect used the API-1.49-only
`--platform` option. Base preflight now preserves the exact platform-bound immutable pull, inspects
that immutable reference without the incompatible option, and still requires the frozen selected
`.Id`, Linux OS, and amd64 architecture. No frozen identity is relaxed; hosted CI remains pending.

Hosted CI attempt `36414608766` for commit `777da37` again passed every repository gate through
queue integration and failed only at Phase 5 prepare with `unsupported_environment / base_image`.
Removing the API-1.49 flag was insufficient. At that checkpoint, compound tag/index-digest local
addressability was suspected and a config-ID-only inspect was introduced. This was a historical
hypothesis, not established root cause; diagnostic run #7 later proved the compound reference is
inspectable on the hosted classic store. The exact immutable pull remained mandatory throughout.

Hosted CI attempt `36416507429` for commit `4f0e392` passed every repository gate through queue
integration and again failed only at Phase 5 prepare with `unsupported_environment / base_image`.
The closed public failure combines exact-pull, local-addressability, inspect-parse, selected-object,
ID, OS, and architecture failures, so this attempt does not identify the failing Docker
sub-operation and does not justify another production semantic change. A temporary independent
`ubuntu-24.04` diagnostic job was added to collect Docker client/server/store data, pre/post-pull
inventory, local addressability, actual listed-ID inspection, and registry-side OCI identity
evidence. At that checkpoint the authoritative quality job and frozen base-image verification
remained unchanged and hosted certification was pending diagnostic evidence.

Hosted diagnostic run `36418746646` for commit `896fbda` supplied the missing direct evidence. On
the hosted overlay2 store, the immutable linux/amd64 pull, compound tag/index-digest inspect, and
repository/index-digest inspect all passed. Raw OCI data proves `eff16c...` is the multi-platform
index, `bc6ab0...` is the Linux/amd64 manifest, and `2c1f4e...` is its config digest and hosted local
Docker `.Id`. The final root cause was the repository's conflation of the manifest digest with the
image/config identity. Base preflight now performs mandatory immutable platform pull followed by
inspection of the same compound reference, exact Linux/amd64 checks, and closed
`{bc6ab0... manifest, 2c1f4e... config}` `.Id` membership. That was the initial correction based on
hosted evidence; subsequent user-host evidence expands the final closed set below. Derived-image exact-ID proof remains
singular. Environment Bootstrap V1 now names both digests and canonically hashes to `54f1f380...`.
The temporary diagnostic job/tooling is removed. At that checkpoint, a focused user-host pre-push
live check remained required before committing or requesting hosted certification.

The first focused pre-push check on Docker Desktop `4.92.0` / Engine `29.8.0` inspected the exact
immutable compound reference successfully and returned `.Id = eff16c...`, the OCI index digest,
with exact Linux/amd64 fields. Prepare failed only because the initial two-ID correction omitted
this valid image-store representation; profile probes were not produced and validate failed as a
cascade. Cleanup and golden/profile immutability passed. Interactive PowerShell later printed false
`PASS` markers because separately pasted statements continued after an earlier terminating error;
those markers are historical output, not certification evidence. The first pre-push attempt is
FAILED / NOT CERTIFIED. Final base acceptance is the closed
`{eff16c... index, bc6ab0... manifest, 2c1f4e... config}` set after mandatory immutable
linux/amd64 pull and same-reference inspect. Derived-image exact singular-ID proof and the
three-level bootstrap model remain unchanged. At that checkpoint, a new fail-fast executable `.ps1`
check was pending.
That requirement was subsequently satisfied by the final user-host certification recorded above.

Task 2 added the exact root test-only `playwright@1.63.0` dependency, sanitized command-context
builder, Source Identity V1 and Build Context Manifest V1 tooling, immutable Playwright OCI
Dockerfile/runtime, exact host launcher and cleanup boundaries, development-only validation route,
and private comparison-aware Browser Bridge V1. It reuses the existing public Canvas adapters,
browser resource session, and Task 5 controller; it adds no public package export, final profile,
canonical resource set, exact-six fixture registry, golden writer, or production export path.

The final base-image compatibility model distinguishes the frozen OCI index, Linux/amd64 manifest,
and config identities while tolerating only the three cryptographically bound local `.Id`
representations after the mandatory immutable pull. The user-host Windows PowerShell + Docker Desktop authority
successfully ran `pnpm image:validate:prepare` and `pnpm image:validate:profile-probe -- --json`.
The observed profile matched the frozen `pw-1.63.0-noble-amd64-v1` raster contract, including
Playwright `1.63.0`, Chromium `153.0.8010.12`, the pinned immutable image digest, Linux/x64,
`en-US`, UTC, and device scale factor `1`.

The Task 2 early-failure host run-root cleanup defect is fixed. Focused coverage now proves Docker-
unavailable, base-image, build, launch, success-cleanup, sibling/base-protection, and primary/
secondary precedence paths; the recorded focused result is 8 files and 42 passing tests. After the
successful user-host live runs, no owned validation container, run-unique validation image tag, or
new host run root remained. One stale run root from a pre-fix failed invocation was inspected,
confirmed as historical sanitized-context residue, and manually removed after the cleanup fix was
applied and successful runs were re-certified. Repository format, lint, typecheck, test, build,
Scene Renderer visual, secret, dependency-audit, and diff gates were recorded passing.

Task 3 adds the three integrity-bound image/font/device resources and their licenses, the exact-six
fixture registry with template/runtime pairs, deterministic catalog validation/generation tooling,
and the single authoritative Linux profile derived from the verified Task 2 attestation plus the
resource and fixture hashes. The Browser Bridge now prepares only resources required by the active
fixture and performs the canonical exact font readiness check. Focused validation passes 10 files and
61 tests; repository format, lint, typecheck, test, build, Scene Renderer visual, secret,
dependency-audit, and diff gates pass. No golden, Golden Manifest, Task 4 command/writer, dependency,
package-manifest, or lockfile change was introduced.

The missing Task 3 live browser/resource smoke gate now exists as an opt-in, test-only Vitest path.
It safely bakes the exact profile/resource/fixture input set into a temporary sanitized Docker build
context, reuses the pinned Linux/amd64 image and private Browser Bridge, and checks all eight frozen
fixture/time tuples, exact dimensions, font readiness, image/device mapping, static RGBA sentinels,
same-environment repeated-capture determinism, and quiescent disposal. It adds no CLI command or npm
script and does not change `prepare` or `profile-probe`. The normal focused suite remains Docker-free.
The user-host Windows PowerShell + Docker Desktop authority subsequently passed prepare, profile
probe, and the opt-in live test at 10/10, covering all eight fixture/time tuples.

The first user-host live smoke exposed a fixture-only `static-core` anchor defect at the frozen
alpha sentinels. The generator now emits explicit `anchorX: 0` / `anchorY: 0` for the partial and
opaque rectangles, preserving the renderer, Browser Bridge checks, coordinates, and RGBA values.
Canonical regeneration changed the fixture registry hash to
`4383aee8065d95d26e85d2bbb4ad30cc9a89ea2d7259e23633a909d622ed4970` and the active profile to
`linux-x64-726837e5b87a`; the resource manifest hash remains
`e549cd631119e377308910021a80b6e023dcd83b3b5a2ca41c25435b8e64eede`. Static and repository gates
pass. The corrected static fixture passed the final user-host live smoke.

The next user-host live attempt passed `static-core` and exposed an exact-key font mapping gap at
`text-font`: the private Browser Bridge registered the verified WOFF2 only under its
`templateDependency` identity while the runtime resolves the selected font as `catalog`. The bridge
now retains the dependency mapping and additionally registers matching runtime catalog identities,
deduplicating identical `{source,fontId,version}` values deterministically while keeping distinct
versions separate. A real resource-session regression test proves both identities prepare, an
unrelated catalog font remains unavailable, and duplicate catalog selections create one mapping.
All Task 3 resource, fixture, profile, and environment identities remain unchanged. The final live
run proved exact sentinels, font readiness, image/device mapping, dimensions, animation endpoint,
transition midpoint, deterministic repeats, six quiescent disposals, and zero external requests.
Post-run cleanup reported zero owned containers, zero run-unique image tags, and zero host run roots.

Next recommended task: run the focused user-host Docker Desktop pre-push live check on the
uncommitted corrected worktree. Do not commit or push yet. Do not start Task 6.

## Phase 4 Planning

Phase 4 — Browser Live Preview: COMPLETE AND CLOSED.

Task 1 — Complete. Task 2 — Independent Preview Documentation Review & Implementation Gate:
Complete. Task 3 — Browser Preview Host Foundation & Canvas Adapters: Complete. Task 4 — Browser
Resource Provider & Media Lifecycle: Complete. Task 5 — Compile / Resolve / Render Preview
Controller: Complete. Task 6 — Visual Playback Scheduler & Interaction Lifecycle: Complete. Task 7
— Preview Quality, Capability & Viewport Behavior: Complete. Task 8 — Minimal Web Preview
Integration & Functional Fixtures: Complete. Task 9 — Determinism, Security, Performance & Browser
Integration Hardening: Complete. Task 10 — Final Audit & Phase Closure: Complete.

The canonical plan is `/docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md`. Existing roadmap evidence
places browser live preview after the completed Scene Renderer and before Template Studio and
production render/export infrastructure. Phase 4 consumes the frozen Scene Graph 1.1, Template
Engine, and Scene Renderer contracts through a browser-owned host/controller; it does not include
production export, queue/worker, FFmpeg, storage artifacts, billing/credits, audio playback, or
Template Studio.

Phase 4 implementation has started with the isolated non-React browser host foundation. Task 1 and
Task 2 were documentation-only gates.

The first Task 1 mandatory preflight stopped correctly before `LIVE_PREVIEW.md` was created because
playback interaction, hidden-tab progression, reduced-motion host behavior, outer viewport fit, and
exact preview-quality semantics were not canonical. P1–P5 are now fixed and synchronized in the
Phase 4 plan, Product Spec, and Task 1 instruction: preview starts paused with no loop; hidden time
is suspended; reduced-motion transitions pause without rewriting Scene semantics; the viewport uses
centered CSS contain; and playback cadence is Low 15 Hz, Medium 30 Hz, High eligible RAF, or a
stable `navigator.hardwareConcurrency`-based Auto tier.

Task 1 mandatory preflight was repeated against the updated canonical sources and current public
Template Engine/Scene Renderer contracts. No remaining contradiction or missing decision was found
across playback, hidden-tab, reduced-motion, viewport, quality, resource lifecycle, stale-work, or
capability behavior. `/docs/architecture/LIVE_PREVIEW.md` is now AVAILABLE and fixes compile/cache
invalidation, exact logical time, single-flight latest-intent orchestration, Canvas presentation,
authorized resource and object-URL ownership, capabilities, lifecycle/disposal, security,
determinism, bounded work, React boundaries, and later-task verification ownership.

The first Task 2 independent review found High 2, Medium 5, and Low 2 documentation issues. The
documentation remediation corrected prepared-resource Promise/borrow ownership, generation-scoped
transient cleanup, bounded session-resource retirement, object-URL cleanup, explicit browser media
acceptance limits, playback/quality/hidden intent details, zero-viewport behavior, diagnostic
domains/redaction, stale phase-plan wording, and the desktop browser support matrix. Phase 3 public
contracts were not changed. At that point Task 2 remained incomplete pending its independent
re-review, and Task 3 remained not started.

The independent Task 2 re-review then compared the remediated contract directly with canonical
product, architecture, security, provider, Engine, Renderer, and actual public TypeScript contracts.
It found and resolved three Medium canonical-transcription issues: video provider loop-aware
source-time ownership, exact Low/Medium RAF-timestamp cadence intervals, and hidden/reduced-motion
resume interaction. Final unresolved counts are Blocker 0, High 0, Medium 0, Low 0. Evidence is in
`/docs/plans/PHASE_4_PREVIEW_DOCUMENTATION_REVIEW.md`. That review opened the implementation gate
used by Task 3.

Task 3 mandatory preflight found no package/module ownership, Canvas target/surface-contract, or
host-capability contradiction. `@app-promo/browser-live-preview` now owns the testable browser
Canvas foundation and depends only on `@app-promo/scene-renderer`. It adapts a caller-owned display
Canvas, applies exact logical backing dimensions without DPR multiplication, computes pure centered
CSS-contain presentation sizes, creates independent synchronous temporary Canvas surfaces through
an injected construction boundary, and reports foundational Canvas capability failures safely. It
does not implement resource preparation, controller orchestration, scheduling, React integration,
or any Task 4+ behavior. Four package test files with 30 tests pass; Phase 3 regressions and all
repository quality/security gates pass.

The repeated Task 4 mandatory preflight confirmed that B1–B3 and the canonical borrow/retirement and
object-URL lifecycle decisions are complete and consistent. `@app-promo/browser-live-preview` now
implements the typed authorized image/video/font/Device registry, exact per-resource and 512 MiB
aggregate local admission, atomic replacement/removal, reusable-resource borrows, render-scoped
video snapshots, stable source-time normalization, browser readiness, sanitized provider failures,
and idempotent retirement/session disposal. Object URLs remain private, are created lazily, and are
revoked exactly once only after the retired entry has no preparation operation or renderer borrow.
No controller, scheduler, quality policy, React integration, new dependency, Phase 3 public-contract
change, or Task 5 behavior was introduced. At that checkpoint, Task 5 was not started.

The first Task 5 mandatory preflight then stopped correctly before controller implementation.
Browser Live Preview required the current Engine-owned `totalDurationMs` for upper-bound input
validation, while `CompiledTemplateV1` was intentionally opaque and no public duration accessor
existed. The minimal read-only `getCompiledTemplateDurationMsV1(compiled): number` accessor now
returns the exact final compiled duration already used by Engine resolution, including the selected
duration variant, without exposing compiled internals or changing timing semantics. Focused Engine
tests cover the default and selected-variant durations, stable immutable reads, exact endpoint
agreement, above-endpoint rejection, Scene Graph 1.1, and the public export. The controller and Task
6 scheduler remained unimplemented; Task 5 still required a re-run at that checkpoint.

The repeated Task 5 preflight then stopped correctly on four remaining documentation blockers:
document-replacement logical-time behavior, exhaustive diagnostic mapping, render-scope settlement
semantics, and the controller observation/subscription contract. C1–C4 are now resolved in
`/docs/architecture/LIVE_PREVIEW.md` and the canonical Task 5 instruction. `setDocument` preserves
current intended time and clamps only to a shorter new endpoint; every current
`SceneRendererErrorCodeV1` literal has one domain mapping; Task 4
`BrowserPreviewRenderResourceScopeV1.settle(): void` remains idempotent and publicly no-throw; and
Task 5 now has one exact synchronous snapshot/subscription contract. No production code or frozen
public contract changed. Task 5 remained incomplete pending re-run at that checkpoint; Task 6 was
not started.

The next Task 5 preflight correctly stopped because a command issued after disposal was required to
produce a `disposed` diagnostic while the terminal snapshot was also required to remain stable with
`diagnostic = null`, and no separate rejection channel existed. The canonical synchronous
`BrowserLivePreviewCommandResultV1` now separates immediate command acceptance/rejection from
asynchronous render observation. Rejected `disposed` or immediately invalid `controller_input`
commands create no intent and do not mutate or notify the snapshot; accepted work reports later
failures only through `getSnapshot()`/`subscribe()`. No production code or lower-layer public
contract changed. Task 5 remained incomplete pending re-run at that checkpoint; Task 6 was not
started.

The final Task 5 mandatory preflight found no remaining implementation-significant canonical
conflict. `@app-promo/browser-live-preview` now exposes the framework-independent compile/resolve/
render controller and immutable observation/command contracts. The controller uses only public
Template Engine duration/resolve APIs, keeps a revision-scoped compiled cache, accepts exact
endpoint time, bounds work to one active plus one newest pending intent, aborts superseded work,
suppresses stale results, reuses Task 3 Canvas helpers and Task 4 scoped resources, and owns
idempotent resource-session disposal. Task 6 playback/RAF/visibility and later Task 7
reduced-motion/quality/capability/viewport plus Task 8 React behavior remain unimplemented.

The first Task 6 mandatory preflight then stopped correctly before implementation on six
documentation blockers: B1 playback/visibility observation shape, B2 hidden explicit-intent
policy, B3 render-error scheduler behavior, B4 document-replacement play intent, B5 Task 5
controller ownership, and B6 reduced-motion task ownership. B1–B6 are now resolved canonically:
playback is exactly `paused | playing | ended`, visibility is separately `visible | hidden`, Task 6
composes the immutable Task 5 snapshot, explicit hidden intents execute immediately through Task 5,
a current render error pauses without retry, replacement preserves play intent only across a
successful below-endpoint revision with a fresh anchor, and Task 6 always creates/owns exactly one
Task 5 controller. Task 6 owns playback/RAF/visibility; Task 7 owns reduced-motion detection/policy
plus quality/capability/viewport. Task 6 remains incomplete. Next action is to re-run Task 6; Task 7
has not started.

The repeated Task 6 preflight then stopped correctly on M1: RAF callback timestamps alone could not
capture the exact logical time of pause, visibility, or visible-playing document-replacement events
between callbacks. Canonical documentation now defines one injected scheduler environment with a
same-origin, nondecreasing, fractional-millisecond `nowMonotonicMs()` source and RAF timestamps.
At that checkpoint, programmatic commands and visibility events both used one
`nowMonotonicMs()` reading; the final Web-standards freeze below supersedes the visibility portion.
RAF samples use the callback timestamp;
endpoint semantics take precedence between callbacks; hidden time and replacement latency do not
advance playback; every resumed visible progression receives a fresh anchor. The completed Task 5
public contract and tests independently confirm that an accepted exact-time command synchronously
publishes `intendedTimeMs` before return and that the immediately following `setDocument()`
provisionally preserves it. No Task 5 or lower-layer contract changed. Task 6 remains incomplete;
at that checkpoint the next action was to re-run Task 6, and Task 7 had not started.

The final Task 6 Web-standards contract-freeze audit then reviewed the complete contract before
editing and closed six documentation-blocker groups without changing production code or completed
lower-layer public contracts. Canonical Task 6 now uses programmatic `nowMonotonicMs()`, RAF
callback timestamps, and same-Document `visibilitychange` `Event.timeStamp` in one relevant-global
time coordinate system; it never substitutes handler-time `performance.now()` for event creation
time. A visibility event cannot rewind a newer command anchor, and accepted hidden
play/replay/seek uses a private ordering watermark without advancing hidden time. The exact public
playback controller/factory, 78-cell event/state matrix, 24-cell Task 5
async matrix, accepted/rejected and re-entrant ordering, replacement Wait behavior, observation,
ownership, and disposal are frozen. Task 5 source/tests reconfirm synchronous intended-time
publication and replacement preservation. A second independent full pass found no unresolved
implementation-significant ambiguity. At that checkpoint Task 6 remained incomplete but its
implementation could be re-run; Task 7 had not started.

The repeated Task 6 mandatory preflight confirmed that the final contract freeze remains valid and
that no lower-layer/public-contract conflict was introduced. Task 6 is now complete. The
framework-independent playback controller creates and owns exactly one private Task 5 controller,
uses one injected same-realm monotonic scheduler, preserves visibility-event creation time,
implements replacement Wait/re-entry/rejection ordering, and exposes only the frozen playback
surface. Deterministic tests cover the canonical 78 state/event cells and 24 Task 5 async-state
cells. Task 5 compile/resolve/render behavior was reused rather than duplicated. Task 7 quality,
capability, reduced-motion, viewport/DPR work and Task 8 React/Next integration remain unstarted.

The first complete Task 7 preflight then audited the entire public API, quality/cadence,
reduced-motion, viewport, capability, ownership, observation, and disposal surface before stopping.
It found all seven documentation/public-contract blocker groups B1–B7 together. The final
documentation-only freeze resolves them with the exact Task 7 host API, one owned private Task 6
controller, scheduler-decoration cadence seam and reset matrix, event-driven reduced-motion
environment, explicit caller-owned viewport, last-successful-frame receipt as the sole logical-size
source, Task-7-only capability ownership, and exhaustive observation/event/disposal rules. No
completed lower-layer public contract, production source, test, dependency, manifest, lockfile, or
migration changed. A fresh second full pass found no remaining implementation-significant
ambiguity. At that checkpoint Task 7 remained incomplete and its implementation was the next task;
Task 8 had not started.

The repeated Task 7 mandatory preflight confirmed that the final contract freeze remains valid and
that no completed lower-layer public contract conflicts with the host composition model. Task 7 is
now complete. The new framework-independent host controller owns exactly one private Task 6
controller, decorates only its injected RAF scheduler seam, implements the frozen Auto/Low/Medium/
High cadence policy, observes one required reduced-motion query, and derives caller-owned viewport
presentation only from committed frame receipts. Immutable snapshot observation, re-entry,
capability failure, endpoint cadence reset, and terminal disposal are deterministic and tested.
Task 5/6 render, playback, clock, RAF, and visibility logic were reused without modification. Task 8
React/Next and DOM container measurement integration remain unstarted.

The first complete Task 8 implementation preflight found three integration blockers together: B1
route/exposure, B2 viewport/`ResizeObserver`, and B3 browser-functional test proof. The final
documentation-only freeze closes all three without changing completed lower layers. Task 8 now has
one exact development-only `/dev/live-preview` App Router surface with non-development
server-side `notFound()`, one outer-content-box viewport source and required observer, same-realm
adapter/lifecycle ownership, sanitized app-local failure behavior, and a no-new-dependency
three-layer proof using deterministic Node/Vitest lifecycle equivalence, focused React boundaries,
and Next build/typecheck/lint. A fresh second full pass found no remaining implementation-significant
ambiguity.

The repeated Task 8 mandatory preflight confirmed that the final integration freeze remains valid
and that no completed lower-layer/public-contract conflict was introduced. Task 8 is now complete.
The development-only `apps/web` App Router route `/dev/live-preview` uses server-side `notFound()`
outside development and keeps all browser ownership behind a client boundary. Each mount owns one
Task 7 host, one subscription, one same-realm adapter tree, and one outer-content-box
`ResizeObserver`; cleanup is Strict-Mode-equivalent and idempotent. React applies only Task 7 CSS
presentation dimensions, while document, playback, quality, viewport, reduced-motion, rendering,
and resource lifetime behavior stay delegated. Static, animated, and responsive/aspect fixtures
compile deterministically without network resources. The required Layer A lifecycle/DOM harness,
Layer B source boundaries, Layer C Next build, lower-layer regressions, and repository quality and
security gates pass. At that checkpoint Task 9 had not started.

Task 9 completed two independent full hardening preflight passes with no implementation-significant
blocker. No canonical numeric timing budget or repository-installed browser automation exists, so
the proof uses deterministic operation counts, bounded-growth invariants, and interactive browser
smoke without adding a dependency or inventing timing thresholds. Ten tests added across six
existing files cover Task 4 resource/object-URL churn, Task 5 latest-intent single-flight stress,
Task 6 RAF/visibility churn, Task 7 cadence/reduced-motion/viewport churn, Task 8 mount/observer/
fixture churn, and security boundaries. A hostile `ownerDocument`/`defaultView` getter can no longer
leak a raw exception: it maps to the frozen sanitized `host_controller_creation_failed` result;
public APIs remain unchanged. Static, animated, and responsive fixtures, seek, quality,
reduced-motion observation, and the production-only 404 policy were also exercised in a real
browser. At that checkpoint, Task 10 had not started.

Task 10 independently audited the final Phase 4 repository state without relying on Tasks 1–9
completion reports. Two full passes across canonical contracts, source, tests, public declarations,
manifests, lockfile, generated artifacts, web integration, scope boundaries, and quality/security
gates found no unresolved Blocker, High, Medium, or Low findings. Two non-semantic first-pass status
drifts were synchronized in the Phase 4 plan and Live Preview architecture status. No production
source, tests, public contracts, dependencies, manifests, lockfile, migrations, or later-phase
implementation changed. Evidence is recorded in `/docs/plans/PHASE_4_COMPLETION_AUDIT.md`.

## Phase 2

Complete — Scene Graph V1.1 pre-Phase-3 amendment verified

`SCENE_GRAPH_VERSION = "1.1"` is the sole current graph contract. The amendment adds required
Device screen playback state without changing the public compile/resolve signatures. Phase 2
regressions and all repository quality/security gates pass; evidence is appended to
`/docs/plans/PHASE_2_COMPLETION_AUDIT.md`.

## Phase 3 Implementation

Complete

Task 1 — Package, Public Renderer Contracts & Canvas Foundation: COMPLETE.

`@app-promo/scene-renderer` now exports the exact Task 1 error/result/receipt and Canvas/surface
foundation contracts. Internal Scene Graph 1.1, target, capability, temporary-surface, transparent-
clear, and Canvas state-isolation primitives are implemented and tested. The package depends only
on `@app-promo/template-engine`; its TypeScript DOM library support is package-scoped.

Task 2 — Resource Provider & Prepared Resource Contracts: COMPLETE.

`@app-promo/scene-renderer` now exports the canonical provider and prepared image, video-frame, font,
and Device resource contracts. Internal provider invocation normalizes the documented operation ×
reason failure matrix, preserves caller paths, gives cancellation precedence, rejects malformed
provider results, and validates prepared resources without mutation. Device screen-ratio conversion
is an internal pure geometry helper only; drawing remains outside Task 2.

Task 3 — Canvas State, Matrix, Clipping & Common Node Pipeline: COMPLETE.

The internal synchronous two-stage pipeline now clears supplied full-size scene/scratch surfaces,
processes visual layers in exact array order, draws each node to scratch with its absolute world
matrix at alpha 1 and no common filter, then composites the full scratch onto scene at identity with
resolved opacity, common blur, and source-over. Common invariants, safe callback/composite failure
mapping, state isolation, and reusable rectangle/rounded-rectangle clip primitives are tested.

Task 4 — Text Layout & Text Rendering: COMPLETE.

The internal synchronous text pipeline now consumes `visibleText` plus an already-prepared font,
normalizes hard lines and TABs for layout only, segments canonical graphemes, performs deterministic
whitespace-preserving wrap, and applies exact clip, height-aware ellipsis, start-anchored shrink,
alignment, metrics, and caret behavior. Zero/nonzero letter spacing use their separate canonical
Canvas measurement/draw modes. Text drawing reuses the Task 3 local rectangle clip and scratch
state without reapplying world transform, common opacity, or common blur.

Task 5 — Image, Shape & Card Rendering: COMPLETE.

Internal synchronous image rendering now consumes validated `PreparedImageV1` values and implements
exact fill, contain, centered-source-crop cover, local clipping, border radius, and both image masks.
Shape rendering implements full-path fills plus canonical inset rectangle/ellipse strokes and the
horizontal line rule. Card rendering uses one shadow-enabled background fill, explicit shadow reset,
and an eligible inset border for every fixed preset. These renderers stay inside the Task 3 scratch
callback and do not reapply common transform, opacity, or blur.

Task 6 — Device & Video Rendering: COMPLETE.

Internal synchronous video rendering now consumes validated `PreparedVideoFrameV1` values, clips to
the node-local rectangle, and applies the shared fill/contain/centered-cover fit algorithm without
recomputing playback time. Device rendering enforces the canonical image/video playback pairing,
uses the prepared Device ratios for exact screen geometry, clips and fits the prepared screen inside
an isolated nested Canvas state, restores that state, and draws the full-node Device frame last.
Malformed prepared values and Canvas failures preserve the node path and map to safe renderer
errors. The renderers stay internal and inside the Task 3 scratch callback.

Task 7 — Effect Rendering: COMPLETE.

The internal synchronous effect dispatcher now renders Glow, Grain, Dot Pattern, and Grid Pattern
inside the Task 3 scratch callback. Glow uses one local-rectangle fill with canonical shadow state;
Grain uses exact row-major xorshift32 luminance cells; Dot Pattern uses one row-major shared path
and fill; Grid Pattern appends verticals before horizontals and uses one shared path and stroke.
Every effect is locally clipped, leaves common transform/opacity/blur to Task 3, and maps Canvas
failures through the safe renderer error path. Derived work is validated before effect-specific
Canvas mutation against `MAX_GRAIN_CELLS_V1=8_388_608` and
`MAX_PATTERN_PRIMITIVES_V1=1_048_576`, returning `effect_complexity_exceeded` without clamping or
partial rendering. The effect implementation and helpers remain internal package details.

Task 8 — Scene Surfaces & Transition Compositor: COMPLETE.

The internal synchronous compositor now validates and consumes already-rendered, supplied full-size
scene surfaces. Its null-transition path draws one scene at identity, while fade, slide, wipe,
zoom, blur, and push use the canonical `easedProgress`, from/to order, transforms, clips, filters,
and alphas. Every scene draw is state-isolated, dimension/count/transition failures map to a safe
path-preserving invariant, and the destination is never cleared by Task 8. Surface acquisition,
release, population, and final target lifecycle remain Task 9-owned.

Task 9 — Integrated Public Renderer API & Fixtures: COMPLETE.

`@app-promo/scene-renderer` now exports `SceneRendererRenderInputV1` and the sole public operational
API, `renderSceneGraphToCanvasV1`. The operation performs the two-layer Scene Graph 1.1 validation,
target validation, bounded scratch/scene-surface acquisition, sequential per-occurrence resource
preparation, seven-node dispatch, Task 3 scene population, Task 8 composition, and the canonical
A–E cancellation/prepare-then-commit flow. Temporary surfaces are released exactly once in reverse
acquisition order; primary errors take precedence, and release-only failure clears committed output
and returns the safe invariant error. No dependency, manifest, lockfile, migration, or canonical
renderer-document change was required.

Task 10 — Determinism, Security, Performance & Visual Regression Hardening: COMPLETE.

The renderer now has a deterministic command-trace regression layer with 10 small canonical JSON
goldens covering all seven visual node types, difficult text behavior, centered image cover,
Device video, all four effects, and all six transitions. Repeated A/A/A, interleaved A/B/A, and
A/failure/A runs protect cross-call, target, provider, and failure isolation. Hostile public input,
provider-result, prepared-resource, target, Canvas, surface, and release property access is safely
contained behind existing error contracts. Structural tests protect exact surface bounds, scratch
reuse, provider-call order/count, bounded text/effect work, prohibited runtime APIs/imports, and the
package export boundary. Public contracts, Scene Graph 1.1, visual semantics, and dependencies are
unchanged.

Task 11 — Final Audit & Phase Closure: COMPLETE.

The independent final audit re-verified Tasks 1–10 from canonical architecture, source, tests,
package exports, generated declarations, goldens, and repository quality/security gates. Two
hostile-boundary TOCTOU defects, two visual-regression coverage/update-gate gaps, and two stale
status statements were corrected without changing public contracts, Scene Graph 1.1, dependencies,
or visual semantics. Final unresolved findings are Blocker 0, High 0, Medium 0, and Low 0. Closure
evidence is recorded in `/docs/plans/PHASE_3_COMPLETION_AUDIT.md`.

## Documentation

- `SCENE_RENDERER.md` — AVAILABLE
- `PHASE_3_SCENE_RENDERER.md` — AVAILABLE
- `TEMPLATE_STUDIO.md` — AVAILABLE for independent review
- `PHASE_6_TEMPLATE_STUDIO.md` — AVAILABLE for independent review

B1, B2, and B3 are closed. Canonical documentation now defines the dimensionless text line-height
multiplier and vertical metrics, exact prepared Device ratio geometry, and Scene Graph 1.1 Device
image/video playback rules.

The independent Phase 3 documentation review re-run confirmed B1–B3 and M1–M5 closed. The first
Task 1 preflight then stopped correctly before implementation because the phase plan assigned the
full render input/public operation to Task 1 while their dependencies and integrated implementation
belonged to Tasks 2 and 9. Task 1/2/9 ownership is now non-overlapping: Task 1 owns the package and
Canvas/surface foundation, Task 2 owns provider/prepared-resource contracts, and Task 9 owns the
full render input plus public operational renderer API.

The canonical status/gate wording is synchronized. The independent documentation review is
satisfied with Blocker 0, High 0, Medium 0, and Low 0. Tasks 1–3 passed their fresh preflight and all
required implementation gates. The Task 3 instruction was corrected before implementation to
match the canonical two-stage scratch-to-scene pipeline.

The first Task 4 preflight stopped correctly before implementation because four implementation-
significant text rules were not exact. T1–T4 are now closed in canonical documentation: zero versus
nonzero letter-spacing measurement/drawing, fixed Canvas text state, height-aware ellipsis display
capacity, and start-anchored 1/64-pixel shrink candidates with an exact minimum endpoint are defined
without changing Scene Graph V1.1. The Task 4 preflight was re-run against these corrected semantics
and passed. Task 4 is complete; its internal helpers remain outside the package root, and no Task 5
node renderer or public operational renderer API was introduced.

The first Task 5 preflight stopped correctly before implementation on three documentation blockers.
R1–R3 are now closed without changing Scene Graph V1.1: image `cover` uses a centered source crop and
the nine-argument `drawImage` overload; rectangle, ellipse, and card strokes have exact half-width
inset, post-inset radius, and oversized-stroke omission rules; and cards use exactly one
shadow-enabled background fill followed by an explicit shadow reset and an eligible inset border.
The repeated preflight passed and Task 5 was implemented against those exact rules.

The Task 6 canonical preflight found no Device/video contract or prepared-resource contradiction.
The implementation uses Scene Graph V1.1 `screenPlayback` exactly, keeps prepared-resource
acquisition and playback resolution outside synchronous drawing, shares the canonical visual-fit
algorithm with image rendering, and leaves all Task 7+ effect and orchestration work untouched.

The Task 7 effect-semantics amendment closes E1–E4 without changing Scene Graph 1.1, Template
Schema fields, or Template Engine fields. Grain is row-major with a prevalidated cell budget; Dot
is row-major with `<` boundaries and one shared path/fill; Grid appends verticals before
horizontals with `<` boundaries and one shared path/stroke. Unsafe or over-budget derived counts
fail before effect-specific Canvas mutation, without clamping or partial rendering.

The repeated Task 7 canonical preflight found no remaining effect-contract contradiction. Task 7
was implemented against the amended semantics, including exact-budget and first-over-budget
coverage, zero-seed fallback, deterministic interleaving, strict pattern boundaries, Canvas state
isolation, Task 3 opacity/blur ownership, and package-root export protection.

The first Task 8 preflight stopped correctly before implementation because the Phase 3 plan
assigned acquired-scene-surface clearing/release lifecycle to Task 8 while the Task 8 instruction
and Task 9 integration contract assigned it to Task 9. Ownership is now non-overlapping: Task 3
owns supplied scene/scratch clearing and active-scene population, Task 8 consumes completed
supplied scene surfaces for single-scene/transition composition only, and Task 9 owns surface-
factory invocation, acquisition, orchestration, exactly-once release, and prepare-then-commit.
The repeated Task 8 preflight found no remaining scene-surface or transition contradiction. Task 8
was implemented against the corrected ownership boundary without surface acquisition/release,
destination clearing, node population, resource preparation, or Task 9 public API work.

The Task 9 preflight stopped correctly before implementation on integration-order blockers I1–I4.
Canonical documentation now fixes sequential `activeScenes[]` → `layers[]` provider traversal,
Device provider sub-order, no renderer-owned resource deduplication, scratch → scene A → scene B
surface acquisition, reverse/LIFO release with continued cleanup attempts, and the exact existing
A–E cancellation model with no surface-acquisition checkpoint. Task 9 remains incomplete; the next
action is to re-run Phase 3 Task 9.

The next Task 9 preflight also stopped correctly because Architecture classified active-scene/
transition cross-field defects as `invalid_scene_graph` while the Task 9 instruction classified
the same schema-passable defects as `renderer_invariant_violation`. The taxonomy is now aligned:
the Template Engine runtime-schema parse and an internal renderer semantic cross-field validator
are both public validation layers; either fails as `invalid_scene_graph` before provider calls,
surface acquisition, scene population, or target mutation. Task 9 remains incomplete, and the next
action remains to re-run Phase 3 Task 9.

The repeated Task 9 integration preflight found no remaining ownership, ordering, cancellation, or
error-taxonomy contradiction. Task 9 is complete against the current canonical contracts, including
sequential non-deduplicated provider calls, exact video request pass-through, bounded surface
lifecycle, all seven visual nodes, single-scene and transition composition, pre-commit target
isolation, synchronous commit, and safe cleanup/error precedence.

The initial Task 10 preflight stopped correctly before implementation because the active Phase 3 documents
left the visual-regression oracle as a golden PNG or pixel-hash choice without a canonical browser/
pixel harness. That ambiguity is closed. The sole Phase 3 oracle is now deterministic Canvas
command-trace goldens: human-readable JSON from the test-only recording Canvas context, stable
test-only drawable labels, deterministic fake text metrics and media/Device handles, minimal
normalization, a read-only visual gate, and a separate explicit baseline-update command. PNG,
pixel-hash, screenshot, browser pinning, and real binary fixture requirements are deferred to the
later canonical browser/headless integration layer. The repeated canonical preflight found no
remaining determinism, security, bounded-work, or visual-regression contradiction. Task 10 is
complete without changing either canonical architecture document.

## Verification

- Browser Live Preview: 9 files, 226 tests passed.
- Scene Renderer: 21 files, 344 tests passed.
- Template Engine: 33 files, 422 tests passed.
- Template Schema: 22 files, 470 tests passed.
- Web live-preview integration: 5 files, 28 tests passed.
- Repository: 109 files, 1600 tests passed by package-result sum.
- Visual regression: 10 fixtures, 10 command-trace goldens, 21 assertions passed.
- Format and lint: passed.
- Typecheck and build: 18/18 workspaces passed.
- Secret scan: passed on the current repository and available browser artifacts; the scanned-file
  count is execution evidence, not a frozen Phase 5 identity.
- Dependency audit: no known vulnerabilities found.
- Browser Live Preview and Scene Renderer package/public-export/import boundaries: passed.
- Template Engine and Template Schema regressions: passed.
- Phase 5 normative V1 consolidation: format, lint, secret scan (520 repository files and available
  browser artifacts), 134-file local-link, 26-entry AVAILABLE-target, then-current A–Q audit, and
  `git diff --check` gates passed. No production test/build was required for this documentation-only
  consolidation.
- Phase 5 pre-implementation final contract fix: format, lint, secret scan (524 repository files and
  available browser artifacts), typecheck (18/18), tests (21/21 workspace tasks), build (18/18),
  Scene Renderer visual gate (21/21), 26-entry AVAILABLE-target, local-link, failure-union/matrix,
  matrix-equivalence, and `git diff --check` gates passed. The repository has no root
  `test:visual` script; the existing canonical package-level visual command passed.
- Phase 5 Task 5 user-host live-certification recording: format, `git diff --check`, 26-entry
  AVAILABLE-target, five changed-document local-link, and four-document Task 5 status-consistency
  gates passed. Docker and hosted CI were not rerun by the recording task.
- Phase 5 Task 5 hosted-CI startup-context fix: focused Task 5 hardening 20/20, full image-validation
  142/142 with two Docker-only skips, format, lint, and `git diff --check` passed. Docker and hosted
  CI were not run by this configuration-only fix.
- Phase 5 Task 5 clean-checkout typecheck fix: the 18-workspace dependency graph was acyclic; an
  isolated worktree started without workspace `dist/**`, passed frozen install and all 18 package
  typechecks, and produced the three declaration entrypoints required by `@app-promo/testing`.
  Current-worktree format, lint, typecheck, image-validation, and diff gates passed. Docker and
  hosted CI were not run.
- Phase 5 Task 5 POSIX symlink assertion fix: focused Task 5 hardening 21/21 and full
  image-validation 143/143 passed with two intentional Docker-only skips; format, lint, typecheck,
  and `git diff --check` passed. The available Docker Desktop WSL distribution has no repository
  mount or Node runtime, so the corrected POSIX-only branch still requires hosted CI attempt #4.
- Phase 5 Task 5 Docker API 1.48 compatibility fix: focused Docker-contract and Task 5 hardening
  tests passed 27/27; full image-validation passed 144/144 with two intentional Docker-only skips;
  format, lint, typecheck, documentation consistency, and `git diff --check` passed. Docker CLI was
  unavailable in the Codex environment, so prepare awaits hosted CI attempt #5.
- Phase 5 Task 5 classic-store post-pull image-ID binding fix: focused Docker-contract and Task 5
  hardening tests passed 28/28; full image-validation passed 145/145 with two intentional
  Docker-only skips; format, lint, typecheck, documentation consistency, and `git diff --check`
  passed. Docker CLI was unavailable in the Codex environment, so final-code prepare remains
  pending for hosted CI attempt #6 and focused user-host re-check.
- Phase 5 Task 5 hosted base-image diagnostic: attempt #6 passed all repository gates through queue
  integration and failed prepare at the unchanged `unsupported_environment / base_image` boundary.
  A separate temporary `ubuntu-24.04` job and deterministic parser/classifier tests collected the
  missing Docker/MCR evidence in run #7 without changing the quality job, production verifier, or
  frozen identities; that temporary tooling is now removed.
- Phase 5 Task 5 frozen base-image identity correction: diagnostic run #7 proved the three-level
  index/manifest/config chain and exposed the prior manifest/config conflation. Focused code and
  contract tests cover the closed two-ID base set, strict derived ID, immutable pull anti-bypass,
  exact bootstrap keys, stale-key rejection, and canonical bootstrap SHA. At that checkpoint, the
  final user-host Docker Desktop pre-push live check remained pending. Focused tests passed 50/50; the full
  image-validation suite passed 149 tests with two intentional Docker-only skips. Format, lint,
  typecheck, immutable profile/golden checks, and `git diff --check` passed.
- Phase 5 Task 5 cross-store base-ID closed-set correction: the failed first pre-push check proved
  Docker Desktop exposes the same frozen compound reference with local `.Id = eff16c...` index,
  while hosted overlay2 exposed `2c1f4e...` config. Base-only acceptance now covers the exact
  index/manifest/config set; derived-image identity and bootstrap SHA remain unchanged. At that
  checkpoint, a new fail-fast `.ps1` live check was pending.
- Phase 5 Task 5 final certification closure: the fail-fast user-host sequence passed prepare,
  raw-byte-identical profile probes, validate for all eight tuples, external-request rejection,
  identity immutability, and corrected residue verification. Hosted CI run `36426191848` (run number
  8) passed all 25 authoritative steps on final implementation commit
  `eba3f5852aa34b4fe60f0db0649994ad9e061259`. Z2 is satisfied; Task 5 is COMPLETE AND
  LIVE-CERTIFIED.

## Known Issues

None within the closed Phase 5 scope.

## Next Recommended Task

> Rerun the full independent Template Studio documentation/pre-implementation review from the new
> Remediation Round 3 baseline. Do not begin implementation until it reports Blocker 0 / High 0 / Medium 0 /
> Low 0.

Template Studio production implementation remains NOT STARTED.

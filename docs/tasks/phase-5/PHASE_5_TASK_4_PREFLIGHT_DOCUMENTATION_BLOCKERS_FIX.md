# Codex Task — Phase 5 Task 4 Preflight Documentation Blockers Fix
## Close Four ACTIVE V1 Gaps Before Task 4 Implementation

## Purpose

This is a DOCUMENTATION-ONLY remediation task.

It exists because the Phase 5 Task 4 mandatory preflight correctly stopped
before implementation with four implementation-significant blockers:

```text
1. profile-selection failure mapping contradiction
2. inspect artifact replacement/cleanliness semantics missing
3. exact .gitignore rule missing
4. validate/update/inspect stdout/stderr contract missing
```

Do NOT implement Task 4 in this task.

Do NOT modify application/tooling/test/resource/profile/golden code.

After this remediation, Task 4 must be re-run from its mandatory preflight.

---

# 1. Baseline

Required implementation baseline ancestor:

```text
07ba645
feat: complete phase 5 task 3 live-certified validation catalog
```

Current Task 4 planning commit may be later than that.

At the time this remediation was created, expected HEAD was:

```text
29fb47d
docs: add phase 5 task 4 implementation plan
```

Do NOT require exact HEAD equality if this remediation task document itself has
been committed afterward.

Required checks:

```text
git merge-base --is-ancestor 07ba645 HEAD
```

must exit `0`.

The repository must contain the canonical Task 4 plan:

```text
docs/tasks/phase-5/PHASE_5_TASK_4_GOLDEN_ORACLE_VALIDATION_COMMANDS_SAFE_WRITEBACK.md
```

Working-tree rule for this remediation:

```text
clean
OR
only this remediation task document is untracked/modified
```

Allowed self-document path:

```text
docs/tasks/phase-5/PHASE_5_TASK_4_PREFLIGHT_DOCUMENTATION_BLOCKERS_FIX.md
```

Any unrelated working-tree change:

```text
STOP
report exact blocker
```

---

# 2. Required reading order

Read exactly:

```text
AGENTS.md
docs/index.md
docs/plans/CURRENT_STATE.md
ARCHITECTURE.md

docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md

docs/tasks/phase-5/PHASE_5_TASK_4_GOLDEN_ORACLE_VALIDATION_COMMANDS_SAFE_WRITEBACK.md
```

Then inspect the ACTIVE failure-code/stage unions and the existing CLI failure
framing source only as needed to keep documentation aligned:

```text
scripts/image-validation/cli.mjs
scripts/image-validation/contracts.mjs
```

Historical remediation documents are NON-NORMATIVE evidence only.

The decisions in THIS task are the exact remediation decisions to write into
the ACTIVE authority.

---

# 3. Scope

Modify documentation/status only.

Expected files:

```text
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/tasks/phase-5/PHASE_5_TASK_4_GOLDEN_ORACLE_VALIDATION_COMMANDS_SAFE_WRITEBACK.md
docs/plans/CURRENT_STATE.md
docs/index.md
```

plus this task document if repository convention tracks task files.

Do NOT modify:

```text
apps/**
packages/**
scripts/image-validation/**
test/image-output-validation/**
package.json
pnpm-lock.yaml
.gitignore
CI
database
migrations
```

`.gitignore` is NOT edited here. This task only freezes the exact Task 4 rule
that implementation must later add.

---

# 4. Blocker 1 — profile-selection failure mapping

## Canonical decision

Distinguish:

```text
A. malformed/invalid profile registry or bootstrap agreement
B. valid registry but current exact runtime/environment matches zero profiles
```

Canonical mapping:

### A — malformed registry / invalid profile metadata

Examples:

```text
profiles.json JSON invalid
profiles.json schema invalid
unknown key
profile fingerprint/profileId derivation invalid
duplicate/ambiguous registry identity
active profile metadata contradicts committed bootstrap
```

remain:

```text
profile_manifest_failure
stage = profile_bootstrap
```

where the existing exhaustive matrix already assigns that domain.

### B — valid registry, zero exact runtime match

If:

```text
profiles.json is valid
bootstrap/profile metadata is structurally valid
but the observed exact runtime environment matches zero registered profiles
```

the ONE canonical failure is:

```text
unsupported_environment
stage = profile_bootstrap
```

This is NOT profile-manifest corruption.

Rationale:

```text
the registry is valid;
the current environment is unsupported.
```

Update every ACTIVE section and the ONE exhaustive operation matrix to use this
same mapping.

Remove the conflicting row:

```text
0 exact runtime matches
→ profile_manifest_failure / profile_bootstrap
```

if present.

No second mapping may remain.

---

# 5. Blocker 1 audit

After editing, search ACTIVE authority for all zero-match/profile-selection
wording.

Required result:

```text
valid registry + zero exact runtime match
→ unsupported_environment / profile_bootstrap
```

Everywhere.

Do not change:

```text
>1 exact match / duplicate ambiguous registry identity
```

unless the ACTIVE matrix already classifies it as registry corruption.

Keep registry corruption distinct from unsupported runtime.

---

# 6. Blocker 2 — inspect artifact destination ownership

Freeze the exact Task 4 destination:

```text
.artifacts/image-output-validation/<activeProfileId>/
```

The root:

```text
.artifacts/image-output-validation/
```

is a repository-owned LOCAL/TEST tooling artifact root.

The profile directory is wholly owned by Phase 5 inspect tooling.

However, Task 4 MUST NOT blindly recursively delete unsafe/unrecognized
filesystem structures.

---

# 7. Existing inspect destination precondition

Before inspect write-back mutates the destination, host performs safe
filesystem checks.

The destination profile directory may be:

```text
absent
OR
an existing real directory
```

If present:

```text
lstat/realpath/reparse rules from ACTIVE host filesystem contract apply
directory itself must not be symlink/reparse redirection
all ancestors must remain inside canonical artifact root
```

Its direct contents may contain ONLY canonical inspect artifact filenames for
the exact required fixture/time tuple set:

```text
<fixtureId>--t<timeMs>.actual.png
<fixtureId>--t<timeMs>.expected.png
<fixtureId>--t<timeMs>.diff.png
<fixtureId>--t<timeMs>.json
```

Rules:

```text
regular files only
no subdirectories
no symlink
no junction/reparse
no unknown file
no editor backup/temp file
no alternate extension
no tuple outside exact registry/time matrix
```

An unsafe path/reparse case uses the existing canonical filesystem-path failure.

A safe but unexpected/unowned artifact entry maps:

```text
filesystem_write_failure
stage = host_writeback
```

No deletion begins.

This precondition exists so inspect never deletes an unrelated user-created
file merely because it was placed under the artifact profile directory.

---

# 8. New inspect artifact set

For the current Task 4 contract, each successfully processed tuple owns:

### Match

Exactly:

```text
<fixtureId>--t<timeMs>.actual.png
<fixtureId>--t<timeMs>.expected.png
<fixtureId>--t<timeMs>.json
```

No diff PNG.

Diagnostic invariant:

```text
outcome = "match"
mismatchPixelCount = 0
diffSha256 = null
```

### Pixel mismatch

Exactly:

```text
<fixtureId>--t<timeMs>.actual.png
<fixtureId>--t<timeMs>.expected.png
<fixtureId>--t<timeMs>.diff.png
<fixtureId>--t<timeMs>.json
```

Diagnostic invariant:

```text
outcome = "pixel_mismatch"
mismatchPixelCount >= 1
diffSha256 = SHA-256(raw diff PNG bytes)
```

This current rule SUPERSEDES any historical/non-normative wording that required
a diff PNG for a matching tuple.

Synchronize the ACTIVE Diagnostic JSON schema so:

```ts
diffSha256: string | null
```

with exact invariant:

```text
match          -> null
pixel_mismatch -> lowercase 64-hex
```

---

# 9. Inspect complete-replacement semantics

Inspect artifact write-back is COMPLETE REPLACEMENT of:

```text
.artifacts/image-output-validation/<activeProfileId>/
```

with the newly verified exact artifact set.

Therefore:

```text
a stale .diff.png from a previous mismatch MUST disappear
when the same tuple is now a match
```

No per-file merge semantics.

No "leave old artifact if not overwritten" behavior.

No glob-based deletion before the new set is fully staged and verified.

---

# 10. Inspect transactional replacement algorithm

After the container exchange has been COMPLETELY verified and before any
destination mutation:

```text
1. verify artifact root ancestry/final-leaf safety
2. verify existing destination precondition from Sections 7–8
3. construct the complete new exact artifact set in a transaction staging
   directory on the SAME filesystem as the destination parent
4. verify staged exact set, raw byteLength/SHA and regular-file safety
```

Canonical transaction-private sibling names are derived only from the launcher
owned `runId`:

```text
.artifacts/image-output-validation/.inspect-stage-<runId>
.artifacts/image-output-validation/.inspect-backup-<runId>
```

They are tooling-owned transaction directories.

Before use:

```text
must not pre-exist
must pass safe final-leaf checks
```

Commit sequence:

### Destination absent

```text
rename stage directory -> <activeProfileId>
```

Then success cleanup verifies no stage/backup remains.

### Destination exists

```text
1. rename <activeProfileId> -> .inspect-backup-<runId>
2. rename .inspect-stage-<runId> -> <activeProfileId>
3. remove .inspect-backup-<runId> only after the new destination is installed
```

No cross-volume rename.

The stage directory MUST be created under the exact artifact root so directory
renames remain same-filesystem operations.

---

# 11. Inspect replacement failure / rollback

Any staging/write/rename/removal failure:

```text
filesystem_write_failure
stage = host_writeback
```

If failure occurs BEFORE the old destination is renamed:

```text
old destination remains unchanged
remove owned stage
```

If old destination was renamed to backup but new destination was not installed:

```text
restore backup -> <activeProfileId>
remove owned stage
```

If new destination was installed but final backup removal fails:

```text
command reports filesystem_write_failure / host_writeback
attempt rollback:
  rename new destination back to owned stage
  rename backup back to <activeProfileId>
  remove owned stage
```

If rollback itself fails:

```text
filesystem_write_failure / host_writeback remains PRIMARY
rollback/cleanup failure is SECONDARY sanitized diagnostic
command MUST NOT report success
```

No arbitrary recursive cleanup.

Only exact run-owned:

```text
.inspect-stage-<runId>
.inspect-backup-<runId>
```

may be cleaned by this transaction.

On successful inspect write-back:

```text
destination exact set == newly verified artifact set
stage absent
backup absent
```

---

# 12. Inspect cleanliness tests required by Task 4

Update the Task 4 plan so implementation MUST test:

```text
absent destination -> successful install
existing clean destination -> successful replacement
old mismatch diff -> new match -> stale diff removed
old match -> new mismatch -> diff added
unexpected regular file -> refuse before mutation
subdirectory -> refuse
symlink/reparse -> refuse
stage-name collision -> refuse
backup-name collision -> refuse
failure before swap -> old state unchanged
failure after old->backup -> old state restored
failure after new install but before backup cleanup -> rollback attempted
successful result leaves no transaction dirs
```

---

# 13. Blocker 3 — exact `.gitignore` rule

Freeze EXACTLY this repository-root `.gitignore` line:

```gitignore
.artifacts/image-output-validation/
```

Task 4 implementation MUST ensure this exact pattern exists before inspect
artifact writing is considered complete.

Rules:

```text
do not use a broader pattern as the canonical Task 4 implementation
do not ignore test/image-output-validation/goldens/
do not ignore test/
do not ignore all .artifacts/ unless it already existed independently
```

If a broader pre-existing ignore happens to cover it, the Task 4 implementation
still adds/retains the exact line above unless repository `.gitignore`
conventions prohibit duplicates; if an exact equivalent root rule already
exists, do not duplicate it.

Canonical committed goldens remain TRACKED.

The inspect artifact root remains UNTRACKED/ignored.

---

# 14. Blocker 4 — common output framing

Freeze a common stdout/stderr contract for:

```text
validate
update
inspect
```

This contract is separate from `profile-probe`, whose already-frozen `--json`
attestation behavior remains unchanged.

For these three Task 4 commands:

```text
stdout is machine-readable only
stderr is failure diagnostics only
no ANSI
no progress bar
no human prose on stdout
```

All success/summary JSON uses:

```text
recursive object-key lexical ordering
compact JSON
UTF-8
no BOM
exactly one final LF
```

No extra blank line.

No absolute paths.

No stack traces.

No raw binary/base64 payloads.

No full environment dump.

---

# 15. Common failure framing

For:

```text
validate
update
inspect
```

when a command terminates because of a normal Phase 5 failure:

```text
stdout = empty
```

EXCEPT the trusted inspect pixel-mismatch case defined later.

Primary failure on stderr is exactly one compact JSON line:

```ts
interface ImageValidationCommandFailureOutputV1 {
  readonly code: ImageValidationFailureCodeV1;
  readonly stage: ImageValidationFailureStageV1;
  readonly message: string;
}
```

Canonical JSON bytes plus ONE LF.

If secondary cleanup/rollback failures exist:

```text
one additional compact JSON line per secondary failure
after the primary line
in deterministic occurrence order
```

Every secondary line has the same exact object shape.

No prefix such as:

```text
ERROR:
warning:
```

No ANSI.

Exit:

```text
nonzero
```

This aligns Task 4 with the existing private CLI sanitized failure behavior.

---

# 16. Validate success output

Freeze:

```ts
interface ImageValidationValidateSuccessOutputV1 {
  readonly schemaVersion: 1;
  readonly command: "validate";
  readonly profileId: string;
  readonly outcome: "match";
  readonly validatedTupleCount: number;
}
```

Exact invariants:

```text
profileId = active verified profile
validatedTupleCount = exact required tuple count = 8 for current V1 registry
outcome = "match"
```

Success:

```text
stdout = canonical compact JSON + LF
stderr = empty
exit = 0
```

Any mismatch/failure:

```text
stdout = empty
stderr = failure framing
exit != 0
```

Validate performs no repository write.

---

# 17. Update success output

Freeze:

```ts
interface ImageValidationUpdateSuccessOutputV1 {
  readonly schemaVersion: 1;
  readonly command: "update";
  readonly profileId: string;
  readonly entryCount: number;

  readonly createdCount: number;
  readonly replacedCount: number;
  readonly unchangedByteCount: number;
  readonly removedObsoleteCount: number;

  readonly manifestChanged: boolean;
}
```

Invariants:

```text
entryCount = exact required golden PNG count = 8 for current V1 registry

createdCount >= 0
replacedCount >= 0
unchangedByteCount >= 0
removedObsoleteCount >= 0

createdCount + replacedCount + unchangedByteCount
= entryCount
```

`removedObsoleteCount` is separate because obsolete old-manifest-owned PNGs are
not part of the new entry count.

`manifestChanged` is exact boolean comparing old/new canonical manifest bytes
(or `true` when no prior manifest existed).

Only AFTER verified host golden transaction succeeds:

```text
stdout = canonical compact JSON + LF
stderr = empty
exit = 0
```

On transfer/write-back/rollback failure:

```text
stdout = empty
stderr = failure framing
exit != 0
```

No automatic Git operation.

---

# 18. Inspect success/mismatch summary output

Freeze one summary schema:

```ts
interface ImageValidationInspectSummaryOutputV1 {
  readonly schemaVersion: 1;
  readonly command: "inspect";
  readonly profileId: string;

  readonly outcome:
    | "match"
    | "pixel_mismatch";

  readonly tupleCount: number;
  readonly mismatchCount: number;
  readonly artifactFileCount: number;
}
```

Current V1:

```text
tupleCount = 8
```

For match:

```text
outcome = "match"
mismatchCount = 0
artifactFileCount = 3 * tupleCount = 24
```

because each matching tuple writes:

```text
actual
expected
diagnostic JSON
```

For pixel mismatch:

```text
outcome = "pixel_mismatch"
mismatchCount >= 1
artifactFileCount =
  (3 * tupleCount) + mismatchCount
```

because only mismatching tuples add a diff PNG.

---

# 19. Inspect match framing

After trusted transfer verification AND successful artifact write-back:

```text
stdout = ImageValidationInspectSummaryOutputV1 canonical JSON + LF
stderr = empty
exit = 0
```

---

# 20. Inspect trusted pixel-mismatch framing

A trusted inspect pixel mismatch is special because diagnostic artifacts are
successfully produced but the semantic validation result is failure.

After:

```text
transfer trusted
artifact write-back successful
```

emit:

```text
stdout =
ImageValidationInspectSummaryOutputV1
with outcome="pixel_mismatch"
+ LF
```

Then stderr contains exactly the canonical PRIMARY failure line:

```text
code  = "pixel_golden_mismatch"
stage = "pixel_compare"
```

with sanitized message.

Exit:

```text
nonzero
```

If artifact write-back also fails, preserve the already-frozen precedence:

```text
pixel_golden_mismatch remains primary
filesystem_write_failure / host_writeback is secondary
```

In that write-back-failure case:

```text
stdout = empty
```

because a completed artifact summary must not be claimed.

Stderr contains primary then secondary canonical JSON lines.

---

# 21. Inspect non-pixel failure framing

For any non-pixel pipeline/transfer/path/profile/resource/etc failure:

```text
stdout = empty
stderr = canonical failure line(s)
exit != 0
```

No incomplete summary.

---

# 22. Output-contract tests required by Task 4

Update Task 4 acceptance/tests to prove exact bytes/framing for:

```text
validate success
validate mismatch/failure

update success
update writeback failure

inspect match
inspect trusted pixel mismatch with successful artifacts
inspect pixel mismatch + artifact writeback failure
inspect non-pixel failure
secondary cleanup diagnostics
```

Assertions must include:

```text
final LF
no CR
no extra blank line
no ANSI
no stdout contamination
canonical object key ordering
exact schema/no unknown keys
exit status
```

---

# 23. Diagnostic JSON null correction

Because current Task 4 contract says match has no diff PNG, ensure ACTIVE
Diagnostic JSON V1 is:

```ts
interface ImageValidationInspectDiagnosticV1 {
  readonly schemaVersion: 1;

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

Exact invariant:

```text
match:
  mismatchPixelCount = 0
  diffSha256 = null
  no diff PNG

pixel_mismatch:
  mismatchPixelCount >= 1
  diffSha256 = lowercase SHA-256 of raw diff PNG
  diff PNG exists
```

Remove any ACTIVE contradiction that still declares:

```text
diffSha256: string
```

for match.

Historical text may remain only when clearly non-normative.

---

# 24. Inspect transfer/file cardinality synchronization

Synchronize ACTIVE Inspect Result V3 / transfer exact-set wording with the
current match/mismatch artifact rule.

For all eight tuples:

Base artifact files:

```text
actual PNG
expected PNG
diagnostic JSON
```

Therefore:

```text
base count = 3 * tupleCount
```

Add exactly:

```text
one diff PNG per pixel-mismatching tuple
```

Therefore transfer artifact cardinality:

```text
artifactFileCount =
(3 * tupleCount) + mismatchCount
```

Outer transport also contains its already-frozen control files:

```text
result.json
result.sha256
```

according to the ACTIVE exchange contract.

Do not count those two control files as tuple artifacts.

Remove any ACTIVE rule requiring exactly:

```text
4 * tupleCount
```

for a match-capable inspect transfer.

---

# 25. Task 4 plan synchronization

Update:

```text
docs/tasks/phase-5/PHASE_5_TASK_4_GOLDEN_ORACLE_VALIDATION_COMMANDS_SAFE_WRITEBACK.md
```

so it no longer asks the implementer to discover decisions that are now frozen.

In particular synchronize:

```text
profile zero-match mapping
inspect destination precondition/replacement/rollback
stale diff removal
exact .gitignore line
Diagnostic JSON diffSha256 nullability
inspect artifact cardinality
validate/update/inspect stdout/stderr schemas
exit behavior
```

Do not broaden Task 4 scope.

---

# 26. Phase 5 plan synchronization

Update:

```text
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
```

Task 4 acceptance criteria must explicitly include:

```text
valid registry + zero exact runtime match
  -> unsupported_environment / profile_bootstrap

exact inspect complete-replacement transaction
stale diff removal on mismatch->match
exact .gitignore line
exact command output framing
Diagnostic JSON diffSha256 null on match
```

No Task 5 ownership drift.

---

# 27. CURRENT_STATE

After this remediation succeeds, Task 4 implementation has still NOT begun.

Use status equivalent to:

```text
Phase 5 — Implementation in progress

Task 2 — COMPLETE AND LIVE-CERTIFIED
Task 3 — COMPLETE AND LIVE-CERTIFIED
Task 4 — NOT STARTED

Task 4 preflight documentation blockers:
resolved by documentation remediation

Next action:
re-run PHASE_5_TASK_4_GOLDEN_ORACLE_VALIDATION_COMMANDS_SAFE_WRITEBACK.md
from mandatory preflight.

Task 5 — NOT STARTED
```

Do NOT mark Task 4 implemented.

Do NOT mark Task 4 complete.

---

# 28. docs/index

Keep canonical architecture/plan/task availability consistent.

Index this remediation task if current repository convention indexes Phase 5
task documents.

Do not change completed Phase 2/3/4 statuses.

---

# 29. Mandatory self-audit

Before completion, search ACTIVE authority and answer all:

```text
A. zero exact profile match has exactly one code/stage?
B. profile registry corruption remains distinct?
C. inspect existing destination precondition exact?
D. stale diff guaranteed removed on mismatch->match?
E. inspect replacement order exact?
F. inspect rollback exact?
G. transaction temp/backup names run-owned?
H. exact .gitignore pattern frozen?
I. canonical goldens explicitly not ignored?
J. validate success stdout exact?
K. update success stdout exact?
L. inspect match stdout exact?
M. inspect trusted mismatch stdout/stderr/exit exact?
N. ordinary failure stdout empty?
O. secondary failure line framing exact?
P. Diagnostic JSON diffSha256 nullable only on match?
Q. inspect transfer cardinality consistent with 3/4-per-tuple rule?
R. Task 4 plan contains no remaining "ACTIVE docs must decide this" gap for the
   four incoming blockers?
```

Every answer must be:

```text
YES
```

If any is NO:

```text
remediation incomplete
do not authorize Task 4 implementation
```

---

# 30. Documentation gates

Run:

```text
pnpm format:check
pnpm lint
pnpm security:secrets
git diff --check
```

Run repository-native docs/index/link consistency checks.

No application implementation gate is required merely because this is a docs
task, but do not skip repository-mandated documentation gates.

---

# 31. Completion report

Return exactly:

## Documents Changed

## Incoming Blockers

List the four blockers.

## B1 — Profile Failure Mapping

Report the single canonical result:

```text
valid registry + zero exact runtime match
→ unsupported_environment / profile_bootstrap
```

## B2 — Inspect Replacement

Report:

```text
destination precondition
allowed old contents
complete replacement
stage/backup names
commit order
stale diff removal
rollback
failure precedence
```

## B3 — .gitignore

Report exact line:

```text
.artifacts/image-output-validation/
```

## B4 — Command Output Contract

Report exact success schemas/framing for:

```text
validate
update
inspect
```

and exact failure framing.

## Diagnostic / Cardinality Alignment

Report:

```text
match diffSha256 = null
match has no diff PNG
artifactFileCount = 3*tupleCount + mismatchCount
```

## Mandatory A–R Self-Audit

Every item YES.

## Documentation Gates

## Scope Audit

Confirm:

```text
no source implementation
no tests implementation
no resource/profile/golden mutation
no .gitignore edit
no package/lockfile change
no Task 5 work
```

## Status

Use exactly:

```text
Phase 5 Task 4 — NOT STARTED
Task 4 preflight documentation blockers resolved
Task 5 — NOT STARTED
```

## Next Action

Use exactly:

**Re-run `PHASE_5_TASK_4_GOLDEN_ORACLE_VALIDATION_COMMANDS_SAFE_WRITEBACK.md` from mandatory preflight. Do not start Task 5.**

## Final Decision

Use exactly one:

**Task 4 preflight documentation blockers are resolved. Task 4 implementation has NOT started; re-run its mandatory preflight.**

or

**Task 4 preflight documentation remediation is incomplete. Do not start Task 4 implementation or Task 5.**

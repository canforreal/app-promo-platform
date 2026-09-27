# Codex Task — Phase 4 Task 5 Disposed Command Result Contract Fix
## Synchronous Command Acceptance / Rejection Without Mutating Terminal Snapshot

Phase 4 Task 5 preflight correctly stopped before implementation.

No implementation files were changed.

Verified blocker:

```text
D1 — Commands issued after controller disposal are documented as rejected with
     diagnostic domain `disposed`, but the terminal controller snapshot is also
     required to remain:

     status = disposed
     diagnostic = null

     and no separate command-return/error channel is currently defined.
```

This leaves the disposed rejection unobservable.

This task resolves ONLY D1.

This is DOCUMENTATION ONLY.

Do NOT implement the Task 5 controller.

Do NOT begin Task 6.

After this fix, re-run the canonical Task 5 implementation task.

---

# Canonical Decision

Browser Live Preview Task 5 commands use a SYNCHRONOUS COMMAND-RESULT contract
for immediate acceptance/rejection.

The command result is separate from the observable render snapshot.

Canonical model:

```text
command call
→ synchronous accept/reject result

accepted command
→ asynchronous compile/resolve/render lifecycle
→ observable through getSnapshot()/subscribe()

rejected command
→ does not become a render intent
→ does not mutate the observable controller snapshot
```

Therefore a disposed controller can reject a command with a `disposed`
diagnostic while its terminal snapshot remains unchanged.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `ARCHITECTURE.md`
4. `docs/plans/CURRENT_STATE.md`
5. `docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md`
6. `docs/architecture/LIVE_PREVIEW.md`
7. `docs/architecture/SCENE_ENGINE.md`
8. `docs/architecture/SCENE_RENDERER.md`
9. current Browser Live Preview Task 3/4 public contracts
10. canonical Task 5 instruction:
    `docs/tasks/phase-4/PHASE_4_TASK_5_COMPILE_RESOLVE_RENDER_PREVIEW_CONTROLLER.md`

Do not load Task 6+ implementation areas.

---

# 0. Mandatory Preflight

Independently re-verify:

```text
A. Terminal disposed snapshot is canonical:
   status = disposed
   diagnostic = null

B. getSnapshot()/subscribe() is the canonical observable-state channel.

C. Existing Task 5 docs say commands after disposal are rejected with domain
   `disposed`.

D. No current public Task 5 command-result type exists.

E. No existing canonical source already defines a different immediate command
   rejection channel.
```

If an equivalent command-result contract already exists:

```text
STOP.
Do not create a duplicate.
Report the existing source and only synchronize stale docs.
```

If current canonical docs explicitly require rejected commands to mutate the
snapshot:

```text
STOP.
Report the conflict.
```

---

# 1. Scope

This fix may update only:

```text
docs/architecture/LIVE_PREVIEW.md
docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md
docs/plans/CURRENT_STATE.md
docs/tasks/phase-4/PHASE_4_TASK_5_COMPILE_RESOLVE_RENDER_PREVIEW_CONTROLLER.md
```

Update `PRODUCT_SPEC.md` only if repository style requires a user-visible note;
normally it should not need this internal controller detail.

No production code/tests/manifests/lockfile changes.

---

# 2. Command Result Type

Task 5 must define one canonical synchronous command-result contract equivalent
to:

```ts
type BrowserLivePreviewCommandResultV1 =
  | {
      readonly ok: true;
    }
  | {
      readonly ok: false;
      readonly diagnostic: BrowserLivePreviewDiagnosticV1;
    };
```

Use repository naming conventions if the exact type name differs.

There must be ONE command-result model.

Do NOT create different result unions for each command unless an existing
canonical public API requires it.

---

# 3. Meaning of `ok: true`

```text
ok: true
```

means only:

> The controller accepted the command as a new valid controller intent or
> lifecycle operation.

It does NOT mean:

```text
compile succeeded
resolve succeeded
renderer succeeded
frame committed
resource preparation succeeded
```

Those asynchronous results remain observable through:

```text
getSnapshot()
subscribe(...)
```

---

# 4. Meaning of `ok: false`

```text
ok: false
```

means:

> The command was rejected synchronously before becoming an accepted preview
> intent.

A rejected command:

```text
does not increment the render generation
does not replace pending intent
does not abort active renderer work
does not compile
does not resolve
does not create resource scope
does not invoke renderer
does not mutate Canvas
does not publish a new observable snapshot
```

unless another canonical lifecycle operation such as `dispose()` itself is the
command causing the terminal snapshot transition.

---

# 5. Immediate Rejection Domains

Task 5 synchronous command rejection may use only diagnostics whose cause is
known at call time without asynchronous Engine/Renderer work.

Canonical immediate rejection cases:

```text
controller already disposed
→ domain = disposed

non-finite explicit time
→ domain = controller_input

negative explicit time
→ domain = controller_input

other malformed Task-5-owned synchronous command argument
→ domain = controller_input
```

Do NOT use command-result rejection for asynchronous lower-layer failures.

---

# 6. Above-Duration Time When Duration Is Already Known

If the CURRENT document revision already has a successful compiled snapshot and
therefore:

```text
totalDurationMs != null
```

then:

```text
request time > totalDurationMs
```

is synchronously knowable and MUST return:

```text
ok = false
diagnostic.domain = controller_input
```

No new intent is created.

Observable snapshot remains unchanged.

---

# 7. Above-Duration Time Before Compile Exists

If:

```text
timeMs is finite
timeMs >= 0
totalDurationMs == null
```

then the upper bound is not yet synchronously knowable.

Canonical behavior:

```text
command returns ok = true
intent is accepted
compile begins asynchronously
```

After compile:

```text
if timeMs > getCompiledTemplateDurationMsV1(compiled)
→ current accepted intent fails asynchronously
→ observable snapshot becomes status = error
→ diagnostic.domain = controller_input
```

This is NOT a synchronous command rejection because the information was not
available when the command was accepted.

---

# 8. Exact Endpoint

When duration is known:

```text
timeMs == totalDurationMs
```

returns:

```text
ok = true
```

and proceeds normally.

Exact endpoint remains valid.

---

# 9. Disposed Command Result

After controller disposal, every Task 5 command other than idempotent repeated
`dispose()` is synchronously rejected.

Canonical result:

```ts
{
  ok: false,
  diagnostic: {
    domain: "disposed",
    // canonical safe code/message/path shape defined by
    // BrowserLivePreviewDiagnosticV1
  }
}
```

Use the exact diagnostic shape/fields already canonical in `LIVE_PREVIEW.md`.

Do NOT mutate terminal snapshot.

---

# 10. Terminal Snapshot Remains Stable

After first successful `dispose()`:

```text
status = disposed
diagnostic = null
```

The same snapshot reference remains returned by:

```text
getSnapshot()
```

until controller object becomes unreachable.

Rejected post-dispose commands:

```text
do not create a new snapshot
do not notify subscribers
do not change diagnostic
```

This resolves the original contradiction.

---

# 11. Repeated `dispose()`

`dispose()` remains idempotent.

Canonical recommendation:

```text
first dispose:
→ terminal disposed snapshot publication
→ existing subscribers notified exactly once

subsequent dispose:
→ no new snapshot
→ no notification
```

If `dispose()` participates in the command-result API:

```text
first dispose → ok: true
later dispose → ok: true
```

because repeated disposal is an accepted idempotent lifecycle operation, not an
error.

If current Task 5 canonical API defines `dispose(): void`, preserve that
signature; do not force it into the command-result union merely for symmetry.

---

# 12. `setDocument(...)`

For an active controller and structurally acceptable command arguments:

```text
setDocument(...)
→ synchronous result ok: true
```

Compile success/failure is asynchronous and observed through snapshot.

After disposal:

```text
setDocument(...)
→ ok: false / disposed
```

No document revision increment.

No snapshot notification.

---

# 13. Explicit Render-Time Command

For the canonical Task 5 render-intent operation:

```text
requestRenderAtTime(...)
```

or actual repository-equivalent name:

```text
active controller + synchronously valid request
→ ok: true

disposed
→ ok: false / disposed

non-finite / negative
→ ok: false / controller_input

known duration + above endpoint
→ ok: false / controller_input
```

Do not call this command `seek()` in Task 5; playback seek remains Task 6.

---

# 14. Snapshot Diagnostic vs Command Diagnostic

The two channels have different meanings.

## Command diagnostic

```text
synchronous command was rejected before acceptance
```

Returned directly from command.

Does NOT modify observable snapshot.

## Snapshot diagnostic

```text
an ACCEPTED intent later failed during asynchronous controller work
```

Published through:

```text
getSnapshot()
subscribe()
```

This distinction MUST be explicit in `LIVE_PREVIEW.md`.

---

# 15. No Duplicate Error Publication

A synchronous rejected command:

```text
returns diagnostic directly
```

and MUST NOT publish the same diagnostic into the snapshot.

An accepted command that later fails:

```text
does not retroactively return a new synchronous result
```

and publishes the failure only through observable state.

No duplicate reporting.

---

# 16. Diagnostic Safety

Command-result diagnostics use the same canonical safe diagnostic/redaction
rules as snapshot diagnostics.

Never include raw:

```text
Error
DOMException
stack
cause
Canvas
resource session
Blob/File
private URL
authorization metadata
```

---

# 17. Listener Semantics

Because rejected commands do not mutate snapshot:

```text
subscribers are NOT notified
```

for synchronous command rejection.

Subscribers observe only actual snapshot publications.

---

# 18. Re-Entrant Listener Commands

If a listener synchronously issues a command during notification:

```text
accepted command
→ normal generation/single-flight processing

rejected command
→ synchronous command result only
→ no nested snapshot publication caused solely by rejection
```

This keeps notification behavior deterministic.

---

# 19. Task 6 Boundary

Future Task 6 may expose higher-level playback commands.

Those commands may internally use the Task 5 command-result contract.

Task 5 does NOT add:

```text
play
pause
seek
replay
ended
visibility
RAF
```

in this fix.

---

# DOCUMENT SYNCHRONIZATION

# 20. LIVE_PREVIEW.md

Add an explicit:

```text
Command Acceptance / Rejection Contract
```

section defining:

```text
BrowserLivePreviewCommandResultV1
ok true semantics
ok false semantics
disposed rejection
controller_input immediate rejection
known-duration rejection
unknown-duration asynchronous validation
snapshot-vs-command diagnostic separation
no subscriber notification on rejected command
```

---

# 21. Observation Section

Clarify terminal disposed snapshot:

```text
status = disposed
diagnostic = null
```

remains stable even when later commands are rejected.

State that post-dispose `disposed` diagnostic is returned by the command result,
not stored in the terminal snapshot.

---

# 22. Phase 4 Plan

Record:

```text
Task 5 preflight correctly stopped.
Disposed-command observability blocker identified and fixed.
Task 5 remains incomplete.
Next action: re-run Task 5.
Task 6 remains not started.
```

---

# 23. Canonical Task 5 Instruction

Update:

```text
docs/tasks/phase-4/PHASE_4_TASK_5_COMPILE_RESOLVE_RENDER_PREVIEW_CONTROLLER.md
```

to require the synchronous command-result contract.

Add tests for:

```text
disposed command result
terminal snapshot unchanged
no subscriber notification on rejected command
controller_input synchronous rejection
known-duration above-endpoint synchronous rejection
unknown-duration above-endpoint accepted then asynchronous snapshot error
exact endpoint accepted
```

Remove any wording that implies disposed command diagnostic must be published
inside the terminal snapshot.

---

# 24. CURRENT_STATE

Record:

```text
Phase 4 Task 5 preflight stopped correctly.

Blocker:
disposed command rejection had no observable channel because terminal snapshot
must remain diagnostic=null.

Canonical synchronous command-result contract added.

Task 5 remains incomplete.
Next action: re-run Phase 4 Task 5.
Task 6 remains not started.
```

---

# 25. No Implementation Changes

Do NOT modify:

```text
apps/*
packages/*/src/*
packages/*/test/*
package.json
pnpm-lock.yaml
```

This is documentation-only.

---

# 26. Frozen Contracts

Do NOT change:

```text
Scene Graph 1.1
Template Engine public APIs
getCompiledTemplateDurationMsV1
Scene Renderer public APIs
Task 3 Canvas APIs
Task 4 resource-session APIs
Task 4 settle(): void
```

The new command-result contract belongs to future Task 5 Browser Live Preview
controller API only.

---

# 27. Documentation Self-Audit

After edits, verify exactly one canonical answer exists for:

```text
how disposed command rejection is observed
whether terminal disposed snapshot changes
whether rejected commands notify subscribers
whether rejected commands increment generation
whether rejected commands abort active work
whether rejected commands mutate Canvas
known-duration above-endpoint behavior
unknown-duration above-endpoint behavior
exact endpoint behavior
command diagnostic vs snapshot diagnostic
setDocument after dispose
requestRenderAtTime after dispose
repeated dispose
```

---

# 28. Documentation Gates

Run at minimum:

```text
pnpm format:check
pnpm lint
pnpm security:secrets
docs/index AVAILABLE-target consistency
local documentation-link consistency
```

Report actual results.

---

# Completion Gate

Complete only if:

```text
[ ] blocker independently re-verified
[ ] one synchronous command-result contract defined
[ ] ok:true meaning exact
[ ] ok:false meaning exact
[ ] rejected command creates no intent
[ ] rejected command increments no generation
[ ] rejected command causes no abort
[ ] rejected command causes no lower-layer call
[ ] rejected command causes no Canvas mutation
[ ] rejected command causes no snapshot publication
[ ] disposed rejection domain exact
[ ] terminal disposed snapshot remains diagnostic=null
[ ] post-dispose snapshot reference remains stable
[ ] no subscriber notification on rejected disposed command
[ ] controller_input immediate rejection exact
[ ] known-duration above-endpoint synchronous rejection exact
[ ] unknown-duration above-endpoint accepted then async validation exact
[ ] exact endpoint accepted
[ ] command diagnostic / snapshot diagnostic distinction exact
[ ] no duplicate error publication
[ ] diagnostic redaction preserved
[ ] repeated dispose behavior exact
[ ] setDocument post-dispose exact
[ ] render-time command post-dispose exact
[ ] Task 6 playback state not introduced
[ ] LIVE_PREVIEW synchronized
[ ] Phase 4 plan synchronized
[ ] Task 5 instruction synchronized
[ ] CURRENT_STATE synchronized
[ ] no production/test/manifest/lockfile changes
[ ] Task 5 remains incomplete
[ ] Task 6 not started
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

List changed documentation/task/status files.

## Preflight

Confirm the disposed-command observability blocker was independently re-verified.

## Command Result Contract

Report the exact synchronous accept/reject result shape and meaning.

## Disposed Commands

Report:

- post-dispose command result,
- terminal snapshot behavior,
- subscriber behavior,
- repeated dispose behavior.

## Controller Input Rejection

Report:

- non-finite,
- negative,
- known-duration above endpoint,
- exact endpoint,
- unknown-duration upper-bound validation behavior.

## Observation Separation

Explain command diagnostics vs asynchronous snapshot diagnostics and confirm no
duplicate publication.

## Frozen Contracts

Confirm lower-layer Engine/Renderer/Task 3/Task 4 contracts remain unchanged.

## Code / Dependencies

State exactly:

```text
No production code, tests, dependencies, manifests, lockfiles or migrations were changed.
```

## Documentation Status

Report LIVE_PREVIEW, Phase 4 plan, canonical Task 5 instruction and
CURRENT_STATE updates.

## Gates

Report documentation gate results.

## Known Issues

List any remaining implementation-blocking Task 5 ambiguity.

## Final Decision

Use exactly one:

**Phase 4 Task 5 disposed-command contract fixed. Re-run Phase 4 Task 5.**

or:

**Phase 4 Task 5 disposed-command contract remains ambiguous. Do not re-run Task 5 yet.**

Do not begin Task 5 implementation automatically.

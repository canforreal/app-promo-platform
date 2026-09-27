# Codex Task — Phase 2 / Task 1 Documentation Fix
## Canonicalize TemplateEngineError.path Before Re-running Task 1

This is a DOCUMENTATION-ONLY correction task.

Do NOT:

- write application code
- modify TypeScript/JavaScript source
- modify tests
- install dependencies
- modify package manifests or lockfiles
- modify migrations
- begin Phase 2 Task 1 implementation
- begin Task 2
- begin Scene Renderer work

The purpose of this task is to resolve the single canonical contradiction that correctly blocked Phase 2 Task 1.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `ARCHITECTURE.md`
5. `docs/architecture/SCENE_ENGINE.md`
6. `docs/plans/PHASE_2_SCENE_ENGINE.md`
7. `docs/tasks/phase-2/PHASE_2_TASK_1_SCENE_GRAPH_CONTRACT_FOUNDATION.md`

Do not load unrelated documentation.

---

# Current Blocker

Task 1 correctly stopped because two documents disagree about:

```text
TemplateEngineError.path
```

Current conflict:

Canonical `SCENE_ENGINE.md` currently describes:

```text
path?: Array<string | number>
```

while the Task 1 implementation task currently describes:

```text
path: string | null
```

These contracts differ in:

- type
- optionality
- serialization behavior
- machine-readable path semantics

Task 1 MUST NOT resume until one exact canonical contract exists everywhere.

---

# 1. Canonical Final Decision

The canonical Phase 2 public error contract MUST use:

```text
TemplateEngineError {
  code: TemplateEngineErrorCode
  path: Array<string | number> | null
  message: string
}
```

This exact contract is normative.

---

# 2. `path` Is Required

The `path` field MUST always exist in the serialized/public error object.

Allowed values:

```text
Array<string | number>
```

or:

```text
null
```

Do NOT use:

```text
undefined
optional property
missing field
```

This provides a stable JSON-safe public contract.

---

# 3. Path Segment Representation

When an error refers to a specific runtime/template-engine input location, use path segments.

Examples:

```json
{
  "code": "unknown_runtime_input",
  "path": ["inputValues", "headline"],
  "message": "..."
}
```

```json
{
  "code": "invalid_font_selection",
  "path": ["fontSelections", "displayFont"],
  "message": "..."
}
```

```json
{
  "code": "unknown_theme_override",
  "path": ["themeOverrides", "brandAccent"],
  "message": "..."
}
```

Array order is root-to-leaf.

---

# 4. Numeric Path Segments

Array indexes MUST use numbers, not preformatted string indexes.

Example:

```json
["activeScenes", 0, "layers", 2]
```

NOT:

```text
"activeScenes[0].layers[2]"
```

This keeps the error path machine-readable.

---

# 5. Null Path

Use:

```text
path: null
```

when the error is not meaningfully attributable to one input location.

Examples may include:

```text
unsupported_grapheme_segmenter
engine_invariant_violation
```

when no more precise public path applies.

Do not invent fake paths merely to avoid null.

---

# 6. No String Path Contract

The public API MUST NOT use:

```text
path: string
```

as the canonical representation.

Human-readable path formatting may be produced later by UI/application code from the segment array.

Template Engine itself returns structured segments.

---

# 7. No Stack Trace

`TemplateEngineError` MUST NOT contain:

```text
stack
cause
internalPath
privateData
```

as public fields.

The only canonical public fields remain:

```text
code
path
message
```

Internal diagnostics may exist separately but are not part of this contract.

---

# 8. SCENE_ENGINE.md Update

Update:

```text
docs/architecture/SCENE_ENGINE.md
```

so every definition/example of `TemplateEngineError` uses exactly:

```text
path: Array<string | number> | null
```

Remove contradictory optional syntax:

```text
path?
```

Remove string-path examples if any exist.

---

# 9. PHASE_2_SCENE_ENGINE.md Update

Update:

```text
docs/plans/PHASE_2_SCENE_ENGINE.md
```

Task 1 requirements must explicitly state:

```text
TemplateEngineError.path is required and is Array<string | number> | null.
```

Planned tests must include:

- array path
- numeric array index
- null path
- missing path rejected
- string path rejected

Do not leave error-path representation to implementation choice.

---

# 10. Task 1 File Update

Because Phase 2 Task 1 has NOT been implemented yet, update the existing active task file:

```text
docs/tasks/phase-2/PHASE_2_TASK_1_SCENE_GRAPH_CONTRACT_FOUNDATION.md
```

Replace the incorrect contract:

```text
path: string | null
```

with:

```text
path: Array<string | number> | null
```

Update all related Task 1 examples/tests/completion criteria consistently.

This task file is still the active implementation instruction, so correcting it is required before re-running it.

---

# 11. Task 1 Required Error Tests

The corrected Task 1 instructions MUST require tests for:

```text
path: ["inputValues", "headline"]
```

accepted.

```text
path: ["activeScenes", 0, "layers", 2]
```

accepted.

```text
path: null
```

accepted.

Missing:

```text
path
```

rejected.

String:

```text
path: "inputValues.headline"
```

rejected.

Unknown error-object fields rejected.

---

# 12. Result Contract Remains Unchanged

Do NOT change:

```text
TemplateEngineResult<T> =
  | { ok: true; value: T }
  | { ok: false; errors: TemplateEngineError[] }
```

Only the `TemplateEngineError.path` contradiction is being fixed.

---

# 13. Error Codes Remain Unchanged

Do NOT alter the established Phase 2 error-code union unless a direct contradiction is discovered.

Expected existing codes remain as already documented, including:

```text
missing_required_runtime_input
unknown_runtime_input
invalid_runtime_input_type
invalid_runtime_input_value
unknown_theme_override
invalid_theme_override
unknown_font_selection
invalid_font_selection
unknown_aspect_variant
unknown_duration_variant
invalid_time
unsupported_grapheme_segmenter
engine_invariant_violation
```

This task is not an error-taxonomy redesign.

---

# 14. Architecture Consistency Sweep

Check `ARCHITECTURE.md` only for any direct mention of Template Engine error path representation.

If none exists, do not modify it.

If a contradictory string/optional path representation exists, align it with:

```text
Array<string | number> | null
```

Do not rewrite unrelated architecture.

---

# 15. CURRENT_STATE Update

Update:

```text
docs/plans/CURRENT_STATE.md
```

to reflect:

```text
Current Phase:
Phase 2 — In Progress / Task 1 pending implementation
```

or the repository's established wording.

Record:

- Task 1 implementation attempted but correctly stopped before code changes
- canonical error-path contradiction was resolved in documentation
- no implementation code has been written yet
- next action is to re-run Phase 2 Task 1

Do NOT mark Task 1 complete.

Do NOT mark Task 2 started.

---

# 16. docs/index.md

No status change should be necessary.

Verify canonical Phase 2 docs remain:

```text
AVAILABLE
```

Do not edit if already correct.

---

# 17. Files Expected To Change

Expected:

```text
docs/architecture/SCENE_ENGINE.md
docs/plans/PHASE_2_SCENE_ENGINE.md
docs/tasks/phase-2/PHASE_2_TASK_1_SCENE_GRAPH_CONTRACT_FOUNDATION.md
docs/plans/CURRENT_STATE.md
```

Possibly:

```text
ARCHITECTURE.md
```

ONLY if it contains a directly contradictory error-path contract.

Do not modify implementation files.

---

# 18. No Code Changes

At completion verify:

```text
no packages/template-engine source changed
no packages/template-schema source changed
no test source changed
no package manifest changed
no lockfile changed
no dependency installed
no migration changed
```

Phase 2 Task 1 implementation must still not have started.

---

# 19. Documentation Consistency Check

Before completion search the relevant Phase 2 documentation for:

```text
TemplateEngineError
path?
path:
string | null
Array<string | number>
```

There must be exactly one public semantic contract:

```text
path: Array<string | number> | null
```

No contradictory optional/string path representation may remain.

---

# 20. Formatting

Run documentation formatting/check only.

Do not run implementation tests as completion evidence for this docs-only task.

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

List changed docs/task files.

## Canonical Error Path

State exactly:

```text
TemplateEngineError.path: Array<string | number> | null
```

## Serialization Rules

Confirm:

- path always present
- arrays are root-to-leaf segments
- numeric indexes remain numbers
- no string path contract
- null used when no specific path applies

## Task 1 Synchronization

Confirm `PHASE_2_TASK_1_SCENE_GRAPH_CONTRACT_FOUNDATION.md` now uses the same canonical contract.

## Code Changes

State exactly:

```text
No implementation code, tests, dependencies, manifests, lockfiles or migrations were changed.
```

## Implementation Status

State exactly:

```text
Phase 2 Task 1 implementation has not started.
```

## Known Issues

List any remaining error-contract ambiguity.

## Final Recommendation

Use exactly one:

**Re-run Phase 2 Task 1 implementation.**

or:

**Documentation contradiction remains. Do not re-run Task 1 yet.**

Do not begin Task 2.

# Codex Task — Phase 1 / Task 2
## Dependency Identity & Core Runtime Dependency Union

Phase 1 Task 1 is complete.

Implement only:

**Phase 1 — Task 2: Dependency Identity and Core Runtime Dependency Union**

Do not begin Task 3.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `ARCHITECTURE.md`
5. `docs/architecture/TEMPLATE_SCHEMA_V1.md`
6. `docs/plans/PHASE_1_TEMPLATE_SCHEMA.md`
7. `packages/template-schema` current implementation and tests

Read Product Spec only if a direct dependency-model ambiguity must be checked.

Do not load unrelated documentation.

---

# Current State

Task 1 completed:

- `@app-promo/template-schema` is active
- schema version `"1.0"` exists
- exact template SemVer validation exists
- identifier primitive exists
- metadata/category/tags/access-tier/canvas foundation exists
- canonical limits exist
- validation issue/result foundation exists
- no full `TemplateV1` parser exists yet
- no permissive child-schema placeholders exist

Task 2 must build on that foundation without weakening it.

---

# Goal

Implement the canonical runtime dependency model required by Template Schema V1.

Phase 1 runtime template dependencies are ONLY:

```text
font
device
asset
```

Reusable components are NOT runtime dependencies.

They are authoring-time library entities that expand to concrete canonical layers before template persistence.

---

# 1. Package Scope

All implementation belongs in:

```text
packages/template-schema
```

Do not create another dependency/domain package.

Do not introduce database or network lookups.

Dependency validation in Task 2 is structural only.

Document-wide reference validation belongs to Task 9.

---

# 2. Canonical Dependency Base

Implement the exact canonical base fields documented in `TEMPLATE_SCHEMA_V1.md`.

Every dependency MUST contain:

```text
dependencyId
type
resourceId
version
```

Rules:

```text
dependencyId  canonical bounded identifier
resourceId    canonical bounded identifier
version       exact SemVer only
type          discriminant
```

Unknown fields must fail strict validation.

Do not add optional generic metadata merely because it might be useful later.

---

# 3. DependencyId

Implement/export:

```text
DependencyId
```

Use the existing canonical identifier primitive where appropriate.

Do not create a second incompatible identifier rule.

Rules remain:

- non-empty
- bounded
- no whitespace/path separators
- no traversal semantics
- deterministic plain string

---

# 4. ResourceId

`resourceId` identifies the platform-managed resource.

Use the canonical bounded identifier model documented by the schema.

It is NOT:

- a URL
- a filesystem path
- a database connection identifier
- an authorization token

Do not allow:

```text
https://...
file://...
C:\...
../...
```

if those violate the canonical identifier grammar already established.

---

# 5. Exact Dependency Version

Dependency `version` MUST be exact SemVer.

Valid examples:

```text
1.0.0
2.4.1
10.0.0
```

Reject ranges:

```text
^1.0.0
~1.0.0
>=1.0.0
1.x
latest
```

Reuse the Task 1 exact SemVer validation foundation rather than duplicating version logic.

Template version and dependency version may share the exact-SemVer primitive if the canonical implementation supports that safely.

Schema version remains separate.

---

# 6. DependencyV1 Discriminated Union

Implement:

```text
DependencyV1
```

as a strict discriminated union.

Allowed discriminants ONLY:

```text
font
device
asset
```

Unknown dependency types MUST fail.

Do not include:

```text
component
script
plugin
shader
remote
```

or any other future type.

---

# 7. FontDependencyV1

Implement the exact canonical font dependency shape from `TEMPLATE_SCHEMA_V1.md`.

At minimum it uses the common dependency fields:

```text
dependencyId
type: "font"
resourceId
version
```

Add additional font-specific fields ONLY if the canonical document explicitly defines them.

Do not invent:

- remote font URL
- CSS family fallback list
- Google Fonts URL
- filesystem path
- font file bytes

The dependency is a stable reference to a platform-managed approved font resource.

---

# 8. DeviceDependencyV1

Implement the canonical device dependency shape.

At minimum:

```text
dependencyId
type: "device"
resourceId
version
```

Add only canonically documented device-specific fields, if any.

Do not embed:

- device HTML
- arbitrary SVG code
- renderer implementation
- filesystem path
- remote URL

This dependency identifies a versioned platform-managed Device Library resource.

---

# 9. AssetDependencyV1

Implement the exact canonical asset dependency shape.

It must be structurally capable of representing a platform-managed template asset with a media kind compatible with later:

- ImageLayer
- VideoLayer
- AudioTrack
- device screen sources where allowed

Use the exact asset media discriminator/name from `TEMPLATE_SCHEMA_V1.md`.

Do not invent a second naming system.

Expected canonical media categories should match the spec, e.g. conceptually:

```text
image
video
audio
```

If the current canonical document defines a different exact field name or enum, follow the document.

If the document unexpectedly lacks a precise asset-media discriminator despite requiring type compatibility later:

- STOP
- report the documentation contradiction
- do not invent one silently

---

# 10. No Binary Data

Asset dependencies MUST NOT contain:

- base64 data
- file bytes
- data URLs
- arbitrary remote URLs

They store stable identifiers/version metadata only.

Binary content remains StorageProvider-managed outside Template Schema.

---

# 11. No Runtime Component Dependency

Add explicit test coverage proving this is invalid:

```json
{
  "type": "component"
}
```

Do not implement:

```text
ComponentDependencyV1
```

Do not implement a component layer.

Do not create compatibility aliases for component.

The canonical rule is:

```text
versioned component library item
→ authoring-time expansion
→ concrete canonical layers
→ persisted template
```

---

# 12. Strict Validation

Every dependency variant must be strict.

Reject:

- unknown fields
- unknown type
- missing required fields
- invalid IDs
- invalid SemVer
- invalid asset media discriminator

Do not use `.passthrough()`.

Do not silently drop unknown fields.

---

# 13. Array-Level Dependency Collection Schema

Implement a reusable schema/helper for:

```text
DependencyV1[]
```

Task 2 collection-level validation MUST enforce only rules available without the rest of the template.

At minimum:

- maximum collection size if canonical documentation defines one
- unique `dependencyId`

If the canonical document defines no dedicated dependency-count maximum, use only the broader existing document limits and do not invent an arbitrary new limit.

---

# 14. Duplicate Dependency IDs

Two dependencies MUST NOT share the same:

```text
dependencyId
```

even if types differ.

Example invalid:

```text
font-main
font-main
```

or:

```text
dependencyId: shared-1 type=font
dependencyId: shared-1 type=device
```

Return a stable structured validation issue.

Do not silently keep first/last.

---

# 15. Duplicate Resource References

Do NOT automatically reject two dependency entries that reference the same `resourceId` unless the canonical document explicitly requires that.

The authoritative uniqueness requirement for Task 2 is:

```text
dependencyId
```

If exact duplicate-resource behavior is specified by the canonical document, follow it.

Do not invent extra restrictions.

---

# 16. Conflicting Versions

If the canonical document defines same-resource conflicting versions as invalid within one template, implement that exact rule.

Otherwise, do not guess.

Important:

Task 9 is the later semantic/cross-reference validation stage.

Keep Task 2 focused on the structural dependency collection contract.

If the spec clearly states a collection-level conflict rule, it is appropriate here.

---

# 17. Stable Validation Codes

Add machine-readable validation codes for Task 2 failures.

Examples conceptually:

```text
invalid_dependency
unsupported_dependency_type
invalid_dependency_version
duplicate_dependency_id
invalid_asset_media_type
```

Use repository/schema naming conventions.

Do not require callers to parse English messages.

---

# 18. Validation Result Integration

Integrate dependency validation with the existing Task 1 validation foundation.

Do not create a second incompatible result format.

Use:

```text
error
warning
```

severity semantics already defined.

All Task 2 structural violations should be errors unless canonical docs explicitly define a warning.

---

# 19. Root Composition Point

Extend the internal root composition architecture so later complete TemplateV1 composition can use:

```text
dependencies
```

safely.

Canonical root behavior eventually requires:

```text
dependencies → []
```

when omitted.

Task 2 may add the real typed dependency field to the internal root composition layer if that matches the incremental architecture.

But:

- do not claim full TemplateV1 parsing
- do not add permissive placeholders for other unimplemented child arrays
- do not use `unknown[]`

Only the dependency child model may become real in this task.

---

# 20. Root Default Behavior

Where the Task 2 composition is parsed, canonical:

```text
dependencies
```

must normalize to:

```text
[]
```

when omitted.

Do not apply undocumented defaults to dependency objects themselves.

---

# 21. Public API

Export only stable Task 2 API.

Likely exports include:

```text
DependencyId
DependencyV1
FontDependencyV1
DeviceDependencyV1
AssetDependencyV1
dependency schemas
dependency collection schema/validator
```

Use exact naming consistent with repository conventions.

Do not expose internal refinement helpers unless downstream packages actually need them.

---

# 22. Source Compatibility

Asset media typing must prepare later source compatibility checks without implementing those checks yet.

Task 2 MAY expose a type such as the canonical asset media enum if documented.

Task 2 MUST NOT implement:

- ImageLayer source validation
- VideoLayer source validation
- AudioTrack source validation
- DeviceLayer screen source validation

Those models do not exist yet.

---

# 23. Font Custom-Upload Boundary

Do not confuse template dependencies with project custom fonts.

Task 2 font dependencies remain:

```text
platform-managed
exact-version
template-declared
```

Do NOT add project custom fonts to `dependencies[]`.

The later FontInput/project-value model handles authorized custom-font override.

Do not implement that now.

---

# 24. No Catalog Lookup

Do not check whether:

```text
resourceId
```

actually exists in:

- font catalog
- device catalog
- asset storage
- database

Task 2 is pure data-contract validation.

Catalog/resource existence is later application-level validation.

---

# 25. No Storage Integration

Do not import `@app-promo/storage`.

Do not resolve dependency assets to paths.

Do not open files.

Do not generate URLs.

---

# 26. No Database Integration

Do not import:

```text
pg
@app-promo/database
```

Do not create tables or migrations.

Do not persist dependencies.

---

# 27. No Scene Engine

Do not implement:

- dependency loading
- runtime resolution
- component expansion
- font loading
- device rendering
- asset decoding

Those belong later.

---

# 28. File Organization

Extend the existing package structure cleanly.

A reasonable structure could include:

```text
src/
  dependencies.ts
```

or multiple focused files if needed.

Follow the package's Task 1 organization.

Avoid putting all dependency code into `index.ts`.

Keep `index.ts` primarily as deliberate exports.

---

# 29. Required Tests — Base Dependency

Add tests for:

- valid dependencyId
- invalid dependencyId
- valid resourceId
- invalid resourceId
- exact SemVer accepted
- SemVer range rejected
- missing version rejected
- unknown common field rejected

---

# 30. Required Tests — Font Dependency

Test:

- valid font dependency accepted
- missing required field rejected
- extra field rejected
- invalid version rejected
- invalid resourceId rejected

Do not test font-file loading.

---

# 31. Required Tests — Device Dependency

Test:

- valid device dependency accepted
- missing required field rejected
- extra field rejected
- invalid version rejected

Do not test Device Library lookup.

---

# 32. Required Tests — Asset Dependency

Test:

- valid image asset dependency
- valid video asset dependency
- valid audio asset dependency
- invalid media discriminator rejected
- remote URL/path-like resource misuse rejected by canonical identifier rules where applicable
- unknown field rejected

Use the exact field names from canonical docs.

---

# 33. Required Tests — Union

Test:

- font branch selected correctly
- device branch selected correctly
- asset branch selected correctly
- unsupported type rejected
- `component` explicitly rejected

---

# 34. Required Tests — Collection

Test:

- empty dependency array accepted
- one dependency accepted
- multiple valid dependencies accepted
- duplicate dependencyId rejected
- collection strict behavior remains deterministic

If a canonical collection limit exists, test boundary and overflow.

---

# 35. Required Tests — Root Composition

If Task 2 extends the internal root-foundation parser/composer:

Test:

- omitted dependencies normalize to `[]`
- valid dependencies parse
- invalid dependency causes failure
- no unimplemented child structure is accepted through permissive placeholders

---

# 36. Type Tests / Typecheck

Ensure the discriminated union gives useful TypeScript narrowing.

For example, branching on:

```text
dependency.type
```

must narrow to the correct dependency variant.

Do not add a separate type-test framework unless repository conventions already use one.

Normal TypeScript compile-time coverage is sufficient.

---

# 37. No Snapshot-Only Testing

Use explicit runtime expectations.

Snapshots may supplement but not replace behavioral validation tests.

---

# 38. Existing Task 1 Regression

All Task 1 tests must remain green.

Do not weaken:

- schema version
- template version
- identifiers
- metadata
- category
- tags
- access tier
- canvas
- strict object behavior
- UTF-8 size helper

---

# 39. Quality Gates

Run at minimum:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Also run the template-schema package tests directly.

Report exact counts.

---

# 40. Dependency Changes

Prefer no new third-party dependencies.

Zod is already installed in `@app-promo/template-schema`.

Reuse existing exact-SemVer validation from Task 1.

Do not add another SemVer package unless truly necessary.

If a dependency is added, explain why.

---

# 41. No DB / Queue Changes

Task 2 must not modify:

```text
packages/database
packages/queue
apps/worker
```

No migration.

No queue job.

No scheduler work.

---

# 42. Documentation

Update:

```text
docs/plans/CURRENT_STATE.md
```

After successful verification, record:

```text
Current Phase:
Phase 1 — In Progress

Completed:
Task 1 — Package and Root Schema Foundation
Task 2 — Dependency Identity and Core Runtime Dependency Union

Next:
Task 3 — Inputs, Bindings and Theme Tokens
```

Also record:

- dependency types
- exact-version behavior
- asset media typing
- component exclusion
- test results

Do not mark Phase 1 complete.

---

# 43. Canonical Docs

Do not modify `TEMPLATE_SCHEMA_V1.md` semantics.

It already passed final review.

If implementation reveals a real contradiction:

- stop
- report it
- do not silently invent a schema rule

A typo-only correction is allowed if clearly reported and semantics do not change.

---

# 44. Git Safety

Verify no generated files or secrets are introduced.

Do not commit or push unless explicitly instructed elsewhere.

---

# 45. Task 2 Completion Gate

Task 2 is complete only if:

```text
[ ] DependencyId implemented
[ ] exact dependency SemVer uses canonical validator
[ ] font dependency implemented
[ ] device dependency implemented
[ ] asset dependency implemented
[ ] asset media discriminator implemented exactly as documented
[ ] DependencyV1 discriminated union implemented
[ ] component dependency rejected
[ ] strict validation enabled
[ ] duplicate dependencyId rejected
[ ] root dependency default/composition integrated safely if applicable
[ ] no catalog/storage/database lookup added
[ ] no project custom-font dependency added
[ ] Task 1 regression tests pass
[ ] Task 2 package tests pass
[ ] format passes
[ ] lint passes
[ ] typecheck passes
[ ] full tests pass
[ ] build passes
[ ] CURRENT_STATE updated
```

---

# 46. Completion Report

Report exactly these sections:

## Changed

List important files.

## Dependency Model

Report:

- base fields
- runtime dependency types
- asset media discriminator
- exact version rule
- uniqueness rule

## Component Boundary

Explicitly confirm:

```text
component is not a runtime Template Schema dependency
```

## Font Boundary

Explicitly confirm:

```text
template font dependencies remain platform-managed;
project-owned custom fonts were not added to dependencies[]
```

## Root Composition

Explain how `dependencies` integrates without exposing an unsafe full TemplateV1 parser.

## Tests

Report package test count and full repository test count.

## Quality Gates

Report:

- format
- lint
- typecheck
- test
- build

## Dependency Changes

List any package/dependency changes.

## Scope Check

Confirm these were NOT implemented:

- inputs
- bindings
- theme tokens
- scenes
- layers
- animation
- transitions
- aspect variants
- duration variants
- audio tracks
- cross-reference validation
- Scene Engine

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List only real Task 2 limitations.

## Final Decision

Use exactly one:

**Phase 1 Task 2 complete. Task 3 may begin.**

or:

**Phase 1 Task 2 incomplete. Do not begin Task 3.**

Do not begin Task 3 automatically.

# Codex Task — Phase 0 / Task 1
## Monorepo & Workspace Foundation

We are beginning the first implementation task for this repository.

Follow the project documentation reading order exactly:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `docs/plans/PHASE_0_FOUNDATION.md`
5. `ARCHITECTURE.md`

Read additional documentation only if the current task genuinely requires it.

Do not load unrelated product documentation unnecessarily.

---

# Current Task

Implement only:

**Phase 0 — Task 1: Monorepo & Workspace Foundation**

Do not begin later Phase 0 tasks in this change.

---

# Required Work

Create the repository engineering foundation using:

- pnpm workspaces
- Turborepo
- TypeScript
- Next.js + React for `apps/web`
- Fastify + TypeScript for `apps/api`
- Node.js + TypeScript for `apps/worker`

Create the workspace structure documented by the architecture.

Expected high-level structure:

```text
/apps
  /web
  /api
  /worker

/packages
  /template-schema
  /template-engine
  /scene-renderer
  /template-factory
  /component-library
  /device-library
  /store-validator
  /auth
  /billing
  /storage
  /queue
  /shared
  /testing
```

The product packages do not need product implementations yet.

Create only enough package structure for clean workspace recognition and future development.

---

# Root Workspace

Create and configure the required root workspace files.

At minimum evaluate/create:

```text
package.json
pnpm-workspace.yaml
turbo.json
tsconfig.base.json
.gitignore
.prettierignore
.prettierrc
eslint configuration
README.md
```

Use current stable, compatible package versions.

Do not pin old versions merely because they are familiar.

---

# Root Commands

The repository root must expose predictable commands equivalent to:

```text
pnpm dev
pnpm build
pnpm lint
pnpm typecheck
pnpm test
pnpm format
```

Use Turborepo/workspace orchestration where appropriate.

The commands should work across the relevant workspaces.

---

# TypeScript

Create shared TypeScript configuration.

Requirements:

- strict TypeScript mode,
- consistent module settings,
- application/package configs should extend common configuration where practical,
- avoid unnecessary `any`,
- keep browser and Node.js environment differences explicit.

Do not create TypeScript configuration that accidentally exposes Node-only APIs to browser packages.

---

# Web Application

Initialize:

```text
apps/web
```

Use:

- Next.js
- React
- TypeScript

Keep the application minimal.

A basic development placeholder page is enough.

Do not implement:

- final landing page,
- pricing page,
- dashboard,
- authentication,
- Template Studio,
- template discovery,
- billing UI.

The purpose is only to prove that the web workspace builds and starts.

---

# API Application

Initialize:

```text
apps/api
```

Use:

- Node.js
- Fastify
- TypeScript

For this task, create only the minimal application bootstrap necessary to:

- compile,
- start,
- shut down cleanly.

Do NOT yet implement:

- PostgreSQL,
- migrations,
- production `/health` dependencies,
- authentication,
- user routes,
- billing,
- rendering.

Those belong to later Phase 0 tasks.

A minimal temporary route may be used only if necessary to prove the server runs.

---

# Worker Application

Initialize:

```text
apps/worker
```

Use:

- Node.js
- TypeScript

For this task the worker only needs to:

- compile,
- start,
- initialize its basic lifecycle,
- shut down cleanly.

Do not implement:

- queue processing,
- FFmpeg,
- image rendering,
- video rendering,
- Template Factory.

---

# Shared Package

Initialize:

```text
packages/shared
```

Keep it minimal.

Do not turn it into a generic dumping ground.

Only add genuinely shared foundation primitives if required by the initial applications.

---

# Testing Package

Initialize:

```text
packages/testing
```

Keep it minimal.

Establish reusable testing infrastructure only where necessary for the first repository tests.

---

# Placeholder Product Packages

The following packages should exist as workspace packages but must not contain product implementations yet:

```text
template-schema
template-engine
scene-renderer
template-factory
component-library
device-library
store-validator
auth
billing
storage
queue
```

A minimal package manifest/source entry is acceptable.

Do not begin their product logic.

---

# Linting

Configure a shared linting setup.

It must cover the relevant TypeScript/React workspaces.

Do not suppress broad categories of legitimate errors just to make lint pass.

Root command:

```text
pnpm lint
```

must work.

---

# Formatting

Configure a consistent formatter.

Use Prettier or the documented equivalent.

Root command:

```text
pnpm format
```

must work.

Also provide a non-mutating formatting check command if useful for CI.

---

# Type Checking

Provide a root command:

```text
pnpm typecheck
```

All initialized workspaces must pass.

---

# Testing

Set up the basic unit-testing framework.

Use one consistent modern TypeScript-compatible test framework unless a documented reason requires otherwise.

Add a very small number of foundation tests proving the test pipeline works.

Do not create meaningless large test suites.

Root command:

```text
pnpm test
```

must work.

---

# Build

Root command:

```text
pnpm build
```

must successfully build the initialized repository.

---

# Development Mode

Root command:

```text
pnpm dev
```

should be able to launch the development workspaces appropriately.

If running every placeholder package in dev mode is unnecessary, configure only applications that have runtime processes.

Do not introduce fake development servers for library packages.

---

# Git Ignore

Create/update `.gitignore`.

At minimum protect against committing:

- `node_modules`
- build outputs
- Turbo cache
- local environment files
- logs
- test coverage
- local temporary storage
- render temporary files
- OS/editor artifacts where appropriate

Do not ignore source files, migrations or documentation.

---

# README

Create/update the root `README.md`.

Keep it concise.

Include:

- project purpose,
- prerequisites,
- package manager requirement,
- installation,
- main development commands,
- workspace summary,
- documentation entry point: `docs/index.md`.

Do not copy the full Product Spec into README.

---

# Important Scope Restrictions

Do NOT implement any of the following in this task:

- PostgreSQL connection
- database migrations
- StorageProvider
- LocalDiskStorage
- MailProvider
- PaymentProvider
- authentication
- Google login
- GitHub login
- Template Schema implementation
- Scene Engine
- Scene Renderer product logic
- Template Studio
- Template Factory
- render queue
- FFmpeg
- image export
- video export
- iyzico
- billing
- credits
- Store Validator
- public marketing website
- final admin panel

If a later feature appears easy to add while working, do not add it.

Scope is intentionally limited.

---

# Dependency Rules

Before adding each dependency:

1. confirm it is actually required for this task,
2. prefer maintained stable packages,
3. avoid redundant libraries,
4. avoid paid dependencies,
5. do not install product libraries for future phases prematurely.

Do not add Remotion or other rendering frameworks in this task.

---

# Verification

When implementation is complete, run the relevant root commands.

At minimum attempt:

```text
pnpm install
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

If an environment limitation prevents a command from running, report the exact limitation.

Do not claim a command passed unless it was actually run.

---

# Documentation Update

After implementation and verification, update:

```text
docs/plans/CURRENT_STATE.md
```

Reflect the actual repository state.

The next recommended task should be:

> Phase 0 — Task 2: Environment Configuration and Validation

unless the current implementation reveals a blocker that must be resolved first.

Do not mark the entire Phase 0 complete.

---

# Completion Report

At the end, report:

## Changed
List the important files and workspace structure created.

## Dependencies
List important dependencies added and why.

## Tests / Verification
List the exact commands run and their results.

## Known Issues
List any current failures or limitations.

## Documentation
Confirm whether `CURRENT_STATE.md` was updated.

## Next Recommended Task
State the next logical Phase 0 task.

Do not start the next task automatically.

---
name: codebase-architecture
description: "Decide where code belongs and how it should read in this repository: domain modules, shared components, utilities, constants, schemas, routes and tests. Apply automatically when adding, moving, refactoring or reviewing application code."
---

# Codebase architecture

`AGENTS.md` holds the rules. This skill is the procedure for applying them
when you place, shape or review code. If the two ever disagree, `AGENTS.md`
wins; fix this skill in the same change.

## Decide ownership before creating a file

1. Name the behaviour, its owner and its real consumers today.
2. Place it by owner:
   - A product domain (vocabulary, daily words, preferences, appearance,
     favourites, history, …) → `apps/app/src/modules/<domain>/`.
   - A UI primitive or app-wide piece with no domain knowledge →
     `apps/app/src/components/`.
   - A pure, domain-free helper with unrelated consumers → `apps/app/src/utils/`.
   - Glue to a platform API (localStorage today) → `apps/app/src/lib/`.
   - Routing and page composition only → `apps/app/src/routes/`.
   - Needed by a second application → `packages/shared/` (only then).
3. Keep it private when one file uses it: constants just below the imports,
   helpers below the exported code.
4. Give it its own file when it has two or more consumers, is a responsibility
   worth reading alone (a component, a store, a schema), or is a boundary.
5. Give a folder a cohesive purpose. A single component stays a file; a
   component made of related files gets a folder named after it
   (`components/app-layout/`). Never create `common/`, `misc/`, `helpers/`,
   `generic/` or empty folders for symmetry.

## Inside a module

Create only what the module needs:

- `components/` — the domain's components.
- `hooks/` — domain hooks with more than one consumer.
- `utils/` — pure domain helpers.
- `constants/<subject>.ts` — once a subject has more than three constants.
- `data/` — authored content such as the vocabulary word files.
- `<domain>.schema.ts` — Zod contracts; `<domain>.types.ts` — types, inferred
  from schemas where one exists.
- Root-level files for the module's operations and stores
  (`daily-selection.ts`, `load-daily-words.ts`, `learning-preferences.ts`).

Modules may depend on each other in one direction only. Today's graph:
`daily-words → preferences, vocabulary`; `appearance → preferences`;
`favourites, history → vocabulary`. Shared components never import modules.
When two modules need the same thing, move it to the lower layer instead of
importing sideways.

## Reading order and formatting

- Imports, then constants, then types, then the exported function or
  component, then private helpers and internal components.
- Static imports at the top through `@/`; `import type` for types. Dynamic
  `import()` only for a real lazy boundary (tests may reload modules).
- Blank lines between phases: read, decide, write, return. Guard clauses with
  braces. No nested ternaries or dense one-line callbacks.
- Name multi-step handlers. Await into named variables before using results.
- An options object once arguments become ambiguous
  (`createLocalStore({ key, schema, fallback })`).
- No comments of any kind in handwritten code. If something needs explaining,
  rename it, split it or simplify it.

## Components

- Props types are named `<Component>Props` and sit above the component.
- Variants use `cva`; classes merge with `cn`; never template literals in
  `className`; colours only from theme tokens.
- Compose through props such as `actions` or `children` rather than letting a
  shared component import a domain.
- Render every state deliberately: empty, unavailable ("coming soon"), error,
  long content, one item and many items.

## Finish

Remove unused exports and files, check new folders earn their place, run the
checks in `AGENTS.md`, and look at the rendered result for UI work.

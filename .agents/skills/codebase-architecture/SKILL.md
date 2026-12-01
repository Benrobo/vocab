---
name: codebase-architecture
description: "Decide where code belongs and how it should read in this repository: domain modules, shared components, utilities, constants, schemas, routes and tests. Apply automatically when adding, moving, refactoring or reviewing application code."
---

# Codebase architecture

`AGENTS.md` holds the rules. This skill is the procedure for applying them
when you place, shape or review code. If the two ever disagree, `AGENTS.md`
wins; fix this skill in the same change.

## Decide ownership before creating a file

Start from the fewest files that stay easy to read. A new file needs a reason.

1. Name the behaviour, its owner and the files that really use it today. Tests
   don't count as users.
2. Place it by owner:
   - A product domain (vocabulary, daily words, preferences, appearance,
     favourites, history, …) → `apps/app/src/modules/<domain>/`.
   - A UI primitive or app-wide piece with no domain knowledge →
     `apps/app/src/components/`.
   - A domain-free helper → the file for its subject in `apps/app/src/utils/`
     (`date.ts`, `text.ts`).
   - A hook with no domain knowledge → the file for its subject in
     `apps/app/src/hooks/` (`use-storage.ts`, `use-media-query.ts`).
   - Where saved data lives → an adapter in `apps/app/src/lib/storage/`.
   - Routing and page composition only → `apps/app/src/routes/`.
   - Needed by a second application → `packages/shared/` (only then).
3. Look for a file that already covers the subject, and add to it. Never make a
   file for one function (`utc-day.ts`, `capitalise.ts`).
4. If one file uses it, keep it private there: constants just below the
   imports, helpers and small components below the exported code. This is the
   default, and it includes components.
5. Give it its own file only when two or more files use it, or when it is worth
   reading on its own: a whole screen, a hook or a reusable UI component. Being
   a component isn't enough.
6. Group small parts that several files share in one file, the way shadcn keeps
   a dialog's parts together (`vocabulary-word-parts.tsx`).
7. When a file gets too long to follow (about 300 lines), split it by
   responsibility. If most of a module's components are under 60 lines, it is
   split too finely, so merge them.
8. Give a folder a cohesive purpose. A single component stays a file; a
   component made of related files gets a folder named after it
   (`components/app-layout/`). Never create `common/`, `misc/`, `helpers/`,
   `generic/` or empty folders for symmetry.
9. Read it back as someone new to the code. If a name, wrapper or line would
   need explaining, use the plainer version, such as `storage.get(key)`.

## Inside a module

Create only what the module needs:

- `components/` — the domain's components.
- `hooks/` — one file per subject, holding all of its hooks
  (`use-daily-words.ts`).
- `constants/<subject>.ts` — only for more than three constants about one
  subject that several files use.
- `data/` — authored content such as the vocabulary word files.
- `<domain>.schema.ts` — Zod contracts and the types inferred from them.
- Root-level files for logic that doesn't need React, named after their subject
  (`daily-words.ts`, `daily-deck.ts`, `learning-preferences.ts`). Each feature's
  logic should be easy to follow from start to finish in one file.

Save and read data only through `storage` or `useStorage`, and check it with a
Zod schema that ends in `.catch()`. Never call `localStorage` directly.

Modules may depend on each other in one direction only. Today's graph:
`onboarding → appearance, daily-words, preferences, sounds`;
`daily-words → favourites, preferences, vocabulary`;
`appearance, sounds → preferences`;
`favourites, history, preferences → vocabulary`. Shared
components and hooks never import modules. When two modules need the same thing,
move it to the lower layer instead of importing sideways.

## Reading order and formatting

- Imports, then constants, then types, then the exported function or
  component, then private helpers and internal components.
- Export only what another file imports.
- Static imports at the top through `@/`; `import type` for types. Dynamic
  `import()` only for a real lazy boundary (tests may reload modules).
- Blank lines between phases: read, decide, write, return. Guard clauses with
  braces. No nested ternaries or dense one-line callbacks.
- Name multi-step handlers. Await into named variables before using results.
- An options object once arguments become ambiguous
  (`patch.play(sound, { jitter: SOUND_JITTER })`).
- No comments of any kind in handwritten code. If something needs explaining,
  rename it, split it or simplify it.

## Components

- Check whether an installed library already does the job, and use its own
  features and options before writing your own version.
- Props types are named `<Component>Props` and sit above the component.
- Variants use `cva`; classes merge with `cn`; never template literals in
  `className`; colours only from theme tokens.
- Compose through props such as `actions` or `children` rather than letting a
  shared component import a domain.
- Don't pass a prop through components that don't use it. Let the component
  that needs something import it, when the dependency graph allows it.
- Render every state deliberately: empty, unavailable ("coming soon"), error,
  long content, one item and many items.

## Finish

Remove unused exports and files, check that every new file and folder earns its
place, run the checks in `AGENTS.md`, and look at the rendered result for UI
work.

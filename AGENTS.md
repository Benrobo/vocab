# AGENTS.md

The single source of engineering instructions for every coding agent and
contributor in this repository. Agent-specific files (`CLAUDE.md`, skills)
point here and must not contradict it. Architectural decisions and their
reasons live in [`docs/decisions.md`](docs/decisions.md).

## The product

Vocab is a calm, frontend-only web app that gives people new English words
every day. Each word has its pronunciation, part of speech, one or more
meanings, two example sentences and a difficulty level. It will grow into a
full-stack learning platform, one deliberate step at a time.

## Repository

```
apps/app/            The web app (React, Vite, TanStack Router, Tailwind)
  src/routes/        File-based routes: routing and page composition only
  src/modules/       Product domains (see below)
  src/components/    App-wide UI primitives with no domain knowledge
  src/lib/           Platform glue (storage, speech, sound, sharing, pointer, layout)
  src/utils/         Pure, domain-free helpers
  src/styles/        globals.css: design tokens, themes, motion
  tests/             Vitest suites, named after the behaviour they cover
design/              The approved design board (vocab-app.html)
docs/decisions.md    Why things are the way they are
.agents/skills/      Bundled skills; .claude/skills/ links to them
```

pnpm workspaces cover `apps/*` and `packages/*`. Only `apps/app` exists. A
future backend goes in `apps/backend`; code moves to `packages/shared` only
when a second application needs it. Do not create empty or placeholder
workspaces, and do not add Turborepo or other orchestration without a real need.

## Commands

Run from the repository root.

| Command                             | Purpose                                                        |
| ----------------------------------- | -------------------------------------------------------------- |
| `pnpm install`                      | Install everything (one lockfile at the root).                 |
| `pnpm dev`                          | Start the app on http://localhost:5310.                        |
| `pnpm build`                        | Type-check and build every workspace.                          |
| `pnpm preview`                      | Serve the production build on port 5311.                       |
| `pnpm type-check`                   | `tsc --noEmit` in every workspace.                             |
| `pnpm lint`                         | Biome: lint, import order and formatting.                      |
| `pnpm format` / `pnpm format:check` | Write or verify Biome formatting.                              |
| `pnpm test`                         | Run every Vitest suite once.                                   |
| `pnpm vocabulary:check`             | Validate the vocabulary library (accepts `-t "words/a.json"`). |

Before handing work back, run `pnpm lint`, `pnpm type-check`, `pnpm test` and,
for anything that ships, `pnpm build`. For UI work, also look at the result in
a browser at phone, tablet and desktop widths, in light and dark themes.
Report what you ran and what failed; never claim a check you did not run.

## Module architecture

Domain code lives in `apps/app/src/modules/<domain>/`:

| Module        | Owns                                                                                                                                                              |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `vocabulary`  | The word library: schema, types, constants, letter files, lookup, random picking, and the word hero, preview, sheet, head, details, card, row, level and buttons. |
| `daily-words` | Today's selection: UTC day, localStorage selection, the route loader, the Today chat, pager and desktop browser, and the words-per-day sheet and setting.         |
| `preferences` | Learning preferences (stored in localStorage) and the inset preference section and row.                                                                           |
| `appearance`  | The system, light or dark theme preference, applying it, and the theme preview tiles.                                                                             |
| `sounds`      | Whether interface sounds play: the stored setting, its provider and the switch in Preferences.                                                                    |
| `favourites`  | The save control (a "coming soon" toast) and the favourites empty state. Not functional yet.                                                                      |
| `history`     | The history day section and empty state. Not functional yet.                                                                                                      |

- A module contains only the folders it needs: `components/`, `hooks/`,
  `utils/`, `constants/`, `data/`, plus root files for its schema
  (`<domain>.schema.ts`), types (`<domain>.types.ts`), stores and operations.
- Dependencies point one way: `daily-words → preferences, vocabulary`;
  `appearance, sounds → preferences`; `favourites, history → vocabulary`. Never
  import sideways into another module's internals or create cycles.
  `src/components`, `src/lib` and `src/utils` never import from modules.
- Routes compose module components and call module operations. Business logic
  stays out of routes and components.
- No barrel files. Import the file that owns the export.
- Constants: just below the imports in the one file that uses them, or
  `constants/<subject>.ts` once a subject has more than three or is shared.
  Never below a function or component.
- The `codebase-architecture` skill walks through these placement decisions.

## Naming

- Files and folders: kebab-case (`vocabulary-word-card.tsx`). Hooks:
  `use-<name>.ts`. Schemas: `<name>.schema.ts`. Types: `<name>.types.ts`.
- Components: PascalCase named for what they are and who owns them
  (`VocabularyWordCard`, `HistoryEmptyState`). Functions: verbs that say what
  they do or return (`loadDailyWords`, `pickRandomWords`). Booleans read as
  facts (`isHintVisible`, `hasSeveralWords`). Constants: SCREAMING_SNAKE_CASE.
- Never generic names: `data`, `info`, `item`, `helper`, `manager`, `handler`,
  `common`, `misc`, `utils.ts`, `Wrapper`, `Container`, `Component`.
- Use the product's words: word, meaning, example, level, daily words,
  favourites, history, preferences. British spelling in all user-facing text.

## Code quality

- **No comments in handwritten code.** No inline comments, block comments,
  JSDoc, section dividers or TODOs. Make the code explain itself through names
  and structure. Licence notices and essential tool directives are the only
  exceptions, and generated files (`routeTree.gen.ts`) are left as generated.
- Strict TypeScript (see `tsconfig.base.json`, including
  `noUncheckedIndexedAccess`). No `any`, no `@ts-ignore`/`@ts-expect-error`,
  no lint suppressions, and no type assertions where a type annotation,
  `satisfies` or a narrowing check works.
- Exported code first, then private helpers. Static imports at the top via the
  `@/` alias; `import type` for types. Dynamic `import()` only for a real lazy
  boundary.
- Small focused units, no duplicated logic, no dead or speculative code, no
  abstraction before its second real use. Handle real edge cases (missing or
  damaged storage, unknown ids, an empty library).
- Biome is the formatter and linter (two spaces, double quotes, semicolons,
  80 columns, sorted imports). Run `pnpm format` rather than hand-aligning.
- **Dates go through dayjs, everywhere.** Import `dayjs` (and the `Dayjs`
  type) from `src/lib/dayjs.ts`, which registers the plugins (`utc` today).
  Create "now" with `dayjs()`, pass `Dayjs` values between functions, and
  parse and format with dayjs. Never use `new Date()` arithmetic,
  `toISOString()` slicing or `Intl.DateTimeFormat` for dates. Add a plugin in
  `src/lib/dayjs.ts` when a feature needs one.

## Components and design system

- **`design/vocab-app.html` is the owner's approved design. Never edit, format,
  replace or move it unless the owner asks for that change.** Work only in the
  app. To render part of the board, use a temporary copy outside the repository.
- The look is a native iOS-style app, as on that board: warm paper and ink with
  one tangerine accent, the system font stack, large titles, inset grouped
  lists, a floating glass tab bar below `lg` and a sidebar with list and detail
  from `lg` up, bottom sheets that become centred dialogs on desktop, press
  feedback on everything tappable, and Vee, the cream speech-bubble mascot, who
  sends Today's words and appears in empty and finished states. No decorative
  gradients, badges or gratuitous motion.
- Tokens live in `src/styles/globals.css` under `@theme`, named the shadcn way
  so shadcn components work unchanged: `background`, `foreground`, `card`,
  `popover`, `primary`, `secondary`, `muted`, `muted-foreground`, `accent`,
  `destructive`, `border`, `input`, `ring`, plus our own `faint` (quiet text),
  `brand`, `brand-soft`, `brand-foreground`, `brand-ink` (accent text), `tint`
  (the Today pager), `example` (the example panel), `raised` (outline buttons),
  `knock` (details cut out of filled tab icons), `glass`, `glass-edge`,
  `glass-highlight`, `scrim`, and Vee's `mascot-ink`, `mascot-cream`,
  `mascot-shade`, `mascot-blush`, `mascot-mark` (the accent mark, which
  `AppMark` turns white) and `mascot-limb` (its waving arms, which must show
  against the page). Shadows, radii, easings and animations are tokens too.
  The default Tailwind palette is disabled, so only these exist. Every colour
  that changes with the theme uses `light-dark()`. Never hardcode a colour in a
  component or use an arbitrary colour class.
- Themes: `color-scheme` follows the system; `data-appearance="light|dark"` on
  `<html>` overrides it, and the custom `dark:` variant follows the same rule.
  The inline script in `index.html` applies the stored choice before first
  paint.
- `src/components/ui/` is the app's UI kit, built from shadcn/ui
  (`components.json`: Radix primitives, Hugeicons). Never hand-roll a
  primitive shadcn already provides. Add one from `apps/app` with
  `pnpm dlx shadcn@latest add <name>`, then make it ours in the same change:
  import `cn` from `@/utils/cn`, use `import type { ComponentProps }` instead
  of the React namespace, drop `"use client"`, keep shadcn's props and variant
  names, and restyle with our tokens, radii (`rounded-full` controls,
  `rounded-xl` groups, `rounded-2xl` cards, `rounded-sheet` sheets), the
  global focus outline and the `press` utility. Install any `radix-ui`
  dependency the CLI misses.
- `cn` is the shadcn `cn` package configured in `src/utils/cn.ts` so custom
  theme classes (`text-large-title`, `text-word`, `shadow-card`,
  `rounded-sheet`) merge correctly; register new custom utilities there. Build
  variants with `cva`. Never use template literals in `className`.
- App-level compositions live beside the kit in `src/components`
  (`AppLayout`, `PageHeader`, `NumberStepper`, `RollingNumber`,
  `AdaptiveSheet`, `SegmentedProgress`, `ProgressiveBlur`, `Mascot`,
  `MascotAvatar`, `showToast`) and are built from `ui/` pieces. Shared
  components accept slots (`actions`, `children`, render functions) instead of
  importing domains.
- Below `lg`, Today is a chat with Vee (`DailyWordChat`), on trial. New words
  open on a welcome, where Vee asks whether the reader is ready. After Yes, the
  words arrive one at a time. After No, Vee sleeps until the reader is ready.
  Once the reader has said Yes, coming back shows the whole chat. Vee isn't an
  AI and must never look like one: readers answer with fixed buttons, never a
  text box. The cards, bubbles, header and details sheet copy "C · Chat" and
  "C · Word details" in `design/vocab-app.html`, so check any change against
  them. `docs/decisions.md` lists the only agreed differences. `DailyWordPages`,
  the previous layout, stays until the owner chooses. Then delete the one not
  chosen, with its tests and any parts only it uses.
- The chat's messages come from `createDailyChat(words, startedAt)`, a pure
  function, and their wording from `daily-chat-copy.ts`, so change the
  conversation there. `useChatDelivery` decides when each message arrives, and
  `useChatScroll` keeps the newest one in view unless the reader has scrolled
  up. Every row in the chat needs `data-chat-row`. Older rows move to their new
  places with `glideFrom` (`src/lib/glide.ts`), while the new message grows with
  `animate-message-grow`. Both take 520ms with the same easing, so they move as
  one. Always change them together.
- The word pages in `DailyWordPages` scale with the screen. `fluid-page` sets
  `--spacing` from the available height and width, so size anything inside it
  with spacing utilities and `text-[length:--spacing(4.25)]`, never fixed `rem`
  text. Use the `short` variant (under 44rem tall) to tighten layouts on small
  phones. Check page layouts on phones from 320×568 to 440×956, on tablets and
  in landscape, with the words that have the least and the most text.
- Every `Mascot` is alive unless it is `isStill`, as beside the chat's opening
  question, so the chat stays calm. It breathes and blinks with the
  `animate-breathe` and `animate-blink` tokens. `watchPointer`
  (`src/lib/watch-pointer.ts`) sets `--gaze-x` and `--gaze-y`, which move its
  eyes, and its cheeks and mouth a little less, towards the pointer or the last
  tap. When nothing moves, it glances around. Asleep, it only breathes. Its two
  faces fade into each other when `mood` changes. `isWaving` adds arms that wave
  hello, and the raised one lowers when it falls asleep. All of it stops with
  reduced motion. To animate a whole mascot, animate an element around it,
  because breathing already uses its own `animation`.
- Motion tied to scrolling uses `motion/react` (`useScroll`, `useTransform`),
  as in the desktop word stack, where the centred card grows to full size.
  Simple enter and exit animations stay in CSS tokens. Both respect reduced
  motion.
- Sheets go through `AdaptiveSheet` (a vaul drawer below `lg`, a Radix dialog
  from `lg` up) and messages through `showToast` (one Sonner pill above the
  tab bar). A sheet's `large` size replaces the visible title with a `leading`
  slot, as in `VocabularyWordSheet`. Pronunciation uses the browser's speech
  synthesis in British English and hides its button where that is unsupported;
  sharing uses the Web Share API with a clipboard fallback.
- Interface sounds come from `useSound()` in `src/lib/use-sound.ts`:
  `playSound("increase")`. The patch there holds every sound, synthesised with
  `@web-kits/audio` and named for what happened: `tick`, `increase`,
  `decrease`, `select`, `open`, `close`, `receive`, `success` and
  `unavailable`. Sounds are only for controls that change something (steppers,
  choices, switches, sheets, share, save, and answers to Vee), messages arriving
  in the chat, and pages or cards settling into place. Navigation links and
  ordinary buttons stay silent. Add
  a sound to the patch rather than playing audio anywhere else, and keep sounds
  short and quiet. They follow the Sounds preference, stay silent with reduced
  motion or without Web Audio, and never play before the first tap or click.
- Icons come from `@hugeicons/react` with `@hugeicons/core-free-icons`. Never
  paste raw SVG into components. The navigation icons are the board's own, kept
  as Hugeicons data in `app-layout/navigation-icons.ts`. Don't pass them
  `strokeWidth`, because `HugeiconsIcon` would then apply that width and
  `currentColor` to every part, including the cut-out details.
- Every surface handles its empty, unavailable, error, single and many states,
  keeps visible focus, labels controls, respects reduced motion and works from
  320px wide up. Unfinished features say so plainly ("coming soon") and must
  never look like they work.

## State and persistence

- React state first. Shared persisted values use `createLocalStore` from
  `src/lib/local-store.ts` (a Zod schema, a fallback, and
  `useSyncExternalStore` via `useLocalStore`). Components never touch
  `localStorage` directly.
- Keys: `vocab:learning-preferences`, `vocab:daily-selection`,
  `vocab:daily-chat`, `vocab:appearance`, `vocab:sounds`. Add new keys with the
  `vocab:` prefix.
- `vocab:daily-chat` holds only which words the chat is for and when Vee asked.
  It is saved when the reader says Yes, so the chat is still there after a
  reload. Saying No saves nothing. New words bring the welcome back, and saying
  Yes to them replaces what was saved. It is not a history, so never build one
  from it.
- The Today route's loader calls `loadDailyWords()`, which returns today's
  stored selection or draws and stores a new random one. Days are UTC.
  Changing the words-per-day count clears today's selection so a new one is
  drawn.
- The router restores scroll positions after a reload. Anything that scrolls
  through the day's words sets `data-scroll-restoration-id` using
  `toSelectionKey(words)`, so a new selection always starts at the first word.
- No IndexedDB, browser databases, global state libraries or storage
  migrations at this stage.

## Vocabulary library

Entries are validated by `vocabularyWordSchema`
(`modules/vocabulary/vocabulary.schema.ts`); `VocabularyWord` is inferred from
it. The words are data, kept as one JSON file per starting letter
(`modules/vocabulary/data/words/<letter>.json`, a plain array of entries).
`vocabulary-library.ts` combines them and checks their shape with
`vocabularyWordShapeSchema` when the library loads. The full content rules run
in the tests (`pnpm vocabulary:check`), not at runtime. The content is original and written by AI agents
for this project; never copy dictionary text or misstate where it came from.
Use the `vocabulary-library` skill for any change to words, meanings,
examples, pronunciations or levels. An AI-backed ingestion script is planned;
it must reuse the same schema and checks.

## Testing

- Vitest with jsdom and Testing Library, configured in `apps/app/vite.config.ts`.
  Tests live in `apps/app/tests/` and are named after behaviour, not functions
  ("draws a new selection when the daily word count changes").
- Test what exists: the dataset, selection, preferences, storage, dates and
  components. Inject randomness and time rather than mocking globals; simulate
  a page reload with `vi.resetModules()` when persistence matters.
- `tests/setup.ts` cleans up rendered components and localStorage after each
  test, and fills in what jsdom lacks: `matchMedia` (it reports no match) and
  `scrollTo` on elements (it does nothing).
  Reset module stores in `beforeEach`.

## Dependencies

Add a dependency only for a clear need that the platform or existing packages
do not meet, and prefer packages that are maintained, popular and licensed
for a public MIT project. Install with `pnpm --filter @vocab/app add <name>`
(or `-w` for root tooling). Keep a single root `pnpm-lock.yaml`. Remove
dependencies the moment they are unused.

## Current boundaries

Implemented: Today (random daily words per UTC day, stored in localStorage,
shown as a chat with Vee below `lg` and a list with detail from `lg` up),
pronunciation, sharing, interface sounds, words-per-day, theme and sound
preferences, the vocabulary library, and the Favourites and History pages with
honest "coming soon" states.

Not implemented yet, so do not build them unless the task asks: working
favourites or their storage, persistent history or history tracking,
history-based selection, repetition prevention or exclusion windows, seeded
or deterministic selection, local-timezone or local-midnight resets,
preserving a selection when the count changes, IndexedDB, storage migrations,
difficulty-based filtering, personalised recommendations, quizzes, spaced
repetition, statistics, streaks, authentication, a backend, external
databases or sync.

## Skills

Load a skill's `SKILL.md` from `.agents/skills/` when the task matches:

| Skill                            | Use for                                                                                      |
| -------------------------------- | -------------------------------------------------------------------------------------------- |
| `codebase-architecture`          | Placing, shaping or reviewing any application code (apply by default).                       |
| `vocabulary-library`             | Adding, writing, repairing or rebalancing vocabulary entries.                                |
| `clean-code-patterns`            | Naming, boundaries and refactoring decisions (this file's rules win, including no comments). |
| `impeccable`                     | Designing, critiquing or polishing any screen, including iOS conventions and motion.         |
| `frontend-design`                | New screens or visual redesigns.                                                             |
| `tanstack-router-best-practices` | Routes, loaders, navigation and code splitting.                                              |
| `vercel-react-best-practices`    | React rendering and performance work.                                                        |
| `validate-changes`               | Choosing and running checks before a handoff.                                                |

## Working agreements

- Keep changes focused on the task; don't migrate untouched code.
- Never commit secrets, `.env` files or machine-specific configuration
  (`.claude/settings.local.json` is ignored).
- Do not push, publish or deploy without the owner's approval.
- When a decision changes the architecture, record it in `docs/decisions.md`
  and update this file in the same change.

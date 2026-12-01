# AGENTS.md

The single source of engineering instructions for every coding agent and
contributor in this repository. Agent-specific files (`CLAUDE.md`, skills)
point here and must not contradict it. Architectural decisions and their
reasons live in [`docs/decisions.md`](docs/decisions.md).

## The product

Vocab is a calm, frontend-only web app that gives people new English words
every day, at the level they choose. Each word has its pronunciation, part of
speech, one or more meanings, two example sentences and a difficulty level. It
will grow into a full-stack learning platform, one deliberate step at a time.

## Repository

```
apps/app/            The web app (React, Vite, TanStack Router, Tailwind)
  src/routes/        File-based routes: routing and page composition only
  src/modules/       Product domains (see below)
  src/components/    App-wide UI primitives with no domain knowledge
  src/hooks/         App-wide hooks: storage, media queries, sound, speech and gaze
  src/lib/speech/    The worker that says words with Kokoro
  src/lib/storage/   The storage adapters, and index.ts, which picks one
  src/utils/         Domain-free helpers: dates, text, class names and devices
  src/styles/        globals.css (design tokens, themes, motion) and its picture
  tests/             Vitest suites, one file per subject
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

| Module        | Owns                                                                                                                              |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `vocabulary`  | The word library: its schema and types, constants and letter files, and the word details, flower, buttons and small shared parts. |
| `onboarding`  | The questions new readers answer before they see any other page, and whether they have finished.                                  |
| `daily-words` | Today's words: drawing, saving and loading them, the swipe deck, and the words-per-day and level settings.                        |
| `preferences` | The schema for learning preferences (words per day and level), and the inset preference section and row.                          |
| `appearance`  | The system, light or dark theme: its hooks, setting and icon button.                                                              |
| `sounds`      | Whether interface sounds play: its hook and setting.                                                                              |
| `favourites`  | The save control, which only shows a "coming soon" toast. Not functional yet.                                                     |
| `history`     | The section that will list a past day's words. Not functional yet.                                                                |

- **Keep files few and full.** Code gets its own file only when two or more
  files use it, or when it is worth reading on its own: a whole screen, a hook
  or a reusable UI component. Tests don't count as users. Everything else stays
  private in the one file that uses it, below the exported code. Small parts
  that several files share go together in one file, as in
  `vocabulary-word-parts.tsx`. When a file gets too long to follow (about 300
  lines), split it by responsibility.
- **Prefer the obvious solution.** Use familiar names and plain calls, such as
  `storage.get(key)`. If someone needs a helper, wrapper or string trick
  explained before they can follow the code, simplify it.
- A module contains only the folders it needs: `components/`, `hooks/`,
  `constants/` and `data/`. Logic that doesn't need React sits at its root,
  named after its subject (`daily-words.ts`, `daily-deck.ts`), as does its
  schema (`<domain>.schema.ts`), which also exports the types inferred from it.
- **Keep each feature's logic in one file.** Someone should be able to read one
  file, such as `daily-deck.ts`, and see how it works from start to finish.
  Don't spread its steps across hooks, components and helpers. Call these plain
  functions straight from components, and add a hook only when several
  components need the same state.
- **Hooks live in a `hooks/` folder, one file per subject.** App-wide hooks go
  in `src/hooks/` and a module's hooks in its own `hooks/`. A file holds every
  hook about its subject, as in `use-appearance.ts`. Components get today's
  words only through `useDailyWords()`. Save the number of words and the level
  with `finishOnboarding()` in onboarding, and `saveForTomorrow()` after that.
- Dependencies point one way:
  `onboarding → appearance, daily-words, preferences, sounds`;
  `daily-words → favourites, preferences, vocabulary`;
  `appearance, sounds → preferences`;
  `favourites, history, preferences → vocabulary`. Never import sideways into
  another module's internals or create cycles. `src/components`, `src/hooks`,
  `src/lib` and `src/utils` never import from modules.
- Don't pass props through components that don't use them. Let the component
  that needs something import it or call its hook.
- Routes compose module components and call module operations. Business logic
  stays out of routes and components.
- No barrel files. Import the file that owns the export. The only `index.ts` is
  `lib/storage/index.ts`, where the storage adapter is created.
- Constants go just below the imports of the file that owns them, never below a
  function or component. A subject gets `constants/<subject>.ts` only when it
  has more than three constants that several files use.
- The `codebase-architecture` skill walks through these placement decisions.

## Naming

- Files and folders: kebab-case (`daily-word-deck.tsx`). Hooks:
  `use-<subject>.ts`. Schemas and their types: `<name>.schema.ts`.
- **Name helper and hook files after their subject, and keep everything about it
  there.** All date code is in `date.ts`, all text code is in `text.ts`, and all
  media queries are in `use-media-query.ts`. Add to the existing file instead of
  making one for each function, such as `utc-day.ts` or `capitalise.ts`.
- Components: PascalCase named for what they are and who owns them
  (`VocabularyWordFlower`, `HistoryDaySection`). Functions: verbs that say what
  they do or return (`loadDailyWords`, `pickRandomWords`). Booleans read as
  facts (`isHintVisible`, `hasSeveralWords`). Constants: SCREAMING_SNAKE_CASE.
- Never use names that say nothing about the subject: `data`, `info`, `item`,
  `helper`, `manager`, `handler`, `common`, `misc`, `utils.ts`, `Wrapper`,
  `Container`, `Component`.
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
- Focused units, no duplicated logic, no dead or speculative code, no
  abstraction before its second real use, and no export that nothing else
  imports. Handle real edge cases (missing or damaged storage, unknown ids, an
  empty library).
- **Don't reinvent what a library does.** Use its own features and options
  first, and write your own version only when it can't do the job.
- Biome is the formatter and linter (two spaces, double quotes, semicolons,
  80 columns, sorted imports). Run `pnpm format` rather than hand-aligning.
- **Dates go through dayjs, and all date code is in `src/utils/date.ts`.** It
  sets up dayjs and its plugins (`utc` today), and holds every function that
  reads or formats a date. Import `dayjs` and the `Dayjs` type from it too, and
  add new plugins and date functions there. Create "now" with `dayjs()` and
  pass `Dayjs` values between functions. Never use `new Date()` arithmetic,
  `toISOString()` slicing or `Intl.DateTimeFormat` for dates.

## Components and design system

- **`design/vocab-app.html` is the owner's approved design. Never edit, format,
  replace or move it unless the owner asks for that change.** Work only in the
  app. To render part of the board, use a temporary copy outside the repository.
- The look is a native iOS-style app, as on that board: warm paper and ink with
  one tangerine accent, the system font stack, large titles, inset grouped
  lists, a floating glass tab bar below `lg` and a sidebar from `lg` up, bottom
  sheets that become centred dialogs on desktop, press feedback on everything
  tappable, and Vee, the cream speech-bubble mascot, who holds Today's deck and
  appears in empty and finished states. Besides the deck's own shine and glow,
  no decorative gradients, badges or gratuitous motion.
- Tokens live in `src/styles/globals.css` under `@theme`, named the shadcn way
  so shadcn components work unchanged: `background`, `foreground`, `card`,
  `popover`, `primary`, `secondary`, `muted`, `muted-foreground`, `accent`,
  `destructive`, `border`, `input`, `ring`, plus our own `brand`, `brand-soft`,
  `brand-foreground`, `brand-ink` (accent text), `example` (example bubbles),
  `raised` (outline buttons), `toast` (toast cards, dark in both themes), `knock`
  (details cut out of filled tab icons), `glass`, `glass-edge`,
  `glass-highlight`, `scrim`, and Vee's `mascot-ink`, `mascot-cream`,
  `mascot-shade`, `mascot-blush` and `mascot-mark` (the accent mark, which is
  white on the app mark). The `deck-*` and `flower-*` utilities set the colours
  of a card and its flower, which the `deck`, `petal` and `flower` tokens use.
  Shadows, radii, easings and animations are tokens too. The default Tailwind
  palette is disabled, so only these exist. Every colour that changes with the
  theme uses `light-dark()`. Never hardcode a colour in a component or use an
  arbitrary colour class.
- Themes: `color-scheme` follows the system; `data-appearance="light|dark"` on
  `<html>` overrides it, and the custom `dark:` variant follows the same rule.
  The inline script in `index.html` applies the saved choice before first paint,
  and `useApplyAppearance()` applies later changes.
- Keep every colour except Vee's in the `@theme inline` block. The production
  build rewrites `light-dark()` for older browsers, and without `inline` each
  colour would be picked once for the whole page. Anything with its own theme,
  such as a toast (`scheme-dark`) or a theme preview (`data-appearance`), would
  then have the wrong colours, but only in production. Check those in a
  production build. Vee's colours aren't inline because the app mark overrides
  one of them.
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
  (`AppLayout`, `PageHeader`, `EmptyState`, `NumberStepper`, `RollingNumber`,
  `ChoiceCards`, `AdaptiveSheet`, `Mascot`) and are built from `ui/` pieces. Use
  `ChoiceCards` to pick one option from a short list. Every empty,
  missing, error or finished page uses `EmptyState`. Shared components accept
  slots (`actions`, `children`) instead of importing domains.
- Onboarding comes before every page. `beforeLoad` in `__root.tsx` sends new
  readers to `/onboarding` before any loader runs, so no words are picked until
  they finish. It checks the matched route, not the address, because
  `/onboarding/` would otherwise redirect to itself forever. The onboarding page
  doesn't use `AppLayout`, so it has no tab bar or sidebar. It loads Today's code
  while the reader answers, so Today opens quickly when they finish, even on a
  slow connection.
- `OnboardingSteps` follows the board's "First open" screens. Its `steps` list
  holds the questions in order: words a day, level and sounds. To add a
  question, add it to that list. Words a day and level start with nothing
  chosen, and readers can't continue until they pick one. They are saved
  together at the end. Every option, including Mix, must fit without scrolling
  on a 320×568 phone. The theme isn't a question. `AppearanceToggle` stays in
  the top right corner of every onboarding screen instead.
- Faint lines flow behind onboarding. The `flowing-lines` utility uses
  `flowing-lines.svg` as a mask, so they match the theme. The picture is never
  narrower than 56rem, so phones show its left side. `OnboardingFooter` is clear,
  so the lines show behind it. On `short` screens, it sticks to the bottom with
  a solid background, because the choices scroll behind it.
- Switch the theme with `useSwitchAppearance()`, and give it the button that was
  pressed. The new theme then spreads out from that button with a soft edge,
  using a view transition. The rules are in `globals.css`. They apply to every
  view transition of the whole page, so change them before adding another kind.
  With reduced motion, or in browsers without view transitions, the theme
  changes straight away.
- Use `press` on everything people can tap. It is CSS only, with no hook or
  JavaScript. It shrinks quickly when pressed and springs back when let go.
  `--press-scale` sets how far it shrinks: 0.95 by default, or 0.9 for round
  buttons. Never add `transition-*`, `duration-*` or `ease-*` to the same
  element, because they replace its animation. With reduced motion, it doesn't
  shrink.
- Today is a deck of cards (`DailyWordDeck`) on every screen size. Swipe right
  or press Got it to finish a word. Swipe left or press Again to send it to the
  back of the deck. Tap a card to turn it over. When no cards are left, Today
  shows a simple finished message with a Replay button. Keep it that simple.
- `daily-deck.ts` has all the deck's logic: building it, swiping, replaying and
  saving. `DailyWordDeck` is the screen. `DailyWordDeckCard` is one card, and
  uses `motion/react` for dragging, turning and leaving. `DECK_POSES` sets how
  each card rests in the deck. `progress` is how far the top card is towards a
  swipe, from -1 (left) to 1 (right), and drives the glow, buttons and Vee.
- A card sent to the back gets a new `id`, so the old one can leave while the
  new one comes back in. Each side of a card needs `isolate`, and the side
  facing away is `inert`, so it can't catch touches.
- Check deck changes on phones from 320×568 to 440×956, a tablet, landscape and
  desktop, with a short word and a long one. The `short` variant covers screens
  under 39rem tall, and `short-deck` covers small cards.
- Every `Mascot` is alive. It breathes and blinks with the `animate-breathe` and
  `animate-blink` tokens. `useGaze` sets `--gaze-x` and `--gaze-y`, which move
  its eyes, and its cheeks and mouth a little less, towards the pointer or the
  last tap. When nothing moves, it glances around. Asleep, it only breathes.
  `isPeeking` hides its mouth, which would sit on the card's edge. `isWaving`
  adds waving arms, which turn light in dark mode so they can be seen. All of it
  stops with reduced motion. To animate a whole mascot, animate an element
  around it, because breathing already uses its own `animation`.
- Use `motion/react` for dragging and anything that follows a finger. Simple
  enter and exit animations stay in CSS tokens. Both respect reduced motion. In
  code, check it with `usePrefersReducedMotion()`.
- `AdaptiveSheet` is the one reusable sheet, so use it for every sheet. It is a
  vaul drawer below `lg` and a Radix dialog from `lg` up, and its content
  scrolls if it doesn't fit. On Android, the drawer fills the width and sits flat
  on the bottom edge, with only its top corners rounded. Everywhere else it
  floats with every corner rounded, to match an iPhone's screen. `isAndroid()`
  in `utils/device.ts` checks the device. Sharing uses the Web Share API with a
  clipboard fallback.
- Pronunciation goes through `useSpeech()`. `lib/speech/speech-worker.ts` runs
  Kokoro's Emma voice on the reader's device and makes each word from its IPA.
  Never store audio files for words or add the model to the repository. It
  downloads on the first Listen (about 92 MB, from a fixed Hugging Face version)
  and is kept in the browser's Cache Storage. Kokoro says single words badly, so
  it says a short phrase first, which is then cut off. Kokoro rounds its timings
  to whole steps, so the cut must too. If Kokoro can't run, `useSpeech()` uses
  the browser's voice. Two headers let Kokoro use several threads, which makes
  it about three times faster. They are in `vercel.json` and `vite.config.ts`.
  Because of them, files from other sites must allow cross-origin use.
- Toasts are Sonner's own: call `toast.success()`, `toast.info()` or
  `toast.error()` from `sonner`. If an action can be repeated, pass an `id` so
  its toast updates instead of adding another. `ui/sonner.tsx` styles every
  toast with Sonner's own options and icons. Never build a custom toast.
- Interface sounds come from `useSound()` in `src/hooks/use-sound.ts`:
  `playSound("increase")`. The patch there holds every sound, synthesised with
  `@web-kits/audio` and named for what happened: `tick`, `increase`,
  `decrease`, `select`, `open`, `close`, `success` and `unavailable`. Sounds are
  only for controls that change something (steppers, choices, switches, sheets,
  share and save) and for cards turning over or settling. The first sound sets
  up the browser's audio, which can freeze the page for a moment, so swipes play
  theirs once the card has gone. Navigation links and ordinary buttons stay
  silent. Add a sound to the patch rather than playing
  audio anywhere else, and keep sounds short and quiet. They follow the Sounds
  preference, stay silent with reduced motion or without Web Audio, and never
  play before the first tap or click.
- Icons come from `@hugeicons/react` with `@hugeicons/core-free-icons`. Never
  paste raw SVG into components. The navigation icons are the board's own, kept
  as Hugeicons data in `app-layout/navigation-icons.ts`. Don't pass them
  `strokeWidth`, because `HugeiconsIcon` would then apply that width and
  `currentColor` to every part, including the cut-out details.
- Never use `outline-none` on a button, switch or choice. In Tailwind, it also
  hides `focus-visible:outline-2`, so keyboard users can't see where they are.
- Every surface handles its empty, unavailable, error, single and many states,
  keeps visible focus, labels controls, respects reduced motion and works from
  320px wide up. Unfinished features say so plainly ("coming soon") and must
  never look like they work.

## State and persistence

- React state first. Anything that must survive a reload goes through
  `storage`, from `@/lib/storage`: `storage.get(key)`,
  `storage.set(key, value)` and `storage.remove(key)`. In React, use
  `useStorage(key, schema)`, which works like `useState` and updates every
  component that uses that key. Nothing else touches `localStorage`, except the
  theme script in `index.html`, which runs before the app loads. The downloaded
  voice is the one thing kept in Cache Storage, because it is too big for
  `localStorage`.
- **Storage is an adapter.** `StorageAdapter` (`storage-adapter.ts`) is the base
  class, `LocalStorageAdapter` (`local-storage.ts`) extends it, and `index.ts`
  creates the one the app uses. To add another, such as IndexedDB, write a class
  with the same three methods (`readAll`, `saveOne` and `deleteOne`), then create
  it in `index.ts` instead. Nothing else should need to change. Those methods
  are async because IndexedDB is, but React has to read values instantly. So
  `main.tsx` calls `storage.load()` once, before the app renders. After that,
  reads come from memory and changes are saved in the background.
- Saved values can be missing, damaged or old, so read them through a Zod schema
  that ends in `.catch()` with a default, such as `z.boolean().catch(true)`. Use
  `satisfies` to check a value's type when you save it with `storage.set()`.
- Keys: `vocab:onboarded`, `vocab:learning-preferences`,
  `vocab:daily-selection`, `vocab:appearance`, `vocab:sounds`. Write new keys in
  full with the `vocab:` prefix, and never rename one, because that loses what
  people have saved.
- `vocab:onboarded` is `true` once the reader finishes onboarding.
  `vocab:learning-preferences` holds the words per day and the level, which is
  one of the four word levels or `mix`. If there is no saved level, it is `mix`.
- `vocab:daily-selection` holds the UTC day, today's words (`wordIds`) and the
  ones still in the deck, in order (`remainingWordIds`), so the reader can carry
  on after a reload. New words replace all of it. It is not a history, so never
  build one from it.
- The Today route's loader calls `loadDailyWords()` before the page opens. It
  keeps today's saved words. On a new UTC day, or if a saved word is no longer
  in the library, it draws and saves new random ones from the reader's level.
  Mix uses every level. `useDailyWords()` reads the saved words, and every
  component using it updates by itself.
- **Today's words never change because of a setting.** In Preferences, changing
  the number of words or the level shows a Save button. Saving loads no new
  words, and a toast says the change takes effect tomorrow. `saveForTomorrow()`
  first makes sure today's words are already picked. Only `finishOnboarding()`
  clears today's words, so the first ones match the reader's answers.
- No IndexedDB adapter, other browser databases, global state libraries or
  storage migrations at this stage.

## Vocabulary library

Entries are validated by `vocabularyWordSchema`
(`modules/vocabulary/vocabulary.schema.ts`); `VocabularyWord` is inferred from
it. The words are data, kept as one JSON file per starting letter
(`modules/vocabulary/data/words/<letter>.json`, a plain array of entries).
`vocabulary-library.ts` loads every file in that folder and checks each entry's
shape with `vocabularyWordShapeSchema`. The full content rules run in the tests
(`pnpm vocabulary:check`), not at runtime. The content is original and written
by AI agents for this project; never copy dictionary text or misstate where it
came from. Find new words by researching them online first, and write every
meaning so that a beginner can understand it, whatever the word's level. Use the
`vocabulary-library` skill for any change to words, meanings, examples,
pronunciations or levels. An AI-backed ingestion script is planned; it must
reuse the same schema and checks.

## Testing

- Vitest with jsdom and Testing Library, configured in `apps/app/vite.config.ts`.
  Tests live in `apps/app/tests/`, one file per subject, and are named after
  behaviour, not functions ("starts again when the day's words change").
- **Keep the suite small.** Test only what would really break the app: the word
  library, onboarding, daily words (including the saved word count and level),
  storage, dates and the deck. Test the deck with its buttons, because the library handles dragging,
  and try real swipes in a browser. Don't test decoration, layout, simple wording or what a library already
  does. Never check the same thing twice, or add an export or parameter just for
  a test. Time is the one exception: pass it in (`loadDailyWords(now)`) rather
  than mocking the clock.
- Use fake timers only for delays. To simulate a page reload, call
  `vi.resetModules()`, import the modules again and call `storage.load()`.
  `storage` keeps its values between tests, so remove or set what a test needs
  in `beforeEach`.
- `tests/setup.ts` cleans up rendered components and localStorage after each
  test, and fills in what jsdom lacks: `matchMedia` (it reports no match) and
  `scrollTo` (it does nothing).

## Dependencies

Add a dependency only for a clear need that the platform or existing packages
do not meet, and prefer packages that are maintained, popular and licensed
for a public MIT project. Install with `pnpm --filter @vocab/app add <name>`
(or `-w` for root tooling). Keep a single root `pnpm-lock.yaml`. Remove
dependencies the moment they are unused.

## Current boundaries

Implemented: onboarding, Today (random daily words per UTC day, from the
reader's level or a mix of every level, stored in localStorage and shown as a
swipe deck on every screen size), pronunciation, sharing, interface sounds,
words-per-day, level, theme and sound preferences, the vocabulary library, and
the Favourites and History pages with honest "coming soon" states.

Not implemented yet, so do not build them unless the task asks: working
favourites or their storage, persistent history or history tracking,
history-based selection, repetition prevention or exclusion windows, seeded
or deterministic selection, local-timezone or local-midnight resets, IndexedDB,
storage migrations, personalised recommendations, quizzes, spaced repetition,
statistics, streaks, authentication, a backend, external databases or sync.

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

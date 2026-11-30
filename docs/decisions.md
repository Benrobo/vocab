# Decisions

Short records of choices that shape the codebase, newest at the bottom. Add an
entry when a decision changes the architecture, and update `AGENTS.md` with it.

## Monorepo without orchestration

pnpm workspaces (`apps/*`, `packages/*`) with root scripts that use
`pnpm --recursive`. With one application, Turborepo would only add
configuration. Revisit when there are several workspaces with build
dependencies between them.

## Biome for linting and formatting

One fast tool instead of ESLint and Prettier, configured once at the root:
recommended rules, braces on every block, sorted imports and Tailwind-aware
CSS parsing.

## TypeScript 5.9

TypeScript 7 (the native compiler) is available, but this repository stays on
5.9 until tooling and the reference projects move. `tsconfig.base.json` adds
`noUncheckedIndexedAccess` and unused-code checks on top of `strict`.

## TanStack Router with file-based routes and loaders

Routes in `src/routes/`, automatic code splitting, and `routeTree.gen.ts`
committed so type-checking works on a fresh clone. Today's loader makes sure the
day's words are ready before the page opens, so nothing flashes. Components
then read the words with
`useDailyWords()`, the only place that needs to change when the words come from
an API.

## The vocabulary library ships as JSON

The words are content, not code, so they live in one JSON file per starting
letter (`data/words/<letter>.json`). The ingestion script and a future backend
can read and write them with `JSON.parse` and `JSON.stringify`, any tool can
read them, and Vite loads large JSON quickly. They started as typed TypeScript
files, so the compiler checked each entry. That check repeated the Zod
schema's, so the files moved to JSON with a one-off conversion, checked entry
for entry. The full Zod schema runs in the tests (`pnpm vocabulary:check`).
When the app loads the library, `vocabularyWordShapeSchema` checks only the
shape and gives the JSON its types, in a few milliseconds. Letter files keep
each file readable, make diffs small, and let several agents write in parallel
without duplicating words. The Zod schema is the contract for tests, agents
and the future ingestion script. The library is bundled into its own
`vocabulary-library` chunk, loaded only by Today and Preferences and cached
separately from app code. It is about 200 KB gzipped, so the chunk-size warning
limit is raised to fit it.

## Original, AI-written vocabulary content

The roughly 2,000 entries were written by AI agents for this project following
the `vocabulary-library` skill, then checked automatically for structure,
formatting, duplicates, IPA symbols and headword use. Nothing was copied from a
dictionary or dataset. Spelling and pronunciation are British (Standard
Southern British IPA). Until an AI-backed ingestion script exists, agents grow
the library with the skill. The script must reuse `vocabularyWordSchema`.

## Meanings are always a list

`meanings` is a non-empty tuple of one to three senses sharing the entry's
part of speech. One shape for every entry keeps consumers simple and
avoids `string | string[]` unions.

## Random selection per UTC day

`loadDailyWords` saves one random selection per UTC day and draws a new one when
the day, the words-per-day count or the library changes. Changing the count
saves it and draws the new words at once. `useDailyWords()` reads the saved
words, so every component using it updates by itself. Nothing is refetched, and
there is never a moment without words. No seeding, repetition prevention or
local-midnight handling yet.

## dayjs for every date

All date work goes through dayjs, and everything about dates is in
`src/utils/date.ts`: the dayjs setup, its plugins (`utc` today; `timezone` when
local-midnight resets arrive) and every function that reads or formats a date.
This is the owner's rule across their apps: one consistent API instead of
hand-rolled `Date`, `toISOString()` slicing or `Intl` formatting.

## Storage through a swappable adapter

The owner asked for a class-based adapter, so that moving to IndexedDB later
means adding an adapter and changing which one is created. In `lib/storage/`,
`StorageAdapter` is the base class, `LocalStorageAdapter` extends it, and
`index.ts` creates the one the app uses. No IndexedDB adapter exists yet.

IndexedDB is async, but React has to read values instantly. An adapter that
could only read instantly couldn't be swapped for IndexedDB, while an async API
everywhere would make every setting wait, then flash as it loaded. Instead, the
base class reads everything into memory once, before the app renders. After
that, `get` reads from memory, while `set` and `remove` update it, tell React,
and save in the background. An adapter only needs three async methods to read
everything, save one value and delete one. With localStorage, saving still
happens straight away. If the browser refuses to save, the app carries on from
memory. Because everything is loaded at startup, this suits settings and small
values, not data that keeps growing, such as a full history.

Earlier drafts had a wrapper object for each value and added the `vocab:` prefix
to every key. Both made the code harder to follow, so it now uses plain `get`,
`set` and `remove` calls with full keys. Each value is checked with a Zod schema
where it is read, and the schema's `.catch()` gives the default. No migrations
or global state library until the data needs them.

## shadcn/ui as the UI kit

`src/components/ui/` holds shadcn components (Radix primitives, Hugeicons,
the `radix-maia` style) restyled to our tokens, so primitives are never
reinvented. Tokens use shadcn's semantic names so new components drop in
without renaming classes. shadcn now ships its own `cn` package in place of
clsx and tailwind-merge; we configure it once in `src/utils/cn.ts` for our
custom font sizes and shadows. Only the `data-*` custom variants from shadcn's
stylesheet are copied into `globals.css`, rather than installing the CLI as a
dependency.

## Design tokens with `light-dark()`

Colours are defined once each with `light-dark()` and Tailwind's default
palette is removed, so only tokens can be used and dark mode needs no `dark:`
variants. `data-appearance` on `<html>` overrides the system theme.

For browsers without `light-dark()`, such as Safari 16 on an iPhone 8 or X, the
production build rewrites it using variables set by `color-scheme`. When the
tokens were ordinary theme variables, each colour was worked out once, for the
whole page. Anything with its own theme kept the page's colours, so the Light,
Dark and System previews in Preferences all looked the same. This only happened
in production. `@theme inline` puts each colour where it is used, so these areas
now get their own colours in every supported browser. Turning the rewrite off
would also have fixed it, but would have left older iPhones without colours.
Comparing 4,016 elements in production, in both themes, before and after the
change found only tiny rounding differences elsewhere. Vee's colours stay
ordinary variables because the app mark overrides one of them.

## Free Hugeicons instead of the private icon package

The reference projects use a private icon package, which a public repository
and its deployments cannot install. The free, MIT-licensed Hugeicons packages
keep the same icon family.

## System fonts

The app uses the platform's system font stack (SF Pro on Apple devices), so it
reads like a native app and downloads no fonts. This replaced the self-hosted
Source Serif 4 and Hanken Grotesk packages when the native design arrived.

## Static deployment

The app builds to static files for Vercel. The project's Root Directory must be
`apps/app`, because Vercel reads `vercel.json` from that folder. Its paths start
there too, so the output folder is `dist`. With `apps/app/dist`, Vercel looks in
`apps/app/apps/app/dist` and the deployment fails.

`vercel.json` builds the app and sends every page to `index.html`, so pages can
be opened directly. Files in `/assets` are left out of that rule, so a missing
one gives a 404 instead of the home page. Their names change with their
contents, so browsers can keep them for a year. `.vercelignore` stays at the
root and limits the files to what the build needs.

## Native-app design

`design/vocab-app.html` is the approved board: a floating glass tab bar,
large titles, inset grouped lists, a tangerine accent and the mascot. It is the
record of what was approved, so it changes only when the owner asks.

## Today as a swipe deck

Today began as story-style pages, then a chat with Vee, with a list and
scrolling cards on desktop. The owner replaced them all with one deck of cards
on every screen size, based on the board's "D · The deck". Swipe right or press
Got it to finish a word. Swipe left or press Again to see it again later. Tap a
card to turn it over.

Each word has its own flower, drawn from its letters: each letter is a petal,
and the part of speech sets the petal's shape. The header is one compact row
with a small flower that fills as words are finished, and the words-a-day
button. The board ends in a garden, but the owner found that too complicated, so
Today ends with a simple message and a Replay button. The board's row of seeds
was also dropped.

`motion/react` handles the dragging and card animations. A few details matter:

- A swiped card travels well past the screen's edge at a steady speed. Slowing
  down near the edge made it seem to wait there.
- The browser's audio can take about 70ms to set up, and freezes the page while
  it does. Swipe sounds wait until the card has gone, so the first one can't
  hold it up.
- A leaving card's wrapper stays in place until the card is removed. Wrappers
  ignore touches, so a quick second swipe reaches the next card.
- With reduced motion, letting go resets a dragged card before its code runs.
  The swipe is read from `progress`, which isn't reset.
- A side that faces away could still catch touches. `isolate` and `inert` stop
  it.

The words left in the deck are saved with today's words, so the reader can carry
on after a reload, and new words start a new deck. No history is kept.

## A mascot that feels alive

Vee breathes and blinks, and its eyes follow the pointer, or look towards a tap
on touch screens. After a few seconds without either, it glances around. Asleep,
it only breathes, more slowly. Breathing and blinking are CSS animations, and
each Vee's blinks start at a random point so several on one screen don't blink
together. `useGaze` only sets two CSS variables, so following the pointer never
re-renders React. The eyes move further than the cheeks and mouth, so the
whole face seems to turn. As on the board, Vee is cream with an ink outline,
pink cheeks and a tangerine mark. On the tangerine app mark, the mark is white.

In the deck, Vee peeks over the top card and ducks as it is dragged. Its mouth
is hidden there, because it would sit on the card's edge. When the deck is
finished, Vee falls asleep. Nothing moves with reduced motion.

There is no mascot library. The ones considered draw their own faces or need
sprite sheets, so they would have replaced Vee's look.

## Adaptive sheets and toasts

`AdaptiveSheet` renders vaul's drawer (drag to dismiss, iOS-style motion) on
touch layouts and a Radix dialog on desktop, with one API and the trigger
inside it so focus returns where it started. Vaul leaves focus behind the sheet
by default, so `Drawer` turns on `autoFocus`.

Toasts are Sonner's own, called with `toast.success()`, `toast.info()` and
`toast.error()`. An earlier version drew its own pill with `toast.custom()`,
which only rebuilt what Sonner already does. `ui/sonner.tsx` now styles Sonner's
toasts with its own options and icons. They are small dark cards in both themes,
each as wide as its text, and they stay separate instead of piling up. On phones
they sit above the tab bar. The left and right offsets are 0 so that Sonner's
phone layout keeps them centred. Actions that can be repeated pass an id, so
their toast updates instead of adding another.

## Kokoro for pronunciation

Words were first spoken by the browser's `speechSynthesis`. Its voices differ
between devices, and some are unclear or say words wrongly. Recording each word
would add a file for every word, so the owner chose Kokoro, a free voice model
with an Apache 2.0 licence. It makes any word from its IPA on the reader's
device, with no audio files, backend or account.

- **Download:** the model is about 92 MB, so it only downloads on the first
  Listen, and the button shows its progress. It comes from one fixed version on
  Hugging Face, stays out of the repository and is kept in Cache Storage. The
  browser can still clear it. Vite also builds the 15 MB program that runs it
  (about 4 MB compressed). It loads when needed and uses the normal browser
  cache.
- **Accuracy:** Kokoro says single words badly. In a test of 48 words in Chrome,
  a speech recogniser compared the sounds it heard with our IPA. It rated 6
  clips as poor for words on their own, and 1 when a short phrase came first.
  A longer phrase was slower and no more accurate. The app cuts that phrase off
  using the model's timings, rounded to whole steps as the model does.
- **Speed:** the cross-origin headers let it use several threads. On an M4 Pro,
  a new word takes about 1.5 seconds with four threads and 4.8 with one. Words
  already played stay in memory until the page reloads, so replaying them is
  instant. It runs in a worker, so the page doesn't freeze.
- **Fallback:** if Kokoro can't download or run, the app says so and uses the
  browser's voice. Kokoro used over 800 MB of memory at its peak in desktop
  Chrome. A phone with too little memory may reload the page instead of using
  the fallback, so test on real phones.

We use `onnxruntime-web` directly. `kokoro-js` also turns spelling into sounds,
which we don't need because every word has its IPA. `comlink` lets the app call
the worker like a normal function.

## Blocking loader reloads

The router uses `defaultStaleReloadMode: "blocking"`, so Today's loader always
finishes before the page shows. On a new day, yesterday's words never flash
before the new ones.

## Motion for the deck

`motion` is the one animation dependency, chosen by the owner for the swipe. It
handles dragging, release speed and cards that animate as they leave, so none of
that is hand-written. Only the small `m` components and the `domMax` features,
which include dragging, are loaded. Simple enter and exit animations stay in
CSS.

## Synthesised interface sounds

Steppers, choices, sheets, turning a card, swipes, success and "coming soon"
each have a short sound, played with `@web-kits/audio` (MIT). Sounds are only
for controls that change something, and for cards turning over or settling.
Navigation stays silent, as it does in native apps. There
is one patch of sounds named for what happened, one `useSound` hook, and the
library's provider, which follows a saved on or off setting. Vocab's sounds are
synthesised from oscillators and filtered noise in `src/hooks/use-sound.ts`, so
there are no audio files to make, host or license, and nothing is copied from
another project. Sounds are on by default and can be turned off in Preferences.
They stay silent with reduced motion (the library's rule), in browsers without
Web Audio, and before the first tap or click, which keeps autoplay warnings out
of the console.

## Fewer, fuller files

The first version was split too finely. There were 100 app files, and the
modules' 36 components averaged 71 lines, which is about half the size in the
owner's other projects. Many files had a single user. Others were named after
their one function, such as `utc-day.ts`, and the chat passed the same props
down through five components.

Code now gets its own file only when several files use it or it is worth reading
on its own. Everything else stays private in the file that uses it, and small
shared parts go together, as in `vocabulary-word-parts.tsx`. Helper files are
named after their subject and hold everything about it, such as `date.ts` and
`text.ts`. Letter files are found with `import.meta.glob` instead of being
imported one by one.

Hooks live in `hooks/` folders, with one file per subject, as in the owner's
other projects. `use-daily-words.ts` gives any component today's words, their
count and a function to change it, so screens aren't handed the words.
`daily-words` can import `favourites`, so nothing is passed down just to reach
another component.

Each feature's logic can be followed in one file. The deck's was first in a
hook and mixed with its animation, so the owner couldn't see how it was built.
It is now plain functions in `daily-deck.ts`, which the screen calls directly.
The cards below used to follow the top card as it was dragged, and their flowers
opened. Now they move up after each swipe, using a short list of poses, and
their flowers are always open. It looks almost the same and is much easier to
follow.

## A small test suite

The tests cover what would really break the app: the word library, daily words
and the saved count, storage, dates and the deck, with one file per subject.
Tests for decoration, simple wording and unused layouts were removed, along with
checks that repeated each other. The storage tests include a second, async
adapter, to show that adapters really can be swapped. Some helpers had been exported or given a parameter
only for their tests, and those are private and simpler now.

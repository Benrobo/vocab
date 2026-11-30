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
committed so type-checking works on a fresh clone. Today's words come from the
route loader rather than an effect, so the page renders with its data and the
same shape will work when the data moves behind an API.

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
`vocabulary-library` chunk, loaded only by the Today route and cached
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

`loadDailyWords` keeps one random selection per UTC day in localStorage and
draws a new one when the day, the words-per-day count or the library changes.
No seeding, repetition prevention or local-midnight handling yet.

## dayjs for every date

All date work goes through dayjs from `src/lib/dayjs.ts`, which registers its
plugins in one place (`utc` today; `timezone` when local-midnight resets
arrive). This is the owner's rule across their apps: one consistent API
instead of hand-rolled `Date`, `toISOString()` slicing or `Intl` formatting.

## localStorage through one small store

`createLocalStore` pairs a key with a Zod schema and a fallback, caches the
parsed value, survives unavailable storage, and exposes
`useSyncExternalStore`. No repository layer, migrations or global state
library until the data needs them.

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

## Free Hugeicons instead of the private icon package

The reference projects use a private icon package, which a public repository
and its deployments cannot install. The free, MIT-licensed Hugeicons packages
keep the same icon family.

## System fonts

The app uses the platform's system font stack (SF Pro on Apple devices), so it
reads like a native app and downloads no fonts. This replaced the self-hosted
Source Serif 4 and Hanken Grotesk packages when the native design arrived.

## Static deployment

The app builds to static files. `apps/app/vercel.json` rewrites every path to
`index.html` so client-side routes load directly.

## Today as a chat (on trial)

Below `lg`, Today is being tried as a chat with Vee, based on the board's
"C · Chat". The pager described in the next section is kept, unused, until the
owner chooses between them.

The cards, bubbles, header and details sheet copy the board's layout, sizes and
icons. Vee sends each word as a card with its level and Save, the word, its
pronunciation and part of speech, and its first meaning. Below those, the
sound-wave listen button sits beside Details. Details opens a sheet where the
reader can page through the words that have arrived, so it never gives away the
next one. Each word has a wide Listen button, numbered meanings, examples as
chat bubbles, and Save and Share in the footer.

On the board, the reader taps a reply to get each word. The owner found that
repetitive and asked for a welcome instead, with the words then arriving by
themselves:

- **Welcome:** new words open with Vee waving and asking whether the reader is
  ready, with Yes and No buttons. They are fixed buttons because Vee isn't an AI
  and a text box would suggest it was. After No, Vee lowers its arm and falls
  asleep, and the Yes button grows to fill the row. After Yes, the welcome fades
  out. The chat then opens with that question and answer.
- **Delivery:** Vee types, then the next message takes the place of the typing
  dots. The pause after a word depends on the length of its meaning, so each
  word takes a little over two seconds. Messages wait while Details is open or a
  finger is on the screen. That uses touch events, because pointer events are
  cancelled as soon as the browser starts scrolling.
- **Movement:** messages build up from the bottom, so the newest message, the
  typing dots and Vee's avatar always appear in the same place. When something
  arrives, the chat scrolls to the end at once, and each older row glides there
  from its old position. These glides add to each other, so one can start before
  the last has finished without a jump. The new message is revealed by a
  `clip-path` that starts as the typing bubble and grows as the older rows
  glide, with the same easing, so they move as one. Its shadow appears once it
  has grown, because a wider clip would leave square corners as it grows.
- **Reading back:** scrolling up stops the chat following new messages. A button
  then goes to the latest message and counts the ones that have arrived since.
  Only scrolling up counts as leaving the end, so the button's own smooth scroll
  doesn't count.

Otherwise, it differs from the board only where the app has to:

- Cards and bubbles take the same share of the screen as on the board's 393px
  phone, so they look the same on other phones.
- Vee's two-sentence messages break between the sentences. When a line wraps by
  itself, its bubble stays at full width and leaves a gap beside the text.
- The sheet is as tall as the day's longest word needs, up to the board's full
  height. The board's longer words leave almost no gap above Save and Share, and
  this keeps that gap small on taller phones. Every word shares the height, so
  the paging buttons stay put. At the first and last word they use
  `aria-disabled`, because disabling the focused button would lose focus.
- The greeting matches the time Vee asked, so it only says "Morning!" in the
  morning. With two words, the goodbye says "That's both", not "That's all two".
- Save says it is coming soon, because saving isn't built yet.

`createDailyChat` rebuilds the whole conversation from the day's words and the
time Vee asked. Only that time and which words it was for are stored, and only
once the reader says Yes. After a reload or a change of tab, the whole chat is
there, even if some words hadn't arrived yet, and no history is kept. With
reduced motion, the whole chat appears at once, starting from the top.

## Native-app design

`design/vocab-app.html` is the approved board: a floating glass tab bar,
large titles, inset grouped lists, a tangerine accent and the mascot. It is the
record of what was approved, so it stays read-only and only the app changes.

From `lg` up, Today is a list with a detail card. The pager, the board's
"B · Stories", is a swipeable set of word pages with a summary page at the end.
It shows story-style progress segments across the top, one per word, filling as
you go. Under them, the header has Vee's round avatar, the current page ("Word 4
of 5") with the date beneath it, and the words-a-day button. On narrow phones
the date shortens first, then the avatar hides, so nothing is cut off.

On each page, `VocabularyWordHero` shows
the level, the word at the largest size that fits its width, the pronunciation,
and a row with Listen, Save and Share. The card of meanings and examples comes
next. It is only as tall as its content, and scrolls when there is no more room.
As on the board, Listen has a sound wave between its icon and its label. Each
word gets its own wave, made from its letters, and the bars light up and move
while the word is spoken. The wave is decoration, not recorded audio, so it is
hidden from screen readers.

Fixed sizes only suited the board's phone frame and left a large gap on taller
phones. The `fluid-page` utility instead sets Tailwind's `--spacing` from the
height left for the page, limited by its width. Text on the page is sized from
`--spacing` too, so type, spacing and buttons grow together and keep the board's
proportions. Text never gets smaller than its normal size. On phones under
44rem tall, the `short` variant tightens the hero so the card keeps its room. In
landscape the hero and card sit side by side. `useIsDesktopLayout` chooses one
layout with a media query, so only one tree renders and each keeps its own
state.

The router restores scroll positions after a reload, and by default it
identifies a scroll area by its place in the page. That could open a new day's
words on yesterday's last page. The pager and the desktop stack are identified
by the words they show instead, so new words always start at the first one.

## A mascot that feels alive

Vee breathes and blinks, and its eyes follow the pointer, or look towards a tap
on touch screens. After a few seconds without either, it glances around. Asleep,
it only breathes, more slowly. Breathing and blinking are CSS animations, and
each Vee's blinks start at a random point so several on one screen don't blink
together. `watchPointer` only sets two CSS variables, so following the pointer
never re-renders React. The eyes move further than the cheeks and mouth, so the
whole face seems to turn. As on the board, Vee is cream with an ink outline,
pink cheeks and a tangerine mark. On the tangerine app mark, the mark is white.

Both faces are always drawn and fade into each other, so Vee falls asleep
smoothly. In the chat's welcome, Vee waves. Its arms and the outlines of its
hands are ink in the light theme and cream in the dark one, because ink would
disappear against a dark page. Each arm starts exactly on the edge of the body,
where the body's outline hides its rounded end. In the chat, the avatar beside
the opening question is still, and only the one beside the newest message
moves. Nothing moves with reduced motion.

There is no mascot library. The ones considered draw their own faces or need
sprite sheets, so they would have replaced Vee's look.

## Adaptive sheets and toasts

`AdaptiveSheet` renders vaul's drawer (drag to dismiss, iOS-style motion) on
touch layouts and a Radix dialog on desktop, with one API and the trigger
inside it so focus returns where it started. Vaul leaves focus behind the sheet
by default, so `Drawer` turns on `autoFocus`. The default, compact sheet has a
centred title. The large one, used for word details, hides its title from view
and puts its own controls in the bar. Sonner shows toasts as a single
custom pill, with an id per message so repeated actions replace rather than
stack.

## Speech synthesis for pronunciation

The browser's `speechSynthesis` speaks each word in British English. There are
no audio files to write, host or license, and the button hides itself where
the API is missing.

## Blocking loader reloads

Changing the words-per-day count resets today's selection and calls
`router.invalidate()`. The router uses `defaultStaleReloadMode: "blocking"`,
so a stale or preloaded Today never flashes the old words before the new ones.

## Motion for scroll-linked effects

On desktop, today's words sit in a vertical stack that snaps each card to the
centre. Motion's `useScroll` and `useTransform` scale the centred card up and
shrink its neighbours as you scroll, and a progressive blur softens the cards
above and below. Motion runs both on the browser's scroll timeline, so they stay
smooth. The list beside the stack follows the scroll. Clicking a word there, or
a card peeking above or below, glides that card to the centre with a short
spring. Snapping is paused during the glide, and a wheel or touch stops it.
Only the lightweight `m` component and `domMin` are loaded. CSS cannot tie
scale to a card's position in a scroll container, so `motion` is the one
animation dependency, and simple enter and exit animations stay in CSS.

## Synthesised interface sounds

Page ticks, steppers, choices, sheets, incoming messages, success and "coming
soon" each have a short sound, played with `@web-kits/audio` (MIT). Sounds are
only for controls that change something, messages arriving, and pages or cards
settling into place. Navigation stays silent, as it does in native apps. There
is one patch of sounds named for what happened, one `useSound` hook, and a
provider that follows a stored on or off setting. Vocab's sounds are
synthesised from oscillators and filtered noise in `src/lib/use-sound.ts`, so
there are no audio files to make, host or license, and nothing is copied from
another project. Sounds are on by default and can be turned off in Preferences.
They stay silent with reduced motion (the library's rule), in browsers without
Web Audio, and before the first tap or click, which keeps autoplay warnings out
of the console.

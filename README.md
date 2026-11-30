# Vocab

A calm web app for learning new English words every day. Each day brings a
random word, or as many as you choose, with its pronunciation, part of speech,
meanings, example sentences and difficulty level.

This is an early, frontend-only version. It stores everything in your browser
with `localStorage`. Favourites and history have their pages but don't work
yet. Accounts, sync and learning features will come later.

## Getting started

Requires Node.js 22.12 or later and pnpm 10.

```sh
pnpm install
pnpm dev
```

The app runs at http://localhost:5310.

| Command                 | What it does                          |
| ----------------------- | ------------------------------------- |
| `pnpm dev`              | Start the development server.         |
| `pnpm build`            | Type-check and build for production.  |
| `pnpm preview`          | Serve the production build.           |
| `pnpm type-check`       | Run TypeScript.                       |
| `pnpm lint`             | Lint and check formatting with Biome. |
| `pnpm format`           | Format with Biome.                    |
| `pnpm test`             | Run the test suites.                  |
| `pnpm vocabulary:check` | Validate the vocabulary library.      |

## Structure

```
apps/app/   The web app: React, TypeScript, Vite, TanStack Router, Tailwind CSS
docs/       Architectural decisions
.agents/    Skills for coding agents
```

Features are organised by domain under `apps/app/src/modules/`. See
[`AGENTS.md`](AGENTS.md) for the conventions and
[`docs/decisions.md`](docs/decisions.md) for the reasoning behind them.

## Vocabulary library

The library holds about 2,000 English words across four levels: beginner,
intermediate, advanced and professional. Every definition and example sentence
is original content written by AI agents for this project. None of it comes
from a dictionary or an external dataset. Automated tests check every entry's
structure, formatting and uniqueness. The content has been spot-checked rather
than fully reviewed by a person, so corrections are welcome. Spelling and IPA
pronunciations are British.

Words live in `apps/app/src/modules/vocabulary/data/words/`, one file per
letter. The [`vocabulary-library`](.agents/skills/vocabulary-library/SKILL.md)
skill describes how to add or change entries.

## Pronunciation

Listen uses the British voice Emma from
[Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), an open voice model with an
Apache 2.0 licence. It runs on your device. The first time you press Listen,
your browser downloads the model (about 92 MB) from
[Hugging Face](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX-timestamped)
and keeps it for next time, unless it needs the space. If Kokoro can't run, the
app uses your browser's own voice.

## Deploying

The app builds to static files in `apps/app/dist`. To deploy it, import the
repository into Vercel and set the Root Directory to `apps/app`. The other build
settings are in `apps/app/vercel.json`.

## Licence

[MIT](LICENSE)

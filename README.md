<img src="docs/logo-256.png" alt="DealSeal logo" width="96">

# DealSeal

An Anna App that drafts freelance contracts, a cover email to the client and a check of what could cost you money.

![DealSeal](docs/screenshots/1-contract.png)

## What it does

Freelancers often start work on a handshake, then lose money on unpaid deposits, endless revisions and scope creep. DealSeal turns a short brief into a complete, plain-language contract in under a second.

### Free core workflow, on the device, without AI

- **Complete contract from clause templates.** Parties, scope, timeline, payment, revisions, ownership, confidentiality, termination, liability and governing law, with signature lines for both sides. Templates exist in English, German, Chinese, Russian and Hindi, with fixed-price, milestone and hourly variants, three ownership options, and a balanced or a "protect me more" tone.
- **Exact numbers, no invented facts.** Price, upfront amount, due days, late fee and dates come from the brief and are formatted for the contract language. Anything missing becomes a visible placeholder like `[CLIENT ADDRESS]`.
- **Clause library.** Add expenses and travel, 30 days of bug fixes, rush work, a cancellation fee, force majeure or subcontracting, in the form or later from the contract. Remove any section. Sections are renumbered, and the last change can be undone.
- **Edit in place.** Every heading and paragraph can be edited directly; edits are saved.
- **Check before sending.** Code rules flag a missing price, no upfront payment, a deadline before the start date, a vague scope, too many revision rounds and missing personal details, with a jump to the field to fix it.
- **Cover email and plain summary** for the client, built from the same facts.
- **Export.** Copy with formatting (pastes cleanly into Word or Google Docs), download a Word file, or print / save as PDF.
- **Your details** are saved once; **history** keeps the last 20 contracts. Five interface languages, light and dark mode.

### AI as an accelerator, only when asked

Every AI action is marked with an **AI** badge and runs only when the user presses it. No AI call happens on load or while drafting.

- **Revise by chatting** ("Ask DealSeal"): add a clause, change the deposit, drop a section, shorten everything. The app applies the model's section changes, renumbers, highlights what changed, lists changed amounts and dates, and keeps an undo.
- **Section rewrites** ("Simpler", "Protect me more"), checked in code: a rewrite that drops or changes an amount, percentage or date is retried once and otherwise refused.
- **Deep check:** up to four deal-specific risks, each with "Fix in contract".
- **Nine more contract languages** (Spanish, French, Italian, Portuguese, Dutch, Polish, Turkish, Japanese, Korean), and "Write it with AI instead" for any language.

DealSeal drafts contracts, it is not a lawyer. The app says so on every contract.

## How it works

`bundle/templates.js` is the local contract engine: it builds the contract, the email and the summary from the brief and the user's profile, and provides the optional clauses. It has no dependencies and makes no network calls.

AI calls go through one helper built for reasoning models: it asks for `thinking: false`, gives each call at least 2,000 output tokens and retries an empty or cut-off answer once with a larger budget. Chat edits use `anna.agent.session` (submode `auto`, no tools) and fall back to `anna.llm.complete` if no agent session is available. Your details, the last brief and the history are stored per user with `anna.storage`.

## Project layout

| Path | What |
|---|---|
| `app.json` | Store listing, logo and screenshots |
| `manifest.json` | Schema 4 manifest: static SPA bundle (host APIs need no declaration in schema 4) |
| `bundle/index.html` | UI |
| `bundle/style.css` | Styles, light and dark |
| `bundle/app.js` | App logic, prompts, checks, storage |
| `bundle/templates.js` | Local contract engine: clause templates in five languages, optional clauses, email and summary |
| `bundle/i18n.js` | Interface texts in five languages |
| `bundle/icon.svg`, `logo.svg` | Window icon and store logo (source) |
| `docs/` | Logo PNGs and store screenshots |
| `fixtures/happy-path.jsonl` | Canned answer for offline testing |

No backend and no Executa: everything runs in the Anna iframe.

## Run locally

```bash
npm install
npm run validate
npm run dev:mock          # local harness; drafting works without any model
anna-app login --host https://anna.partners
npm run dev               # local harness against the real Anna model
```

## Publish

```bash
npm run publish
```

Then install the draft from the Anna developer console, test it, and submit the version for review.

## License

MIT

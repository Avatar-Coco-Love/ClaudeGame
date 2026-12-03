# 07 — Build Specs, part 37: M27 Store readiness — history, feedback, privacy (session 266, D-322)

Owner ask (chat, session 266). M27 starts after S-94c closes M26 and the deferred Design session (Q-066). One PR each
(D-063), each usable end to end (D-139). Order: S-96a → b → c here (no owner answer needed), then `07-Build-Specs-38.md`
(S-96d…g). Owner-only steps: `11-Store-Release.md`. No world-save change in M27; settings gain fields via `clean()`.

## S-96a — Version History (D-326)
- **Where:** Settings gets an "About" row at the bottom: `VERSION` on the left, buttons on the right; this slice adds
  "Version history" (S-96b adds Feedback, S-96c Privacy). The row must keep Settings usable at 320×568 (scrolls if
  needed; extend `textsize.cjs` / `touch.cjs`: every row reachable, buttons ≥ 44 px on touch, D-050).
- **Panel:** `#history` dialog in Settings' style (header + ✕; Esc closes). Top line "You're on v{VERSION}". Entries
  newest first: version as a heading with its date, bullets as text (strip `**` and backticks; no HTML from the file:
  build with `textContent`). Versions are grouped under a minor heading with its milestone ("v1.21 — M26 Temper";
  the name map lives in `src/historyparts.js`, one line per minor; a minor with no name shows the number only).
- **New since last time:** `settings.seenVersion` (string, '' default; `clean()` keeps a `\d+\.\d+\.\d+` only).
  Entries newer than it get a cyan left bar and a "New" tag; closing the panel sets it to `VERSION`. A first run sets
  it silently (nothing is "new" to a new player). No dot on the title, no auto-open (D-325's no-nag rule).
- **Data:** `fetch('docs/05-Changelog.md')`, parsed by `parseChangelog(text)` → `[{version, date, lines[]}]`
  (a bullet's wrapped lines join with a space). "Older versions" at the end loads the next part from
  `HISTORY_PARTS` (archive file names newest first) one tap at a time. `pages.yml` copies `docs/05-Changelog.md` and
  `docs/archive/changelog-*.md` into `_site/docs/…` (same paths, so `tests/serve.cjs` needs nothing). Offline with
  nothing cached: "Version history needs a connection once." The service worker caches it after the first open (S-38).
- **Tests `history.cjs`:** node: `parseChangelog(05)` count = the `## v` count, top = `VERSION`, no entry has empty
  lines; `HISTORY_PARTS` = the `docs/archive/changelog-*.md` files, newest first; every minor in 05 has a name.
  Browser: Settings → Version history shows `VERSION` first; with `seenVersion` = an older version the entries above
  it carry "New", and after closing it equals `VERSION`; "Older versions" adds entries; ✕ / Esc close; 320×568 shot.
  Fails on the old code (no panel). One screenshot.

## S-96b — Feedback (D-325; no backend)
- **Where:** About row → "Feedback", plus a Guide card "Feedback" that opens it. Not on the death card or the ending
  (one door; a form there reads as a nag). The form never opens itself. D-335: About becomes a block, "About v…" on
  its own line, then a wrapping button group (8 px gap): Version history · Feedback (· Privacy, S-96c); measured at
  320×568 the row is 254 px inside, the label 111 px + one 131 px button, so a third button can't share the line.
- **Long sheets (D-335):** `#feedback` and `#history` keep their header (title + ✕) `position: sticky; top: 0` inside
  the scrolling sheet, opaque background: play-test 272 found ✕ 1467 px above view mid-history on a phone (touch has
  no Esc). Minor headings read "v1.21 · M26 Temper done" (a minor counts milestones shipped, D-046, so v1.20 holds
  Temper's slices; "v1.20 — M25 Bolide" read as if they were Bolide work).
- **Form** (`#feedback`, `src/feedback.js`): kind chips Bug / Idea / Balance / Praise / Other (one picked, none at
  start: send is dim until one is); "What happened?" textarea (2000 chars, live count); for Bug two short fields
  "What did you expect?" / "Can you make it happen again?" (Always / Sometimes / Once); "How's the game feeling?"
  1–5 (optional). The draft lives in `localStorage` `lumencore.feedbackDraft` (try/catch), cleared after sending.
- **Game details** (checkbox "Include game details", on; "Show" expands the exact text): version, world size + seed,
  ring, mode, minutes this session, total play time, deaths this session, graphics level + quality tier, viewport and
  DPR, touch / keyboard, user agent, median frame ms over the last 60 s, the last 10 errors. Errors come from
  `src/errlog.js`: `error` + `unhandledrejection` → message + file:line (≤ 300 chars each), memory only, never saved.
- **Send:** "Open GitHub issue" opens `https://github.com/avatar-coco-love/ClaudeGame/issues/new?labels=feedback&title=…&body=…`
  (title "[Bug] first 60 chars"; body markdown; URL ≤ 7000 chars: trim the errors first, then the details, never the
  player's text; a TWA opens it in the browser). The line under the button: "Public on GitHub; needs a free account."
  "Copy text" → clipboard + toast "Copied — paste it anywhere". "Email" shows only when `FEEDBACK_EMAIL` (config) is
  set (Q-068). After a send: "Thanks — every message is read by the next design session."
- **Reading it:** each Design session lists open `feedback` issues (`gh api …/issues?labels=feedback`), treats them
  like inbox items (owner chat wins on conflict) and closes each with a comment naming the D-xxx / B-xxx it became.
- **Tests `feedback.cjs`:** node: `issueUrl()` has the label, kind, `VERSION`, stays ≤ 7000 with 2000 chars + 10 long
  errors and keeps the text whole; details off → no seed / UA in the body. Browser: a thrown error lands in the log;
  send dim until a kind is picked; the Bug fields show only for Bug; the draft survives a reload; 320×568 fits with
  the keyboard-sized viewport (320×300). `history.cjs` + feedback: scrolled to the bottom, ✕ is in view and closes;
  About buttons all ≥ 44 px on touch and inside the sheet. One screenshot.

## S-96c — Privacy page, Android back, delete my data
- **`privacy.html`** (site root, copied by `pages.yml`, plain page in the game's colours, no scripts): what stays on
  the device (save, settings, feedback draft), what is sent (nothing, unless you open a feedback issue or turn on
  play data, S-96e), that GitHub issues are public, how to delete, no ads, no accounts, children, contact, the date.
  About row → "Privacy" opens it in a new tab. This URL is the store listing's privacy policy.
- **Back (`src/back.js`):** one stack of open layers. Opening a panel pushes `history.pushState({lumen: id})`; `popstate`
  closes the top layer (Keys view → Settings → title; Guide card → Guide; History / Feedback → Settings; big map;
  Core / Craft panels). In play with nothing open, back does what ≡ does (save, title). On the title with nothing open,
  back is not caught, so the Android app closes. Esc uses the same stack (one order on both). Closing by ✕ pops its own
  entry, so history never grows (a check: 50 open / close cycles leave `history.length` unchanged).
- **Delete all game data** (About row, under the buttons, small): confirm card "Erases your world, settings and
  drafts on this device." → removes every `lumencore.*` key and the `lumen-*` caches, reloads to a fresh title.
- **Tests `back.cjs`:** each layer closes on `history.back()` in order; ≡-equivalent from play; title back not
  prevented; the 50-cycle check; delete leaves no `lumencore.*` key. `privacy.cjs` (grows in S-96e): the page exists,
  links from Settings, names every `localStorage` key the game writes (grep `src/` for `lumencore.`).

# 09 — Implementation Log, part 37

Continues `09-Implementation-Log-36.md` (part 36 at 7.5 KB after session 276); sessions 277–278 archived in audit 284 (`archive/2026-12-04-09-sessions-274-278.md`). Newest last.

## Session 279 — Audit: B-147 stale back entries after a reload, 09 archive (v1.21.220, D-343)
- B-147 fixed first (D-340 sketch): entries carry depth, a load on one goes back `d` at once. Found while testing:
  a depth counter drifts after a phone back (open, back, reopen, reload left the page), so `popstate` reads `d` from
  the entry (D-343). `back.cjs` check (reload with 1 / 2 layers, back-and-reopen) fails on both older versions.
  Observed: the go on load is a cross-document load in Chromium (the test waits for it); then one back leaves.
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): `back.js`, `android.yml`,
  `twa-manifest.json`, `manifest.webmanifest`, `store.cjs`, `docs.cjs`. D-339 / D-342 match the code. No new bug.
  No file > 600 lines (max `main.js` 593: split it when it next grows). Sessions 269–273 archived word for word.
- Workflow review (D-138): the Design-logged bug + sketch made this fix quick (keep doing that); the sketch missed
  the phone-back drift, so a sketch's check list should include "after a back press" (noted, no new D-xxx). Too much:
  none seen. Debt: none new (`04-Roadmap-4.md`).

## Session 280 — Build: S-96g1 store listing pictures and text (v1.21.221, D-344)
- `tools/storeshots.cjs`: 6 phone shots 1080×1920 (title, Hearth mining, Surge fight, Kiln heat, big map, Nexus tab),
  2 tablet 1920×1200, feature graphic 1024×500, icon 512 → `store/`; phone-1 / 2 scaled to 468×832 → `icons/shot-1/2.png`
  (292 / 272 KB), listed in the manifest's `"screenshots"` (narrow). `store/listing.md`: title 10, short 77, full
  1301, release notes 216 characters. `store.cjs` +3 checks (shots, lengths, title + key words); each failed once on
  purpose (old manifest; a 44-character title).
- Observed (looked at every picture): the bank card hides at 0, so a fresh world's shot had a half-empty HUD (a small
  bank fixes it); a mouse-driven run flipped the hint to "WASD to move" (sticks set in the page instead); Glitches
  stalled ~400 px out in rock (staged into a 7×7 pocket, D-344); the first feature text crossed the core (66 px now).
- **B-148** (from the B-147 handoff, D-343's own measurement): a reload / restore with a menu open loads the page a
  second time in Chromium (the `history.go(-d)` lands on the old document's entry). Not fixed here; Debt in `04-…-4`.

## Session 281 — Build: B-148 closed on numbers (v1.21.222, D-345)
- Measured before fixing: an init script counting documents in sessionStorage; desktop and phone emulation (4× CPU),
  0 / 1 / 2 layers open, 3 runs each. A reload is one document and one load event; back.js's `go(-d)` stays in it.
  Time to title shows no gap (0 layers 633–1063 ms, 1–2 layers 669–972). Away to `og.png` and back: one load too.
- So D-343's "second cross-document load" was an inference, not a count (`framenavigated` also fires on a
  same-document go). `back.cjs`: the B-147 check also asserts one document; failed once when back.js reloaded on purpose.
- Workflow note: count documents (init script), not navigations, before calling a load "double".

## Session 282 — Design: HUD buttons out from under the map (v1.21.223, D-346, S-97a…c)
- Owner feedback folded in: ♪ ≡ stacked left of the map, actions extending down from ⟂. Looked at the mock-ups
  (CSS over the live game, 4 devices); chose column / fold / two landscape rows / desktop column with the owner's go-ahead.
- Observed: the desktop mock's column puts ❖ into the aim zone (ends at 412 px, zone from 400 at 1280×800; 360 at
  hudzone's 1280×720), so S-97c folds below 840 px tall; 1024×768 touch tablets need the fold too (412 > 384).
- Folded portrait: a mode name left of ⟂ would cover ◎, so it moves left of ◎ (toast fallback if it meets the bank).
- No bug found. Workflow note: sum the stack's height against h/2 before choosing a column; the mock missed desktop.

## Session 283 — Build: S-97a portrait touch HUD column (v1.21.224, D-346)
- `style.css` (min-height 481, `body.touch`): grid `44px auto`; ♪ over ≡ in column 1, minimap and ⟂ ◎ ✦ ◇ ❖ in column 2,
  right edges flush. Fold media (spec): `44px auto 44px`, map over columns 2–3 (the auto track takes 44 at a 96 px map,
  88 at 140, so the mock's fixed 44 × 3 would have pushed a tablet's 140 px map out of its track). Name left of ⟂ / ◎.
- The base `.mode-name` rule moved above the media blocks: after them it won on source order and kept the name below.
- `hudzone.cjs`: + 360×640, 375×667; order check (fold expected iff map bottom + 8 + 252 > h/2), name left of ⟂ and
  centred on it. Both new checks failed on the old CSS (row under ♪ ≡ at 390×844, 320×568, 768×1024 …).
- Full smoke caught it: at 320×568 a 4-digit bank card (to x 211) lay under ♪ ≡ (x 160; 4 checks). D-347: ≤ 380
  ♪ ≡ drop beside ◇ ❖, ≤ 340 a row ♪ ≡ ◇ ✦ (column 1's lower cell hit the core disc), name → toast. S-17 check rewritten.
- Screenshots 390×844 (column ends at 368 < 422), 360×640 (fold), 320×568 (row) looked right. No bug left.
- Workflow note: a mock-up over an empty bank hides the card's width; mock with a full bank.

## Session 284 — Audit: B-149 ♪ ≡ on the bank card at 375–400 px, archives (v1.21.225, D-348)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): S-97a's grid, `hudzone.cjs`, `touch.cjs`.
- **B-149**: hudzone measured an empty bank, so S-97a never saw the card's width. A probe with touch.cjs's 4-digit bank
  over 16 touch viewports: 384×854 ♪ ≡ on the card; 375×812 / 390×844 / 393×873 3–4 px clear (375×812 also missed
  D-347's ≤ 800 tall rule). Fix D-348 (≤ 400, any height). hudzone: that bank, + 375×812, 384×854, 412×915, "♪ below
  the map ≤ 400"; failed on the old CSS (384×854 overlap; order at 375 / 384 / 390). Screenshot 390×844 looked right.
- **B-150** (not fixed): 1024×600 touch tablet, S-97a's fold puts ❖ in the aim zone; S-97b's spec now covers it.
- Feedback `shift()` watch: 0.12 µs a call at a full window: closed. D-344…347 match the code (D-347 amended by 348).
- Archives: 09 sessions 274–278 → `archive/2026-12-04-09-sessions-274-278.md`; `05` v1.20.199–207 → `archive/changelog-
  v1.20.199-v1.20.207.md` (+ `HISTORY_PARTS`). `10`'s brief is tool-neutral (GitHub MCP or `gh api`).
- Workflow review (D-138): S-97a's gate measured layout with an empty HUD card; a layout gate must fill the HUD to its
  widest (bank, chips) first (noted in hudzone). Too much: none seen. Too little: device lists (common 375 / 384 / 393).

## Session 285 — Build: S-97b landscape touch rows (v1.21.226, D-349)
- `style.css`: one `body.touch` grid for short landscape and tablets ≤ 640 tall: ✦ ◎ ⟂ / ❖ ◇, ♪ over ≡, the map.
- `hudzone.cjs`: + 1024×600; new `rows()` check (row order, ◇ under ⟂, ♪ over ≡). Failed on the old CSS (844×390,
  568×320 rows; 1024×600 ❖ in the aim zone), passes now. Screenshot 844×390 viewed: two rows, clear of the card.
- **B-150** fixed. Observed: the old row was 4 cells + map; the rows are 4 columns too but 96 px tall, still above h/2.

## Session 286 — Build: S-97c desktop HUD (v1.21.227, D-350)
- `style.css`: desktop grid (♪ ≡ absolute left of the map; named actions a column, rows ⟂ / ◎ ✦ / ◇ ❖ below 840 tall).
- `hudzone.cjs`: + 1440×900; new `desk()` order check. Failed on the old CSS (♪ ≡ under the map), passes now.
  Screenshots 1280×720 (rows) and 1440×900 (column) viewed: clear of the card, the aim zone and each other.
- Observed: folded, ◎ ✦ are ~164 px wide, more than the map, so ♪ ≡ can't share a grid column with ◎ ◇ (D-350).

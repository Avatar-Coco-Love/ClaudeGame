# 09 — Implementation Log, part 37

Continues `09-Implementation-Log-36.md` (part 36 at 7.5 KB after session 276). Newest last.

## Session 277 — Design: S-96 layers play-tested at phone sizes, S-96g split (v1.21.218, D-340, D-341)
- Played Settings → About, Version history, Feedback at 320×568, 568×320, 393×851 (touch): scrollWidth = width at
  all three, no page errors; About's 3 buttons wrap into 2 lines at 320 with delete small below; History reads at
  568×320 with ✕ in reach; Feedback's GitHub button sits one scroll down at 320×568 (fine). Shots seen.
- **B-147** (from S-96c2's handoff): after a reload with layers open, their history entries stay and the new page's
  stack is empty, so the title costs one dead back press per stale entry. Measured: Settings → 2 presses to leave,
  Guide + Feedback → 3. Goes to Debt; Audit 279 fixes it before the Play app (D-340).
- Keys row is hidden on a touch profile, so Keys view can't be part of a phone back path (as designed).
- Specs: S-96g → g1 (shots + listing, unblocked; feeds S-96d's manifest shots) and g2 (`/beta/`); S-96f's device
  check gains the B-147 case. Order d → audit → g1, then Debt while Q-067 / Q-068 wait (D-341). No feedback issues.

## Session 278 — Build: S-96d store package files (v1.21.219, D-342)
- `manifest.webmanifest` gains `id` "./", `display_override` fullscreen, `categories` games (`display` stays
  standalone as the fallback, `pwa.cjs` unchanged). No `screenshots` yet: S-96g1 makes them, `store.cjs` then checks them.
- `android/twa-manifest.json` (Bubblewrap): host / start URL / icons point at the Pages site, package id
  `app.lumencore.placeholder`; S-96f replaces all three once Q-067 is answered. versionCode 1.
- `.github/workflows/android.yml`: manual, secrets checked first (one `::error::` line), JDK 17 + SDK, Bubblewrap 1.27.0
  `update` then `build`, `.aab` uploaded, key file removed. Not run: no secrets yet; first real run is S-96f.
- `tests/store.cjs` (9 checks, in smoke): fails on the old code (no twa file, no manifest fields); versionCode 0 fails.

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

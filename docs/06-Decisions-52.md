# 06 — Decisions log, part 52

Continues `06-Decisions-51.md` (part 51 at 7.4 KB in audit 274; same rules: supersede, never edit; list rejected
alternatives). D-337 on.

## D-337 — `02` is a handoff note; the per-system index lives in `08-Systems-Reference-4.md` (Audit 274)
- `02` sat at 7117 of its 7168-byte cap for three sessions: every built system added a line to "What's real right now".
  Audit 274 moved that list word for word into `08-Systems-Reference-4.md`; `02` keeps a 3-line summary, save format,
  history pointers, health and the Next step (~1.9 KB). A new or changed system updates its line in `08-…-4` (or a
  later part), never `02`. `docs.cjs`'s 60-line / 7168-byte checks on `02` stay as they are.
- Workflow review (D-138): too much: the same state written twice (a line in `02` and an entry in `08`); too little:
  room in `02` for the handoff itself. Version history's fetches now carry a fill number (B-146): a reply that lands
  after a newer fill started is dropped.
- Rejected: shortening the existing lines in place (loses facts, refills in ~10 sessions); raising the `02` cap
  (the cap is what keeps orientation cheap); splitting `02` into a "-2" part (orientation would read two files).

## D-338 — S-96c split: Privacy page + Delete all game data first, Android back next (S-96c2) (Build 275)
- S-96c held three parts; back touches every layer (Settings, Keys view, Guide + cards, History, Feedback, big map,
  Core / Craft, play's ≡), so it ships alone as S-96c2 with `back.cjs`. This slice: `privacy.html` (no scripts; names
  every `lumencore.*` key, checked by `privacy.cjs` against `src/`), About → "Privacy" as a link in a new tab, and
  "Delete all game data" under the About buttons: the browser's `confirm()` (as New Cycle and Grow, D-062), then
  every `lumencore.*` key and `lumen-*` cache go and the page reloads; `persist()` is blocked meanwhile.
- Rejected: a custom confirm card (three confirms would then look two ways); unregistering the service worker
  (it holds no data; the next load re-caches); building all of S-96c in one PR (one PR each, split when big).

## D-339 — S-96c2: one layer stack (`back.js`) for Android back and Esc (Build 276)
- Each layer calls `back.opened(id, close)` / `back.closed(id)`: Settings, Keys view, History, Feedback, Guide, big
  map, Core panel, Ending card, and 'play' at the bottom (back there = ≡: save, title). Each owns one history entry;
  moves are batched per task (net push, or one `history.go(-n)`) and wait for that go's popstate, so open / close
  never grows history. Closing a layer closes those above it. Esc closes the top layer (never 'play') unless "press a
  key" is capturing; the per-panel Esc listeners and the loop's Esc chain are gone. Keys view → Esc now returns to
  Settings first (`keys.cjs` updated to the spec's order). `history.cjs` also checks 05 + parts have no patch gap.
- Rejected: one guard entry re-pushed after each back (a ✕ close leaves it, so title back would not leave the page);
  plain `history.back()` per close (two in one task, e.g. ≡ with the panel open, are not reliable; a push before
  its popstate lands undoes the new layer); Esc also leaving play (keyboard players never had that; ≡ does it).

## D-340 — B-147 (stale back entries after a reload) goes to Debt, fixed in Audit 279 before S-96f (Design 277)
- Measured (Pixel 5 profile): reload with Settings open → 2 back presses to leave from the title (1 extra); with
  Guide + Feedback open → 3. Our entries survive the reload, the new page's stack starts empty, so each one is a
  no-op press. Nothing breaks and no save is touched. On a desktop browser reload is rare; in the Play app
  (S-96f) Android killing the app in the background and restoring it is the likely trigger, so it is fixed before f.
- Fix sketch (Debt, `04-Roadmap-4.md`): each pushed entry carries its depth (`{ lumen: true, d }`); on load, a
  `history.state.lumen` entry means a reload, so `back.js` goes back `d` in one `history.go(-d)` (waiting, as now).
  `back.cjs` check: reload with 1 and 2 layers open, then one back leaves the page (fails on the old code).
- Rejected: its own spec and Build session (a ~10-line fix, an audit's top-issue size); `replaceState` on load
  (cannot remove entries, the extra presses stay); leaving it (the Play app would show it to real players).

## D-341 — S-96g splits: g1 (shots + listing text, unblocked) and g2 (`/beta/`); order while Q-067 / 068 wait (Design 277)
- S-96g needs no domain and no Play account for its pictures and text; only `/beta/` waits on production being near.
  g1 also makes the 2 portrait shots S-96d's manifest `"screenshots"` lists (copied into `icons/`, since `store/` is
  not deployed). Order: Build 278 S-96d, Audit 279 (B-147 first), Build 280 S-96g1. After that, while e / f wait,
  a Build fixes the oldest Debt item; Design 282 reconsiders if the owner still hasn't answered.
- Play-test (S-96 layers at 320×568, 568×320, 393×851 touch): no sideways scroll, About buttons wrap cleanly,
  Version history and Feedback read fine; no change needed.
- Rejected: building e / f against a guessed endpoint or domain (D-325: skipped, not stubbed); starting M28 gameplay
  while M27 waits (the roadmap keeps no new milestone before M27 ✅); manifest shots from `store/` (not deployed).

## D-342 — S-96d: how the Android package files are set up (Build 278)
- Bubblewrap pinned to 1.27.0 (a release over 7 weeks old; 1.28.x is under 2 weeks). The workflow writes Bubblewrap's
  `~/.bubblewrap/config.json` (JDK / SDK paths) and runs `update --skipVersionUpgrade` then `build`, so the Android
  project is generated in CI from `twa-manifest.json` and never committed; passwords come in through the
  `BUBBLEWRAP_KEYSTORE_PASSWORD` / `BUBBLEWRAP_KEY_PASSWORD` env vars.
- Until Q-067: host / start URL / icon URLs point at the live Pages site and the package id is
  `app.lumencore.placeholder`, so a test build would work (as a Custom Tab with a URL bar, no asset links).
- versionCode only rises: `store.cjs` compares with `origin/main`'s file (equal allowed: unchanged wrapper).
- Rejected: committing the generated Android project (hundreds of files, a build tree in the repo); `bubblewrap init`
  in CI (interactive); an unpinned `npx @bubblewrap/cli` (a new release could change a build silently).

## D-343 — B-147 fixed: entries carry their depth, a load on one goes back over all of them (Audit 279)
- Each pushed entry is `{ lumen: true, d }`; `popstate` re-reads `d` from the landed entry (a phone back moves history
  without our go, so a counter alone drifts: open, back, reopen then pushed d = 2 for a depth-1 entry, and a reload's
  `go(-2)` left the page). On load, a `lumen` state means a reload / restore: one `history.go(-d)` (old entries
  without `d`: 1, each load steps back once more, so it ends).
- Measured in Chromium: that go is a second, cross-document load (the old entries' document is gone), then state is
  null and one back leaves the page. `back.cjs` B-147 check: 1 layer, 2 layers, back-and-reopen; fails on the old
  code and on the counter-only version.
- Rejected: a module counter only (drifts, above); waiting for the first back press to skip over stale entries
  (each stale press reloads a page in Chromium, the delay the player sees is the bug itself).

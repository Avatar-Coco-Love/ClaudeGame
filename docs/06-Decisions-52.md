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

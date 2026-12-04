# 09 — Implementation Log, part 37

Continues `09-Implementation-Log-36.md` (part 36 at 7.5 KB after session 276); sessions 277–278 archived in audit 284 (`archive/2026-12-04-09-sessions-274-278.md`), 279–283 in audit 289 (`archive/2026-12-04-09-sessions-279-283.md`). Newest last.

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

# 09 — Implementation Log, part 49

Continues `09-Implementation-Log-48.md` (part 48 at 7.3 KB after session 383). Newest last.

## Audit 389 — the goal / Spire hint sweep, B-177, hudzone's waits, 09 archive (v1.34.330, D-466)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): `spirehint.js` (`goalHint` / `goalText` /
  `coreCells`, `spireNeed`, `spireTip`), `prismwall.js`, `hint()` order and the HUD key in `main.js`, `hintwrap.cjs`.
  Checked and fine: every input of the three hint lines is in the HUD key (fed ▲, the cell count only while the goal
  shows); `spireNeed` is '' in a fed-full or lit Spire; per-frame cost is a filter over 5 Spires.
- **B-177** (fixed, D-466): `hintwrap.cjs` now sets all 24 lines at 320 × 568 Large: Surge's ▲ wall line failed alone
  (3 lines, over Core Matrix) on v1.34.329; "Pink" dropped from `prismHint`, it passes (screenshot viewed). `prismwall.cjs` /
  `spirehint.cjs` strings follow; the first smoke also caught `hudzone`'s title wait as an unpinned New World (marked).
- Debt carried by two audits first (D-144): session 378's smoke-time items. Slice: `hudzone.cjs` waits on state, not
  sleeps (49 s → 36 s alone, 15 viewports). The rest stays in `04-Roadmap-9` Debt.
- D-461…D-465 match the code (D-465's 320-px goal-only sweep superseded by D-466).
- Workflow review (D-138): three audits running, the bug was in the newest UI's text at the narrowest phone; the
  sweep tool (`hintwrap.cjs`) found it the session it was widened. Too little: a known-short width left unswept to land
  a PR (B-177 sat one session); rule kept: widen a sweep, fix what it finds in the same audit. No new D-xxx for it.
- Archives: `09` sessions 374–383 → `archive/2026-12-20-09-sessions-374-383.md`. 05 at 5.6 KB: no changelog archive.

## Build 388 — S-112a the goal line says how far you are (v1.34.329, D-465)
- `goalText`: "Relight five dormant Spires, 64–74 cells out (you: n)", n live via the HUD key. `spirehint.cjs`: 0 / 41 /
  70 cells in both modes; a 5-cell move shows within 0.3 s (fails on v1.34.328: no `goalText`). Screenshot viewed at
  320 × 568 Large: 2 lines, whole.
- **B-177** (open, debt): at 320 × 568 Large, Surge's ▲ wall line ("Pink Prisms ▲ grow past 32 cells…") takes 3 lines
  and reaches Core Matrix inside the Nexus; found widening `hintwrap.cjs` to 320. Logged in `04-Roadmap-9` Debt.

## Design 387 — the goal's distance measured; M41 the way out specced (v1.34.328, D-464)
- Played a pinned fresh world on iPhone 12 touch (390 × 844): one upgrade, the core 40 cells out: the goal line reads
  whole on 2 lines (B-176 holds); the map view (N) shows explored blobs and the Nexus, nothing of how far 64 cells is.
  Screenshots viewed; no page errors.
- Measured (scratch, 200 seeds × 120 bearings): a straight dig to r 80 sees a Spire on 32 % of bearings; a miss then
  sweeps median 35 cells (p90 79) along the band; Drift start build digs Deep rock ~0.8 cells / s. Surgebot `mine`
  start: 43 ◆ / min both modes, so the 8 ◆ first upgrade is ~11 s in (Build 386's read: no change).
- Specced M41 (`07-…-58`): S-112a the goal line's live "(you: n)", S-112b the map's Spire band. No new B-xxx. Watch: the first
  full smoke failed S-100c's build-time gate once (grained 1.153× vs 1.15, loaded); alone 1.067×, the rerun passed.

## Build 386 — play-test to the first Spire; B-176 the hint wraps on portrait phones (v1.34.327, D-463)
- Played a fresh world (seed 0.42) in both modes with Playwright: desktop 390 px, iPhone 12 touch; real controls for the
  first mine, then a mid build driven to the nearest Spire (~15 s out). Matrix, HUD, hull, tutorial
  offer fine; `spireloop` (start build, bank 0): primed 1 / 6 per mode, bot stuck on the rest (bot limit, not the game).
- **B-176** (fixed): at 390 px the hint slot cut the goal line ("…find and…"), Surge's ▲-wall line and the facet line:
  nowrap + "…" above 380 px. `style.css`: the wrap block now ≤ 480 px. `hintwrap.cjs` (24 lines × 5 widths × 2 sizes)
  fails on the old CSS (390 / 412 / 430 px cuts), passes on the fix.
- Observed, not fixed: a desktop window ≤ 480 px wide now wraps the first line too (fine); the 8 s first mine gives
  4 ◆ against the 8 ◆ first upgrade (a balance read for Design 387, not a bug).

## Build 385 — S-111b a found Spire says what it needs; M40 ✅ (v1.34.326, D-462)
- `spirehint.js` `spireNeed` / `spireTip`; `main.js` `hint()` two lines + the HUD key (595 lines). `spirehint.cjs`
  node + browser: inside an unfed Spire at 320 × 568 Large the line takes 2 lines; with 10 ▲ banked "Feeding" then
  "(10 fed)" after 2 s; 80 ▲ → primed line; both modes. Fails on the old code (no `spireNeed`).
- Observed: the ▲-wall line ("Pink Prisms ▲ grow …") outranks the 80 ▲ tip, as it should (an upgrade is blocked);
  the first browser run tripped on that state left over from S-111a's check, not a bug. The first smoke failed `history.cjs`: v1.34 needs its name in `historyparts.js` (added). No new B-xxx.

## Audit 384 — the world link / ▲ wall / goal line sweep, B-174, 09 archive (v1.33.325, D-461)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): `ledgerui.js` (S-109b Play again, row
  copy), `leanui.js` `openField`, `worldlink.js` + `linkCode` / `dropLink` / `shareText` (S-110a / b), `prismwall.js`
  (S-110c), `spirehint.js` (S-111a), main.js wiring (`link` made before the first `showTitle`: no TDZ), `gates.cjs`
  cache key (imports, re-exports, dynamic imports and spawning tools all followed; no gate tool reads a repo file by fs).
- **B-174** (fixed, D-461): `copyCode`'s one module timer, reused by every Cycles-sheet row, left a first row "Copied"
  when a second row was tapped within 1.5 s. Proved: the new `worldcode.cjs` check fails on the old code
  (`["Copied","World code"]`), passes on the fix.
- **B-175** (test fixed): the first full smoke failed `pwa.cjs` "offline reload" once (title with no version: a module
  missing offline). The warm wait returned once `/`, main.js and style.css were cached, with 34–48 of 107 files in; under
  a loaded smoke it went offline mid-fill. It now also waits till the cache stops growing (0.5 s); alone 3 / 3 passed
  before and after. Watch: a player offline within ~1 s of a first visit has the same partial cache.
- Checked and fine: `prismWall` (a row short of non-▲ never counts; hull hidden outside Surge), `goalHint` cost per
  frame (a filter over 5 Spires), the `linkCode` setting pattern, the bad-link line. D-451…D-460 match the code.
- Workflow review (D-138): two audits, one bug each, both in the newest UI; rule added for reused stateful helpers (D-461).
- Archives: `09` sessions 369–373 → `archive/2026-12-20-09-sessions-369-373.md`. 05 at 4.3 KB: no changelog archive.

## Build 390 — S-112b the map view rings the Spire band; M41 ✅ v1.35 (v1.35.331, D-467)
- Owner (chat, today): wants it on the Play Store and loved: fun, engaging, relaxing, challenging, rewarding (→ Q-083, Design 392).
- `drawSpireBand` in `spirehint.js`, called from `drawMinimap` for the map view only: two dashed rings at 64 / 74 cells
  while a Spire is unseen; gone once all are seen; never in the tutorial. Screenshot viewed (1280 × 800, a fresh world):
  both rings faint and even, the Nexus in the middle, the legend row "Spires" with its ring glyph.
- Observed: the 25-kind legend has no width left at 320 × 568 Large (6 lines, D-367). A separate band row, or a longer
  Spire word, adds a line every time: the band shares the Spire row (D-467). Watch: the next legend kind needs a layout
  change (two columns in portrait, or shorter words), not a looser ceiling.
- New `spireband.cjs` (node: arcs at 2048 / 2368 px at sc 1, none all-seen or tutorial, 256 / 160, both modes; browser:
  69 / 69 points on the 64-cell circle brighter than all-seen, the row "Spires" / "Spire"). Fails on v1.34.330.
  `spirehint.cjs` Guide check extended. Also caught: a test file with a syntax error printed no FAIL line; count exits too.

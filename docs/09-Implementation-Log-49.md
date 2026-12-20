# 09 — Implementation Log, part 49

Continues `09-Implementation-Log-48.md` (part 48 at 7.3 KB after session 383). Newest last.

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

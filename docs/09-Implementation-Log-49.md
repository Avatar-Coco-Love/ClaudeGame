# 09 — Implementation Log, part 49

Continues `09-Implementation-Log-48.md` (part 48 at 7.3 KB after session 383). Newest last.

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

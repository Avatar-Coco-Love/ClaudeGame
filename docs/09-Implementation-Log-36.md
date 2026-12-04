# 09 — Implementation Log, part 36

Continues `09-Implementation-Log-35.md` (part 35 neared the 8 KB cap at session 265); sessions 266–268 archived in audit 274 (`archive/2026-12-03-09-sessions-264-268.md`), 269–273 in audit 279 (`archive/2026-12-04-09-sessions-269-273.md`). Newest last.

## Session 274 — Audit: B-146 Version history fetch race, `02` → handoff note, 09 archive (v1.21.215, D-337)
- No subagent tool: sweep in-session, newest code first (D-232): `history.js`, `historyparts.js`, `feedback.js`,
  `feedbackui.js`, `errlog.js`, `input.js`'s textarea skip. No debt carried twice besides audit 264's watch.
- B-146: Version history's fetches had no owner. Tap "Older versions", close, reopen: the old part landed in the new
  fill (24 → 29 entries); close / reopen twice while the main file loads: 48 entries (doubled).
  Fix: each fill takes a number, a reply for an older one is dropped. `history.cjs` check (700 ms delayed routes)
  failed on the old code with exactly those counts; passes now. Feedback's Show built the details twice (tidied).
- Audit 264's watch: new Game at 256 median 80 / 84 ms alone (two runs), under 110; carried twice → closed.
- D-333…D-336 checked against code (`MIN_VEINS` 10, silent `seenVersion`, sticky headers, textarea skip).
- `02` was 7117 / 7168 bytes: its "What's real" list moved word for word to `08-Systems-Reference-4.md`; `02` now
  ~2 KB (D-337). 09 archive: sessions 264–268 → `archive/2026-12-03-09-sessions-264-268.md`.
- Workflow review (D-138): too much: one state line kept in both `02` and `08`; too little: handoff room. D-337.

## Session 275 — Build: S-96c Privacy page + Delete all game data (v1.21.216, D-338)
- `privacy.html` (site root, `pages.yml` copies it; plain, no scripts), `src/privacy.js` (`wipeAll`, About wiring),
  About gets a Privacy link (new tab) and a small "Delete all game data" under the buttons. Android back split to S-96c2.
- `privacy.cjs` (11 checks): the page names all 4 `lumencore.*` keys found in `src/`; delete after confirm leaves no
  save / draft, default settings, no Continue; cancel keeps all; 4 About controls 44 px inside at 320×568 and 568×320.
- Observed: deleting from the title didn't need the `persist()` block (no live world there), kept for safety.
  One 320×568 shot checked: Privacy wraps under Version history / Feedback, delete sits small in magenta outline.
- Full smoke caught 3: privacy.cjs clicked New World unpinned (now `newWorld`); delete 32 px < 40 on 320×568 desktop;
  its own line pushed 2 Settings rows below 568×320. Short landscape now keeps About on one line that scrolls
  sideways (Privacy half-shown hints it; delete past it). Shot at 568×320 checked.

## Session 276 — Build: S-96c2 Android back (v1.21.217, D-339)
- `src/back.js` (stack + popstate + capture Esc); main / history / feedbackui / keysui / mapview call opened/closed.
  `05` archived to `changelog-v1.19.191-v1.19.198.md` (+ `HISTORY_PARTS`); `history.cjs` checks no patch gap.
- `back.cjs` (5 checks): Keys → Settings → title; History / Feedback → Settings; Guide's Feedback → Guide; Esc in
  the same order; 50 open / ✕ cycles keep `history.length`; map, panel, then ≡ from play (saved). The gap check
  failed on a removed `05` heading (proved). Observed: Playwright starts at `history.length` 2 (about:blank).

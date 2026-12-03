# 09 — Implementation Log, part 36

Continues `09-Implementation-Log-35.md` (part 35 neared the 8 KB cap at session 265); sessions 266–268 archived in audit 274 (`archive/2026-12-03-09-sessions-264-268.md`). Newest last.

## Session 269 — Audit: `temperrun` verdict needs enough veins and a steady ratio, 09 archive (v1.21.210, D-333)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): `temper.js`, `temperview.js`,
  `temperrun.mjs`. Measured clear: 288 veins (48 seeds) stay T.TEMPER after gel / seep stamping; no vein cell inside a
  Spire's Wake lanes or footprint (512 seeds, nearest 24 cells); the Burrower's DIG set skips T.TEMPER.
- Orchestrator's flake question: two 32-seed `temperrun` runs printed identical lines (deterministic). Thin, not flaky:
  Surge 12 veins / 3.4 vein-min; leave-one-seed-out 0.86–1.06 (band 0.8–1.25). The 8-seed FAIL was 2 Surge veins.
  D-333: no verdict under 10 veins a mode; the band also needs every leave-one-seed-out ratio in band.
- Audit 264's watch: new Game at 256 98 ms alone (101 under smoke load), under 110; carried once.
- 09 archive: sessions 259–263 → `archive/2026-12-03-09-sessions-259-263.md`. D-328…332 checked against code (pay 1⬟+8◆).
- Workflow review (D-138): too much: re-running 8-seed bot gates as evidence (noise); too little: a gate's own verdict
  refusing thin samples. Now in `temperrun` (D-333); other gates already set seed floors (huntstat, D-261).

## Session 270 — Build: S-94d Temper's map legend row (v1.21.211, D-329)
- `maplegend.js`: `GLYPH.temper` reuses `temperMark`; `LEGEND` gains Temper after Bolide (21 kinds).
- `mapview.cjs` fit: portrait ≤ 5 lines in both text sizes (D-329). Observed at 320×568 normal: exactly 5 lines,
  "Old edge" alone on the last; screenshot checked. 568×320 fits beside the map.
- `tempermap.cjs` (browser): a seen live vein lists "Temper", a paid one not; failed on the old `maplegend.js`
  (live []). Header note "no legend row yet" dropped. No save change, no new bugs.

## Session 271 — Build: S-96a Version History (v1.21.212, D-326, D-334)
- `history.js` (parseChangelog, panel, "New" by `settings.seenVersion`), `historyparts.js` (archive parts newest first,
  minor → milestone names), Settings About row, `#history` dialog; `pages.yml` copies `docs/05` + changelog archive.
- `history.cjs` (node + browser): failed on the old code (no About row). The service worker served a cached changelog
  when the route was aborted, so the offline check uses a context with service workers blocked (behaviour is right).
- Observed: Settings at 320×568 now scrolls (D-334); landscape 568×320 / 844×390 unchanged (2 columns). Shot checked.

## Session 272 — Design: Version history play-test, S-96b refined (v1.21.213, D-335)
- Played Settings → About → Version history at 320×568 touch (normal + Large text) and 568×320: opens in ~120 ms,
  22 entries, 5 New for seen 1.21.200, no overflow, ✕ 44 px, Esc keeps Settings open, "Older versions" +5. Shots seen.
- Found: the sheet is 3808 px (5071 Large) and ✕ scrolls away (not a bug: it works, but touch can only close via
  the 16 px backdrop edge); "v1.20 — M25 Bolide" heads Temper's slices. Both folded into S-96b (D-335).
- About row measured 254 px inside: Feedback / Privacy can't share the line, so S-96b makes About a button block.
- No open `feedback` issues (none can exist yet). No code change; S-96c…g unchanged.

## Session 273 — Build: S-96b Feedback (v1.21.214, D-336)
- `errlog.js` (imported first), `feedback.js` (pure: title / body / `issueUrl` ≤ 7000, `detailLines`, frame median),
  `feedbackui.js` (`#feedback` form, draft `lumencore.feedbackDraft`, Show, Open issue / Copy / Email when set).
  About is a wrapping button block; Guide ends with a Feedback card; `#history` / `#feedback` headers sticky (D-335).
- B-145: a `<textarea>` keystroke reached the game's keys (M muted, Space blocked); `input.js` now skips textareas
  like inputs. `feedback.cjs` (node + browser, 21 checks); removing the sticky rule fails 3 of them.
- Observed at 320×568 touch: About buttons 44 px inside the sheet; history scrolled 3426 px keeps ✕ on top; the form
  fits 320×300 with the keyboard up. Full smoke caught About's block pushing a Settings row below 568×320 /
  667×375: there the label hides, buttons share one cell (D-336). One shot checked (Bug picked: kinds wrap 3 + 2, Bug fields under the text).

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

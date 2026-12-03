# 09 — Implementation Log, part 34

Continues `09-Implementation-Log-33.md`; sessions 244–249 archived in audit 254 (`archive/2026-12-03-09-sessions-244-249.md`). Newest last.

## Session 250 — Audit: B-140 a woven spring's flood on reload, seep vs Anomaly sites, 09 / 05 archive (v1.19.191, D-303)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): `seep.js`, `seepview.js`, the 34 → 35
  save step, `seeprun.mjs` (its `bandInterval` slots swap so the ratio is Surge ÷ Drift: checked, right), `clearSeeps`.
- **B-140** (fixed): `loadSeeps` kept a saved flood only if its spring led it; a Weave on the spring at save time (never
  saved) dropped the whole flood. Repro: 39 saved → 0 loaded; now 39, spring back in front on the next update. New
  `seep.cjs` check, failed on the old code.
- Measured, not fixed: Anomalies are not in `seepTaken` (34 / 2400 springs over 200 seeds × both sizes hold one in
  their 3×3, 1 on the spring). Debt watch (D-303). Lairs (Shoal / Kiln only) and vents (Kiln) can't meet a seep.
- D-xxx vs code: D-296, D-297, D-301 numbers match `config.js` (`SEEP_TRIES` 200, `#c8f8c0`, 0.2, 14, `SEEP_BONUS` 2).
- Workflow review (D-138): too little: placement tests list the sites they avoid but not the ones they ignore (rule in
  D-303). Too much: nothing new; the sweep found its bug at a save edge, as the CLAUDE.md edge list says.
- Archived word for word: 09 sessions 239–243, 05 v1.17.181–v1.18.185.

## Session 251 — Build: S-93a Grow (v1.19.192, D-304)
- `World(seed, skip, 256, 160)`: `inner` = the 160 world; rings pasted before `generate` (so no Tide / Calx in the
  square), cells pasted after (bar the old 2-cell border, which opens). `allVaults` / `freeSpires` replace each
  module's own `vaultSites` / save-less `chooseSpires` call; `framed()` places gel, chords, seeps and Anomalies 0–2 on
  `inner` and shifts them. `growSave` + `SHIFTED` / `FREE` key lists; format 36 (`frame`); title button (`growui.js`).
- Measured: outer vaults all 4 placed in 200 / 200 seeds with the square refused; grown build 31 ms vs 62 ms for the
  first fresh 256 (warm-up) in node. `grow.cjs` (8 checks; 64 seeds 2.9 s) fails on v1.19.191 (no `grow.js`). Smoke 930 / 930 (~1170 s); the pin check caught my first `SAVE_FORMAT - 1` (now the step found by text).
- Screenshots: 320×568 title (note, Grow button, all fits); 800×600 at the old west edge of a grown world: no wall,
  Deep rock inside, Shoal rock beyond. Edge cases: old 35 save → frame 0; grown reload = same save; a 256 / grown
  save can't grow; a throw keeps the stored save (note says so). No bugs.

## Session 252 — Design: a grown world play-tested, S-93b refined, Q-063 closed (v1.19.193, D-305)
- Play-test: seed 77 at 160, ~70 cells revealed, grown from the title (confirm stubbed); 800×600 and 360×640 shots at
  start, at d 78 east (Deep, "Entering the Deep" toast, no wall) and the big map. Nothing marks the old edge in the
  view or on the map: S-93b's outline is the one fix. No page errors.
- Measured (40 grown seeds, node): the band outside the square is Shoal 82 % / Kiln 18 % (corners), 51 % rock; old
  corners past d 80: 5 531 cells a world, 50 % open; grown build 25 ms.
- S-93b refined (`07-…-34`): toast on the grow, unsaved (no format bump); outline on the big map only + legend row;
  Guide Menu line; perf `grown` ≤ 1.05× `far`. S-92a note: bolides via `framed()`, shifted in `growSave`.
- Q-063 closed no (D-305); `01` gains the "nobody starts over" line. No bugs.


## Session 253 — Build: S-93b, a grown world's edge reads (v1.19.194, D-306)
- Grow toast "The edge has opened: the Shoal lies beyond" (5 s, unsaved); the big map's dashed old square
  (`hud.js` `drawOldEdge`) + legend "Old edge" (19th kind); Guide Menu line names Grow; perf `grown` 1.00× `far`.
- `grow.cjs` +2 checks (fail on the old code: 2 FAIL): toast on the grow, none on a reload; 'edge' + row in a grown
  world only (fresh 256 and 160 never); Guide line 3 lines at 320, no overflow. Map screenshot at 320×568 viewed: the
  line sits just inside the map frame at the default window, legend "Nexus -- Old edge" reads.
- Test pitfall: a reload with a game running persists it on page hide, overwriting a save put before the reload: put
  after the reload. No bugs.

## Session 254 — Audit: B-141 a half-started grown world saved on page hide, 09 / 05 archive (v1.19.195, D-307)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): `grow.js` (`growSave` keys vs `toSave`,
  geode / seep / gel / chord / Anomaly saves are by site id, so `framed()` order keeps them), `growui.js`, `hud.js`
  `drawOldEdge` (window tests right), `world.ring` (by `rings[]`, so the old Deep corners stay Deep), `grow.cjs`.
- B-141: `start()` set `game` before `renderer.attach`; a throw there left the grown world as `game`, and pagehide then
  saved it over the 160 save the note said was kept. Fix: attach first, set `game` after (D-307). New check failed on
  v1.19.194 (`kept` false; the later grow checks then failed too, the store being grown), passes now (grow.cjs 0 FAIL).
- Docs drift: `08-…-3` Grow lacked S-93b; added. D-304…D-306 match the code. Debt: nothing carried twice.
- Workflow review (D-138): too little: failure-path checks stub the first throw only (World.paste), not later steps of
  the same transaction; rule: a "kept as it was" claim gets one check per step that can throw (D-307). Too much: none.
- Archived word for word: 09 sessions 244–249, 05 v1.18.186–v1.19.190.

## Session 255 — Build: S-92a Bolides, sites / tow / bank / save (v1.19.196, D-308, D-309)
- `bolide.js` (+ `config-2.js`, the first tuning part 2): 2 Veil + 2 Deep sites via `framed()` before the gel carve,
  3×3 stamped open; latch on touch, damped spring 1.5 cells behind, thrust × 0.8, taut at 3 holds the core, bank once,
  death unlatches; Weave refuses its cells; format 37 (`bolides`, `bolideSkip`), `growSave` shifts it; bots `bolide: 'off'`.
- `bolide.cjs` 6 checks (all fail on v1.19.195: no module). Measured: 200 tries left ~1 % of worlds a bolide short, 1000
  leaves 1 in 1 200 (seed 4242 at 256: 3). A 1-wide road stops the bolide flush at the pocket; core held at 96 px.
- Test pitfall: sites chosen after the gel carve differed from the generated world's (picked them next to `seepAt`).
  `grow.cjs` pinned the frame step as the last STEPS entry (D-221 pin): now it must only exist. No bugs.
- Smoke 1: 3 fixtures met a bolide (gel lane latched one; tracer's first floor was a pocket; haulrun's straight
  bot snagged in its own 1-wide tunnel, 6/20 never home): each now runs `clearBolides` (as bots). For S-92c: a tow
  snagged in a 1-wide tunnel holds until the player widens it or falls (no drop key, Q-062).
- This conversation runs 6 PRs at the owner's ask (D-309), each by a fresh subagent; this is one of them.

## Session 256 — Build: S-92b Bolides read: look, map, Guide, sound (v1.19.197, D-310)
- `bolideview.js`: ember-gold faceted hexagon (double outline, 3 facet lines), turns while towed; tow line brighter
  taut; shown once a ring cell is open + explored (`bolideSeen`); map hexagon + dot, legend "Bolide" (20); Guide row;
  hum / knock (`bolide.js` calls) + `depositDone` and toast at banking. `config-2.js` `BOLIDE_HUE` etc.
- Checks: `bolidemap.cjs` 2 node + 2 browser (fail on v1.19.196: no module), `audio.cjs` hum / knock, `colours.cjs`
  27 bolide pairs (+ `hexline` shape), `guide.cjs` row, `mapview.cjs` legend text. Screenshot: hexagon + line read
  clearly against the Veil teal. Measured: hum at vol 0.03 read loud 50 ms (-45 RMS), 0.02 never does.
- Observed: `reveal` explores through rock, so "explored" alone would draw a sealed bolide (rule: carved ring cell).
  No bugs.

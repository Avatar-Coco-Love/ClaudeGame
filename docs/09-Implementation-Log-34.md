# 09 — Implementation Log, part 34

Continues `09-Implementation-Log-33.md` (part 33 neared the 8 KB cap at session 246). Newest last.

## Session 247 — Design: Seeps play-tested, legend kept, M25 the Bolide (v1.18.188, D-298…D-300)
- Legend re-measured (Playwright, all 18 kinds): 320×568 normal 4 lines, Large 5 (1078 px + gaps vs 4 × 304); the 5th
  line costs 24 px, map side 294 either way, 62 px spare under the close line; 360 / 375 wide fit 4. Placeholder kinds:
  normal reaches 5 lines at the 21st. "Sink" for "Heat Sink" gives 4 Large lines at 18 but 5 again at 19. D-298 keeps
  the D-297 check as is; the 21st kind's PR owns a layout decision.
- Seep sim (32 seeds × 6 springs, Drift, 20 s): a 25-cell tunnel floods 37.8 cells, steeps 5.6 ore (19 % none); a
  7×7 room 2.8 (21 % none); 40 cells in 13.0 s. S-91c gains a tune order (D-299).
- Screenshot 390×844 (a Veil spring, a cross tunnel, 9 s): pale fill, brighter front and steeped outlines read; the
  flood also filled a cave the tunnel met. No errors. No bugs.
- M25 = the Bolide (D-300): specs S-92a…c in `07-Build-Specs-33.md`, roadmap `04-Roadmap-7.md`, Q-062 opened. New
  parts started: `06-Decisions-46.md`, `04-Roadmap-7.md`, `09-Implementation-Log-34.md`.
- Workflow note: a Design that comes before its milestone's gate can still pick the next one if the build slots after
  the gate would otherwise have no spec; the start waits for the gate (D-181).

## Session 248 — Build: S-91c `seeprun` gate, `SEEP_BONUS` 2, M24 ✅ (v1.19.189, D-301)
- `tools/seeprun.mjs` (route 'hook', seeps on): mine; a seen spring → carve to it, a line to beside the nearest seen ore
  ≤ 20 cells, wait for the flood, mine the site's steeped ore. Steeped worth counted by wrapping `onCellBroken` with
  `seepBonus` (the same rule the game pays by). 32 seeds × 20 min runs in ~85 s on a spare core (gates.cjs SMOKE).
- Bonus 1: share 1.8 / 1.7 %, ratio 1.08 (PASS on the band, low share) → D-299's order: bonus 2 → share 3.4 / 3.2 %,
  ratio 1.03 [0.93–1.13]; springs woken 75 / 70 of 192 a mode; 0 deaths, 0 stuck. ~4.6 steeped breaks a line (D-299's
  sim: 5.6 for a 25-cell tunnel; our lines are shorter, ≤ 20 cells to the nearest ore).
- New check fails on the old code: with seeps off the same bot prints share 0 and `gate: seep FAIL`. Guide check reads +2.
- No bugs.

## Session 249 — Inbox (owner ask): grow an older world in place, specs S-93a/b (v1.19.190, D-302)
- Inbox `2026-12-02-owner-keep-progress-on-new-content.md` (owner: don't lose progress to see an update) took the
  Audit slot; archived to `docs/archive/`. Audit deferred to 250 (D-235). No gameplay code.
- Feasibility measured with a throwaway composite (160 world pasted into a 256 world at +48, its bedrock edge replaced
  by 256 terrain): 27 ms to build vs 19 fresh. Spires, inner vaults, ring 0–2 anomalies identical to the naive 256
  draw over 100 seeds; gel / chords / seeps differ in 36 / 12 / 17 → inner sites from the 160 world (one rule).
  Outer vaults hit the old square 99 / 400; refused there, all 4 placed in 1000 / 1000 seeds (44 % Shoal). Shoal /
  Kiln anomalies 12 / 12, both lairs, ~125 vents (fresh 126): they read `world.rings`, no change needed. Shoal shrinks
  to 8 736 cells (fresh 13 884): the old square's corners stay Deep. Bitsets 4.3 → 10.9 KB each.
- Decision D-302 (opt-in Grow, rejected: carry into a fresh world, knowledge-only carry, automatic grow, regenerate
  the square, annex, Shoal corners → Q-063). Specs S-93a/b in `07-Build-Specs-34.md`; roadmap `04-Roadmap-7.md`.
- No bugs.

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

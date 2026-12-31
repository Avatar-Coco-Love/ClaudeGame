# 02 — Current Status & Next Step

_Last updated: 2026-12-31_ · **Session counter: 448** · **Version: v1.40.389**
**Scope:** v1.0 = M5 … v1.40 = M46: every specced milestone is built (list with D-n / S-n: `04-Roadmap-8` … `-11`; the old one-paragraph history: `archive/2026-12-27-02-scope-history.md`). M27 Store: ours done, owner steps in `11` (Q-067). The players' feedback plan (D-473, `04-Roadmap-11.md`) is closed. **Round 2 is open: 28 items, `04-Roadmap-13.md` (order and sample texts: `-14`), D-526.**

## What's real right now
- Static web game (vanilla JS ES modules, no build), Pages from `main`. A seeded 256×256 world (old saves 160, growable),
  Drift and Surge as equals, mining → Core Matrix / Nexus / Research / Crafting, ring sites (Spires, Vaults, Seeps,
  Chords, Bolides, Temper veins …), Ending + New Cycle, Settings / Guide / Version history / Feedback.
- **The per-system index (one line each, with S-n / D-n / file) is `08-Systems-Reference-4.md` + parts 5–7 (new lines in 7)** (moved word for word
  in audit 274); system detail in `08`, `08-…-2`, `08-…-3`. Update a system's line there, not here.
- Save: three slots (`slots.js`, D-530); format 52 (`mods`; 51: `arcLevels`; 50: `playedAt`; 49: `set`; 48: `ask`), old formats upgraded on load (`save.js`, `saveformat.cjs`, D-221).
- History: `05`, `06` (part 69 from D-461; last D-545, part 80), `03` + `03-…-2` (Q-xxx), `09` (tail `09-…-59`). "continue": `10` (D-136).
- Specs (1 PR each, D-063): S-1…S-92c, S-94a…d, S-95, S-96a…d, g1, S-97a…c built (D-346, `07-…-39`, HUD buttons; c: D-350); S-98a…c built (D-351, D-358, `07-…-40`); S-99a, b1, b2, b3, b3b, c built (D-360, D-361, D-363, D-365, D-366: `knotrun` gate, pay cut; D-367 legend row): M28 ✅; S-100a, b, c built (D-373, D-375, D-376: `leanrun` gate): M29 ✅; S-101a…d built (D-379, D-381, D-382, D-385): M30 ✅; S-102a…d built (D-387, D-388, D-390: `seamrun` gate, pay set; D-417: Grained leaning): M31 ✅; S-103a…d built (D-395…405, `07-…-47/48`): M32 ✅ (S-96d: D-342, package id a placeholder until Q-067; g1: D-344, pictures `node tools/storeshots.cjs` → `store/`); g2 waits (D-341); B-147 fixed (D-343), B-148 closed (D-345), B-150 fixed (D-349), B-151 fixed (D-353), B-157 fixed (D-386) (exceptions: `08-…-4`). No file > 600 lines.

## Verified / Health
- `node tests/smoke.cjs`: all passing; 4 cores: 1,596–2,877 s cold, 703 s warm with the gate cache, browser files in two lanes (`tests/lanes.cjs`, D-508; `LANES=1`: one by one) (D-455: `tests/gatecache/`,
  commit it; `GATES=fresh` reruns all; TIME + GATES lines; D-166). Perf: `tools/perf.cjs` (`VP=phone`, D-160).
  Test New World: `newWorld` (`pinworld.cjs`, D-188). Swallowed waits: `node -r ./tools/waitprobe.cjs`.
- Newest sessions: Audit 430 the Triad's frozen Heart (B-197), gates read on other seeds (D-521); Build 431 S-121, the late turn (B-193, D-522): `turnSlide` in `body.js`, all gates rerun; Design 432 the map's opening view specced (S-122), S-120b read again (D-524, D-525); Build 434 the modes tell the truth (B-198, B-199) and the owner's plain words, `src/words.js` (D-528); Audit 435 a switch no longer costs cargo, the switch's message seen, the Guide before Continue (B-202 … B-206, D-529); Build 436 three save slots, `askbox.js` in place of `confirm()` (B-207, B-208, D-530); Design 437 the first-find card, the Log button and the creatures specced (S-123 … S-125, D-531, D-532); Build 438 S-123, the first-find card (D-533): `findcard.js`, `finds.js`, `tools/finds.cjs`; tests close it with `closeFind` / `findCard` (`pinworld.cjs`); Audit 439 one world runs in one tab (B-209 … B-211, D-534): `slots.taken()`; Build 440 S-124, ▤ / L and fuller entries (D-535): `logui.js`, `endcard.js`; Build 441 S-125, the creatures in the Log (D-536): `FOES` in `log.js`, `CREATURES` in `finds.js`; Design 442 Arc, dim ore, Thieves, Defend the Nexus, goals specced (S-126 … S-130, D-537); Build 443 the small faults F-6, F-7, F-16, F-23 and the owner's three texts (B-200, B-201, D-540); Audit 444 each ring's locked vault has its card, two deep warnings heard on a phone (B-212, B-213, D-541); Build 445 S-126, Arc as fast as the plain beam on rock, its jumps seen, two upgrades (D-542): `arclevels.js`, gate `arcrun`; Build 446 S-127, ore deep in rock is dim and the Scanner's marks last 15 s (D-543): `oredim.js`; Design 447 S-128 and S-129 corrected against the code, S-131 Long night and S-132 ≡ specced, B-214 found (D-544); Build 448 S-128, Drift is calm, Thieves a switch at the Nexus (D-545), B-214 fixed: `mods.js`, gate `thiefrun`. Older: `archive/2026-12-20-02-health-history.md`,
  `archive/2026-12-27-02-scope-history.md`. Debt: `04-Roadmap-12.md` (part 9 full).

## Next step (one thing)
**Audit 449:** the health check (`CLAUDE.md`, session types). Newest code first: `mods.js`, `modsui.js`, `light.js`, `oredim.js`, `arclevels.js`; archive `09` before audit 444.

**After it:** S-129 Defend (450, `07-Build-Specs-72.md`, then `-73`, which counts), S-132 ≡ opens the pause menu (451, `-73`), Design 452, S-131 Long night (453, `-73`; its switch goes in `mods.js`). Unplaced: S-130 goals. S-122 (map, `07-Build-Specs-68.md`) and the rest of S-120b (Burrower, same file; its bite of 1 too, D-545: read `thiefrun` with it) wait behind them. None waits on the owner.
**Owner present?** Show the whole plan first (`04-Roadmap-14.md`) and wait for the OK. Q-085, Q-086, Q-088 … Q-090 (D-538) and Q-087 (D-539) are answered.
**Before trusting one gate's miss or pass:** read it on two more sets of seeds (D-518): `--from=N` (D-521). `pacerun` passes at its bound.
Q-067 Play steps first if they land.
New tuning numbers go in `config-2.js` (D-498).

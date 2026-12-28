# 09 — Implementation Log, part 54

Continues `09-Implementation-Log-51.md`. Newest at the end. Sessions 414–418: `archive/2026-12-27-09-sessions-414-418.md`; 419–423: `archive/2026-12-28-09-sessions-419-423.md`.

## Audit 424 — set rock, the two hint lines, the bots' trip; the Burrower's bite (v1.40.365, D-514, D-515)
- No subagent tool: sweep in-session (D-232), newest first: `weave`, `road`, `power`, `haul`, `lumenline`, `prismwall`, `main.js`' hint slot, every place that writes a cell against `T.SET` (Burrower, Wanderer, Geode, lairs,
  Wake lanes, old works), their tests. **No bug in play.** A road blocked by set rock reads the same after a reload (tried: 2 lit nodes, 6 links, both times).
- **The Kiln, 32 seeds, haul with ÷ without the Burrower, Drift / Surge:** as shipped 0.862 / 0.911; bite 3: 0.907 / 0.911. Whole trip: 0.841 / 0.980; bite 3: 0.896 / 0.980; and `BURROW_DMG` 30: – / 0.952.
  Gate at 8 seeds with bite 3: 0.897 / 0.905; with two Wards 0.911 / 0.874.
- **The Echo in Drift:** gain a minute 38 → 63 at level 2 on the whole trip; hunters off 40 → 65: it is the digging, not the guarding.
- **`pacerun` on the whole trip** passed at bite 4 (41 of 48 in Drift) and missed at bite 3 (40): one seed, at the bound. Left on the old trip, where it reads 42 of 48.
- Workflow review: `02` 7.0 → 4 KB (D-515). Sessions 414–418 → `archive/2026-12-27-09-sessions-414-418.md`; part 52 is empty and gone. A gate that sits at its bound on 8 seeds should be looked at over 32 before
  it is trusted: that is how the bite was found.
- No visual change, so no screenshot.

## Session 425 — Build: the whole trip for the hunters' gate (v1.40.366, D-516)
- The mine route empties the hold by default; `huntrun` runs on it (`HUNTER_FAR_DMG` 4 → 6). `biomefoe`, the Echo and the pace are left for their own PRs.
- **D-511's "huntrun still passes" was wrong** (0.748 pooled at 32 seeds, whatever the bite: the ring's creature is off there). Found by rerunning every variant smoke uses, not one.
- **A lunge of 50 passed the Kiln's gate and failed the full smoke** (1,468 of 1,471): the Echo's and Temper's gates play in the same ring. Taken back. A number the Kiln reads needs `echobot` and `temperrun` too, before the smoke.
- **The Anomaly check failed too, unlooked for:** `surgebot.cjs` S-36 on the whole trip reads × 0.81 / 0.92. The same trips make `pacerun` miss. Kept on the old trip for now; Build 426.
- About 40 runs over the Echo and the pace, none good enough to ship: all numbers in `04-Roadmap-12.md`, so nobody repeats them.
- New check (`surgebot.cjs`): the mine route never turns from the Nexus with cargo left (old trip: 35 turns in 6 min), and only the three tools named may ask for the old trip.
- No bugs in play. No visual change, so no screenshot.

## Session 426 — Build: the far Anomaly trip (v1.40.367, D-517)
- **The Anomaly check was measuring the wrong thing.** 13 sweeps of its own numbers moved the haul by nothing (× 0.79–0.87 in Drift), and three buffs that do nothing read the same 0.80. Counted by ore: a trip to a site brings 16 ◆ a
  minute less and 6 ▲ more. A ▲ is worth 3 ◆ everywhere else in the tools; that check alone counted items. Lesson: when no value of a number moves a check, try the number at "off" before the next value.
- The pace miss was real, and Ballast's: the bigger the hold, the longer the wait (× 1 to × 2 falls from 42 to 28 seeds of 48).
- **A thief's take of 0.3 passed `pacerun` best and broke `huntrun` and the Decoy gate** (0.571): found by running the gates that share the number before the smoke. A mid build's hold of 80 must stay above it.
- `pacerun` prints a new `refract:` line (16 seeds without refract, S-113a's check pooled); `surgebot` rows carry `worthMin`.
- The Ballast rounding check now uses × 1.25 for the one reading, as every hold is a multiple of 5 and × 1.2 never rounds.
- No bugs in play. No visual change (one chip's "+20 %"), so no screenshot.

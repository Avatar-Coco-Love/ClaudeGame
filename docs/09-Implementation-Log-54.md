# 09 — Implementation Log, part 54

Continues `09-Implementation-Log-53.md` (part 53 at 7.7 KB after session 420). Newest at the end.

## Session 421 — Build: S-119a the long way home, said (v1.39.362, D-510)
- New `haul.js` + `haul.cjs` (node both modes, browser 1280 × 800 and 390 × 844). `hintwrap` sweeps the two new lines and the old one it can no longer read from `hint()`.
- **The spec's Nexus words didn't fit the screen:** "Tap Craft" names a button that isn't there; Craft is a tab of the Core Matrix sheet. Now the line says both steps, two lines at most at
  320 × 568 Large.
- **Two holes in the spec's rule, closed before building:** a hold robbed and refilled is one trip, not two; and inside 24 cells a Relay can't be placed, so the arrow's line comes back.
- Screenshots viewed (out, Nexus, Craft at 390; Nexus at 1280): one line each; the Relay row is six lines on a phone, the longest of the five, and all five still show.
- No bugs found.

## Session 422 — Design: B-190, every pay gate's bot banks its whole hold; S-119b's words (v1.39.363, D-511, D-512)
- **B-190 closed.** Old → new trip, 32 seeds, "mined a minute" Drift / Surge: `bolidrun` 37 / 42 → 58 / 68, `seamrun` 57 / 62 → 71 / 84, `homerun` 39 / 43 → 53 / 63. The hold a bot turned round
  with: 78 of 80 cells, every trip.
- All pay gates PASS with the new pays: Bolide 1.20 / 1.02, Seam 1.15 / 0.92, Knot 1.13 / 1.11, Temper 1.27 / 1.01, Chord 8.2 / 7.5 % of the bank, Seep 4.0 / 3.1 %, Gel 1.02, Geode 1.01 and
  powered 1.00; Radiance × 1.11 / 1.04 (was 1.20 / 1.19); leanings (Seep × 2 Surge ÷ Drift 1.13, interval 1.02–1.26, the widest) and the Hallmark tour too.
- `pacerun` tried on the whole trip, then left as it was (D-511).
- **The first try was wrong:** holding the trip inside the bot's loop moved `wanderrun` from 0.953 to 0.891 (FAIL) by its timing alone. That gate's Surge ÷ Drift can swing 0.06 on
  the moment a visit starts: a miss there needs more seeds before a pay is touched.
- New check (`surgebot.cjs`): a trip ends with an empty hold; no site gate asks "room < 2?" itself. `guide.cjs` reads the Bolide's pay instead of its digits.
- S-119b tried on the screen at 320 × 568 (Large too), 360 and 390: lines fit; two changes to the spec (D-512). Screenshot viewed (Research at 390 × 844).
- **B-192 (fixed):** `drawcost.cjs`' "20 light holes ≤ 2 × an empty frame" failed the first full smoke (2.10 ×) and fails on `main` here too (2.01–2.03 ×, three runs of three). The pools'
  sprites were drawn between pixels, so the canvas resampled each one. On whole pixels: 1.55–1.63 ×, 14.6 → 10 ms.

## Session 423 — Build: S-119b where new tools come from (v1.40.364, D-513; closes M46)
- New `lumenline.js` + `lumenline.cjs` (node: Drift, Surge and a 160 world; browser 1280 × 800 and 390 × 844). `hintwrap` sweeps the five new lines.
- The Core tab, the ▲ wall and the ● line now read one list of rows (`shownRows`); the Hull rule was written twice before.
- **The spec left "once" open:** the line ends when the Research tab was seen with a row covered, not at the first buy (D-513).
- Seen on the screenshot at 390: the ● line broke inside "(you: 16)", leaving "16)" alone on line two. It now breaks before it.
- Screenshots viewed (● line and Research at 390 × 844): all six Research rows show without scrolling, the Echo's in two lines.
- No bugs found.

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

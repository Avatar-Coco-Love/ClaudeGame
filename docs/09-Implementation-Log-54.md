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

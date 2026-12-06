# 07 — Build Specs, part 45: the title line's leaning best (S-101d), M31 the Seam (Design 317, D-383 / D-384)

A Seam is a short bent line of grain rock sealed in Veil / Deep rock. It pays once, when its last cell breaks, but only
if it was cut **along its grain**: from an end, cell after cell. A break anywhere else snaps it (the prize lost). The
Knot asks for a shape carved round it; the Seam asks for a path carved along it, so the approach is the puzzle: a tunnel
that meets a seam's middle must turn and go round to an end. One rule in Drift and Surge, for any carver (pillar 2, 3).
Order (D-384): S-101d → S-102a → b → c → d. One PR each (D-063), each usable end to end (D-139). `main.js` (577),
`render.js` (587), `config.js` (589), `game.js` (566) near 600: a call or a line at most there; the rule in a new
`seam.js`, the look in a new `seamview.js`, numbers in `config-2.js`.

**Design 317 play-test** (Ledger end to end, real taps, 390×844 and 320×568 Large; a cycle-2 Knotted save with one
Knotted and one Plain finish → Continue → 1.5 s of play → every Spire lit → ending card → its New Cycle → pick a
leaning → reload → the title's cycle line → Cycles): ending card shows "Leaning Knotted", "Best Knotted 12m 40s" and
"Best of 3 cycles 8m 20s", no scroll at 320 Large; the chooser's lines read "Best 12m 40s" / "Not finished yet" / Plain
"Best 8m 20s"; the new Heavy / Resonant world starts at cycle 3; the sheet lists cycles 2, 1, 0 right. No page errors,
no bugs. One misread: the title line in the Heavy world says "Cycle 3 · Heavy · best 8m 20s", the best of a **Plain**
run, as if it were Heavy's. S-101d fixes it. Kept: "Best Knotted" equal to this run's time when this run is the best
(the row is the record, not the run). **Probe** (node, 16 seeds × 160 / 256, plain and Knotted, all sites placed):
windows of 3×11 untouched rock, 14 cells apart: Veil ≥ 8 (median 14), Deep ≥ 17 at 160; so 3 seams a ring, and × 2
under a leaning (6), fit with room.

## S-101d — the title line names this leaning's best (M30 follow-up, D-383)
- `main.js` line 100: in a leaning world the line's best is `leanBest(records, lean)` ("Cycle 3 · Heavy · best 12m 40s
  ›"); no finish of that leaning → "Cycle 3 · Heavy · first Heavy run ›". Plain worlds keep the overall best. No new line.
- Checks (`ledger.cjs`, fail on today's code): a Heavy world with a Plain best 8m 20s and no Heavy finish reads "first
  Heavy run" and no "8m 20s"; with a Heavy finish 12m 40s reads it; Plain unchanged; ≤ 2 lines at 320×568 Large.

## S-102a — Seams: the rule, the sites, the pay, a first look (M31, D-383)
- `T.SEAM` (20). Sites: `SEAM_COUNT = { veil: 3, deep: 3 }`, each its own stream `'seam:' + k` (D-025), drawn in
  `siteChain` after the knots: a 4-connected path of `SEAM_LEN` 7–9 cells with one right-angle bend at a seeded index
  (2…len − 3), every path cell and its 8-neighbours generated natural rock, ≥ `SEAM_GAP` 8 from every other site
  (as knots, `siteCount(base, 'seams', lean)`). A grown world: framed as knots (D-302). Seam hp = the ring's dense rock.
- The rule (`seam.js`, one listener on cell breaks, any carver: beam, Pulse, Arc, the Echo, a Burrower, a bolide):
  a seam cell's break is **in grain** if it is an end, or a path neighbour of it is already open. In grain: the cell
  opens, no yield. Out of grain: the seam **snaps**: its remaining cells become the ring's dense rock, the site spent,
  no pay. The last cell broken in grain **pays** `SEAM_PAY` (start: Veil 3◆ + 1▲, Deep 4◆ + 2▲; S-102c tunes) at it as
  forced pickups. Both ends may be cut toward the middle. Arc never chains onto seam cells (they are not ore).
- First look (usable in a): seen seam cells draw a pale copper fill with a grain line along the path; the two ends (or
  the open fronts) a bright cap. Toasts "Seam cut clean +3◆ +1▲" / "The seam snapped". Colour passes `colours.cjs`.
- Save (format + 1): `seams` (a byte a site: 0 live, 1 paid, 2 snapped) and `seamSkip` (an old save skips sites whose
  cells it had seen or broken, D-023). Open cells are the world's own.
- Checks (`seam.cjs`, fail on today's code: no module): a seam cut end to end pays once (both orders, and from both
  ends); a middle break snaps (cells dense, no pay); Pulse along the grain from an end stays in grain; an Echo /
  bolide break counts; sites seeded and ≥ gap; save round trip + the old-format upgrade (no seam under seen cells).

## S-102b — Seams read: front, warning, sounds, map, Guide, legend
- The open front's cap pulses; a beam held ≥ `SEAM_WARN_S` on an out-of-grain seam cell ticks (the knot's warn rule,
  D-361); sounds: a soft click a cell in grain, a chime on pay, a dry crack on a snap (`audio.cjs` levels).
- Map: a seen seam marks its path in copper (minimap cell copper); Guide row "Seam"; legend row "Seam". The legend
  must stay ≤ 6 lines at 320 Large (D-367); if it would not, Seam shares Knot's line (a D at build).
- Checks: warn tick only out of grain, not a 1–2-frame graze (D-362); legend fit at 320 / 360 / 390; Guide row.

## S-102c — `seamrun` gate: pay against the mine, Drift against Surge
- `tools/seamrun.mjs` (32 seeds, 160 / 256, as `knotrun`): a bot reaches each seen seam's nearer end and cuts along;
  d1 seam ÷ the ring's mine 1.0…1.3, Surge ÷ Drift 0.9…1.1, snap share reported (a Wide beam's side rays at the bend);
  `SEAM_PAY` set from it. Smoke runs it beside the other gates.

## S-102d — the "Grained" leaning (M31 ✅ when built → v1.25)
- `LEANINGS.grained = { name: 'Grained', family: 'seams', x: 2 }` (glyph: the seam's grain line). The offer stays two
  of five, seeded and fair (4 000 seeds: each 38–42 %); `leanrun` adds seams (doubled, its own gate passes, `new Game`
  ≤ 1.10× plain). Chooser / Guide / Ledger read it with no new code path. M31 ✅ takes minor 1.25 (`MINOR_NAMES`).

## Cut (D-383)
Pay a share for a half-cut seam (Q-073: leaning no, one pay); branching seams; seams that heal; a seam you must cut
inside a time (the Chord's rule); unbreakable out-of-grain cells (pillar 3: every cell can be carved); Hearth seams.

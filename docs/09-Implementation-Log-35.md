# 09 — Implementation Log, part 35

Continues `09-Implementation-Log-34.md` (part 34 neared the 8 KB cap at session 256). Newest last.

## Session 257 — Design: a bolide tow play-tested, S-92c refined, M26 Temper specced (v1.19.198, D-311, D-312)
- Play-test (Chromium 800×600, keyboard WASD, pinned New World, god, hunters off): Veil bolide 41 cells out, a 2-wide
  L road to the Nexus. Arms only overlapping (notched corner): held taut 90 s, bolide on the inner corner. Full 2×2
  corner: banked in 12 s (taut 1 % of samples). Screenshot viewed: hexagon + line read clearly in the road. No page errors.
- Measured (32 seeds × 160 / 256, node): bolide distance Veil 28–44 cells (median 35–37), Deep 52–76 (68).
- S-92c refined (`07-…-33`): bot turns on 2×2 corners, carves a held press after 3 s (D-311). M26 Temper specced
  (`07-…-35`, S-94a…c, D-312), roadmap `04-…-7`, Q-064. No bugs.

## Session 258 — Build: S-92c `bolidrun` gate, M25 ✅ (v1.20.199, D-313)
- `tools/bolidrun.mjs` + a gate line in `bolide.cjs` (prestarted in `gates.cjs`). 32 seeds × 20 min runs in ~25 s.
- At 30 + 6 / 40 + 12 the gate failed: bolide ÷ mine 6.3 / 5.6 (Veil trips ~12 s, as the Design 257 play-test). Pay
  ÷ 5 → PASS (1.27 / 1.08; Surge ÷ Drift 0.955). Only Veil bolides banked at the mid build (Deep is past its range).
- Observed: the first bot led the core 2 blocks ahead, inside the line's slack, so the bolide never moved; and a bolide
  pulled along the pocket's edge snagged short of taut (no hold). Fixed in the bot (lead 4, hold on no progress). No
  game bugs.


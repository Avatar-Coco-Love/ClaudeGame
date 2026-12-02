# 06 — Decisions log, part 46

Continues `06-Decisions-45.md` (part 45 neared the 8 KB cap at D-297; same rules: supersede, never edit; list rejected
alternatives). D-298 on.

## D-298 — The map legend keeps 5 Large-text lines at 320 px; D-297 confirmed on numbers (Design 247)
- Re-measured (Playwright, all 18 kinds, a pinned New World): at 320×568 normal text takes 4 lines (entries 960 px),
  Large text 5 (1078 px + 17 × 5 px gaps against 4 × 304 = 1216; the wrap loses the slack). The 5th line costs 24 px:
  the map side stays 294 px either way and 62 px stay free below the close line. 360×640 and 375×667 fit 4 in both.
- So the loosening stands: Large text only, 320 px only, ≤ 5 lines, with every fit check (on screen, clear of the map,
  the close line and each other, no scroll) unchanged. Headroom measured with placeholder kinds: normal text holds 4
  lines to 20 kinds and takes 5 at the 21st; Large stays 5 at 19 and 20. The PR that adds the 21st kind owns a layout
  decision (a Design item then, not now).
- Rejected: "Heat Sink" → "Sink" (restores 4 Large lines at 18 kinds, but the 19th kind breaks it again: a rename for
  one release); a 4 px gap (still 5); grouping kinds under one word (the legend's job is glyph → word, a group hides
  which mark is which); fewer colour dots on Ping / Anomaly / Lair (drops what the dots tell apart); a smaller Large
  font in the legend (Large exists to be large).

## D-299 — Seep play-test: a line pays twice a room; S-91c gets a tune order (Design 247)
- Sim (32 seeds × 6 springs, 256 worlds, Drift; `updateSeeps` 20 s): a 25-cell straight tunnel from the spring floods
  37.8 cells and steeps 5.6 ore on average (max 30, 19 % steep none); a 7×7 room steeps 2.8 (max 10, 21 % none).
  Full reach (40 cells) in 13.0 s. Shape matters as D-293 meant: the flood pays along a line cut toward ore.
- Screenshot (390×844, a Veil spring, a cross tunnel): the pale fill, brighter front and steeped outlines read under
  the core's light; the flood also ran into a cave the tunnel met (volume spent where you did not plan; pillar 5).
- S-91c keeps its band (share 3–10 %, Surge ÷ Drift 0.8–1.25) and gains an order if it misses: share < 3 % → raise
  `SEEP_BONUS` to 2 once; > 10 % → `SEEP_REACH` 30. The bot carves lines toward seen ore (rooms halve the pay).
- Rejected: steeping 8-neighbours (a room would then pay like a line, losing the shape read); a hint toward ore from
  the spring (the Scanner already is that tool; a second would make the carve a formality).

## D-300 — M25 is the Bolide: a heavy crystal you tow home through tunnels wide enough (Design 247, `07-Build-Specs-33.md`) → v1.20
- Picked now so Builds 250–251 have specs; it starts only after S-91c closes M24 (D-181 holds: one loop at a time).
- Pillars: 1 (a neon hexagon and a line, no object), 2 (one rule; creatures ignore it, D-152), 3 (a bolide wider than a
  cell needs a road 2 cells wide: the *width* of a tunnel matters after it is cut, which the Seep did for direction),
  4 (find → free → tow → bank; no layer or currency), 5 (the core's intent vs the bolide's lag, snag and a taut line
  that holds the core back). It is the game's opening line, "haul crystal light back to the Nexus", made literal.
- Numbers start at: 2 Veil + 2 Deep a world (every size), radius 0.7 cell, line 1.5 cells, taut at 3, thrust × 0.8
  while towing, ≈ 60 / 90 worth each (≈ 300 a world, like Chords): a find with a road to build, not a farm.
- Rejected: a drop key (a new input for one object; it banks or stays, Q-062); towing through 1-wide tunnels (no
  plan: the width is the point); the Echo towing (the ally stays a miner); creatures that chase or block it (a Surge-
  only effect); Shoal / Kiln bolides (they own the Undertow and heat, as Q-060 / Q-061); a bolide that is a world cell
  (pillar 3: every solid cell carves); mirror cells (D-280).

## D-301 — Seep gate: `SEEP_BONUS` 2 (D-299's tune order), M24 ✅ (Build 248, S-91c)
- `tools/seeprun.mjs` (mid build, hunters on, Anomalies / gel / chords off): mine; a spring whose 5×5 is explored → carve
  to it, cut a line to beside the nearest seen ore ≤ 20 cells, wait while the flood grows, mine the site's steeped ore.
- At `SEEP_BONUS` 1 (32 seeds × 20 min): share 1.8 / 1.7 % (Drift / Surge), below 3 % → the order's one step, bonus 2:
  share 3.4 / 3.2 %, steeped worth/min 1.24 / 1.27, Surge ÷ Drift 1.03 (90 % 0.93–1.13), ~73 of 192 springs woken a
  mode, 0 deaths. Gate in smoke (`seep.cjs`): ratio band, springs woken and steeped both modes, share 3–10 %.
- Rejected: `SEEP_REACH` up (the order says bonus first; more volume favours rooms over lines); a bot that hunts
  springs (players find them while mining; the gate measures that); ratio by steeped breaks (worth is what banks).

### D-302 — Grow an older world in place: a 160 world gains the 256 rings, progress kept (session 249, owner inbox)
- Owner (inbox 2026-12-02): a player shouldn't lose their work to see an update. The only update a save can't reach is
  the 256 world (Shoal, Kiln, outer vaults, Overdrive); everything else already arrives by format upgrades (D-022).
- **Decision:** an opt-in "Grow this world" on the title (S-93a): the 160 world becomes the centre of a 256 world
  (offset 48 cells, `frame` 160 saved), its bedrock edge opens, and the outer band is the 256 world's own generation.
  Every save field with a coordinate is shifted once (`growSave`); bank, Core Matrix, Nexus, Research, map, Spires,
  records and the ending carry. Supersedes D-228's note text (it gains the button); New World / New Cycle unchanged.
- **Measured feasibility (session 249):** a composite world builds in 27 ms (fresh 256: 19). Spires, inner vaults and
  ring 0–2 anomalies match the naive 256 draw; gel (36 / 100 seeds), chords (12) and seeps (17) don't, so all inner
  sites are placed on the 160 world and shifted (one rule). Outer vaults land on the old square 99 / 400 unfiltered;
  refused there, all 4 place in 1000 / 1000 seeds. Shoal / Kiln content needs no change: it reads `world.rings`.
- The old 2-cell bedrock edge becomes generated rock (ring Deep): a deliberate change to seen ground, the one D-022
  exception, because it is the door. The square's Deep corners (d 80…113) stay Deep, so explored ground never toughens.
- Opt-in, not automatic: it is one-way; a finished small world may be kept; a bug would hit one chosen save, not all.
- Rejected: carrying Core Matrix + Research into a fresh world (the early rings' economy, ~2750◆, has nothing to buy;
  breaks "never unlock twice" and D-062); keeping only knowledge layers (Research, Nexus) in a fresh world (loses map,
  Spires and the ending for no reason now that growing works); an automatic grow on load (see above); regenerating the
  old square from 256 noise (moves explored ground, D-022 / D-023); a lopsided annex on one side (rings are distance
  from the Nexus); re-ringing the old corners as Shoal (×2.2 hp on mined ground, Q-063).

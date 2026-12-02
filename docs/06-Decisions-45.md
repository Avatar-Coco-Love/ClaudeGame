# 06 — Decisions log, part 45

Continues `06-Decisions-44.md` (part 44 neared the 8 KB cap at D-291; same rules: supersede, never edit; list rejected
alternatives). D-292 on.

## D-292 — Pulse's chord rate: the rule stands; S-90 shows when a release is enough (Design 242)
- **Read (perfect hands, 12 seeds, the first live site, inner ring carved, 0.25 s turn a cell):** resolved — Veil L0:
  Focus 10, Pulse full charge 0, at 0.75 charge 8, at the charge that breaks the cell 8; Veil L4: 12 / 0 / 10 / 10; Deep
  L2: 8 / 0 / 7 / 8; Deep L4: 12 / 0 / 8 / 8. A held Pulse fires itself at full charge (S-21), 1.5 s a cell + turn: the
  remaining 2–3 cells never fit 4 s. Released early it resolves two thirds, near Focus. So D-291's 26 % is the bot's
  habit, not the mode's ceiling.
- **Chosen:** no new chord or Pulse number (D-152 one rule; Pulse keeps its burst and pierce). The gap is a read: the
  dotted line says how charged, not whether that breaks the cell. S-90 marks the cells the release would break, from the
  same walk as the burst (pillar 5: intent charge, realized break), so early release is learnable everywhere, not only
  at chords. A real-mouse play-test (390×844, both modes; harness lag slows the
  hands) read the same in Drift and Surge: full holds silenced, 0.65 s holds broke cells 3.0 s apart in each.
- **Rejected:** a longer window for Pulse (a beam-specific rule); faster charge on chord cells (a hidden exception);
  Pulse pierce reaching chord-to-chord (cells are ≥ 2 apart by design, D-286); leaving it unread (players hold to full).

## D-293 — M24 is the Seep: a spring of light you steer by carving (Design 242, `07-Build-Specs-32.md`) → v1.19
- Pillars: 3 (the flood follows the tunnels you cut; carving before it arrives decides where it goes), 2 (one rule, no
  creature effect, D-152), 4 (find → wake → carve → steeped ore → bank; a site list and a flood, no new layer or
  currency), 5 (where you carved vs where the fixed volume actually reached). Gives the Weave (S-79) a second use:
  sealing a channel frees volume.
- Play-test (Design 242, 390×844, a `?dev` New World, a Deep chord in Drift and Surge with Focus and Pulse): chords
  read and pay; the world still has no system where the *shape* of a tunnel matters after it is cut.
- Numbers start at 3 + 3 springs (Veil, Deep), 40 cells, 3 cells / s, +1 a steeped ore: a find with a plan, not a farm
  (gate share 3–10 %). Finite like Chords; the Geode stays the renewable (Q-028).
- Rejected: a seep that pays by itself (a tap, no plan); flood as a light source (Beacons own light, Crafting layer);
  flood that slows or harms Glitches (a Surge-only effect); springs in the Hearth (the first minutes stay plain) or
  the Shoal / Kiln (Q-061); renewable or upgradable springs; a Pulse retune instead (D-292).

## D-294 — The Pulse mark is the burst's own walk (Build 243, S-90)
- `beam.js` `pulseWalk(game, charge, live)` is the one walk: live breaks cells (`releasePulse`), dry lists them
  (`pulseMarks` / `pulseBreaks`, `drawPulseMarks`). Dry skips its "broken" cells via an optional `skip` Set on
  `world.raycast` and asks `dryHit` (same `hitMul`, no damage), so the mark cannot drift from the burst (D-292).
- The `chordrun` bot's Pulse releases on the mark: Pulse resolved 17 / 47 → 42 / 46 (Drift), 9 / 42 → 36 / 41 (Surge);
  gate still PASS (0.963). Chord share 9.9 % (report ≤ 10 %): watch it in the M24 gate.
- Rejected: a copy of the walk on a cloned world (memory each frame, two paths to keep in step); marking only the
  first cell (hides the pierce); drawing in `render.js` (577 lines; one hook there only).

## D-295 — Audit 244: chord share stays a report, now with its supply bound; B-139 the raycast's `skip` at the origin
- Measured (`chordrun`, 32 seeds × 20 min, mid build): chord pay is 9.9 % (Drift) / 8.0 % (Surge) of banked worth; per
  run median 11.3 %, max 21.3 %; by beam Focus 11.2, Pulse 10.3, Arc 9.5, Wide 4.7 %. Pulse sits with Focus, so S-90
  did not make a Pulse farm; the share is high because the bot chases every explored site and counts pay as it spawns.
- Supply is the real ceiling: 12 one-shot sites, a world's whole chord pay 307 worth mean, 345 max (64 seeds × both
  sizes), about a third of one 20-min mid-build bank (~950–1040). Kept: no retune. `chord.cjs` bounds it ≤ 360 (D-289's
  rule: a measured side effect gets a bound). A guard, not a fix: it passes on v1.18.184 too.
- B-139: `world.raycast` ignored `skip` at its origin cell, so a dry Pulse walk from inside rock listed that cell once
  per pierce while the burst broke it once (D-294's "cannot drift" broke). Unreachable in play (the core never sits in a
  solid cell); fixed for the contract, `pulse.cjs` row fails on v1.18.184.
- B-137 (`drawcost` 2.30× once in 235) closed on numbers: carried twice (D-144), not seen in the smokes of 236–244.
- Workflow (D-138): too little: a gate's report-only line ("expect ≤ 10 %") had no ceiling, so a near miss read as a
  risk. Rule: a report-only line names what bounds it (supply, cap) in the decision that keeps it. Too much: none.
- Rejected: lowering `CHORD_PAY` (the bot's share is a chase-everything upper bound, and Pulse is on par); a hard
  ≤ 10 % gate on the bot share (seed-noisy: 4.7–21 % per run, would flake).

## D-296 — Seeps as built (Build 245, S-91a)
- Sites are chosen on the world as generated, before the gel is carved, with gel cells read as open, so Game and the
  save upgrade pick the same springs. `SEEP_TRIES` 40 → 200: at 40 / 80 some worlds held 1–2 Veil springs (the 5×5 must
  be natural rock / ore of the ring); 120 was the first to fit 6 on 128 worlds; 200 fits 512 (both sizes). No per-site
  stream: a site has no shape draws, so `'seep'` alone (2 draws a try) moves nothing else (D-025 holds).
- Old saves (format 35): `seepSkip` = sites whose 5×5 has an explored / broken cell (D-023's way, as `chordSkip`); the
  rest stamp sealed and unwoken. A woven spring stops the flow until it opens; a long frame floods ≤ 3 cells.
- Tools: `runBot` gets `seep: 'off'` (default), `clearSeeps` puts springs back as generated, so older gates keep numbers.
- Rejected: stamping old saves everywhere (would retype rock the player has seen); sites picked after the gel carve
  (the upgrade would need the carve too); a per-site stream with no draws to make.

## D-297 — S-91b as built: the seep read; the legend tightens (Build 246)
- Hue: the spec's aqua-white failed `colours.cjs` (best aqua-white 24 vs the Veil edge, 7 vs Shard); `SEEP_HUE`
  '#c8f8c0' (pale sea-glass) clears all 10 ring edges and the gel at ≥ 28 by colour; ores and chord by shape (a flooded
  cell is a whole-cell fill, they carry glyphs / bars). Fill 0.2, front 0.4; no light (Beacons own light).
- Sound: a drip a cell the flood reaches past the spring (≤ 3 / s, throttled 0.12 s), only within `SEEP_HEAR` 14 cells;
  one two-note settle at 40. Both under the chord note's peak (audio.cjs).
- Legend: 18 kinds overflowed 4 portrait lines at 320. Column gap 7 → 5 px, glyph-to-word 4 → 3: normal text fits 4.
  Large text: its entries alone are 1135 px + 14 gaps > 4 × 304 in any order, so Large may take 5 lines (supersedes
  D-211's "Large text too"); on screen, clear of the map and close line, no scroll all still checked.
- Rejected: a darker aqua (Shard ≤ 7); renaming "Heat Sink" or re-ordering the legend to pack (fits by < 4 px, breaks
  with the next kind or another phone font); a 12 px glyph (every mark smaller to fit one more).

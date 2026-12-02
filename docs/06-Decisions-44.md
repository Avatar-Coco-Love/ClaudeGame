# 06 — Decisions log, part 44

Continues `06-Decisions-43.md` (part 43 neared the 8 KB cap at D-285; same rules: supersede, never edit; list rejected
alternatives). D-286 on.

## D-286 — M23 is the Chord: resonant rock that pays only when struck whole (Design 237, `07-Build-Specs-31.md`) → v1.18
- Pillars: 2 (one rule in both modes, D-152; Surge's pressure is the fight around you, the reward is the same), 3 (you
  carve the approach before you strike), 4 (find → carve → strike → bank closes; a cell type and a timer, no new layer),
  5 (a struck chord keeps what was broken apart from what resolved). Replaces nothing; it gives the four researched
  beam modes an income reason (Arc arcs chord to chord, Pulse pierces, Wide cracks two) where today only the Feint asks.
- Play-test (390×844, a `?dev` New World, Deep in Surge and the Kiln in Drift at max build): the rings read, rock and ore
  pay the same whichever mode cuts them; nothing in the world asks for a plan before the beam goes on.
- Numbers start at: 6 a ring (Veil, Deep), 3–4 cells at distance 2 round a rock centre, none touching, a 4 s window,
  a 1 s heal delay (pre-cracking every cell would make the window a formality), pay 6 ◆ / 3 ▲ a cell, ≈ 300 worth a
  world: a find, not a farm. The gate (S-89c) is solvability at a base build (no bot) plus Surge ÷ Drift resolve rate.
- Rejected: a Lightline (a fast lane: a tool that pays nothing gates on the bot, D-264); a sixth ring past the Kiln (no
  room in a 256 world, and a whole biome is many PRs); mirror cells / fault chains (D-280); chords that pay ● (Lumen
  stays the Deep's ore, research pacing); no heal (the window becomes a formality); a failed strike refunding its broken
  cells (no cost to a miss); chords in the Hearth (the first minutes stay plain) or the Shoal / Kiln (they own the
  Undertow and heat; Q-060); chords that regrow (the Geode is the renewable, Q-028's lean); a strike the Echo can start.

## D-288 — S-89a as built: chord sites read the generated world; the lime is told from ores by three bars (Build 238)
- `chordSites(world, spires)` takes the world as generated (cells, seed, size), not `(seed, size, spires)`: the spec's
  "only ROCK or DENSE" shape needs terrain. A try whose shape has < 3 cells is refused (64 seeds × both sizes: 6 a ring
  every time). The save upgrade builds the World once for it; `chordSkip` reads a site's 5×5 footprint (no terrain).
- Spires also need Chebyshev ≥ SPIRE_HALF + 3 (a 9×9 footprint 8 cells off diagonally would overlap a chord cell).
- Colour: no hex clears ΔE 25 against all 10 ring edges and 5 ores under the four visions (best 24); lime #c6ff5a clears
  the edges (36) but not Lumen (7, deuteranopia). S-40's rule: a shape, not a new colour. Chord cells draw three upright
  bars; `colours.cjs` pairs the chord with every edge (colour) and every ore (shape `bars`, proved from `terrain.js`).
- An open window saves as silenced (2); a loaded live site with a broken cell is silenced (`settleChords`). `runBot`
  clears chords unless `chord: 'on'` (as the gel, D-271), so older bot gates keep their numbers.
- A Wake lane (D-071) clears a chord cell as rock: its break opens the window, so the lane spends that chord. `world.chord`
  marks stamped cells (as `world.gel`) so the cell-diff tests set them aside.
- Rejected: a duller lime or yellow-green (loses the pick's read and still fails Lumen or Tide); shape-free terrain
  sites (sites on ore or open floor shrink to 0–2 cells); saving the window (a reload would pause it).

## D-287 — Q-059 settled: a Geode's slots broken in a Surge fight are a fair Surge cost (Design 237)
- The core's own beam breaks the rock; the Geode gate passes with it (D-285: Surge ÷ Drift 1.149, pay back 13.9 min in
  both). A Surge player can fight away from a Geode, lean on the Nexus repel, or place it off the routes Glitches come by;
  Surge already has a renewable income Drift lacks (kills), so a Surge-only Geode loss is within parity.
- Rejected: the beam spares a Geode's neighbours (an exception to pillar 3 and to "the beam hits what it hits"); a
  broken slot regrows as rock (fills a tunnel the player cut, can box the core in); a Surge growth bonus (a Surge-only
  reward, Q-001's lean no). Revisit only if a gate run shows Surge pay back past 15 min.

## D-289 — Audit 239: D-288's Wake lane cost kept, now bounded by a check; the Geode lair watch closed
- Measured (64 seeds × both sizes, the cells `clearLanes` could clear): Wake lanes touch 42 of 1536 chord sites (2.7 %);
  none lies wholly in a lane (a lane resolving a chord would pay it free; 1 of 1536 on another seed set). D-288 stands:
  the player chose the Wake, a lane cut is a strike, and a cell the lane can't clear would shorten 22 of 39 hit lanes
  below `SPIRE_LANE.min`. `chord.cjs` keeps it rare: ≤ 5 % touched, ≤ 1 % whole.
- Audit 234's watch (a lair refund drops a Geode's grown cells) closed: refunds run only for saves older than S-60a,
  which upgrade with no Geodes, so it stays unreachable.
- Workflow (D-138): too little: D-288 accepted a side effect without its rate. Rule: a decision that accepts a side
  effect gives its measured rate, and an audit that measures one adds a bound to a test. Too much: none seen.
- Rejected: `T.CHORD` in Wake's STOPS (shortens or kills lanes, a Spire-side cost for a chord-side rule); moving sites off
  lanes (re-draws every site, needs a save step for format-34 saves' `chords` / `chordSkip`).

## D-290 — S-89b as built: the chord read; the legend widens to the gutters (Build 240)
- **Look:** an inset lime square over the chunk paint (cells stay painted as ore), alpha from one clock so every site
  pulses in sync. The window blinks 1 / 0.2 at 4 Hz and a 0.72-cell arc drains. Reduced motion: pulse still (0.8) and
  **no blink** (the spec only stilled the pulse; a 4 Hz flash is what reduced motion exists to stop), the arc still drains.
- **Sound:** notes C5 E5 G5 D6 (triad + 9th), 0.06 each; the resolve sums its notes at 0.025 (peak -30.4 dBFS vs the
  pickup's -27.6); thud 82 Hz falling. The resolve replaces the vault cache chord it borrowed in S-89a.
- **Legend:** 17 kinds made 5 portrait lines at 320 Large. Fix: glyph box 16 → 14 px (the widest mark is 12.8 px) and the
  portrait legend's max width from the map's (294) to the screen less 8 px gutters (304); gap stays 7 px. Rejected: a
  smaller Large font (a11y), 5 lines (the 100 px reserve), dropping multi-colour dots (they say which ore / boss).
- **Guide:** the Chord row shows from the start (rule, not a reward: no unlock), glyph ∴ in lime, after the ores.

## D-291 — S-89c as built: `CHORD_HP` 0.7 → 0.55; the gate's bot and reads (Build 241)
- **Miss:** solvable failed at 0.7: a 4-cell Veil site at L0 is 3 × (0.98 / 1 + 0.25) = 3.69 s, 92 % of the 4 s window
  (bar 80 %). Read at 32 seeds (D-253): `CHORD_HP` 0.55 → 76.5 %, Surge ÷ Drift 0.913 [0.83–0.99], share 7.9 / 6.1 %;
  `CHORD_WINDOW_S` 5 → 73.8 %, 0.982, share 10.0 % (over the ≤ 10 % expectation). Chose 0.55: chord hp = rock hp, the
  4 s the S-89b arc and Guide show stays, the share stays a find. Rejected: window 5 (share at the cap), 0.6 (81.8 %).
- **Bot:** mines as surgebot; a chord with an explored cell and cargo room for its pay → carve to the centre (paths never
  dig chord cells), open the 8 distance-1 cells, strike the cell nearest the aim; an open window skips the carving (a
  Pulse pierce opened windows early: 0 / 6 resolved before). Seed k beams Focus / Wide / Pulse / Arc by k % 4.
- **Read:** resolves by mode, drift + surge: Focus 76 / 78, Arc 68 / 71, Wide 37 / 62, Pulse 26 / 89. Pulse's charge /
  recover cadence is slow per cell; the spec says no mode is needed, so it stands, weighed in Design 242.
- The gate's struck count is every window opened (stray hits too): a miss is a miss whoever opened it.

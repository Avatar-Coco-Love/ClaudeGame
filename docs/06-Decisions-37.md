# 06 — Decisions log, part 37

Continues `06-Decisions-36.md` (part 36 neared the 8 KB cap at D-240; same rules: supersede, never edit; list rejected
alternatives). D-241 on.

### D-241 — Design 197: a woven seal makes a hunter wait, not vanish; a lay waits for the aim (S-79b revised)
- Play-test (both modes, 10 seeds × Veil / Deep, a dug tunnel, a Tracer; and in the browser): a woven cell that cuts
  the only path drops the hunter off its field and it fades in 0.6 s (B-120); a hunter with any other way in arrives
  on time. So 1 ◆ deleted a hunter or did nothing: no delay in between. Sealed hunters now wait at the wall (second
  field with woven cells open, stall clock off) and come on when the cell opens: the Weave buys time (≤ 45 s per ◆),
  the same in Drift (finish and leave) and Surge (a choke, or time to turn).
- The first lay of a hold used the core's old facing (turn rate 18 / s; seen 3 cells off the aim line, B-121): a lay
  now waits until the facing is within `WEAVE_AIM_DEG` 15°.
- Resolves Q-050 (no hunter breaks a woven cell: waiting is the delay, opening is the clock). S-79c's bot weaves on
  the line of sight to the hunter ("behind it" met caves) and gains a bound: sealed hunters that later arrive > 0.
- Rejected: woven cells cheaper in one field (a weighted field: Dijkstra in place of BFS for one cell kind), hunters
  biting through after N s (a new timer per cell; the 45 s life already is one), keeping the instant fade (a 1 ◆ delete
  makes M17–M19 moot near any dead end).

## D-242 — S-79b as built: the sealed field, and what a sealed hunter skips (Build 198)
- `coreField` builds a second BFS (`f.w`, woven cells open) on the same rebuilds, only while woven cells live; a hunter
  off `f` but on `f.w` steps down `f.w`, its stall clock held. While sealed it skips the Decoy pull and the Feint read
  (it cannot see past the lattice). Flee still fades off `f` (it is leaving). `p.aimTo` holds the aim for the lay check.
- Rejected: one field with woven cells at a cost (a weighted search per rebuild); keeping the lure while sealed (a Decoy
  behind a woven cell is unseen anyway); a held lay that also blocks the turn (it would never face the aim).

## D-243 — Owner ideas logged: S-80 faceted rock next after M20, the Gel an M21 candidate (session 199)
- Owner feedback in chat took slot 199; Audit moves to 200. S-80 is a look, not a system, so it goes in one Build
  before M21 opens; the prototype cost is a cached chunk repaint only. The Gel needs a Design pass (Q-051) before specs.
- Rejected: building S-80 in this slot (the audit is due and the look needs a spec for Low graphics and colour-blind
  reads); the Gel as M20 scope (M20 closes first, D-181); per-frame facet drawing (the chunk cache already holds it); a hex or Voronoi cell grid (every system reads the
  square grid: beam raycast, collision and corner assist, hunter BFS, Weave, Spires, saves; a rewrite for a look).

## D-244 — Audit 200: a placed item's cell is a body to the Weave (B-122)
- `weaveRefusal` refuses a cell that holds a Beacon, Relay, Heat Sink, Ward or Decoy, with the 'body' hint, as
  Crafting places only on open floor. Rejected: letting the lay bury the item until the cell opens (a dark Beacon, a
  Decoy no hunter can see, a Ward walled in: a hidden rule), and a new hint just for items (one more string for the
  same reason, "Something is in the way").

## D-245 — S-79c as built: the bot's Weave rule and the report (Build 201)
- `huntrun --weave` adds a run per seed: the first time a hunter is in sight (a clear ray) and ≤ 8 cells, the bot lays
  ≤ 2 woven cells on the line to it, nearest the line's middle first (`layWoven` after `weaveRefusal`, 1 ◆ each from
  cargo). "Sealed, later reached" counts a hunter seen `sealed` before its first contact. Bounds are printed with a
  verdict, not in smoke (S-79d). 16 seeds: Drift 20.2 %, Surge −2.0 % saving: out of band; Q-052 holds `WEAVE_LIFE_S` 45.
- Rejected: tuning `WEAVE_LIFE_S` now (30 / 60 both miss Surge, 60 also cuts Drift to 8 %), dropping `WEAVE_COST` (1 ◆
  is the floor; 0 makes it free), a Surge-only bot rule (weave then beam the pinned hunter: a new skill, Design's call).

## D-246 — Design 202: Q-052 narrowed: the Surge loss is Kiln's; S-79d splits into a probe and the gate
- Measured (`huntrun --weave --no-echo`, 16 seeds; cost with / without the Weave): Shoal Surge 11.4 / 19.1 % (saves
  40 %), Deep Surge −0.3 / 0.4 % (nothing to save), Kiln Surge 27.5 / 17.2 % (32 seeds: 36.5 / 22.9). Kiln Surge still
  loses with `WEAVE_LIFE_S` 10 / 20 (31.6 / 23.5 %), Kiln heat off (26.0 / 15.6), the Feint slot off (41.6 / 27.6), cells
  beside the line (29.6) or nearest the hunter (27.5). A bot that never beams through its own woven cell: Drift −35 %,
  Surge −21 % (worse). Control, 2 cells laid behind the core: 20.5 / 22.9 (noise). No Pincer pairs: 16.2 / 10.8 (half
  the loss). Kiln Surge with / without: gave up 101 / 88, reached 148 / 150, kills 224 / 242, more heal trips.
- So the bounds stay (D-158's band, no weakening), and so do `WEAVE_LIFE_S` 45 and the bot rule. S-79d1 (Build) names
  the Kiln Surge cause with a per-contact trace (fix if a bug, else data for Design 207); S-79d2 is the old S-79d gate.
- Rejected: a Surge band of its own or a pool without Kiln (a pillar call made by dropping data), a shorter life (helps
  Deep and Shoal, Kiln still loses), a weave-then-hold-fire bot rule (measured worse), more seeds as the fix (32 agree).

## D-247 — Design 202: S-80 faceted rock specced (`07-Build-Specs-25.md`)
- Facets are painted into the chunk cache (no per-frame cost), skipped on Low graphics and on bedrock, from a world-space
  hash (no seed, no state), so chunk seams match and nothing is saved. The open-air neon edge stays on the cell edge.
- Rejected: a jittered neon edge (D-243's note: the edge is where the core collides; ≤ 6 px off shows it touching air),
  facets on Low (a repaint per mined cell is the cost there), a new facet hue (`colours.cjs` pairs stay as they are).

## D-248 — Build 203: Q-052's Kiln Surge loss is B-123's pins; the fix needs a Surge retune, so S-79d1 splits
- `huntrun --why` (16 seeds, all rings): in Shoal / Kiln Surge half the contacts come with the beam off the toucher
  (50–54 %; Deep 13–18 %, Drift ≤ 2 %), up to 13 contacts by one hunter, 0.9 s apart (its re-hit clock): a hunter sits
  on the core's centre, behind the beam's 12 px nose, where castBeam / pulseFoe never look (B-123). Kiln Surge with /
  without the Weave: 301 / 301 contacts, hull 3670 / 3696; its loss sits in a few pinned seeds (worst 0.60 of the haul).
- Ruled out: stacked arrivals at an opening cell (stacked 54 % with the Weave vs 55 % without: the pins), the sealed
  branch's `e.best` reset (after-a-seal contacts 9–17 %, same hull each), the flank's skipped A* (flank 22 vs 25).
- With the fix: Kiln Surge contacts 301 → 153, pins ~0; Surge's pooled hunter cost 5.7 % vs Drift 10.1 % (out of the
  0.8–1.25 band). So the fix ships with a Surge retune in S-79d1b, not here: main stays green, no check weakened.
- Rejected: merging the fix with a loosened band (weakens D-202's gate), shipping the fix with the gate failing,
  tuning in this slice without the probe merged (two changes in one read).

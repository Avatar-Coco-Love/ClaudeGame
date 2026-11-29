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

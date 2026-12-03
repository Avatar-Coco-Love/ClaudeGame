# 06 — Decisions log, part 48

Continues `06-Decisions-47.md` (part 47 neared the 8 KB cap at D-309; same rules: supersede, never edit; list rejected
alternatives). D-310 on.

## D-310 — S-92b Bolides read as specced; ember gold, seen once carved, hum as repeated soft tones
- `BOLIDE_HUE` #e8a468 (ember gold): a search over bright hues found none that clears every ring fill / edge, the seep,
  the chord and Lumen's gold together at ΔE 25 (best 28 vs the rest, 16 vs Lumen under tritanopia), so the ores are told
  apart by shape (a hexagon outline, `hexline` in `colours.cjs`), as the chord and the seep already are.
- Seen: reveal is a radius through rock, so "explored" alone would show a sealed bolide. A site shows once a cell of its
  ring of 16 is open and explored (carved to), or it is towed; sticky (`s.seen`, unsaved: a moved one was towed, so its
  pocket is open and the rule finds it again on load).
- Hum: a 98 Hz sine every 0.7 s (`throttle`), vol 0.02: peak -43 dBFS, never above -45 RMS (vol 0.03 read loud for 50 ms).
  Knock on the taut edge only (rule side), throttled to 1 s. Bank: the deposit chime, not a new sound (one vocabulary).
- Legend: 20 kinds still fit (normal ≤ 4 lines, Large ≤ 5 at 320). The legend's distinct-glyph check lives in
  `bolidemap.cjs` (pixels of every glyph vs the bolide's), not `mapview.cjs`.
- Rejected: a continuous oscillator for the hum (a new audio path for one sound); a bright cyan / white hue (fails the
  Veil edges and Shard); drawing the bolide whenever its cells are explored (seen through rock).

## D-311 — S-92c's bot turns on full 2×2 corners; a held tow is freed by carving (Design 257, play-test)
- Play-test (Chromium, keyboard, seed pin, Veil bolide 41 cells out): a 2-wide L road whose arms only overlapped held
  the tow taut for 90 s (the bolide pressed the inner corner); with the 2×2 corner open it banked in 12 s. The rule
  works as D-300 meant (width matters, also at turns); the bot must build roads as a player learns to.
- `bolidrun` carves turns as full 2×2 squares and, held taut 3 s, carves the cell the bolide presses on. Q-062 stays
  leaning no (carving freed it; no drop key needed).
- Rejected: the bolide following the core's trail (it would round any corner the core can: the width rule gone);
  corner sliding / assist for the bolide (same); a wider 3-cell road rule (2 is what D-300 tuned).

## D-313 — S-92c: `BOLIDE_PAY` ÷ 5 (Veil 6 ◆ + 1 ▲, Deep 9 ◆ + 2 ▲); the gate passes, M25 ✅ (Build 258)
- `tools/bolidrun.mjs` (mid build, hunters on, 32 seeds × 20 min): a road home by A* over 2×2 blocks (every turn a full
  square, D-311), the core leads 4 blocks ahead and digs the road; snagged 3 s (taut or short of it) it carves the cell
  the bolide presses on. A Veil trip, road and all, is ~12 s: at 30 + 6 it paid 6.3× / 5.6× the mine route's worth a
  minute (Drift / Surge), a farm. At 6 + 1 / 9 + 2: 1.27 / 1.08 (band 0.8–1.5), Surge ÷ Drift 0.955 (interval
  0.89–1.00), 47 / 44 banked, 0 misses. Deep keeps ≈ 1.7× Veil (its road is ~1.7× as long).
- Rejected: `BOLIDE_DRAG` first (the tune order puts pay first, and drag alone cannot take ~5× off a 12 s trip);
  counting only latched time (the walk and the road are the trip's cost); a held rule only when taut (a bolide snagged
  short of taut never pulls the line and stalled a run for good).

## D-312 — M26 is Temper: Kiln veins the beam cuts only while the core runs hot (Design 257, `07-Build-Specs-35.md`) → v1.21
- Picked now so Builds 259–261 have specs; it starts after S-92c closes M25 (D-181). Replaces: Kiln heat as a brake
  only; it becomes a key too, and the 256 rings' outer band (left out of M23–M25, Q-060 / Q-061) gets a loop.
- Pillars: 1 (neon cells, no object), 2 (heat is the same in both modes; one rule), 3 (a small system on systems the
  game has: heat, vents, Heat Sinks), 4 (find → heat → cut in the window → paid once; no layer), 5 (intent: aim at the
  vein; realized: the heat state decides whether the beam bites, and overheat ends the window).
- Numbers start at: 6 veins of 4–6 cells, key at heat 0.5, hp 2.4, pay 24 ⬟ + 20 ◆ once (finite: Q-028 holds).
- Rejected: renewable Calx from veins (Q-028); a Shoal twin now (one loop at a time, Q-064); temper on 160 worlds
  (no Kiln; a grow opens it, D-302); heat that damages (heat never hurts, D-130); a vein timer like the Chord (the heat
  is the clock); a crafted heater (a new item when vents and Kiln rock already heat); a new creature (D-152).

## D-314 — Audit 259: Anomalies may overlap a bolide pocket (bounded by a check); a placement rule is a check, not prose
- Measured: 23 of 1 600 bolide 3×3s (200 seeds × both sizes) hold an Anomaly site. An Anomaly is an entity: once the
  pocket is carved it is a buff found there; no wrong pay. Kept, as D-303's seep case, with a check (≤ 3 % of pockets).
- B-142: `bolidrun` tows whichever bolide is latched (latent; gate numbers unchanged).
- Workflow (D-138): D-303 put "the next placement test lists Anomalies" in prose, and S-92a missed it. A rule for a
  future site now goes in as a shared helper or check in the same PR (as CLAUDE.md's "broken twice gets a check",
  applied at once to placement). Audit 250's watch closed (carried twice, quiet).
- Rejected: adding Anomalies to `bolideTaken` (moves sites; needs a save step for a ~1 % look); dropping a bolide
  whose 3×3 holds one; resetting `bolides.taut` on unlatch (no effect: read only while towing, a relatch starts slack).

## D-316 — S-94b split; S-94b1 the in-play reads as built (Build 261)
- S-94b is two slices (D-139): **b1** the in-play reads (cross-hatch, lit outline, the arc's key ticks, the dull spark),
  **b2** map glyph + legend, Guide card, sound. b1 alone tells the player when the vein will cut.
- `TEMPER_EDGE` clears ΔE 39 under normal vision, but only 13 vs the Kiln rock edge under protanopia (22 vs dense under
  tritanopia), so a temper cell gets a diagonal cross-hatch (as the spec allows) and `colours.cjs` checks it apart by shape
  (`hatch` vs `plain`: pass 2 draws no glyph on rock / dense, proven from the draw code). The edge colour stays.
- The arc's ticks sit where the arc's two ends reach at heat 0.5 (3 and 9 o'clock: it grows both ways from the bottom), and
  show near a seen vein even below `KILN_ARC_FROM` (the target is visible before the arc). "Seen" = any cell explored.
- The cold spark reuses `LOCK_SPARK` grey: one look for "the beam lands, does nothing" (a quenched lock is the same read).
- Rejected: a new edge hue (none clears the Kiln edges, Calx and the bolide under all four visions); a tick at one fixed
  angle (the arc grows both ways, a single tick would mark 0.25 or 0.75); lit at any distance (the whole Kiln would blink).
 — S-94a Temper as built: a cold hit still heats, the key is the core's heat for any beam (Build 260)
- A beam on cold temper counts as Kiln rock for heat (spec: "counts as Kiln rock"), so a vein can be opened on itself:
  ~4 s of beam from cold, then ~4 s of window. Kiln rock beside it does the same; S-94c measures whether that is a wall.
- `hitMul` reads `game.heat` for every hit (the Echo's too): one rule, no Echo-only heat. Vein cells only in generated
  Kiln ROCK / DENSE (never eat Calx); a vent ≥ 3 cells (Chebyshev) from every cell. Bolides need no entry in
  `temperTaken` (Veil / Deep ≤ 76 cells out, veins ≥ 107); the test checks them anyway (D-314).
- The toast ("Temper broken +24 ⬟ +20 ◆") ships now, not in S-94b, so the slice reads end to end (D-139).
- Rejected: no heat from a cold hit (a vein beside no rock would need a detour to key); a per-site `temper` stream for the
  tries plus another for the shape (one stream a site, as bolides, already keeps sites independent); ore cells in a vein.

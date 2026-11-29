# 06 — Decisions log, part 36

Continues `06-Decisions-35.md` (part 35 neared the 8 KB cap at D-235; same rules: supersede, never edit; list rejected
alternatives). D-236 on.

### D-236 — Q-049 + Q-046: the hunter gate run reads 16 seeds; 'alt' ships with a Drift take of 34 (Design 193)
- Measured `huntrun --no-echo --decoy --feint` at 16 seeds (seeds 1–8 are the gate's). Today's 'live': cost FAIL (pooled
  Drift / Surge 0.628), decoy ok, feint n/a. 'alt': cost 0.788 FAIL, decoy saving ratio 0.766 FAIL, **feint bound ok**
  (Drift 87.6 % vs Tracer 85.3 %, Surge 90.4 vs 92.3), Deep Surge floor +0.4 % ok. So D-231's 8-seed Drift kill FAIL
  (90.5 vs 83.7) and today's 8-seed cost PASS are both seed luck: at these margins 8 seeds call either way.
- `TRACER_TAKE` probe ('alt', 16 seeds, uncommitted): 34 → cost 0.908 ok, floor + ceiling ok, feint ok, decoy ratio
  0.603 FAIL; 38 / 42 → Kiln Drift ceiling FAIL. The decoy gap is Surge's: saving 93.9 % with Feints in (56.4 % without),
  Surge Shoal cost 19.1 % → 1.2 % with Decoys. Likely cause: a lured Feint never dashes (S-78a), so a Decoy makes the
  Surge-dangerous hunter a sitting target.
- **Q-046 settled: 16.** The D-206 / D-218 / D-234 run (`tracer.cjs`, `gates.cjs`) moves to 16 seeds; the reach run
  stays 8 (94 % vs 80 %: wide margin). 4–6 min on a spare core (measured with 3 runs side by side), prestarted: inside smoke's ~500 s wall time.
- **Q-049 settled:** none of its three options alone. S-78b2b ships together: slot 'alt' default, the 16-seed gate run,
  `TRACER_TAKE` 34, and a **lured Feint keeps reading the beam** (it circles the Decoy but still tells and dashes; supersedes
  S-78a's "a lured Feint does not dash"). Out of bounds at 16 seeds: tune `DECOY_HOLD_S` 3–5 in the slice; still out →
  ship nothing gameplay, log the sweep, Design 197 re-decides. Never merge red.
- Rejected: a pooled-over-rings floor (weakens a check), 'alt' from the Shoal out only (8 seeds: Drift kill bound FAIL
  91.9 vs 84.5; and D-225: a 160 world would never meet a Feint), a Surge Feint touch raise (the floor was not the binding
  fail at 16 seeds), picking 8 other seeds (overfits), keeping 8 with 'live' (the Feint stays unseen: B-117).

### D-237 — M20 = the Weave: a beam mode that lays short-lived rock (Design 193; `07-Build-Specs-24.md`)
- Why: M17–M19 made hunters follow, flank and read the beam, and every counter they ask for (a 1-wide tunnel pins a
  Feint, a cut route starves a field) is a shape in the rock; the only rock verb removes it. Serves "the world is the toy"
  (a second verb on the same grid), "Drift and Surge are equals" (one rule; Drift seals a thief's route, Surge builds a
  choke), "intent vs realized" (intent cell vs a lay the rules allow) and closes a loop: carried Shards → cells.
- Layer: Research (a new *kind*: a beam mode, ● 45). Nothing else lays rock. Woven cells are unsaved and live 45 s,
  ≤ 24 at once, never in the Nexus ring: no permanent fortress, no save format change.
- Slices S-79a…d (one PR each; M20 → v1.15). Replaces nothing (`01` rule): deepens the hunter milestones' counters.
- Rejected: a Nexus-mouth camper / retreating pack (D-224, still Surge-only in effect), a fourth hunter (a longer list,
  not a deeper one), permanent placed rock (a sealed base makes hunters moot), a Crafting wall item (a chore per cell),
  a renewable Drift income milestone (the Lens' rifts already renew ore in both modes, D-175).

### D-238 — Audit 194: no ⟂ name label in short landscape; the Feint `side()` / edge watch closed on numbers
- At 568 × 320 touch, ◇ ❖ wrap into a row under ⟂, so D-235's 1 s name below ⟂ covered them (`hudzone.cjs` checked the
  label at 390 × 844 only). At `max-height: 480px` the label is hidden; the 1.2 s toast (top-left there) already names
  the mode. `hudzone.cjs` now checks the label at every touch viewport (fails on v1.14.134 at 568 × 320).
- Audit 184's watch, measured (uncommitted probe, `huntrun --no-echo --feint --slot=alt`, 8 seeds, 3 rings × 2 modes):
  0 Feints gave up off the field, after a dash or otherwise; diagonal dashes ended under half their length in 33 of 145,
  axis ones in 32 of 63. Neither costs the read; closed (D-144).
- Rejected: the label above ⟂ (the row is at the screen's top), on top of ◇ ❖ (covers live buttons for 1 s), moving
  ◇ ❖ (D-235's row rules, B-034), a z-index raise only (same cover).

### D-239 — Build 195: S-78b2b ships with `DECOY_HOLD_S` 3 (D-236's fallback); a 16-seed Deep run backs the Decoy row check
- Measured `huntrun --no-echo --decoy --feint --seeds=16` with the full slice ('alt', `TRACER_TAKE` 34, a lured Feint
  reads): cost 0.908 ok, floor + ceiling ok, feint ok (Drift 85.9 % vs Tracer 86.1 %, Surge 90.4 vs 92.3). Decoy ratio by
  `DECOY_HOLD_S`: 4 → 0.504 FAIL (Surge saving 93.6 %), 5 → 0.706 FAIL, **3 → 0.839 ok** (Drift 62.4 %, Surge 74.4 %).
  A shorter hold lets a lured Feint leave before Surge has beamed it down; it is D-236's 3–5 range, so no new Design call.
- Smoke's "Decoy runs change no other row" check compared the 8-seed reach run's Deep rows with the gate run's; at 16
  seeds it reads a third prestarted run, `huntrun --rings=deep --no-echo --seeds=16` (64 sims, ~1/9 of the gate run).
  The reach verdict stays on 8 seeds (D-236). The feint gate now needs PASS: the 'n/a' way out was for slot 'live'.
- Rejected: hold 5 (FAIL), the reach run moved to 16 (D-236 kept it at 8), dropping the same-row check (weakens a check).
- Margin: 0.839 is 0.039 inside the band; S-79c's Weave report reads the same run, so a drift shows there first.

### D-240 — Build 196: S-79a ships; how the woven cell is drawn, broken and refused
- The Weave ray mines nothing (`dmg` 0, `castWeave` in place of `castBeam`); a hold lays at once, then every 0.25 s.
- Drawn per frame (`drawWoven`, ≤ 24 cells), not in the terrain chunk: the 5 s blink needs it; chunks skip `T.WOVEN`.
  Rock beside a woven cell shows no edge on that side (it meets a solid cell); the lattice reads as the wall.
- `hp` 0.001: any beam hit opens it. `destroy` keeps the cell's `broken` bit (it opens to what was there) and
  `onCellBroken` returns early (no yield, not mined: no feat or stat farm). Bodies: the core, Echo, every beam foe but
  bolts, pickups. Sites refused: vault and lair boxes (locks are vaults), Spire footprints, downed lairs too.
- Colour: `WEAVE_RGB` 235,255,255 (ΔE ≥ 25 vs all 10 ring edges in 4 visions; cyan tints fail on Veil's edge); Shard
  cyan glow under it. Hint once per hold, toast text in `WEAVE_REFUSAL`.
- Rejected: painting woven cells into the chunk (a repaint per blink), a timed fade instead of a blink (reads as
  already open), refusing only open lairs (a lair cell is a boss cell whether up or down: simpler rule).

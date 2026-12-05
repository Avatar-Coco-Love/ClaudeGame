# 06 — Decisions log, part 56

Continues `06-Decisions-55.md` (part 55 near 7 KB after D-365; same rules: supersede, never edit; list rejected
alternatives). D-366 on.

## D-366 — S-99c as built: the `knotrun` gate, the pay cut to fit it, d2 a reported row (Build 301)
- `tools/knotrun.mjs`: a mid-build core (hook route, knots on, hunters / Glitches / weather on) starts on a Relay pad in
  the Veil or the Deep and mines that ring's ore. 32 seeds cover both rings × both sizes (seed k: size by bit 0, ring by
  bit 1), not 4 × 32 runs. A seen knot within 30 cells is cut as the Design 297 probe: a lane to a cell next to the
  plan's ring, then each ring cell beamed from the one before it. Knot worth = held gain over knot time (pay + moat ore,
  D-328). A run whose ring has no reachable ore left ends there (surgebot's rule; a per-frame re-search cost minutes).
- Measured at 8◆+1▲ / 10◆+2▲: d1 knot ÷ mine 1.93 Drift / 1.62 Surge (the moat's own ore alone is ~0.75×; cuts take
  ~4.6 s, the spec expected the low side). `KNOT_PAY` first (the tune order): Veil 2◆+1▲ (worth 5), Deep 3◆+2▲ (9).
  d1 now 1.23 / 1.04, Surge ÷ Drift 0.96 (0.86–1.07), shatter 2.2 %, cut median 4.6 s: PASS.
- d2 (16 cells for the same pay) reads 0.59 / 0.69 of the mine at any pay that keeps d1 in band (d2 ≈ ½ d1). The tight
  cut is the play the tie marks teach, so the worth bands gate d1; d2 is the second row: worth and Surge ÷ Drift (1.29)
  reported, shatter (0.5 %) and cut median (11.2 s) gated.
- Rejected: one pay that splits the two plans (d1 > 1.5 or d2 < 0.8 either way); raising `KNOT_HP` (the knot is never
  cut, so it moves nothing); a pay by moat size (Q-069 stays cut, D-356); 128 runs for 2 sizes × 2 rings (smoke time).

# 09 — Implementation Log, part 32

Continues `09-Implementation-Log-31.md` (at the 8 KB cap). Newest last.

## Session 227 — Design: M21 play-test; the Ripple fight at any beam (v1.15.168, D-275)
- Probe (scratch, `Game` headless, 8 seeds × 4 pockets, core 2.5 cells from the Ripple, hunters off). Surge, a bot
  that holds 1–1.5 cells off the surfaced Ripple and beams it: beam 0 kills 0 / 32 (3 lunges, 48 hull); beams 1 / 2 / 3
  / mid kill 32 / 32 in 2.8 / 2.2 / 1.9 / 1.7 s, one lunge. A bot that rams it (0–0.5 cells): 0 / 32 at beams 0–3,
  32 / 32 only at mid (it kills before reaching the centre). Drift, a bot steering at the Ripple with a 0.25 / 0.5 s
  lag: 32 / 32 tags at thrust 0 and 3, median 2.2–2.9 s.
- **B-134** (open, S-87c2): a surfaced Ripple whose centre is on the core is never hit: `beam.js` `rayT` keeps the
  B-123 nose hit for hunters only; the trace showed hp stuck at 0.48 with the beam on, d 0.0 cells, until it dove.
- Scratch copy with the B-134 condition + hp kept across dives: Surge 32 / 32 at every beam and stance (beam 0:
  2 surfacings, median 8.6 s, 32 hull). Reverted; S-87c2 builds it (D-275). Gel beam range at range 0: 1.8 cells.
- Screenshot pair 390×844 (bead 5 vs 6 px, `GEL_SHOT`, viewed): at 5 px the hexagon reads as a dot next to the round
  Ripple rings; 6 px reads as a hexagon. A bead under the zone toast is hidden for its 2 s (fine: toasts fade).
- Docs: `07-Build-Specs-29.md` (S-87c2, S-87d rewritten: bot stances, mid build, deaths rule); Q-057 closed no;
  `05` entries v1.14.141–150 moved word for word to `archive/changelog-v1.14.141-v1.14.150.md` (cap).

# 09 — Implementation Log, part 31

Continues `09-Implementation-Log-30.md` (near the 8 KB cap). Newest last.

## Session 221 — Build: S-86 the far rings' Surge price; the band gates at 32 seeds (v1.15.162, D-269)
- `huntstat.mjs` `bandInterval`: bootstrap over seeds (4000 draws, fixed salt) of the pooled Drift / Surge; `huntrun`
  prints it beside the ratio. Main at 32 seeds: 0.653, interval 0.47–0.88, 12.6 % of draws in band (D-265 read 0.48–0.91).
- Knobs (scratch copies, `--no-echo --seeds=32`, all rings; Drift / Surge, interval):
  take +6 / step 0.900 (0.70–1.16) PASS, but its 16-seed Decoy saving Drift / Surge 0.610 FAIL; take +12 1.064, Kiln
  Drift 21.3 % > 18 % ceiling FAIL; damage −2 0.785 (0.58–1.02) FAIL; **damage −4** 0.968 (0.71–1.30), floor (worst
  Deep Surge −0.5 %, −2 SE −2.8 %), ceiling, power (7.8 / 8.0 % vs 2.9 / 2.6 %) and reach (87 %) ok; 16 seeds: Decoy
  1.206 PASS, Feint PASS (its 16-seed band reads 1.289, no longer the gate). Kiln Surge 24.9 → 13.6 %, Shoal 11.3 → 10.0 %.
- First tries read the hunter's spawn cell's ring: Deep Drift moved (4.2 → 2.2 % with take +6), spawns past the
  Deep / Shoal line. Now the core's ring at spawn (as the tier), Deep rows unchanged.
- Smoke: the cost check reads a new 32-seed all-ring run (~3–4 min on a spare core); smoke total 932 s (938 before),
  so the 16-seed Deep run stays. New `tracer.cjs` checks: `bandInterval` on fixed inputs + the line; Shoal / Kiln −4 / −8
  for a Tracer and a Pincer lead. Both fail on v1.15.161 (no export, no `far`).
- Noted: a first smoke run had 2 browser FAILs (S-38 cache name, S-29) from bumping `VERSION` while it ran; re-run clean.

## Session 222 — Design: Surge play-test in the Shoal / Kiln; M21 the Gel specced (v1.15.163, D-270)
- Play-test (Playwright, `?dev`, max build, Surge, 20 s a ring, beam swept but not aimed at foes, a Tracer + Pincer pair
  called; screenshot viewed): Kiln hull 280 → 21. By source: Glitches 160, hunters 91 (contacts 18 / 19, as D-269's
  Kiln −8), Spitter 8. So after S-86 the Kiln's Surge price sits mostly in tier-3 Glitches, which a player answers by
  aiming (Q-029 stays leaning no). Shoal: 0 damage; the dev room was sealed, so neither hunter found a field cell to
  spawn on (expected: `spawnTracer` needs a reachable cell 16–24 steps out; not a bug).
- Q-051 closed (D-270): M21 is the Gel, S-87a…d in `07-…-28`. Probe (scratch, `vaultSites` + `chooseSpires`): 4 pockets
  at d 54–76, ≥ 12 cells from every vault / Spire centre and 10 inside the edge, fit in all 128 worlds (64 seeds × 2 sizes).
- Supply read for the header rule: beads ≤ 2 ▲/min with all 4 pockets farmed vs ~2 ▲/min from a parked kill farm
  (Q-007, D-018); S-87d's gelrun measures the real rate per mode. Q-057 (Ripple on Scanner / Chart) opened.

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

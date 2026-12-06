# 09 — Implementation Log, part 41

Continues `09-Implementation-Log-40.md` (part 40 at 7.0 KB after session 316). Newest last.

## Session 317 — Design: the Ledger play-tested, M31 the Seam planned (v1.24.258, D-383 / D-384)
- Play-test (Playwright, real taps, 390×844 and 320×568 Large): a cycle-2 Knotted save (one Knotted 15m 00s, one
  Plain 8m 20s finish) → Continue → 1.5 s of play → every Spire lit → ending card ("Leaning Knotted", "Best Knotted
  12m 40s", "Best of 3 cycles 8m 20s", no scroll) → its New Cycle → chooser ("Best 12m 40s" / "Not finished yet" /
  Plain "Best 8m 20s") → picked Heavy / Resonant → cycle 3 world → reload → title line → Cycles sheet (rows 2, 1, 0
  right). No page errors, no bugs. Shots viewed: ending 320, chooser 390, Cycles 320.
- Observed: in the Heavy world the title line reads "Cycle 3 · Heavy · best 8m 20s", a Plain run's time read as
  Heavy's → S-101d (D-383). "Best Knotted" equal to this run's time when it is the best: kept.
- Probe (node, 16 seeds × 160 / 256, plain and Knotted): free 3×11 rock windows 14 apart after all sites: Veil ≥ 8,
  Deep ≥ 17 (160), Shoal ≥ 3 (160) / 30 (256): 3 seams a Veil / Deep ring, 6 under a leaning, fit.
- Planned M31 the Seam (D-383): S-101d + S-102a…d in new `07-…-45`, order + v1.25 at d (D-384), Q-073 (partial
  pay: leaning no). New `06-…-59`, `09-…-41` (parts 58 / 40 near the cap). Next: Build 318, S-101d.

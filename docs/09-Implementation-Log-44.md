# 09 — Implementation Log, part 44

Continues `09-Implementation-Log-43.md` (part 43 at 7.6 KB after session 341). Newest last.

## Session 342 — Design: Grained play-test; M34 the Hallmark specced (v1.27.283, D-418 / D-419)
- Play-test (Playwright, touch): a Grained 256 world (seed 4242, cycle 1) at 390 × 844 Drift and 360 × 640 Surge.
  Title line "Cycle 1 · Grained · first Grained run"; 12 seams (6 Veil + 6 Deep), nearest two 10.8 cells apart: both on
  one phone screen, distinct and readable. A seam cut end to end in grain paid; a mid cut on another snapped; map
  legend "Leaning: Grained", copper marks only for live seen seams. No page errors either mode. No bug.
- Observed: the ring toast ("Entering the Veil") sits just under the core at 360 × 640 for its few seconds; it moves
  with nothing and hides no seam cell in these shots, so no change.
- Next milestone (D-418): M34 the Hallmark, depth for leanings + Ledger: every site of a leaning's doubled family spent
  well; one snap / shatter / silence loses it. Counts at doubled numbers: knots 16, chords 24, seams 12, seeps 12,
  bolides 8 (a Veil tow ~12 s, D-313), so "all of them" looks reachable; S-105d measures it and the fallback is the
  Plain count, not a looser bound (D-419). Specs S-105a…d in `07-…-50`. Q-073 settled (D-419), Q-078 opened.

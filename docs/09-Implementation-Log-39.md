# 09 — Implementation Log, part 39

Continues `09-Implementation-Log-38.md` (part 38 at 7.5 KB after session 297). Newest last.

## Session 298 — Build: S-99b2 tie marks and a quiet graze (v1.21.239, D-363; fixes B-152 / B-153)
- `knotview.js`: `knotTies` (the still-solid cells of the more-cut d1 / d2 ring once ≥ `KNOT_TIE_SHARE` 0.5 of it is
  open; woven counts open; cached on the site as `s.ties`, cleared by `knotBreak` within `KNOT_NEAR`) draws inset
  ivory squares; the S-99b1 islet outline and `KNOT_LINE_MAX` are gone. `knotHit` takes dt: the tick and hint need
  ≥ `KNOT_WARN_S` 0.08 s of straight hits (a frame without one resets; arcs hitting twice a frame count once).
- `knotview.cjs`: ties (d1 3 / 4 of 8, woven, d2 8 of 16, unseen, freed), graze vs hold, and a real-beam d1 probe on
  8 seeds (Drift + Surge, 2 frames past each break): 0 ticks, no hint, all freed. All three fail on v1.21.238 (the
  probe ticked once on every seed); b1's tick / hint checks now hold the beam. Browser: a d2 moat cut to one tie
  draws 1 tie mark.
- Observed (1280×720 screenshot): the tie square reads on the Veil rock beside the knot's loop, distinct from the
  cell edges. No new bugs.

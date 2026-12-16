# 06 — Decisions log, part 66

Continues `06-Decisions-65.md` (part 65 at 7.9 KB after D-437; same rules: supersede, never edit; list rejected
alternatives). D-438 on.

## D-438 — the Antipode's mirrored beam: grace ticks, Pulse answered once, Weave not mirrored (Build 360, S-107b)
- Your held beam (Focus, Wide, Arc) is cast back from its intent point I along the opposite direction, your reach (the
  centre ray only), stopped by the first solid cell; I in rock (pinned) buries it at length 0. The line is drawn from
  the first frame (dashed tell), solid once held ANTI_LAG 0.3 s. Drift draws it and never hurts; a mode switch changes
  only that.
- The hurt is ANTI_BEAM_DPS 8 per s as ticks of 8 × HURT_INVULN_S (4 hp) through `hurtPlayer`, one per hurt grace,
  no knockback (a beam, not a blow). Measured: 24 hp over 3 s held unpinned; first hurt at 0.317 s.
- Pulse: the line shows while charging (never live); each burst gets one return shot of ANTI_SHOT_DMG 4 at once. Weave
  is not mirrored (it lays rock, it fires nothing; on I it is the counter). The touch stays shove + heat in both forms
  (`07-…-52` cut list: the return beam is the one hurt).
- Rejected: a drain every frame ignoring the grace (a hit sound and shake per frame; stacks with other hurts); mirroring
  every Wide ray (three return lines for one beam: hard to read, triples the hurt); a lagged Pulse shot (the charge is
  already the tell).

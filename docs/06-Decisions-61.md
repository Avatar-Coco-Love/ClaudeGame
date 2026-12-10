# 06 — Decisions log, part 61

Continues `06-Decisions-60.md` (part 60 at 7.8 KB after D-397; same rules: supersede, never edit; list rejected
alternatives). D-398 on.

## D-398 — S-103b built: the Triad's Surge form (Build 327)
- As specced (`07-…-48`): Surge Heart steps downhill every TRIAD_STEP_S × 0.85, never into the core's cell; a linked
  tether over the core hits TRIAD_TETHER_DMG 10 + knockback once per 1.5 s and flashes its last 0.4 s; an unlinked Node
  fires an ember every TRIAD_EMBER_S 3 s (first shots 3 / 4 / 5 s) at a core in sight ≤ BOSS_EMBER_R. The mode is read
  each step / frame, so a switch flips the form and resets nothing. `bossrun` counts `triad.js` deaths as boss.
- Choices: the ember clock holds ≥ 0.4 s while a Node is linked or blind (the Crucible's rule), so a Node that opens
  never shoots at once; a Node over rock has no line (the raycast counts its own cell), so it cannot fire; a tether
  during the hurt grace (HURT_INVULN_S) does not spend its cooldown.
- Rejected: a tether hit through the grace (two hurts stacked in 0.5 s with a flare or a bolt); resetting the ember
  clock on every link (in a tunnel the triangle relinks often: Nodes would never fire); embers from Nodes over rock
  (shots out of a wall read as unfair, and the beam cannot answer them).

## D-399 — Owner-directed run: S-103b → c1 → c2 → d back to back; Design / Audit wait for M32 (Build 327)
- The owner directed the Triad slices to ship one after another: Build 327 (S-103b, though `02` had Design 327 due),
  then S-103c1, S-103c2, S-103d as Build sessions whatever the counter says. The rotation's Design and Audit sessions
  are deferred until M32 ships; the first session after M32 is the Audit (archive, sweep, D-xxx check, workflow review).
- Design 327's play-test was done inside this Build (Drift form at 390 × 844, one shot viewed, `09`).
- Rejected: keep the rotation (a Design between b and c1 would only re-read specs already refined by the owner's
  feedback, D-396); skip the Audit after M32 (four builds in a row add debt the Audit must catch).

## D-400 — The boss read: one "engaged" rule, a banner placed by the HUD's free room, a beating music layer (Build 328)
- Engaged (banner + music, both modes alike): a live Crucible / Gyre within BOSS_WAKE_R cells, or the risen Triad within
  TRIAD_ENGAGE_R (20) cells of its Heart. One bar: plates + core by hp (8 × 16 + 40), Nodes + Heart by hp (3 × 12 + 90).
- Banner (`bossbar.js`): top centre where free, else the first band down clear of every HUD box and the aim zone (390 ×
  844: beside / under the bank card; 320 × 568: low left, the only room). `hudzone.cjs` checks it in all 15 viewports.
- Music: a held pulse in the boss ring's key (root + a fifth, beating 1.25 Hz), in 0.8 s, out 1.6 s, held -46 dBFS (the
  rumble's level, 10 dB under the sting). Outline: a pale line in a BOSS_RGB halo (Kiln orange vs its rock edge ΔE 21).
- Rejected: fixed CSS per layout (15 viewports, Large text, card heights vary); a banner in the card; the boss's orange
  as the outline line (fails colours.cjs); a sub-bass octave (46 Hz is silent on phones); Triad-only reads (D-396).

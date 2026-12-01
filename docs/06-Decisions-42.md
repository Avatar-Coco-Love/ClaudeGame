# 06 — Decisions log, part 42

Continues `06-Decisions-41.md` (part 41 neared the 8 KB cap at D-273; same rules: supersede, never edit; list rejected
alternatives). D-274 on.

## D-274 — S-87c as built: the Ripple moves cell to cell, one reward for kill or tag (Build 226)
- `ripple.js`: one Ripple a stamped pocket (starts at the cell nearest the site centre, seed-only). It moves along a BFS
  route over 4-neighbour gel cells of its own pocket, starting from the cell under it, so every segment stays in two
  adjacent gel cells: it can never leave the gel (600 s × 8 seeds × 4 checked). A lunge stops at the gel's edge.
- Unspecified numbers, chosen here (config): Drift flee `RIPPLE_FLEE` 150 px/s, the "far side" = the pocket cell
  farthest from the core; the re-arm wait after a dive `RIPPLE_COOL_S` 4 s in both modes; body `RIPPLE_R` 9 px.
- Surfaced in Surge only, it joins `beamFoes` (beam, Arc, Echo Defend); `ward.js` skips `f.ripple`. A mode switch or a
  death sends every live Ripple under (cooling). The Ending pauses them. Rings and the surfaced lens draw over the dark.
- Tell cue `audio.rippleTell()`: no hunter cue exists to compare with, so it is held to the vent tell's ceiling
  (peak ≤ -28 dBFS, < 1 % > 2 kHz, loud ≤ 0.5 s). Save format 32: `gel` entries `[count, timer, rippleBack]`; upgrade: 0.
- Rejected: free-floating movement with a gel test per step (it can slide along a concave edge and stall), saving the
  Ripple's position (it is seed-placed and wanders; only the back timer matters), a Ward hitting it (spec: it is under).

## D-275 — Design 227: the Surge face opens at any beam (B-134 fix, wounds last), beads 6 px, the gate bot defined; Q-057 closed
- Play-test probe (8 seeds × 4 pockets): Surge killed 0 / 32 at beam 0 and 0 / 32 at beams 1–3 when the core sat on the
  surfaced Ripple (B-134: `rayT` hits only hunters on the core); Drift tagged 32 / 32 at thrust 0 with a 0.5 s lag. With
  both fixes in a scratch copy: Surge 32 / 32 at every beam (beam 0: 2 surfacings, 8.6 s, 32 hull; beam ≥ 1: 1 lunge).
- S-87c2 (`07-Build-Specs-29.md`): on-core Ripple hit at the nose; hp kept across dives (reset on its return / load);
  `GEL_BEAD_PX` 6 (5 read as a dot beside the round rings in a 390×844 pair). S-87d's bot and gate are written out there.
- Q-057 closed **no**: the Drift bot found and tagged every Ripple by its rings; a Scanner / Chart mark is cut.
- Rejected: `RIPPLE_HP` 5 → 3.5 (beam 0 kills in 2.2 of 2.5 s, no room for aim; changes every build's fight), a longer
  `RIPPLE_UP_S` (a beam-0 core still takes the same lunge count; longer Surge window only), a beam-level floor to fight
  (a hidden rule), leaving beam 0 out (Drift's face has no build floor, so Surge's must not either: pillar 3).

## D-276 — Build 228: S-87c2 as specified; a wound also survives a death or a mode switch
- `rayT` (beam.js): `e.ripple || hunter` gets the nose hit for a centre on the core (B-134 fixed). The lunge / flee
  end no longer sets `RIPPLE_HP`; only `makeRipples` (new game, load) and the return after `RIPPLE_BACK_S` do.
- A core death or a mode switch (`resetRipples`) dives the Ripple but keeps its hp: the wound is the Ripple's state,
  not the fight's, and Drift ignores hp (a tag pays the same). `GEL_BEAD_PX` 6.
- Rejected: reset hp on a core death (a weak core that dies mid-fight would start over, the exact wall S-87c2 removes);
  save hp (spec: unsaved; a load is a clean slate like the return).

## D-277 — Audit 229: a Ripple at hp 0 pays on a reset; a kept value is tested at its edge through every reset
- B-135: `resetRipples` (a core death, a mode switch) pays the kill for a Ripple already at hp 0 (the beam or the
  Echo killed it this frame before its own pass) instead of diving it. Supersedes D-276's "keeps its hp" for hp ≤ 0
  only; a wounded Ripple (hp > 0) still dives and keeps its wound.
- Rule (workflow review): when a value now survives a reset (S-87c2's wound), a test drives the reset with the value
  at its edge (hp 0, an empty hold, a full bar), not only mid-range.
- Rejected: pay on its next Surge pass, any state (a dead Ripple would still lunge and hurt first in a later
  surfacing); reset hp to full at hp 0 (the earned kill lost: the wall S-87c2 removed); drop the Echo shot after
  `updateRipples` (the order is shared by every creature; the gap is the reset, not the order).

## D-278 — S-87d as built: the Gel gate passes at 32 seeds, M21 closes → v1.16 (Build 230)
- `tools/gelrun.mjs` (runBot route `hook`: the caller's `brain(api)` steps with the driver's parts; the Surge retreat
  stays the bot's). Mid build, hunters / Glitches / weather on, Anomalies off. A Ripple not taken 40 s into a visit is
  left 90 s. ▲ from gel = beads touched + 3 a take. Interval: `bandInterval` with on = 1, off = 1 + ▲ a seed (its pooled
  cost is then Σ ▲ / n, so the ratio is Drift / Surge).
- 32 seeds × 15 min: Drift 9.35 / Surge 9.17 ▲/min, ratio 1.019 (interval 1.01–1.03); Ripple taken 90 % / 89 % of
  visits; deaths in gel 0 / 0; crossing × 2.62 the open time. No knob moved. Smoke reads it on a spare core
  (`gates.cjs`, ~3 min, `ripple.cjs`). Deaths rule: neither mode's > 2 × the other's; both ≤ 1 passes (noise).
- `--start` (report): 1.196, taken 41 % / 35 %, Surge 105 deaths in gel: beam 0 pays less in Surge; Design weighs it.
- Nothing is specced after M21 (no Debt open): session 231 runs as a Design pass (pick M22, spec it), not an empty Build.
- Rejected: a cached report (the run fits a spare core); gating the start row (the spec gates the mid build); a
  copy of the driver in gelrun (two bots drift apart).

## D-279 — Design 231: `gelrun --start` stays a report; the start build's gap is the build, not the mode
- 8 seeds × 15 min at the start build: Drift / Surge gel ▲ 1.159 (interval 1.03–1.32, in band); Ripple taken 41 % /
  37 %: both modes miss it at beam 0 / thrust 0, so the take rate measures the build. Surge deaths 54, 27 of them in
  gel: a start build dies as often in the open Deep as in a pocket, the Deep's price for going early. Mid stays gated.
- Rejected: gating the start row (it would tune the Gel for a core the rings already tell to go home); a softer Ripple
  at low beam (S-87c2's kept wound already lets beam 0 win).

## D-280 — M22 is the Geode: ore you grow in rock you choose (Design 231, `07-Build-Specs-30.md`) → v1.17
- Pillars: 2 (a renewable near-home income in both modes, Q-007's open part), 3 (you carve the alcove it grows into),
  4 (craft → place → wait → mine → bank closes). Replaces nothing; Crafting's 6th item, the only one that pays.
- Lesson from M20 (D-264): a tool that pays nothing gates on a bot's saving, which measures the bot. M22 pays, so its
  gate is income parity plus a share cap (≤ 20 %: a supplement, not a farm). Slices S-88a / b / c.
- Rejected: mirror cells that bend the beam (a toy with no pay: M20's gate problem again); fault lines that break in a
  chain (overlaps brittle glass, which chose no chains, D-128); a late-world probe as the milestone (a measure, not a
  system; S-88c measures); first-time labels (Guide: only if asked); renewable biome ore (Q-028 leaning no).

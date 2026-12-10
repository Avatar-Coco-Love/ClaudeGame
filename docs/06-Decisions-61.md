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

## D-401 — S-103c2 built: the Triad's own reads (Build 329)
- Look in `triadview.js` (triad.js keeps the rules). Severed stubs run 0.6–1.2 cells from each Node toward the rock,
  never past halfway, dashed (a dashed line never hurts, D-398): in a 1-cell tunnel the Nodes sit in rock, so a stub
  only "to the rock" had length 0. Shield = fill + a pale ring; the knit arc shows only the next Node back while bare.
- Sounds: a snap per `link()` that loses a link (rock or a fallen Node; ≤ 1 / 0.25 s), a re-knit, the rise tell with
  the sting, the break (replaces the cache chord). The Heart-bare tone is a music drone (`held`, the rumble's shape,
  MUSIC_HEART), so Music / Mute apply. All under the sting; the tone at the rumble's ceiling (numbers in `09`).
- Map: a filled hexagon + 3 satellite dots in TRIAD_HUE (the Spire's hollow violet hexagon and the bolide's outlined one
  differ by shape). Legend: 24 kinds still fit (Large 320 ≤ 6 lines). Guide: a "Bosses" heading with the Triad row.
- Rejected: stubs drawn exactly to the rock (invisible in tunnels); the Heart tone as a one-shot loop in audio.js (no
  Music setting, no fade); a Bosses Guide card per boss (the spec names the Triad only; Q-076 owns teaching).

## D-402 — Order after S-103c2: Audit 330, then S-103d at Build 331, then S-102d (refines D-399; Build 329)
- `tests/docs.cjs` (D-235) lets the rotation slip one session only: the Audit due at 329 runs at 330 ("deferred from
  329"), and it sweeps the new Triad / boss-banner code too. S-103d (the gate, M32 ✅ v1.25) follows at Build 331.
- Rejected: S-103d before the Audit (a second slip fails docs.cjs, and D-399 waived the check by words only);
  editing docs.cjs to allow it (weakening a check).

## D-403 — Audit 330: test files run alone through `runStandalone`, gated; two Triad edge fixes (B-159, B-160)
- Debt carried by audits 319 and 324 comes first (D-144): the 26 test files with `browserChecks` but no standalone
  run (node checks only, their own runner, or none) now call `runStandalone` (`args` passes `plantSaveAndReload`, moved
  to `serve.cjs`); `audio.cjs --measure` keeps its JSON print. `docs.cjs` fails a new one (a rule broken twice → check).
- B-159: a homing Triad whose next cell turned solid (woven / re-formed) rebuilds its home field, or rests if none.
- B-160: the Heart-bare tone follows the engaged rule's reach (TRIAD_ENGAGE_R), as the banner and boss layer (D-400).
- Rejected: teleport a blocked Triad home at once (a jump the core may see); converting files "when next touched"
  again (two audits did nothing); gating the tone on `bossRead` in main.js (not node-testable).

## D-404 — Workflow review (audit 330): size an owner-directed run with its splits and due sessions up front
- Seen: the owner asked for 5 boss PRs (S-103a…d + the read); it took 8 (S-103c split into c1 / c2 mid-run when its
  first build met two new modules, and the Audit due at 329 slipped to 330, D-402). No PR failed; the count did.
- Rule: a Design that specs a run splits any slice with more than one new module or more than one new player-facing
  read before the run starts (c1 / c2 would have been specced so), and `02` states the run's total as slices + the
  rotation sessions due inside it, so the owner hears "5 + 1 audit = 6" before the first PR.
- Rejected: let the rotation pause during owner runs (D-402: docs.cjs allows one slip only); bigger PRs to keep the
  count (the 3-PR cap and smoke time favour small ones).


## D-405 — S-103d built: the Triad gate, TRIAD_HEART_HP 90 → 210, TRIAD_SPIN 0.35 → 0.25; M32 ✅ v1.25 (Build 331)
- Bot (`triadbot.mjs`): beam an ember, else an open piece (Drift also one behind rock: the beam cuts to it). Drift
  presses in while all link (it flees to rock). Surge digs a straight 1-cell lane away (tethers cut, Nodes cross its
  line); 8 s without a hit → the lair's far side, a new lane. No retreat (the boss route's rule).
- At 90 / 0.35: 0.60 / 0.53 min (0.90 / 0.77× the Crucible). HP alone (150–220) slowed Drift more (Nodes sit in rock), ratio
  0.66; SPIN 0.25 evens it. 210 / 0.25: Drift 1.17, Surge 1.07 (1.75 / 1.55×), ratio 0.841, deaths 0.
- Rejected: SPIN 0.2 (a Drift run stalls); TRIAD_KNIT_LONG_S 9 (ratio 0.77) or 5 (a 2.9 min run); slower Surge steps
  (pathfinding stall); a bot stepping to see a Node in rock (rock hides it).

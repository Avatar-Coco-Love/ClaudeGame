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

## D-439 — S-107c split c1 (banner + look) / c2 (sounds, map, Guide, ending); the look's rules (Build 361)
- c is six reads in six files; as with the Triad (S-103c1 / c2, D-400 / D-401) it ships in two slices, each usable:
  c1 = the banner (`bossRead`: the risen Antipode within BOSS_WAKE_R of its body, bar = `held` / ANTI_HP, so a shut hit
  never flickers it) + `antiview.js` (the draw moved out of `anti.js`). c2 = sounds, map + legend, Guide row, ending n / 4.
- Open = the two halves of the rhombus parted ANTI_PART 5 px with a white seam (a shape change, not only colour: CVD);
  pinned, the ghost pulses at 7 rad / s and swells 8 %; bored cells: `a.marks`, rim fading over ANTI_MARK_S 2 s (rules
  side, so the rim times out with the game, not the frame rate). The rise: a ring closing in over ANTI_RISE_S.
- Rejected: an open shell drawn only brighter (fails colour-blind reads, D-429); the banner on distance to C (the body
  roams 7 cells, so the bar would stay up while it is out of sight); the whole of c in one PR (six files + audio checks).

## D-440 — the Antipode's pin: ANTI_PIN 0.75 → 0.4 (in S-107c2); one bore per pin kept (Design 362)
- Measured (probe, 8 seeds, top build): a mirror point less than 0.75 cell inside rock left it stopped, shut and not
  boring, its ghost half in the wall, for good: a "mirror is rock" bot stalled after 9 pins. At 0.4 (just over the body
  radius, 0.375 cell) any I in rock with the body stopped pins; the same bot downs it in 46.7 s, never stuck.
- Every pin lasts one bore (1.2 s), ~24–29 pins per down in ~47–50 s: kept (the dance is the fight); d may lengthen it
  with ANTI_BORE_S only if the gate's walk between pins is slow on phones. c2 / d refined in `07-…-53`.
- Rejected: drawing no ghost in the stalemate (hides the rule: its spot *is* rock, yet it is shut); boring while short
  of ANTI_PIN (frees it at once, a pin the player never sees); ANTI_PIN 0 (a body sliding along a face flickers pinned).

## D-441 — S-107c2 as built: the pin fix's check, the map mark, a tighter landscape legend (Build 363)
- Pin check measured: the body stops 0.375 cell off a face, so a mirror 0.5 cell inside rock is 0.88 cell away and
  pinned on the old 0.75 too (the spec's case could not fail). The check uses 0.2 / 0.3 cell inside (gaps 0.58 / 0.68):
  0 / 16 pins on ANTI_PIN 0.75, 16 / 16 on 0.4 (8 seeds).
- Map mark: a gold rhombus in a ring at its body from the rise until undone, no "seen" gate (you rise it by standing
  in its lair); the legend's "Antipode" row follows the mark (D-367 rule: only kinds drawn).
- The 25th kind overflowed landscape at Large text (568 × 320: the second column 334 px tall beside a 280 px map). The
  landscape columns now use row gap 2 px and line-height 1.2 (was 4 px / 1.4): 14 + 11 rows inside 280 px, room for ~3
  more. Portrait unchanged (320 Large still ≤ 6 lines).
- Rejected: a third landscape column (no width beside a 280 px map: 128 px columns); a smaller landscape map (the map is
  the point of the screen); dropping rows for kinds not met (already so in play; the check is the all-kinds worst case).

## D-442 — the Antipode answers only bursts fired while it is up (Audit 364, B-170)
- `mirror` sees a Pulse burst as `beam.flashLine` changing; the Antipode now takes the line as seen when it goes live,
  so a burst from rest or the rise is no shot (D-438's "one shot per burst" means bursts it could see). A state that
  reads an event by a cursor syncs the cursor when it starts reading (a second such bug gets a check, CLAUDE.md).
- Rejected: shot only while `beam.flash > 0` (the flash halves with reduced motion, so the rule would hang on a
  setting); clearing `flashLine` once its fade ends (beam state changed for one reader;
  a burst in the rise's last frames would still be answered).

## D-443 — S-107d: the Antipode's gate, ANTI_HP 240; M36 ✅ v1.30 (Build 365)
- `bossrun.mjs --boss=anti` (`antibot.mjs`, surgebot route `anti`) is the gate, in smoke (`anti.cjs`): 8 seeds, all down,
  Surge / Drift 0.8–1.25, Surge deaths median ≤ 1, ≥ 1 return hit over the Surge runs, median 1.0–1.5× the Crucible's.
- Tuning: ANTI_HP 150 → 240 (first in the spec's order). At 150 it fell in 0.53 / 0.56 min (0.79 / 0.81× the
  Crucible's 0.67 / 0.69); at 220 1.15 / 1.09×; at 240 0.79 / 0.80 min = 1.18 / 1.16×, ratio 0.93, deaths 0, 15 return
  hits, so no `--hold`. Walks between pins: median 0.27 s (gaps > 0.1 s), far under 2 s: ANTI_BORE_S stays.
- The bot's picker narrows the spec's: the mirror must be a cell it bores (a mirror in ore pins it for good: seed 7919
  fell in 18 s on one pin, Q-080) and within the beam's reach (else a pin deep in a bored tunnel stalls the run); it
  settles still on the spot (a drifting core moves I and unpins it, B-171) and steps on when pinned out of reach.
- Rejected: the spec's picker as written (2 / 8 Drift runs down in 15 min); tuning by ANTI_BORE_S or ANTI_K first
  (the walk is short, the spec's order puts HP first); a gate on the probe's teleport (the world as played, D-164).

## D-444 — B-171: the Antipode's pin holds its point (ANTI_HOLD 0.5; Build 366)
- Pinned, its intent stays the pin point while the core's mirror is within ANTI_HOLD (0.5) cell of it and that point is
  still rock; a larger move, the leash, or the bore opening the cell releases it. A settling core (± 2–6 px) gives one
  pin per bore (was 17 toggles in 6 s, 0 bores; `anti.cjs` check, fails on the old code). The rule "pinned only with I
  in rock ≥ ANTI_PIN short" still holds, since I is the held point.
- Rejected: a time grace on unpin (open while I is in open cave breaks that rule and the buried return); smoothing the
  core's position (lags real moves, hides intent vs realized state); a wider ANTI_PIN (B-169's stalemate).

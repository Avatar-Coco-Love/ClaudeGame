# 07 — Build Specs, part 52: M36 the Antipode, the fourth boss (Design 357, D-434 / D-435)

`04-Roadmap-10.md` item 5: a fourth boss, fought in Surge, solved in Drift, same reward. One PR each (D-063), each
usable end to end (D-139). Order: S-107a → b → c → d. New code in `src/anti.js` (+ `antiview.js` in c), numbers in
`config-2.js`, hooks in game / render / spitter one line each (`main.js`, `render.js`, `game.js` sit near 600).

**Design 357 play-test** (v1.29.297, `bossrun.mjs`, 8 seeds, top build, the world as played): Crucible Drift med 0.67
min / Surge 0.69 (ratio 1.055); Gyre 0.69 / 0.66 (0.954); Triad 1.17 / 1.07 (0.841; Node linked share med 0.06, one Surge
run stuck + skipped). **Surge deaths 0 on all 24 boss runs.** Browser shot (`TRIADVIEW_SHOT`, 390 × 844): the Triad's
severed tunnel reads clearly, banner clear of the HUD. Seen: every boss is learnt once, then a ~40–70 s beam; none of
them answers where *you* stand. The fourth boss is about your position.

## The idea: it stands where you are not (one rule, one consequence, one counter)
- **D-437 (Audit 359):** ANTI_K is 2 and the rim re-forms as rock past 3.5 cells at each rise (a doorway kept): stand ~2 cells out.
- **Rule (mirror).** The Antipode (a rhombus in a thin ring, ANTI_RGB pale gold: check `colours.cjs`) wants to stand at
  your mirror point through its centre C: **intent** I = C − ANTI_K × (P − C), P the core, ANTI_K 1.5 (start). It moves
  to I at ANTI_SPEED 150 px/s through open cells only (it never passes rock: it slides along it). A faint ghost of the
  rhombus is drawn at I whenever I ≠ where it stands: intent against realized, on screen.
- **Consequence (pinned = open).** When I lies in solid rock it stops at the wall, **pinned**; while pinned and at least
  ANTI_PIN 0.75 cell short of I, its shell opens and the beam hurts it (hp ANTI_HP 150). Unpinned, a beam does 0.
  In the fresh lair (the Gyre's 9 × 9 room) the pin band is ~3–4 cells from C: stand near a wall, beam across.
- **Counter (it bores).** While pinned it bores one cell toward I every ANTI_BORE_S 1.2 s (rock, dense, woven open with no
  yield; ore, sites and bedrock stop it, so it stays pinned there). Each pin lasts a few bores, then it is free and
  shielded at the end of its own tunnel: move round to a new angle whose mirror is still rock. No cell beyond ANTI_R
  7 cells (Chebyshev) of C is ever bored. Weave lays rock on I: a real tool, both modes.
- **Leash.** The core further than ANTI_R + 2 cells from C: it walks back to C, shell closed. Away > 2 × BOSS_WAKE_R for
  ANTI_RESET_S 20 s: hp whole. Bored cells stay open (terrain is saved as usual; fight state is not, D-158).
- **Two forms (D-158), same reward:** Drift (solved): it never hurts; touching it shoves (HURT_KNOCKBACK) + ANTI_HEAT 0.15.
  Surge (fought, S-107b): your beam is mirrored back at you from its intent point.

## Where and when
- 256 worlds only. It rests under the **Gyre's lair** (ring 3) and rises once the Gyre is down, at the lair centre, when
  the core is within BOSS_WAKE_R (any mode), after an ANTI_RISE_S 2 s tell. The Shoal then holds two bosses like the Kiln
  (Crucible, Triad). No new stamp, no skip list: the room is the Gyre's open lair plus whatever you carved round it.
- The Triad's rise stays "Gyre + Crucible down" (name those two in `triad.js`; never "every boss down").
- Downing the Gyre toasts "Something turns under the Gyre"; weather and rifts don't start while it is awake.

## S-107a — the mirror, the pin, the bore: Drift form end to end (both modes fight it until S-107b)
- `src/anti.js`: `makeAnti(game)`, `updateAnti(game, dt)` (rise, intent, move, pin test, bore, shove + heat, leash /
  reset), `antiHit(game, dmg)`. When open it joins `beamFoes` as the Triad's pieces do (`{ x, y, r, hp, anti: 1 }`), so
  every beam mode and the Echo's Defend hit it through one path; shielded it takes 0.
- Down: bursts ANTI_LOOT (shard 80, prism 20, biome 24: the Crucible's) once, toast "The Antipode is undone"; `game.antiDown`.
- Save: `anti` (0 / 1). SAVE_FORMAT 45; upgrade step `s => ({ ...s, anti: 0 })`; smoke: a format-44 save loads with
  `anti: 0` (compared with SAVE_FORMAT, D-075); a downed Antipode stays down after a reload; `grow.js` keeps the key.
- Basic draw (render hook, one line): the rhombus, its ghost at I, shell closed (filled) / open (hollow).
- Checks (`tests/anti.cjs`, smoke): not on 160 worlds, nor while the Gyre stands; rises after the tell; intent is the
  mirror (4 core spots); never inside a solid cell over 600 frames on 8 seeds; pinned only with I in rock and the gap
  ≥ ANTI_PIN; a beam on it shielded does 0, open does damage; bores one cell per 1.2 s toward I, none past ANTI_R, never
  ore / site / bedrock; leash + reset; Drift shove + heat, 0 damage; loot once; Triad still rises on Gyre + Crucible
  down with the Antipode alive; save upgrade; a mode switch keeps the fight; page hidden resumes. **Probe** (logged):
  a scratch bot downs it in Drift on 8 seeds (stand at a wall, beam; on unpin, step 60° round); record the time.

## S-107b — Surge form: the mirrored beam
- Surge: while you hold the beam, after ANTI_LAG 0.3 s it fires your beam back from **its intent point I** along the
  opposite direction, same reach, stopped by the first solid cell (as yours). Unpinned, I is where it stands, so a
  beam aimed at it comes straight back (ANTI_BEAM_DPS 8 per s on the core, hurt grace as usual). **Pinned, I is inside
  rock, so its beam is buried and never reaches you.** The fight is to pin it before you fire. Its line is drawn
  from the first frame you fire (the tell), bright once it can hurt. Pulse: one return shot on release.
- Drift keeps S-107a (its line is drawn, harmless). A mode switch mid-fight changes only the return beam's touch.
- `bossrun.mjs` `cause()`: a hit from the return beam = boss.
- Checks: unpinned, a held beam at it hurts after 0.3 s, at 8 / s; pinned, never; rock between you stops it; Drift
  never hurts; the tell line shows from the first frame.

## S-107c — reads: banner, look, sounds, map, Guide, ending
- **D-439:** split. c1 ✅ = banner + look (`antiview.js`) + the 3 screenshots; c2 = sounds, map + legend, Guide, ending.
- `bossbar.js`: engaged within BOSS_WAKE_R of the risen Antipode, name + hp bar. Look (`antiview.js`): shell plates
  part when open; the ghost pulses while pinned; bored cells get a pale-gold rim for 2 s. One screenshot per state
  (free, pinned, Surge return beam) at 390 × 844, viewed. Sounds (offline, `audio.cjs`): rise, shell open (two notes),
  bore tick ≤ 0.1 s, undone; none above the boss sting. Map: a small gold rhombus at it (minimap + map); legend row
  "Antipode" only while it lives if the legend would pass 6 lines at 320 Large (D-367). Guide (Bosses card): "The
  Antipode — rises where the Gyre fell. It stands opposite you; it opens only when rock stops it reaching that spot."
  Ending "Bosses n / 4" on 256 worlds. Version history names v1.30 at d.

## S-107d — `bossrun --boss=anti` gate + tuning; M36 ✅ v1.30
- Gyre down (lair open), the Gyre's start and Wards; bot route `anti` (`surgebot.mjs` + a small `antibot.mjs`): stand
  where the mirror is rock, beam only while open; on unpin, step round. Gate (8 seeds, in smoke): all down; Surge /
  Drift 0.8–1.25; Surge deaths median ≤ 1 **and at least one return-beam hit in 8 Surge runs** (it must be able to
  hurt: every boss today scores 0); median 1.0–1.5× the Crucible's. Tune order: ANTI_HP, ANTI_BORE_S, ANTI_K, then
  ANTI_BEAM_DPS / ANTI_LAG. M36 ✅, VERSION minor 1.30.

## Cut list
- A second phase that changes the mirror (axis instead of point): the bore already changes the room every pin.
- Its own new lair stamp: would need a skip list and strand players who explored the Shoal (D-023).
- Damage on contact in Surge: the return beam is the one hurt, so standing still is never the answer.

Design 362 refines c2 and d (and the pin rule, D-440) in `07-Build-Specs-53.md`.

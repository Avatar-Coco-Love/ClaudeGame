# 06 — Decisions, part 76

Continues `06-Decisions-75.md` (part 75 full after D-515). Same rules: supersede, never silently edit.

## D-516 — Build 425: the hunters' gate banks the whole hold; hunters far out hit 6 less a ring
- **`runBot`'s mine route now empties the hold unasked** (`whole` is on by default), and `huntrun` takes it. `biomefoe`, `echobot`, `pacerun` and the Anomaly check in `surgebot.cjs` still say `whole: false`:
  each of them misses on the new trip (`04-Roadmap-12.md`).
- **`HUNTER_FAR_DMG` 4 → 6** (supersedes D-265's number). D-511 said `huntrun` passes on the whole trip; it doesn't: Drift ÷ Surge 0.748 pooled over 32 seeds (0.8–1.25), Kiln alone 0.62, so the
  far rings charged Surge too much. 5 → 0.767, a miss, and its Decoy half fails; 6 → 0.830, and 0.967 with the Decoy and Feint halves passing. A Tracer in the Kiln now hits for 2, in the Shoal for 8, in the Deep still for 14:
  out there the hunters' price in Surge is the fight's time.
- **The Burrower's lunge stays 22,** though its own gate wants more on the whole trip (Surge 0.980; 0.927 at a lunge of 50). Tried at 50 it broke two others: Temper's Surge ÷ Drift fell to 0.80, and the Echo's added gain
  went from 1.42 to 1.72 × Surge's (≤ 1.5); at 36 still 1.57. The Echo's own number has to move first. Rejected: shipping the lunge and leaving the Echo's gate red.
- **The Kiln gate runs on 32 seeds in smoke,** not D-155's 8: one number read 0.956 on 8 seeds and 0.934 on 32. The bounds didn't move.

## D-517 — Build 426: Ballast 20 %, and the Anomaly check counts worth, as the pay gates do
- **`ANOMALY_CARGO_MUL` 1.5 → 1.2** (supersedes D-101's number), and `TRACER_TAKE_HOLD` 0.45 → 0.43. `pacerun` now runs on the whole trip. A hold half as big again is half as long again between two upgrades: seeds with no
  wait over 3 min in Drift (≥ 41 of 48), on 1–48 / 1001–1048 / 2001–2048: as shipped 40 / 33 / 36; 1.2: 40 / 41 / 46; with 0.43 too: 41 / 41 / 46 (128 of 144, 89 %; ≥ 85 % asked). The other 1.x tried: `04-Roadmap-12.md`.
- **The S-36 check reads the haul in ◆-worth** (`worthMin`, `ORE_WORTH`), its bounds as they were (0.95–1.30, Drift ÷ Surge 0.8–1.25). It counted items, a ▲ as one ◆, and left banked ● ≈ ⬟ out: a trip into the
  Veil or Deep brings fewer, dearer ones. No number of ours could pass it: × 0.80 / 0.85 with all three buffs doing nothing, 0.87 / 0.93 with a beam × 4. By worth: doing nothing 0.985 / 0.991 (24 seeds), as
  shipped 1.110 / 1.081, now 1.092 / 1.057 in the gate. D-516's "an Anomaly costs a miner more than it gives" was this count, not the game. The items ratio is still printed.
- **S-113a's one-seed check is pooled** inside `pacerun`: of 16 seeds, under half as many wait over 3 min with refract as without (Drift 2 against 12, Surge 0 against 7). The factor (half) is the old one.
- Rejected: moving the sites (`ANOMALY_D`): a save keeps its taken sites by index, and lairs, vents and veins are placed round them, so old worlds would change; and it didn't help (43 / 39 at best). `TRACER_TAKE_HOLD` 0.3:
  the pace reads 44 / 43 / 44, but a mid build's thefts shrink too and `huntrun` fails (Drift ÷ Surge 0.571). `ANOMALY_CARGO_MUL` 1 (42 / 44): a buff that does nothing.

## D-518 — Design 427: the Echo and the Burrower are tuned apart; the lunge stays small, a kill pays its belly only
- **Specs S-120a, S-120b** (`07-Build-Specs-66.md`), every number run on three sets of seeds before it was written down.
- **S-120a:** Echo Focus 0.5 / 0.55 / 0.6, Auto looks every 0.1 s and goes back to Mine 1.2 s after the last threat (2 s). All 10 lines pass on 144 seeds, and on each 48 of them. Supersedes, once built, D-184's hold and D-185's Focus row.
- **A verdict on a ratio of noisy means needs its seeds measured first:** `echobot --orders` goes to 144 seeds, the Kiln and Temper gates to 96. More seeds, the same bounds. On 48, Auto ÷ Defend's damage (≤ 1.1) lands anywhere in
  0.88–1.26; Temper as shipped fails on seeds 33–64. D-516's "a harder lunge breaks the Echo" was such a draw (1.35 at 22, 1.35 at 50, over 144).
- **S-120b supersedes D-516's plan of a harder lunge:** 50 passes the Kiln, but more than doubles a mid build's deaths (1.3 → 3.0 in 20 min) and puts Temper at 0.769. Instead lunge 28, bite 1, and a beaten Burrower drops its belly
  only, as under a Ward (D-154; supersedes, once built, D-145's Glitch loot and D-514's bite).
- Rejected: a hold of 1 s (best on paper; the Echo flickers at the range's edge, 9 switches in 10 s); a hold of 4 s (the added gain 1.53–1.56); Focus from 0.4 at level 0 (takes a fifth of the Echo's beam from every owner, and
  level 0 isn't what fails); a wider share band ("a miss is a number to fix, never the bound").

## D-519 — S-120a built: the Echo's Focus 0.5 / 0.55 / 0.6, Auto looks every 0.1 s and holds 1.2 s
- As specced in D-518; supersedes D-184's 0.25 s / 2 s and D-185's Focus row (0.5 / 0.7 / 0.9). The built game reads the spec's table to the last digit, on 144 seeds and on each 48.
- **`echobot --orders` needs 144 seeds for a verdict** (three bases of 48, a worker thread each) and banks the whole hold; same bounds. Supersedes D-187's 48. It also prints each base alone, as a reading, never a verdict.
- `whole: false` is left in `biomefoe` only (S-120b drops it). `echolevels.cjs`' Focus check compared level 2 with level 0 by a floor (> 1.7 ×); now 1.15–1.25 ×, both ends, for the new 1.2.
- Rejected: smaller prices for the smaller Focus steps (the spec keeps ● 20 + 35: level 2 still adds a sixth to what level 0 brings in Drift, and the row's worth is for the play-testers to judge).

## D-520 — Playtest feedback (session 429): a slanted stick is never pinned; the late turn is its own PR; a hint never repeats a button
- **The snag is three faults in one helper** (`cornerAssist`). It looks only 0.55 cell across, but the core coasts ~21 px on after a key is let go, so Up pressed 12 px past a side tunnel was a dead stop (B-193). It judges by velocity, so a
  stick held slantwise was pushed back out of the tunnel it was entering, for ever (B-194). And it crawls: ~28 px/s of the core's 190.
- **Built: B-194 only.** The core's assist never slides against a held move that points across by more than `HELD_CROSS` 0.35 of the way in. Echo and hunters keep the old assist. Every gate passes.
- **Left out: B-193 and the crawl.** The full fix (reach 1 cell, flying speed) puts `bossrun --boss=anti` and `wanderrun` out of bounds; a smaller one (reach alone) puts `wanderrun` out. Movement feeds every bot, so no bound or pay moves here:
  the fix, its numbers and the two gates are **S-121** (`07-Build-Specs-67.md`), built before S-120b: every player feels it on every trip.
- **At the Nexus the hint is silent** but for the first upgrade, Research ready and the Relay line: the Core Matrix button beside it carries its own key. Supersedes S-81's "never where" (D-254): a locked Guide card names its tab.
- Rejected: wider starting tunnels (the player digs them, a beam wide), a smaller hitbox (every gap and hit changes), a longer reach while mining (it would drag the ship off its cut), the same assist for hunters (faster foes, new balance), the long reach for exact key presses only (it would pass only because the bots never press so: a change hidden from the gates).

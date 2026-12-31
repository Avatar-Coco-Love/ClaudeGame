# 06 — Decisions, part 80 (D-540 on; earlier: `06-Decisions-79.md`)

## D-540 — Build 443: how the small faults were settled (F-6, F-7, F-16, F-23, D-539)
- **F-6, a star that can't be taken says why; it does not renew.** A buff has no clock (it lasts until a deposit), so taking a second one of its kind would give nothing and lose the star. Said once an approach (`ANOMALY_AWAY`). A sleeping star, once open, is drawn as a small dim dashed outline. Rejected: renewing; a longer sleep hint on the map (its hollow dot is there already).
- **The star's shape:** four long points with hollow sides and a dot, in place of two crossed triangles, which players took for a religious star. The approved texts say "star", so it stays one. Rejected: seven points (busy at this size); a five-pointed star (a symbol of its own).
- **F-23, all loose ore in Radiance's light banks itself,** whatever dropped it, one item every `DEPOSIT_TICK_S`, once settled. Changes D-486's "kills, caches … still drop": they drop, then bank. Still no deposit: cargo and buffs stay. Rejected: only ore that lay there when Radiance was bought (two rules to learn).
- **F-16, the Wanderer's bed gets a thin voice at 587 Hz.** Through a model of a phone's speaker (450 Hz up) it stood at −92 dBFS, the music at −62: silent. Now −60; on headphones it is 1 dB louder, under the same ceiling. The low hum stays. The owner can judge it by ear (D-037).
- **F-7 / B-201 closed, not reproduced:** all five ores, three ways of banking, four screens: each count rises as it should. Ore broken in Radiance's light never passes through the hold, which may be what was seen.
- **D-539 built.** A Log that has met both locked vaults shows both rules; one stored before today counts as having met both. The first-find card is still one for the two, so the second lock's rule is only in the Log.
- **A toast under the Nexus sheet** also stands on the sheet (`#sheet-toast`), and lets taps through.

## D-541 — Audit 444: a card for each ring's locked vault; the two other deep warnings get a thin voice (B-212, B-213)
- **Each ring's locked vault has its own first-find card.** Replaces D-540's "still one for the two". The two rules have nothing in common, and a beam on the wrong side or at the wrong time only sparks grey. It stays one row and one find: 19 kinds, the same counts. Cards come by the old rules (a minute apart, no foe near); a Log told before today owes none for the locks it had met. Rejected: a toast at the ring (the other finds have cards); two rows in the Log (a 20th find, and "Done of 19" would change for all).
- **The Burrower's rumble gets a voice at 468 Hz, the Heart-bare tone one at 522 Hz** (`air` in `MUSIC_RUMBLE`, `MUSIC_HEART`), as D-540 did for the Wanderer: 9 × and 6 × their own note, so it is the same sound with a top. Rejected: raising the whole drone (it is meant to be deep). The owner can judge them by ear (D-037).
- **The boss layer stays as it is:** it is mood, not news; the bar and the boss say the rest.

## D-542 — Build 445: Arc as built (S-126, F-21)
- **As specced (D-537, D-538):** no weakness on rock, both rows, ● 20 and 35 each. Changes D-151's × 0.8.
- **Fully upgraded it pays 1.26–1.27 × the plain beam** (mid build, Deep, three sets of 24 seeds; Surge 1.25), as bought 1.05–1.08 ×. New core 1.24 ×, top core 1.39 ×. The gate holds the mid build (`ARC_BAND` 1.15–1.35): the owner's "about 25 %".
- **The rows say 50 % → 63 % → 75 %,** not ½ → ⅝ → ¾: the small fractions can't be read on a phone. 63 is ⅝ rounded, as Beam Power rounds its own.
- **The line stops widening at Beam Power's base top (8):** Overdrive's two levels add no width; at 2.5 px it is already near the ray's own.
- **The Log gets no line on Arc:** it holds finds and creatures, no beams (D-535). The Guide's Beam mode card has it.
- Rejected: holding the top core under 1.35 too (it would take the mid build's gain down to what nobody noticed); a toast on buying (the row stands right there).

## D-543 — Build 446: dim ore and the Scanner as built (S-127, F-22)
- **As specced (D-526, D-537):** gem × 1 / 0.7 / 0.35 with 0 / 1 / 2 or more cells of rock before the floor, glow only at 0, plain rock at 2, the map too; the Scanner's marks last 15 s.
- **The tutorial's vein stays bright** (new): it starts a cell inside the wall, so 71 % of its cells would have been barely seen, in the lesson that says "Cyan veins drop Shards". It shares the Rift's exception (`world.bright`).
- **Woven and set rock count as floor:** you see through the lattice, and laying a road must not put ore out.
- **The aurora's outlines follow the same dimming** ("one rule for every light"). Rejected: the aurora shows all ore; it lasts 40 s and would do the Scanner's job for nothing.
- **A broken cell repaints a neighbour chunk only for ore that is within 2 cells of it,** not for every cell near an edge: 1.34 chunks a cell (1.24 before; the spec's way 1.50).
- The marks still fade evenly from the first second, now over 15 s. Rejected for now: full brightness, then a quick fade (more on the screen for longer; look at it in play first).

## D-544 — Design 447: the Long night pays for light you set; ≡ and the back key (S-131, S-132; settles the details D-538 left)
- **At night, ore in a Beacon's, a Relay's or a lit Spire's light gives one more.** D-538 asked for less light and better pay. Measured, less light costs a miner 0–4 % (down to a third of the light), so pay for the dark alone would be free ore: 1.4–1.55 × for a dim screen. Tied to lights you set, it is 1.21–1.29 × in all four rings, 1.22 × in Surge, and nothing without them.
- Rejected: ore pays more anywhere at night (free); only in the dark (free, and against building light); a chance instead of always (one more thing to explain); a light that runs down away from lamps (a timer in Drift); a light of × 0.5 or less (two cells on a phone).
- **≡ opens the pause menu, the phone's back key still goes to the title.** The owner asked for ≡. Back, back has to leave the app; with the menu in between it would open and close for ever. The menu saves as it opens. Replaces D-473's "≡ keeps going straight to the title".
- **Drift's line on the title loses "creatures far out may take some of your cargo"** with S-128: calm Drift has none. It was the owner's approved text (D-528), and stops being true.
- **A Defend's four-minute wait is saved,** so a reload doesn't skip it.

## D-545 — Build 448: Thieves as built (S-128, F-3, F-24)
- **As specced (D-537, D-544)** but for the Burrower. *Measured* (`thiefrun`, 32 seeds × 10 min a ring, ÷ calm Drift): Thieves 1.05 / 1.09 / 1.03 / 1.04 (Veil, Deep, Shoal, Kiln), Surge 1.16 / 1.14 / 1.04 / 0.96; seeds 33–64 the same within 0.03.
- **A Burrower gives back two of the three it bit, no 2 ⬟.** It comes to a core that stands still too: with 2 ⬟ each, waiting on a Relay in the Kiln paid 0.80 × mining (≤ 0.5 asked). Now 0.42. In Surge it bites nothing, so it pays as before.
- **Its bite stays 3.** S-120b's 1 without S-120b's other numbers takes the creature's gate out of its band (Kiln, Drift: 1.02 for 0.85–0.95). The bite goes back to S-120b, which must read `thiefrun` too.
- Rejected: 1 ⬟ for each (Surge in the Kiln 0.87); 1 ⬟ for a Burrower alone (standing still 0.60); all three back (Thieves 1.15, on the edge).
- **The gates keep Drift's creatures, without the bounty** (`runBot` `thieves: true, pay: false`): their numbers stand.
- **A New Cycle starts calm:** the switch belongs to the world, as its Nexus does. **The tutorial** has no row and no note.
- The calm line stands on the Echo's Volley row, the only one that is Defend's alone.

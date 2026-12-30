# 07 — Build Specs, part 70: the Log in play, its creatures (Design 437)

Continues `07-Build-Specs-69.md` (S-123, the card).

## S-123's checks
On the prototype the whole smoke fails in four files, each because a card now stands where a toast was or holds the world while the test waits: `hail.cjs` (3), `wander.cjs` (4), the goal line (S-111a, 1), the Spire's need (S-111b, 1). `hail.cjs` and `wander.cjs` ask for the card; the other two close it (a helper in `pinworld.cjs`, `closeFind(page)`), and what they check stays.
New, `findcard.cjs`, failing on the old code:
- Node: every `LOG` id has both texts, no `undefined`; the approved ones equal `WORDS`; two kinds met at once: cards ≥ 60 s apart; one met and left is told at the next meeting, **also by a new `Hail` over the stored Log**; an old stored Log gets none; none in the tutorial or before the first upgrade; weather's card follows the mode.
- Browser: met in play, both modes: `stats.time`, the weather's clock, foes and the beam stand still; closed: they go on. Space held as it opens doesn't close it, nor a press within 0.6 s, nor a tap outside; Esc closes it and nothing else. All texts at the six sizes above, normal and Large: no scroll, **Got it** ≥ 44 px and on top at its spot (`elementFromPoint`).
- The sheet has a tile for each kind but weather, none of them blank, and the deploy ships it. `finds.cjs --check` draws them anew and compares the means, so changed art asks for a new sheet.

## S-124 ✅ (440, D-535) — the Log in one tap, with pictures (F-12)
**The button.** `#log-btn` ▤ in the HUD, third under ♪ and ≡; **L** on a keyboard. One tap opens the Log over the game, the world holds still, closing goes back to play. It stays in the pause menu, the Guide and the Feats heading.
- *Measured* with every HUD button shown, 15 sizes (`hudzone.cjs`, `touch.cjs`): it fits everywhere under ≡ (`top` 104 px on touch, 88 on desktop; taken out of the flow, so no other button moves), left of ♪ at ≤ 340 px wide. Beside ♪ it runs into the bank card at 360–412 px.
- **What gives way:** on portrait phones the beam mode's name flashed at that spot for 1 s. It goes there too, as in landscape and at 320 px: the toast already says "Wide" at the same moment. `hudzone.cjs`'s name check then asks for the toast at every phone size.
- `bossbar.js`'s `BOXES` gains `#log-btn` (without it the boss's bar runs under it at 390 and 412 px), and so do the lists in `hudzone.cjs` and `touch.cjs`.
- **L** is a normal binding in `keys.js` (`log`, `KeyL`), a `LATE_ACTIONS` entry: a player who has L on something keeps it and gets a spare key. Off `SPARE_CODES`. Pressed again it closes the Log.
- `main.js`: the Log open in play is one more thing the world waits for (`log.open`); today only the menu under it held the world.

**A dot on the button** while a kind is met but not told (S-123): what a card had to skip can be read here. The row says "New"; opening the Log marks all its met kinds told and scrolls to the first new one. No number, no pulse.

**The entries.** A met row: the picture at 72 px, name, ring, ✓ n, what it is; under it, across the full width, what to do. The texts are S-123's (`finds.js`): `LOG`'s `line` and `hail` go. A row not met stays one short line, "?" and its ring, as D-478 has it.
- *Measured,* 18 kinds met: rows of 123–162 px at 390 × 844 (2,887 px to scroll), 150–235 at 320 × 568 Large, nothing wider than the sheet. It reads as a book of finds, so the length is right.
- This ends D-480's limit of 90 characters and two lines (`log.cjs`): in its place, at most 45 words an entry and no row over 240 px at 320 × 568 Large. The Guide keeps its Log card.

**Checks:** the tap and L open it in both modes with the world still; Esc goes back to play, not to the pause menu; from the pause menu it goes back there; the dot shows after a card was skipped and goes once the Log was open; a stored binding on L survives; `keys.cjs`, `textsize.cjs`, `menus.cjs` take the button in.

## S-125 ✅ (441, D-536) — the creatures in the Log (F-12's "Bestiary")
A second heading in the Log under the finds: **Creatures**, seven rows: Glitch, Spitter, Burrower, Motes, Tracer, Feint, Pincer. Picture, what it does to you in *this* world's mode, how to deal with it.
- **Met** = one within the core's light, alive, looked at as the finds are (`LOG_SCAN_S`). Kept in the Log's key beside `met`, under its own name (`foes`), so "Done n of 19" and the finds' cards don't move. No count of kills: nothing should ask Drift players to hunt.
- **No card for a creature.** A foe near is just what holds a card back, and stopping a chase to read is wrong in Surge. Today's first-bite toasts stay; the ▤ dot says there is something to read.
- Texts by the same rule, in `finds.js`, both modes where they differ. To check against the code as written, in the build: Tracer, Drift: "A thief. It takes some of your cargo and runs. Shoot it and most of it falls back out." Burrower: "It digs under you. When the rock near you glows, move away." Feint: "It dodges your beam in the open. In a narrow tunnel it can't."
- Not met: "?" and where it lives (Surge / Veil and out / Shoal / Kiln), no name.
- The seven tiles join the sheet (about 20 KB more).
- **After it:** if Drift's thieves become a modifier (Q-085), their rows say so; nothing here needs to change shape.

**Checks:** each of the seven, spawned in the light, is met once; in the dark it isn't; an old Log reads as none met; the counts "Met / Done of 19" unmoved; the mode's own words after a switch.

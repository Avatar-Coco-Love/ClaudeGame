# 04 — Roadmap, part 13: Players' feedback, round 2 (session 433)

Two of the owner's friends played v1.40. **Every item is here with a number; none is dropped without a word.** Mark ✅ (session, D-n) in place.
Raw words: `archive/2026-12-29-players-feedback-2-raw.md`. The owner's answers: D-526. Sample texts and order: `04-Roadmap-14.md`.
"Read" = checked in the code; "Run" = tried in the sim; "Guess" = not settled.

## Keep
- K-1 The sound effects. K-2 The minimap. K-3 The larger map.

## A. Modes and saves
- ✅ (434, D-528) **F-1 Continue ignores the Drift / Surge cards** (B-198). Read: `start()` in `main.js` takes `save.mode`; the cards count for New World only, and nothing says so.
- ✅ (434, D-528) **F-2 Switching at the Nexus "doesn't switch"** (B-199). Run: the mode does change, but `setMode` leaves `game.hunters` alive (it clears Glitches, bolts, the Burrower, the swarm). Player B dislikes switching at all; the owner keeps it, made clear.
- **F-3 Enemies in Drift.** Read: hunters from the Veil out, the Burrower and Motes take cargo there, never hull; the title says "Nothing can hurt you". The "damage" was most likely cargo snatched. → No thieves unless asked for: modifiers (Q-085). *Words done (434).* ✅ **Built: S-128** (448, D-545): Thieves, a switch, off; then the Long night, **S-131** (447, D-544).
- ✅ (436, D-530) **F-4 Save slots:** three, any mode, each with mode, progress, last played; today's save becomes slot 1.
- ✅ (436, D-530) **F-5 New World looks like a browser pop-up.** Read: it is `confirm()` (also in `growui.js`, `privacy.js`). → In the game's own look, all three.
- ✅ (443) **F-6 A star (Anomaly) can't be taken** (B-200). Read: refused in silence while a buff of the same kind is active, or during a deposit; a taken one sleeps 300 s. → Say why, or let it renew. The shape was also taken for a religious star: try another.
- ✅ (443, not reproduced) **F-7 "Wave length currency" doesn't add to the total** (B-201, open). Guess: Tide ≈. Run: 5 ≈ banked right at the Nexus. Not tried: the HUD on a real screen, Relays, ● and ⬟. Test each.

## B. Explaining
- ✅ (438, S-123) **F-8 What things are, what to do, why.** → The first-find card: picture, what it is, what to do; stays until dismissed. The toast it replaces lasted 3.2 s.
- ✅ (438) **F-9 Knots:** what they are, how to finish one. *Words done (434); the card with F-8.*
- ✅ (434, D-528) **F-10 Ward and "roads"** mean nothing to a new player. Read: a road is Beacons in a clear line; the Ward's text never says so.
- ✅ (438) **F-11 "The puzzle near the Nexus with lines and triangles."** Guess: an old work (⋈, S-118a). It needs a Beacon in its gap. *Words done (434); the card with F-8.*
- **F-12 The Log is three menus deep.** Read: in play it opens from Esc's pause menu or the Nexus tab's Feats heading; ≡ (all a phone has) goes to the title. → A Log button in play; fuller entries with pictures (the "Bestiary"). ✅ S-124 (440, D-535: ▤, L, pictures); ✅ S-125 (441, D-536: the creatures)
- ✅ (434, D-528) **F-13 The Drift line about Prisms.** Guess: `prismHint`, "… or refract ◆ at the Nexus".
- ✅ (438: its card) **F-14 The Wanderer's words go too fast.** **F-15 It fades when hit.** Read: by design, a beam scares it; its toast is too short to teach that.
- ✅ (443) **F-16 The Wanderer has no sound.** Read: it has a drone (`wanderHum`, within 14 cells). Measure whether a phone speaker lets it be heard.
- ✅ (434, D-528: the hint, Log and Guide say it) **F-17 Can the facet puzzle be unsolvable? "Always left with one."** Run: all 256 patterns can be solved; one dark facet takes at least 5 more hits, any pattern at most 8. The rule (a hit flips its two neighbours too) must be shown.
- ✅ (438: both have cards) **F-18 The liquid.** Guess: a Seep (light floods tunnels) or Gel (slows you). *The Seep's words done (434).*
- ✅ (438) **F-20 Green fog, "Aurora".** Read: a Drift event, 40 s, ore in your light can yield more. Nothing on screen says so as it starts. *Words done (434): the toast, 5.2 s.*

## C. Making it worth it
- **F-19 More in Drift: build up the Nexus and defend it.** → An event the player starts, both modes, good rewards. Needs a design session, with modifiers (Q-085). ✅ (450) **Built: S-129** (D-547).
- ✅ (445) **F-21 Arc isn't worth 35 ●.** Read: 0.8 × Focus on rock, 1.34–1.46 × on a cluster. → No rock penalty, its own upgrades, and power that follows the beam (Q-086). **Built: S-126** (D-542).
- ✅ (446) **F-22 The Scanner shows what you already see.** Read: it reaches 12 cells, the core's light about 8. → Ore deeper in rock is dim; the Scanner shows it all. **Built: S-127** (D-543).
- ✅ (443) **F-23 Radiance ignores ore already lying in its light.** Read: only ore broken after buying it banks itself (`home.js`). → Loose ore in the light banks too.
- **F-24 Is a Ward any use in Drift?** With no thieves it isn't: offer it only when something can come (a modifier, the defense event). ✅ S-128 says so in its row (448); S-129 gives it work (450).
- **F-25 Can Relays be lost, or recalled?** Read: never lost; picked up by standing on one. → Say so; weigh a recall from the Nexus. *Said (434); the recall is open.*
- **F-26 Meta progression.** → Show New Cycles, feats and records sooner; goals with rewards (cosmetic). Not a carry-over of power (D-062 stands). **Specced: S-130** (442; D-538).

## D. Comfort
- **F-27 UI size.** Read: only "Large text ×1.2" exists. → A size setting for the whole HUD.
- **F-28 Pickup sounds easier to tell apart.** Read: five sine tones that differ in pitch only. Round 1 loved them ("don't change them"): keep the character, add to it; offer the owner options (D-037).

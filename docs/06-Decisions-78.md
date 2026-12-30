# 06 — Decisions, part 78 (D-528 on; earlier: `06-Decisions-77.md`)

## D-528 — Build 434: the modes tell the truth, and the owner's approved plain words
- **The owner approved all ten samples** of `04-Roadmap-14.md` ("use all the new wording"). They live once, in `src/words.js`, numbers from the config; the Log, Craft tab, hint slot, Guide and weather toast read them there.
- **Changed only where the sample was untrue:** Ward: "a line of Beacons connected *to the Nexus*" (a loose line gives nothing). Old work: "*One or two* of its lamps are missing. Place a Beacon in *each* gap" (a Deep one lacks two). Seep: 2 extra, as in the config. **Added where the place needs it:** the Spire's row says how to feed it first and what Surge does instead; the weather row says Drift and Surge. The Beacon's and Relay's rows keep their rules (≤ 9 cells apart, ≥ 24 cells out, a lit road's reach, a third more) after the approved words, beside "Press B". Prisms: one text for both modes; that Glitches drop some went to the Guide.
- **The Log's 90-character rule (D-480) no longer binds these six rows** (≤ 180, at most 4 lines at 390 px). Every other row keeps it.
- **The layout gave way, not the words:** the hint may take 3 lines on the narrowest phones, and wraps in a short landscape outside the Nexus, where it was cut by "…". The Aurora's toast stays 5.2 s.
- **B-198:** the cards belong to New World alone, in one box with it; each button names the mode it starts. **B-199:** `setMode` clears hunters too, as it does the Burrower and the swarm; this ends S-72's "a mode switch keeps the Tracer". What they carried is gone with them, as at a core death.
- Rejected: Continue honouring the card (a world would change mode by a card left picked); asking which mode at Continue; the first-meeting toasts in the new words (the first-find card, F-8, replaces them).

## D-529 — Audit 435: a mode switch never costs cargo
- **All a hunter on the run has taken falls as loose ore where it is** when `clearHunters` sends it away. Supersedes D-528's "What they carried is gone with them". The swarm already did this; a beamed thief does it too, less the best part it keeps (D-206).
- **All of it, not D-206's share:** that share is the price of a theft, and a switch is no theft. It can't be farmed: the switch is at the Nexus, and a thief is gone 6 s after its bite.
- One already fading got away: its catch is lost, as without a switch. The Burrower's bite stays gone for good (D-147).
- **The panel says "Now in Drift." itself** (`#mode-line`, until the sheet closes); the toast stays for a player who closes the sheet at once.
- Rejected: back into the hold (it may be full, and the Nexus would bank it unseen); D-206's share; raising the toast over every sheet (it would cover the buy buttons on a phone).

## D-530 — Build 436: three save slots (F-4) and the game's own question (F-5)
- **Slot 1 keeps the key `lumencore.save.v1`:** nothing is moved or copied, so no upgrade can stop half way. No backup key: the old text stays until the first save of play, as with every format before. Slots 2 and 3 have their own keys.
- **A world saves to the slot it was started in** (`slots.playing`), never to the title's pick, and nothing is saved while the title shows. Before, hiding the page there wrote the last world again, which would bring a deleted slot back.
- **A slot is overwritten, never emptied first:** a full storage then keeps the old world, and the game says it isn't saving.
- **Per slot:** the world, its cycle, records, feats. **Shared:** settings, key bindings, the Log, one-time hints, a waiting world link (it fills the next New Cycle, whichever slot), the feedback draft. "Delete all game data" takes all of it.
- **The title opens on the slot played last,** read from the saves' dates: no extra key. A new player sees no slots until a world is stored.
- **New World on a full slot offers the first empty slot,** focused, because it destroys nothing; with none empty, Cancel is focused. The first-run tutorial offer needs all three slots empty.
- **One question card** (`askbox.js`) for New World, Delete slot, Grow and Delete all game data. If another tab saved the slot while the question stood, it asks again.
- **Two tabs on one slot:** the last to save wins, as before.
- Rejected: a slot screen behind its own button (one more step to Continue); a fresh key for slot 1 with the old one as backup (two copies that part ways); names for slots (typing on a phone).

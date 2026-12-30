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

## D-531 — Design 437: the first find is a card, and the world waits for it (S-123)
- **The world holds still under the card, in both modes.** A card that stays until dismissed can't stand over a running game: in Surge it would cost hull, in Drift an Aurora's or a Rift's seconds. The same rule for both (pillar 2).
- **One card a minute at most** (was a toast each 12 s): a toast can be ignored, a card can't. At 12 s a miner gets 6 to 8 in the first five minutes, a third of them within 20 s of the last; at 60 s, 3 or 4. What is skipped comes at the next meeting, kept over a reload (`told`, in the Log's own key).
- **All 19 kinds get one,** also the six that only had an event toast. Supersedes D-497's "rejected: saving what is unsaid" and D-493's silence for those six.
- **Pictures are the game's own drawing on one sheet** (`icons/finds.webp`, 50 KB, made by a tool): one picture for the card and the Log. No new art, no dependency.
- Rejected: a card the game runs on under (above); a small panel that waits in a corner (the "message on the screen" they missed was one); a crop of the live screen (dark, and the Log needs a picture with no site near); drawing it live from a hidden world (up to 0.1 s and a second renderer for what a file holds); Tap anywhere to close (both thumbs rest there); "don't show again" (once a kind is already once).

## D-532 — Design 437: ▤ under ≡, fuller entries, creatures without cards (S-124, S-125)
- **▤ is a third button under ♪ and ≡;** the owner's order there stands. The beam mode's name no longer flashes on portrait phones; the toast says it (ends D-238's portrait half).
- Rejected: ▤ in ♪'s place (muting would take a trip to the title); ≡ opening the pause menu with the Log in it (two taps, and ≡ goes to the title in every guide and habit; worth asking on its own, Q-088); ▤ beside ♪ (runs into the bank card at 360–412 px).
- **An entry has a picture and the card's words,** one text for both. Ends D-480's 90 characters, which made the texts players could not follow.
- **Creatures get rows, no cards, no kill counts.**

## D-533 — Build 438: which finds still get a card (S-123 built)
- **Only a live, unspent one opens a card:** never an opened vault, a lit Spire, a boss that is down, a sleeping Anomaly (`inLight`). So a kind done before its card came needs no rule of its own: it is told at the next live one, once, as D-531's "all 19 kinds" says.
- **What passes goes first** (Rift, weather, Wanderer) when several wait: the others will still be there in a minute.
- **An event's toast stays whenever its card can't open that instant** (also with another toast up), so its news is never lost.
- **The card's seconds are the ones left** (weather, Rift), not the full length: a held-back card would say something untrue.
- Rejected: "done" counts as told (a storm or an Aurora is done by waiting, so it would end untold); 15–17 cells across for the bosses' pictures (at 96 px they read better at 11).

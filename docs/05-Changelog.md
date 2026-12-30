# 05 — Changelog

One entry per merged PR, newest first. Version = `<major>.<minor>.<PR count>` (D-046: minor = milestones shipped; 1.0 = M5; D-105: patch = PRs since 1.0.0). `VERSION` in `src/config.js` must match the top entry
(`tests/docs.cjs` enforces it). Write for a player: what changed on screen, not how it was coded. Detail lives in `09`.

## v1.40.378 — 2026-12-30
**Planned: a card for every first find.** Nothing in the game changes yet.
- The first time you meet something, a card with its picture will say what it is and what to do. The game will wait until you close it, in Drift and in Surge.
- The Log will open with one tap while you play, with pictures and fuller words, and later the creatures too.

## v1.40.377 — 2026-12-30
**Three save slots.** Keep up to three worlds, each in Drift or Surge.
- The title shows your slots: mode, cycle, Spires lit, time played and when you last played. Pick one, then Continue. The slot you played last is picked for you.
- Your world from before is in slot 1, just as you left it. It says "Last: unknown" until you play it again.
- New World in a full slot offers you an empty one first. You can also delete a slot.
- Questions like "replace this world?" now look like the game, not like your browser. Cancel or another harmless answer is always picked first.
- If your browser can't save (storage full or blocked), the game tells you. A New World that can't be saved no longer costs you the old one.
- Settings and the Log are shared by all slots.

## v1.40.376 — 2026-12-30
**A health check, and five small repairs.**
- Switch modes at the Nexus and cargo a thief is running off with is no longer lost: it drops where the thief was, for you to pick up.
- The Core Matrix now tells you "Now in Drift" or "Now in Surge" beside the switch. The message was there before, but hidden behind the panel.
- The Guide opened from the title, before you press Continue, shows what you have unlocked in your own world.
- Drift and Surge on the title can be chosen with the keyboard.
- A damaged save that has lost its mode opens as a Drift world.

## v1.40.375 — 2026-12-30
**The game says what it means.** From the players' notes: the mode buttons do what they say, and ten things are explained in plain words.
- The title is clear now. Continue names your world ("Your Drift world"); the Drift and Surge cards stand with New World, and its button says which one it starts.
- Switch modes at the Nexus and whatever was hunting you is gone. The game says what changed, and the panel says what the mode does.
- Drift tells the truth: nothing can hurt you, but creatures far out may take some of your cargo.
- New words for the Ward, Beacon, Relay, Knot, old work, Spire panels, Seep, Wanderer, the green sky and Prisms: what it is and what it does for you.

## v1.40.374 — 2026-12-30
**Players' feedback, second round: written down, no change in play.** Two players' notes are now a numbered list, so none gets lost. First up: Continue and the Drift / Surge switch doing what they say, then three save slots, then a game that explains itself better.

## v1.40.373 — 2026-12-29
**Planning, no change in play.** Measured and drawn up next: a map that opens close on what you have explored and tells you how far out the Spires stand, and a Burrower that steals less in Drift.

## v1.40.372 — 2026-12-28
**Late turns work.** From the play-tester's report: his biggest snag was the ship stopping dead when he turned into a side tunnel a moment too late.
- Press the turn a little early or a little late: your ship slides over and flies in, at its own speed. Before, it crept round the corner, or stopped.
- Fly straight at a single rock and you slip round it. While you dig, your ship stays where you put it, as before.

## v1.40.371 — 2026-12-28
**A Triad that keeps moving.** A health check of the game and of the bots that test it.
- The Triad's Heart no longer freezes at the edge of its ground. In about one Drift fight in ten it could stop there with all its tethers up, out of reach of any rock; now it slips away along the edge.
- The "Cyan crystal veins" hint goes as soon as you have dug enough.

## v1.40.370 — 2026-12-28
**A play-tester's report, first part.** Small things that confused or got in the way. The late turn into a narrow tunnel is measured and drawn up next.
- On touch, a thumb held at a slant no longer pins your ship under the corner of a side tunnel.
- The Anomaly hint says what to do: open its rock, fly through.
- The Core Matrix button at the Nexus stands alone; the line under it only speaks up for your first upgrade.
- The Guide says where each locked thing comes from, the Log explains the ring names, and every scroll bar is dark like its panel.

## v1.40.369 — 2026-12-28
**An Echo that gets back to work.** On Auto it stood guard for two seconds after every fight, and at the top Focus it dug so well that it did more than its share.
- On Auto, your Echo goes back to mining 1.2 seconds after the last threat (was 2), and turns to defend you a little sooner.
- Echo Focus levels 1 and 2 mine at × 0.55 and × 0.6 of your Beam Power (were × 0.7 and × 0.9). With all three Echo upgrades at the top you bring home about 9 % less in Drift and 6 % less in Surge than before. Prices are the same.

## v1.40.368 — 2026-12-28
**Planning, no change in play.** Measured and drawn up next: an Echo that gets back to mining sooner after a fight, a top Echo Focus closer to the others, and a Burrower that steals less in Drift.

## v1.40.367 — 2026-12-27
**A lighter Ballast, a steadier start.** A bigger hold keeps you out longer between two upgrades, and in Drift the first 15 minutes sometimes waited too long.
- The Anomaly Ballast raises your cargo limit by 20 % (was 50 %). Overclock and Lodestone are as they were.
- In Drift, a hunter takes 1 or 2 fewer items from a hold of 50 to 65 slots.

## v1.40.366 — 2026-12-27
**Fairer hunters far out.** Measured against a miner who empties the whole hold, hunters past the Deep cost you more in Surge than in Drift. Now it's even.
- In Surge, a hunter that touches you hits for 2 less in the Shoal and 4 less in the Kiln. Drift is as it was.

## v1.40.365 — 2026-12-27
**A smaller bite.** In Drift, the Kiln's Burrower cost you more ore than it costs a Surge player. Now it's even.
- In Drift a Burrower that catches you takes 3 items from your hold (was 4). Surge is as it was.

## v1.40.364 — 2026-12-27
**Where new tools come from.** Once your first upgrades are done, the game tells you what to look for next, and says when you can afford it.
- With every Core Matrix row at level 3 and no Lumen ● yet, the hint line says what gold Lumen buys, how far out it lies, and how far out you are.
- When your bank first covers a Research, you're told, and the Core Matrix opens on Research that one time.
- The Echo's row says what it does for you: it mines beside you, a quarter more ore, or defends you.

## v1.39.363 — 2026-12-27
**Bolides and Seams pay what the trip is worth.** Measured again against a miner who empties the whole hold, two finds paid less than the digging they took you from. The same in Drift and Surge.
- A Bolide towed home banks 8–12 ◆ and 2–4 ▲ (was 6–9 and 1–2).
- A Seam cut end to end pays 5–8 ◆ and 5–7 ▲ (was 5–7 and 4–6).
- Many light pools on screen at once draw about a third faster.

## v1.39.362 — 2026-12-26
**A shorter way home.** When your hold keeps filling far from the Nexus, the game now tells you about the Relay ⊕, which banks your cargo out there.
- After two trips that filled up 36 cells out or more, "Cargo full" names it instead of the arrow. Close to home it points to the arrow again.
- Back at the Nexus, once you can pay for one, the hint line says where to craft it. Craft or place a Relay and both lines are gone for good.
- The Relay's row in Craft says what it is worth: a miner far out earns a third more with one.

# 05 — Changelog

One entry per merged PR, newest first. Version = `<major>.<minor>.<PR count>` (D-046: minor = milestones shipped; 1.0 = M5; D-105: patch = PRs since 1.0.0). `VERSION` in `src/config.js` must match the top entry
(`tests/docs.cjs` enforces it). Write for a player: what changed on screen, not how it was coded. Detail lives in `09`.

## v1.40.392 — 2026-12-31
**A pause menu on your phone.** ≡ used to drop you out to the title.
- ≡ now pauses the game and opens a small menu: Resume, Settings, Guide, Log, and Quit to title. It is the menu Esc opens on a keyboard.
- Your world is saved the moment the menu opens, so you can close the game from there.
- Your phone's back button works as before: it closes the menu, and in play it saves and goes to the title.
- The Guide and the tutorial say what ≡ does now.

## v1.40.391 — 2026-12-31
**Defend the Nexus.** You asked for more to do in Drift, and for a reason to build up your home. Here is a fight you start yourself, in Drift and in Surge.
- Tap **Defend** at the Nexus, in the Nexus tab. The Nexus sets out a pot of ore, and raiders come up the tunnels you dug, in three waves. Arrows show where, three seconds before each wave.
- A raider that gets in takes a piece of the pot and runs. Shoot it and the piece comes back. What is left at the end goes straight into your bank.
- Your own ore is never at risk. If they take it all, you just try again.
- Five ranks, each with more and tougher raiders and a bigger pot. Hold one to open the next. The Nexus keeps a line of light for each rank you hold.
- Wards are worth having in Drift now: two of them by your tunnels turn rank 2 from hopeless to safe. Walls slow raiders down, but they cut through.
- After one, play four minutes before the next.
- Arc Beam's text no longer says "2 more": its own upgrades can make it 3 or 4.

## v1.40.390 — 2026-12-31
**Health check.** Two small fixes; the rest of the new things held up.
- With the game open in two tabs, a setting or key you change in one now changes in the other too. Before, the other tab could quietly put the old one back.
- The app's pictures and store text still said that creatures in Drift may take your cargo. They say what the title says now.

## v1.40.389 — 2026-12-31
**Drift is calm now.** You told us thieves in Drift felt wrong when the title says nothing can hurt you.
- Nothing comes for your cargo in Drift any more, in old worlds too, until you ask for it.
- **Thieves** is a new switch at the Nexus, in the Nexus tab, off to begin with. On, the thieves come as before, and each one you shoot now pays: ▲ and ◆ near home, ≈ or ⬟ far out. A Burrower gives back most of what it ate.
- Calm Drift, Drift with Thieves and Surge now earn about the same everywhere. In Surge, hunters and Motes far out pay more for that.
- The Ward, the Lure and the Echo's Volley tell you when there is nothing for them to do.
- Fixed: every flight out of slime ate up memory for good. After a long time in the Deep that could make a phone reload the game.

## v1.40.388 — 2026-12-31
**Plans, nothing new on screen.** We measured two things you asked for and wrote down how they will work.
- **Long night:** your own light gets weaker, and ore you mine in the light of a Beacon gives more.
- **The ≡ button** will open the pause menu instead of leaving for the title.

## v1.40.387 — 2026-12-31
**The Scanner has a job.** You told us it only showed what you could already see.
- Ore deep in the rock is dim now. Ore at the edge of a tunnel shines as before, one block further in it is fainter, and deeper still it is only a shape in the stone. It lights up as you dig toward it. The map shows deep ore dimly too.
- The Scanner lights up all of it near you, and its marks stay for 15 seconds instead of 6: time to pick the best spot and dig there.
- Vaults, Rifts and everything else you go looking for shine as they did.

## v1.40.386 — 2026-12-31
**The Arc beam earns its price.** You told us it felt no better than the plain beam.
- Arc now digs rock as fast as the plain beam. It used to be a fifth slower.
- Ore it jumps to shows its cracks, so you can see it mining three pieces at once. The jumps get thicker as your Beam Power grows.
- Two upgrades of its own, in the Research tab once you have Arc. **Arc Jumps:** more ore at once, from further away. **Arc Power:** each jump hits harder. With both, Arc brings in about a quarter more ore than the plain beam.

## v1.40.385 — 2026-12-30
**Health check.** Two fixes, both for things you could miss.
- The Shoal's and the Kiln's locked vaults open in different ways. Now each has its own card the first time you meet it. Before, only the first of the two had one.
- On a phone you can now hear a Burrower digging near you, and the tone that says the Triad's Heart is open. Both were too deep for a small speaker.
- Radiance now says what it does: all loose ore in its light banks itself.

## v1.40.384 — 2026-12-30
**Small things you told us about.** Five of them, all from your feedback.
- A star you can't take now tells you why: its power is already on, or it is asleep, and for how long. A sleeping star stays in sight as a small dim outline. Stars have a new shape, too.
- Radiance banks loose ore lying in the Nexus's light, not only the ore you break there.
- The Wanderer can now be heard on a phone. Its hum was too deep for a small speaker.
- The Log explains the Shoal's and the Kiln's locked vaults each in its own words, and says what a current and a flare are. The Triad, the Glitch and the Spitter read better.
- A message that comes while the Nexus panel is open now shows on top of it.

## v1.40.383 — 2026-12-30
**Planned: a calm Drift, and a Nexus to defend.** Nothing in the game changes yet. The next steps are measured and written down.
- Arc Beam will lose its slowness on rock, show the cracks where it jumps, and get upgrades of its own.
- Ore deep inside the rock will be drawn dim. The Scanner will light it all up, and for longer.
- Drift will be calm: no thieves, unless you switch them on at the Nexus. Then beating one pays.
- Drawn up for later: defend the Nexus against raiders, and short goals you can reach in one evening.

## v1.40.382 — 2026-12-30
**The creatures are in your Log.** Under your finds there is a new part, Creatures: seven of them, from the Glitch to the Burrower.
- See one alive in your light and its entry opens: its picture, what it does to you, and how to deal with it.
- Drift and Surge each have their own words, because the same creature steals from you in one and hurts you in the other.
- No card stops you while one is chasing you. The dot on ▤ tells you there is something new to read.
- Creatures you have not met yet only show where they live. Your "Met" and "Done of 19" counts are about finds, as before.

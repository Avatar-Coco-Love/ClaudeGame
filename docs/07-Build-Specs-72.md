# 07 — Build Specs, part 72: Thieves, Defend the Nexus, goals (Design 442)

Continues `07-Build-Specs-71.md` (its table says what waits on the owner). One PR each.

## S-128 — Thieves: Drift is calm until you ask (F-3, F-24)
**What is wrong,** *measured*: a mid build that shoots back, 16 seeds × 10 min in one ring, ◆-worth a minute against the same world without any creature (= 1.00):

| | Veil | Deep | Shoal | Kiln |
|---|---|---|---|---|
| Drift today | 0.98 | 0.96 | **0.70** | **0.72** |
| first theft, median | 410 s, 5 of 16 | 156 s | 24 s | 27 s |
| items taken in 10 min | 7 | 55 | 157 | 190 |
| Surge today | 1.20 | 1.10 | 0.74 | 0.74 |

The title says nothing can hurt you; past the Deep a thief comes in half a minute and a third of the time is gone, for nothing. **And the other way round:** with the thieves simply gone, calm Drift would out-earn Surge by a third out there. Pillar 2 forbids that.

**The rule:**
- **Thieves is off** in every Drift world, old ones too, until the player turns it on. Off: no Tracer, Feint, Pincer, Burrower or Motes in Drift. **Surge is not asked:** its creatures are Surge.
- **On, they come as today, and beating one pays:** Veil and Deep 2 ▲ 2 ◆; Shoal 2 ≈; Kiln 2 ⬟ (a Pincer each, a whole swarm once, a Burrower). What it took falls out as today. A Ward's kill pays none (D-154).
- **In Surge the same pay past the Deep only,** beside today's loot. *Measured* with that pay:

| | Veil | Deep | Shoal | Kiln |
|---|---|---|---|---|
| Drift, Thieves on | 1.05 | 1.09 | 1.07 | 0.92 |
| Surge | 1.20 | 1.10 | 0.97 | 1.01 |

  So calm, Thieves and Surge earn alike everywhere, but for the Kiln, where 52 bitten items are gone for good. **S-120b's bite of 1 goes in with it** (`07-Build-Specs-68.md`, only that number; its other numbers and gates stay S-120b's).
- **Where:** a row "Thieves" with a switch in the Nexus tab, under the asks and above Radiance: Drift only. "Off. Nothing takes your cargo." / "On. Thieves come for your cargo. Shoot them: each pays ▲ and ◆, and gives back what it took." Any time you are at the Nexus, free, as the mode. Turning it off clears them; what they hold falls (`clearHunters`, D-529).
- **Told once** to a world already in Drift: "Drift is calm now. Thieves are a switch at the Nexus."
- **Log** (`CREATURES`, Drift): the five thieves' `is` starts "Only with Thieves on." (Glitch and Spitter as they are); the words after it fit the 240 px row at 320 × 568 Large or give way. Still met-only (D-536). The title's Drift line stays, and is true at last.
- **Ward, Lure and the Echo's Defend** in calm Drift: their row says "Nothing comes in calm Drift. Turn on Thieves at the Nexus." and can still be bought. S-129 adds a second reason to own a Ward.

**Code:** `mods.js`: `game.mods = { thieves: false }`, saved, a `SAVE_FORMAT` step; `thievesOn(game)` = Surge or the switch: asked by `updateHunters`, the Shoal's own swarm (not a Gyre's) and the Burrower's spawner. The pay is one function, `bounty(game, e)`, called where each dies.
**Tools:** every gate that has creatures in Drift must turn the switch on: `runBot({ thieves: true })` by default, pay off (`mods.pay` a measure hook), so its numbers don't move. New `tools/thiefrun.mjs` (the tables' probe), 32 seeds, two sets (D-518): Thieves ÷ calm 0.95–1.15 in each ring; Surge ÷ calm ≥ 0.92 in Shoal and Kiln; standing still and shooting earns ≤ 0.5 of mining.
**Checks:** calm: none spawn in 10 min in any ring, a boss's swarm does; on: they do; off again with a full thief: its catch falls; Surge the same with the switch either way; old save = off with the toast once, a new world none; the row at 320 Large.
**After it (Q-085):** the next modifiers use the same row and `mods`. Nothing here needs to know which.

## S-129 — Defend the Nexus (F-19, F-24)
**The loop.** At the Nexus the player taps **Defend**. The Nexus sets out a pot of ore. Raiders come up the tunnels *you* dug, three waves of them. Each that gets in takes a twelfth of the pot and runs back the way it came; shoot it and the piece returns. After the third wave what is left in the pot is yours, straight into the bank.
- **Yours is never at risk** in the recommended rule: not the bank, the cargo or a Ward. An empty pot ends it: "They took it all. Try again." *(Q-089: the owner chooses this.)*
- **One face in both modes** (D-152): same raiders, waves, pot. In Surge one that touches the core also hurts it, as a Glitch; other spawns wait, as in a Wake.
- **Five ranks;** holding one (any pot left) opens the next. Rank r: 3 + r raiders in the first wave, one more in each later wave, 1.5 s apart; hp and speed of Glitch tier r − 1 (speed × 0.9). Pot in ◆-worth: 60, 75, 90, 105, 120, two thirds in ▲.
- **After one, 4 min of play before the next.** A minute of mining earns 45 to 105, so a defence pays a little more than the minute it takes and can't be farmed.
- **Their way:** they start on open floor 14–22 steps from the ring and walk downhill on a field built from the Nexus (`flow.js`). The Nexus doesn't push or burn them. Woven and set rock slows them (3 s to cut), so a wall helps and can't shut them out.
- **No tunnel of 14 steps yet:** the button says "Dig a longer tunnel first" (1 of 12 worlds after one minute, none after two, *measured*).

***Measured:*** 12 worlds, tunnels of a 5 min start miner; a defender with a 0.25 s delay and an unsteady aim. Share of raiders that did **not** get away, with 0 / 2 / 4 Wards:

| Rank | start build | mid | max |
|---|---|---|---|
| 1 | 75 / 99 % | | |
| 2 | 13 / 99 / 100 | | |
| 3 | 0 / 90 / 93 | 73 / 99 / 100 | |
| 4 | | 40 / 94 / 95 | |
| 5 | | 14 / 76 / 80 | 62 / – / 97 |

- So **a Ward is worth its price in Drift** (F-24): two (16 ▲ 60 ◆) lift a new player from rank 1 to 3. With nobody at home two Wards still keep 97 % at rank 1.
- 41–72 s each. A perfect aim holds rank 1 with no Ward; Surge at rank 1: 12 touches, no death. Tunnels meet the ring at 1–4 mouths, more as the world grows.

**On screen:** the pot as twelve pips round the Nexus's core, dark as they go; an edge arrow at each mouth a wave will use, 3 s before it; "Wave 2 of 3" in the boss banner's place (`bossbar.js`). A raider is a small open triangle, base first, in the Rift's hue; one with a piece shows it as a dot. The Nexus keeps a thin ring segment per rank held (cosmetic, saved).
**Code:** `defend.js` (state, waves, steps), `defendview.js`; raiders in a list of their own that `beamFoes` adds, so beam, Arc, Wards and the Echo see them. Saved: ranks held only. Leaving the light ring for 10 s, dying, New Cycle, a mode switch or a reload ends it, with nothing paid.
**Checks:** each rule above in node; both modes the same raiders from one seed; a walled mouth is cut; the bank never falls (a check for the owner's rule); closed page and old save; `tools/defendrun.mjs` 24 seeds: rank 1 on a start build 60–90 % kept with no Ward, ≥ 95 with two; rank 5 on a max build ≥ 90 with four.
**Too big for one PR?** a: ranks 1–2; b: ranks 3–5 and the ring segments.

## S-130 — goals you can reach tonight (F-26)
*Measured:* a mid build mining 30 min, 8 worlds: "Three lights" done in 5 (after 1–19 min), "Charted" in 2 (25, 30 min), the other four feats in none. The list is an ending's list, at the bottom of the Nexus tab.
- **Ten short goals,** the same in both modes, three shown at a time at the top of the Nexus tab, each with its count: bank 100 ◆ · bank a ▲ · light a road of 3 Beacons · open a vault · free a Knot · cut a Seam · wake an old work · hold rank 1 · light a Spire · bring down a boss. A done one gives way to the next. Feats stay as they are, below.
- **What exists, sooner:** the title says "Spires 0 of 5 · then a New Cycle" from the first world on; the Cycles sheet opens from it, with the slot's records.
- **Reward: Q-090.** Whatever is picked is looks only: no ore, no stat (D-062). Saved per slot; a done world's goals count at once, with one toast for all.
- Detail when Q-090 is answered: how many looks, where they are chosen.

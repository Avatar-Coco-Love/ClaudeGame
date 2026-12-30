# 04 — Roadmap, part 14: Round 2, the order and the sample texts

Goes with `04-Roadmap-13.md` (F-numbers). A proposal: with the owner present, show the plan and wait for their OK (D-474). At most 3 PRs a conversation (D-095).

## Order proposed
1. ✅ (434) **Modes tell the truth:** F-1, F-2, and the words of F-3.
2. **Three save slots** and the in-game New World screen: F-4, F-5 (new save shape: `SAVE_FORMAT`, today's save into slot 1).
3. **The first-find card and the Log button:** F-8, F-9, F-12, F-14, F-15, F-18, F-20.
4. ✅ (434) **Plain words:** F-10, F-11, F-13, F-17, F-25 (its recall is open).
5. **Small faults:** F-6, F-7, F-16, F-23.
6. **Design session:** Drift's modifiers and Defend the Nexus (F-3, F-19, F-24, Q-085), Arc (F-21, Q-086), dim ore and the Scanner (F-22), goals (F-26).
7. **Builds from that design,** then F-27 and F-28.

S-122 (the map's opening view) and S-120b (the Burrower) wait. S-120b may change shape: the thieves become a modifier.

## Facts for the save slots (audit 435, read in the code)
- **One door:** all reading and writing goes through `store` in `main.js` (`read`, `write`, `exists`, `clear`). Its callers: the title, Continue, New World, New Cycle, `growui`, the Ledger, the Guide, the Log's fill, the world link.
- **Slot 1 can keep the key** `lumencore.save.v1`, so today's save needs no move, and the 86 test and tool files that name it keep working. Slots 2 and 3: new keys that start with `lumencore.` ("Delete all game data" finds them by that).
- **A save holds no date.** It has `mode`, `bank`, `cycle`, `spires` and `stats.time` (seconds played). "Last played" is a new field, so a new `SAVE_FORMAT`; an old save has none and must say so.
- **The title still saves:** `game` is the last world played while the title shows, and hiding the page writes it. Delete or change a slot there and that write brings it back, or lands in the wrong slot. Tie the slot to the running game, not to the title's choice.
- `showTitle` reads and upgrades the save each time: 0.2 ms, but 156 ms for a format 28 one. Read each slot once.
- An unreadable or newer save is kept, never overwritten without asking (`exists` but no `read`): each slot needs that state too.
- About 24 KB a new world, so three fit in any browser's 5 MB. Settings, the Log, the link's waiting code and the feedback draft are shared by all slots; feats, records and cycles live in the save.
- `main.js` is at 599 of 600 lines: the slots need a file of their own. Nine test files answer `confirm()` with a `dialog` handler.

## Plain-word samples (all approved by the owner, built in 434: D-528, `src/words.js`)
Rule: say what it does for you first, use no game word the player hasn't met, one idea a sentence.

| Thing | Now | Sample |
|---|---|---|
| Ward | Guards: bolts the nearest creature within 4 cells it can see. Beside a lit road it bolts faster. | A turret. Place it and it shoots enemies that come close. Shoots faster next to a line of connected Beacons. |
| Beacon | A lamp you leave for good. Beacons up to 9 cells apart in a clear line join; joined to the Nexus or a woken old work, the road is 40 % faster. | A lamp that stays where you put it. Place several in a line back to the Nexus and they connect into a road. You fly 40 % faster on it. |
| Relay | Banks your cargo where it stands, like the Nexus ring. No healing. Place it ≥ 24 cells from the Nexus. … | A drop-off point for far away. Fly onto it to bank your cargo. You can't lose it: pick it up any time and move it. |
| Knot | Never cut it: carve round it; marked cells still tie it. Freed, it pays … | Don't shoot the Knot itself. Dig away all the rock touching it, and it comes free and pays you. |
| Old work | A broken light road: set a Beacon in its gap to wake it. | A broken machine. One of its lamps is missing. Place a Beacon in the gap to switch it on for a reward. |
| Spire facets | …beam its 8 facets lit | Light all 8 panels. Each one you hit also flips the panels on both sides of it. |
| Seep | Open it and light floods the tunnels you carve. Ore beside the flood yields +1. | Glowing liquid. Break it open and it flows down your tunnels. Ore next to it gives 1 extra. |
| Wanderer | Stay within 6 cells for 20 s: it leaves a gift. A beam scares it. Its tunnel stays. | A friendly visitor. Fly beside it for 20 seconds and it leaves you a gift. Don't shoot it, or it runs away. |
| Aurora | Aurora (Drift): ore in your light can yield +1. | Green sky: lucky time! For 40 seconds, ore you mine may give 1 extra. |
| Prisms | Prisms ▲ grow 32+ cells out, in the Veil · or refract ◆ at the Nexus | You need Prisms ▲. Find them farther out, or trade Shards ◆ for them at the Nexus. |

Numbers in the samples must come from the config when built, and each text be measured on the narrowest phone.

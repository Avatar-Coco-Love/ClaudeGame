# 04 — Roadmap, part 14: Round 2, the order and the sample texts

Goes with `04-Roadmap-13.md` (F-numbers). A proposal: with the owner present, show the plan and wait for their OK (D-474). At most 3 PRs a conversation (D-095).

## Order proposed
1. ✅ (434) **Modes tell the truth:** F-1, F-2, and the words of F-3.
2. ✅ (436) **Three save slots** and the game's own question: F-4, F-5 (D-530).
3. **The first-find card and the Log button:** F-8, F-9, F-12, F-14, F-15, F-18, F-20. ✅ specced (437, D-531, D-532; `07-…-69`, `-70`): ✅ (438, D-533) **S-123** the card · ✅ (440, D-535) **S-124** ▤ and fuller entries · ✅ (441, D-536) **S-125** the creatures.
4. ✅ (434) **Plain words:** F-10, F-11, F-13, F-17, F-25 (its recall is open).
5. ✅ (443, D-540) **Small faults:** F-6, F-7, F-16, F-23.
6. ✅ (442, D-537) **Design session:** specs in `07-…-71`, `-72`.
7. **Builds from that design,** one PR each, an open question skips its build: ✅ (445, D-542) **S-126** Arc, with its Power row · ✅ (446, D-543) **S-127** dim ore and the Scanner · ✅ (448, D-545) **S-128** Thieves, a switch · ✅ (450, D-547) **S-129** Defend the Nexus · **S-130** goals (looks for the core) · ✅ (451, D-548) **S-132** ≡ opens the pause menu · **S-131** Long night (after S-128; both specced in `07-…-73`, D-544). Answers: D-538. Then F-27 and F-28.

S-122 (the map's opening view) and S-120b (the Burrower) wait. S-120b keeps its bite of 1 (D-545): alone it breaks the Kiln's gate.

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

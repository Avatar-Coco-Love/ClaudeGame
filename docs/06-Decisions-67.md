# 06 — Decisions log, part 67

Continues `06-Decisions-66.md` (part 66 at 7.3 KB after D-444; same rules: supersede, never edit; list rejected
alternatives). D-445 on.

## D-445 — Q-080: the Antipode bores ore too, no yield (Design 367)
- Its bore opens ore tiles (crystal, prism, lumen, tide, calx) like rock: no yield, no pickup. Bedrock, sites, Temper
  and anything past ANTI_R still hold it. Spec S-107e (`07-Build-Specs-54.md`).
- Why: a probe of players picking random spots (9 seeds × 40 fights, 24 pins each) hit a pin that never ends in 41 %
  of fights (a mirror in ore): the boss then stands open until it falls, the fight is finding the ore spot, not the
  dance. With ore bored: 0 %. The rim re-forms as rock each rise, so only the room's own ore can be lost (a few cells).
- Rejected: ore yields when bored (the boss mining for you; pickups mid-fight pull the core off its spot); turning ore
  in the rim box to rock at the rise (wipes ore before the player could take it, and a site still could hold it); ore
  not pinning (breaks "pinned only with I in rock"; the body would stop against it, shut, a new stalemate like B-169).

## D-446 — after M36: M37 the World code while Q-067 waits (Design 367)
- Play steps (`11`) still go first the day Q-067 is answered (D-427, D-435). Until then the next milestone is **M37 the
  World code** (`07-Build-Specs-54.md`, S-108a / b): an 8-character code (seed + leaning + check) shown on the Ending
  and the Ledger, typed on the New Cycle card to play that world. It is the smallest parked item (`04-Roadmap-10.md`),
  needs no accounts or network, and gives a reason to replay a cycle; both modes play the same world (pillar 2).
- Rejected: a new ring (the biggest, riskiest item; parked till testers ask); the supporter purchase (payments, no
  audience yet); more cycle depth or a fifth boss (no play data that New Cycles are played; M29 / M30 / M34 / M36
  already went there); idling until Q-067 (the owner asked for steady PRs, D-119).

## D-447 — a gate bot reads the game's own rule sets, never a copy (Audit 369)
- `antibot.mjs` imports `BORE` from `anti.js` (now exported) for the cells the Antipode bores; its copy had to be edited
  by hand when D-445 added ore. A bot that copies a game rule tests the copy, not the game; the bot's picker stays its
  own (D-443), only the rule it predicts is shared. Bot code still never feeds back into `src/`.
- Rejected: a test comparing the two sets (one more thing to keep, when the import makes drift impossible); leaving
  the copy (its first drift was caught only because the spec named the bot).

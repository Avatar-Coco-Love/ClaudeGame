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

## D-448 — the World code's check and its place on the Ending card (Build 370, S-108a)
- The 6-bit check is a weighted sum mod 61 of the data's 5-bit groups (weights 1…7), not a seeded hash: it catches
  every one-character change (tested: 1000 seeds × 6 leans × 248 changes), a hash misses 1 in 64. A seed is recorded
  only for a New Cycle's fresh, ungrown 256 world (a 160 or grown world is not what the code would make).
- On the Ending card the code is one full-width line, "World code" and the code itself as the copy button (cyan, dotted
  underline; the label reads "Copied"), and on a small phone (≤ 400 × 600) the lead line gives way to it. A separate
  "Copy" button pushed WWWW-WWWW 39 px past 320 at Large text, and a dt / dd row widened the value column for all rows.
- Rejected: a seeded hash (spec wording; misses 1.6 % of typos); wrapping the line (scrolled 9 px); a smaller font.

## D-449 — the World code field takes the leaning buttons' place (Build 371, S-108b)
- "Have a world code?" (a dashed full-width row under Plain) opens the field **in place of** the leaning buttons, with its
  own back layer `leancode`: Esc / the phone's back / opening the card again bring the buttons back; ✕ still closes all.
  Beside the field the card scrolled 68 px at 320 × 568 Large text; in their place it fits with no scroll.
- The line under the field guides ("Eight characters …"), reads a valid code ("Cycle n from XXXX-XXXX: Welling") as it is
  typed, and says "That code doesn't read" only from 8 characters on or at Begin / Enter, so a half-typed code isn't scolded.
- The code's seed replaces the drawn one in the same `start()`; the mode stays the player's (D-446). M37 ✅ → v1.31.
- Rejected: the field beside the buttons (scrolls on small phones); a second card (another layer for one field); a
  disabled Begin until valid (a disabled button never says why).

## D-450 — after M37: M38 the world remembered while Q-067 waits (Design 372)
- Play steps (`11`) still go first the day Q-067 is answered (D-427). Until then **M38 the world remembered**
  (`07-Build-Specs-55.md`): S-109a a replayed code's best run on the Ending and the Cycles sheet (from `records.cycles`,
  no save change); S-109b the Cycles sheet's code copies and, when New Cycle is offered, "Play again" fills the field.
- Why: Design 372's play-test showed M37 works across modes (same cells, own mode) but a replayed code has nothing to
  beat: the Ending shows only the all-worlds best, and an old row's code must be retyped. Two small slices finish M37's
  purpose (play it again, compare) with no new system, save shape or mode ranking.
- Rejected: a new ring and the supporter purchase (still parked, D-446: no testers, no audience); a daily world or ghost
  runs (more cycle depth / a recording system with no play data); a per-mode best (ranks the modes, pillar 2); codes on
  New World for players with no finished cycle (skips the Hearth; Q-081).

## D-451 — S-109a this world's best: one row after the code, a tie is not a new best (Build 373)
- `worldcode.js` `worldRuns` (pure) matches Ledger rows of cycle ≥ 1 by seed + leaning; `codeRow` appends "This world"
  only at 2+ runs (a first play's card unchanged); the Cycles sheet adds " · run k of n" and "· best" to the code line.
  An equal time keeps the earlier run as best, so "new best" means strictly faster. No save change (rows keep seed, lean).
- Rejected: the run count on the "Best of n cycles" row (mixes every world with this one); a separate "Best" row (one
  more line on the 320 × 568 card, which has no room to spare, D-448); a per-mode best (pillar 2, D-450).

## D-452 — S-109b Play again: the field filled, Begin focused; only on an ended save (Build 375)
- The Cycles sheet's code is the Ending's copy button (`copyCode`, label "Copied"; the label span sits before it).
  On an ended save (the title offers New Cycle) each coded row adds "Play again": it closes the sheet and calls
  `newCycle(save, #new-cycle, null, code)`; `chooseLean`'s new `code` opens the `leancode` field filled with Begin
  focused (no phone keyboard pops up), so Esc goes back to the leaning buttons. M38 ✅ v1.32.
- Rejected: "Play again" starting the world at once (skips the card that says the bank and Spires start over); offering
  it mid-cycle (throws away a world from the Ledger, `07-…-55`); focusing the field (a keyboard over the card on phones).

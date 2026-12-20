# 07 — Build Specs, part 56: M39 the world link (Design 376, D-453)

Continues `07-Build-Specs-55.md` (M38 the world remembered). One PR each (D-063); each slice usable end to end (D-139).

**Design 376 play-test** (v1.32.316, scratch Playwright run, 360 × 640 phone, 740 × 360 landscape, 320 × 568 Large):
an ended save with six cycles, one code (`008F-1SPB`, seed 555123, Welling) played three times. The Cycles sheet marks
"run k of 3" and "· best" right; "Play again" on cycle 3 closed the sheet and opened New Cycle filled ("Cycle 6 from
008F-1SPB: Welling"), Begin started seed 555123, Welling, Drift kept, cycle 6, on all three sizes. No page errors. Found:
- The sheet shows five "Play again" buttons for three worlds: three of them start the same world. Each adds a 44 px row
  (sheet 733 px of content in a 606 px view at 360 × 640; 721 in 342 in landscape).
- A code still travels only as 8 typed characters. A friend who taps a shared message gets nothing: the copied text is
  the bare code, and the game has no way to open one from its address (`src` reads no query but `?dev`).

## S-110a — a link opens a world (no save change)
- `worldcode.js` `linkCode(search)` → the code from `?w=` (read by `decode`, so case / no dash work) or `null`; a bad
  code → `'bad'`. Pure; Node checks: none, good, lower case, bad check character, other params kept apart.
- On load (`main.js` one call; it is at 590 lines, so the handler lives in `worldcode.js` or a new `worldlink.js`):
  `history.replaceState` drops `w` (a reload never repeats it; `?dev` kept). Then:
  - the title offers New Cycle (an ended save): the New Cycle card opens with the field filled, as S-109b's "Play again";
  - otherwise (mid-cycle, cycle 0, or no save): the code is kept in settings (`linkCode`, never the save) and the title
    shows one line under the cycle line: "World 008F-1SPB waits: finish this world to begin it" (no finished cycle:
    "finish your first world …"; Q-081 stands, the Hearth teaches first) with a small "Forget" (≥ 44 px on touch);
  - the next time New Cycle opens, its field is filled from `linkCode`; Begin clears it;
  - a bad code: the title line reads "That link's world code isn't valid" until the next load; nothing kept.
- Checks (`worldcode.cjs`): `?w=` on an ended save → card filled, Begin = that seed / lean (cells equal a direct
  `new Game`), address has no `w` after; mid-cycle → line shown, kept across reload, later New Cycle filled, Begin
  clears it; Forget clears it; bad → message, nothing kept; `textsweep.cjs` the waiting line at 320 × 568 Large.
  Fails on the old code (no line, no card).

## S-110b — share the link; one "Play again" per world
- `copyCode` writes "Lumen Core world 008F-1SPB https://…/ClaudeGame/?w=008F-1SPB" (the page's own origin + path, so a
  local test copies its own address); the label still says "Copied". The code on screen is unchanged.
- The Cycles sheet: "Play again" only on each code's best run (S-109a's `bestCycle`); a code played once keeps its one.
  The play-test sheet goes from five buttons to three.
- Checks: the clipboard text ends with `?w=<code>` and opening that address lands as S-110a; three runs of one code →
  one "Play again", on the "· best" row. `textsweep.cjs` rows unchanged.
- M39 ✅ after b: VERSION minor 1.33, `historyparts.js` names "M39 the world link", Guide World code row adds "Share it as
  a link: the game opens it".

**Design 377 play-test** (v1.32.317, a fresh New World's first 10 minutes, both modes): a scratch Playwright run at
360 × 640 touch (title → Skip → world: the hint reads "Left thumb: move · Right thumb: aim + mine"; no page errors) and
a node bot on 12 seeds × 2 modes that mines the nearest ore, banks when full and buys the cheapest Core row at the Nexus
(all sites on). First bank 25–112 s on 10 / 12 seeds per mode (Drift 208 / 283 s on two far-ore seeds); 0 Drift deaths,
1 Surge death; 12 buys (every row to level 2) by 181–440 s, median ~245 s. Found, **the ▲ wall**:
- Level 3 of every Core row costs 23 ◆ + 3 ▲. Prism ore grows only past 32 cells (`world.js`, the Veil); Surge also gets
  ▲ from Glitches (50 %). By 10 min the bot had banked a ▲ on 2 / 12 Drift seeds and 7 / 12 Surge seeds.
- At the wall the Core tab shows six greyed "◆23 ▲3" rows and nothing says where ▲ is; out in the caves the hint slot is
  empty. A bot sent for prism instead banks 3 ▲ in 118–243 s (median ~155 s) and ~70 ▲ in 6 min: the wall is a
  missing sentence, not a missing resource.
- B-173: the Guide's ▲ line says "Rarer: Nexus, Research, crafting", but Research costs ● Lumen (`research.js`).

## S-110c — say where ▲ is (first; onboarding before testers, no save change)
- `config.js` `PRISM_D = 32` (`world.js` reads it; cells for a seed unchanged) and `prismHint(mode)`: "Pink Prisms ▲ grow
  past 32 cells out, in the Veil" (Surge adds " · Glitches drop them too").
- `prismWall(g)` (outside `main.js`, 590 lines): no Core row affordable, some row not maxed, and every unbought row is
  short of ▲ only (◆ enough for the cheapest). The Core tab then ends with the line (the `.research-hint` style); the hint
  slot shows it outside the Nexus, last before "Cyan crystal veins …", until a ▲ is carried or banked.
- Guide ▲ line (B-173): "Rarer, past 32 cells: Core levels 3+, Nexus, crafting."
- Checks (new `prismwall.cjs`, in smoke): rows at 2, 40 ◆, 0 ▲ → tab line + hint (Surge wording in Surge); 3 ▲ → neither;
  10 ◆ → neither (◆ is the limit); a `pinworld` seed's cells unchanged; `textsweep.cjs` the line at 320 × 568 Large.
  Fails on the old code (no line).

## Cut (this pass)
- A share sheet (`navigator.share`): one more button and a path desktop lacks; the copied text pastes anywhere (Q-082).
- A time to beat inside the link: no trusted way to carry it, and no leaderboard to compare against (Q-082).
- Beginning a linked world from New World with no finished cycle: Q-081 stays **no**; the link waits instead.

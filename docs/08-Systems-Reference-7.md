# 08 — Systems Reference, part 7

Continues `08-Systems-Reference-6.md` (part 6 at 7.9 KB after Build 423). Same rule: one line per system; a new system's
line, or a later addition to an earlier line, goes here.
- **Where new tools come from** (S-119b, D-512, D-513): `lumenline.js`: `lumenHint` / `lumenText` (every shown Core row ≥ `LUMEN_ROWS` 3, no ● ever held; before the goal line), `researchReady` /
  `researchSaid` (`game.researchSaid`, never saved; `openPanel` picks the Research tab while ready). `prismwall.js` `shownRows` is the Core tab's one row list. `lumenline.cjs`.
- **The turn** (S-121, D-522): `body.js`. The core: `turnSlide` reads the held move, not the velocity; blocked, it slides to the nearest opening ≤ `TURN_REACH` (1 cell; `TURN_REACH_DIG` 0.55 with the beam on) at flying speed, both sides when held straight, else the held side only (`HELD_CROSS`, B-194). Creatures and the Echo: `cornerAssist`, half a cell, at their blocked speed. `turns.cjs`.
- **Reading a gate on other seeds** (D-518, D-521): `--from=N` in `bossrun`, `wanderrun`, `temperrun`, `biomefoe`, `pacerun`; `echobot --orders --bases=…`. The smoke's set starts at 1. The Triad's gate runs 32 seeds.
- **Plain words and mode texts** (D-528): `words.js` holds the owner's approved texts, `auroraLine`, `switchLine`, `modeName`. The title's `.new-box` holds the cards and New World (B-198); `#mode-line` under the switch shows `MODES[mode].blurb`; `setMode` clears hunters (B-199); a thief's catch falls where it was (`clearHunters`, B-202, D-529); after a switch `#mode-line` starts "Now in …" until the sheet closes (B-204). `#hint.out`: outside the Nexus. `words.cjs`.

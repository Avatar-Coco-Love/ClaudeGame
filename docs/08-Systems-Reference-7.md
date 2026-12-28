# 08 — Systems Reference, part 7

Continues `08-Systems-Reference-6.md` (part 6 at 7.9 KB after Build 423). Same rule: one line per system; a new system's
line, or a later addition to an earlier line, goes here.
- **Where new tools come from** (S-119b, D-512, D-513): `lumenline.js`: `lumenHint` / `lumenText` (every shown Core row ≥ `LUMEN_ROWS` 3, no ● ever held; before the goal line), `researchReady` /
  `researchSaid` (`game.researchSaid`, never saved; `openPanel` picks the Research tab while ready). `prismwall.js` `shownRows` is the Core tab's one row list. `lumenline.cjs`.
- **The corner assist** (D-520): `body.js` `cornerAssist`: half a cell across for every body; the core's (`moveBody(…, true, intent.move)`) never against a held move that points across (`HELD_CROSS`). `turns.cjs`. Reach and speed: S-121.
- **Reading a gate on other seeds** (D-518, D-521): `--from=N` in `bossrun`, `wanderrun`, `temperrun`, `biomefoe`, `pacerun`; `echobot --orders --bases=…`. The smoke's set starts at 1. The Triad's gate runs 32 seeds.

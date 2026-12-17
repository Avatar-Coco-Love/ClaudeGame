# 09 — Implementation Log, part 47

Continues `09-Implementation-Log-46.md` (part 46 at 7.5 KB after session 367). Newest last.

## Build 368 — S-107e the Antipode bores ore (v1.30.309, D-445)
- `anti.js` `BORE` gains the five ore tiles (`ORE_KIND` keys): opened by `w.destroy` like rock, no yield, no pickup, no
  stat. Bedrock, sites (vault, Temper, …) and cells past ANTI_R still hold it. Header comments in `anti.js` / `config-2.js`.
- `anti.cjs`: the bore check's stops are now bedrock / vault / Temper; new check: each ore kind opens (no pickup, bank and
  cargo unchanged) and a mirror set in a crystal cell frees it in 1 bore (1.2 s). Proven to fail on the old code (0 bores,
  pinned 11.75 of 12 s).
- `antibot.mjs` drops its ore filter (D-443; ore mirrors are now spots like rock). `bossrun --boss=anti` 8 seeds × 2:
  Drift 0.73 / Surge 0.82 min (was 0.74 / 0.82), pins med 60.5 / 72 (was 60–72), bores 82 / 84 in all, deaths 0,
  return hits 67: PASS (ratio 1.19). No change worth tuning.
- No bug found. Next: Audit 369 (the counter), then M37 S-108a.

## Audit 369 — the Antipode gate / pin hold / ore bore sweep, 09 + changelog archives (v1.30.310, D-447)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): `anti.js` ANTI_HOLD (B-171) + ore `BORE`,
  `antibot.mjs`, the anti edits in `bossrun.mjs` / `surgebot.mjs` / `gates.cjs`. No bug. Checked: a bored ore cell
  goes through `w.destroy` (no yield); a bored Geode crystal re-crusts to rock (2 bores, harmless); `geodeLoose` drops it.
- Fix (code health): `antibot.mjs` kept its own copy of the bore set (hand-edited in Build 368); it now imports the
  exported `BORE` (D-447). Behaviour unchanged (same set). Docs drift: `08-…-5`'s Antipode line lacked D-444, added.
- D-442…446 checked against `config-2.js` / `anti.js` / `bossrun.mjs`: match. No debt carried twice (audits 359 / 364:
  none open). Archives: `09` sessions 359–363 → `archive/2026-12-17-09-sessions-359-363.md`; 05 v1.27.285–v1.28.291 →
  `archive/changelog-v1.27.285-v1.28.291.md` (HISTORY_PARTS updated).
- Watch: a Rift opened just before the rise can sit in the rim; cells the Antipode bores there count as taken at its
  close (the Rift runner feat needs all 9, so practically never). Logged in `04-Roadmap-9`.
- Workflow (D-138): too little: gate bots copying game rules (fixed by D-447). Too much: nothing new. Next: Build 370
  S-108a the World code.

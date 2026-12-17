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

## Build 370 — S-108a the World code, kept and shown (v1.30.311, D-448)
- `worldcode.js`: `encode(seed, lean)` → `XXXX-XXXX` (Crockford 32: 31 seed + 3 lean + 6 check bits), `decode(text)`
  (case, spaces, dash, I / L / O read) → `{ seed, lean }` or null; `codeRow` / `copyCode` for the Ending card.
- Save 46 (identity step): `records.cycles[n].seed`, written by `recordCycle` for cycle ≥ 1 in a fresh 256 world;
  `cleanCycles` keeps only a codable seed. Cycles sheet (`ledgerui.js`): a "World code …" line on rows with a seed.
- First try (dd with a Copy button) squeezed the label column and scrolled 285 px at 320 × 568 Large; then a full-width
  line still overflowed 39 px for wide codes → the code is the button and the lead line yields on small phones (D-448).
- `worldcode.cjs` (6 node, 3 browser checks); `textsweep.cjs` plant gains seeds (codes on the Ending + Cycles sheet).
  Screenshot viewed (320 × 568 Large). No bug. Next: Build 371 S-108b (the code typed on the New Cycle card).

## Build 371 — S-108b begin a New Cycle from a code, M37 ✅ (v1.31.312, D-449)
- `leanui.js`: "Have a world code?" row; the field (maxlength 12, caps) replaces the leaning buttons, back layer
  `leancode`; live line (guide / "Cycle n from …" / "doesn't read"); Begin / Enter → `onPick(lean, seed)`. `main.js`
  passes the cycle number and starts the code's seed. Guide: World code row under Hallmark (`guide.js` `CODE_CARD`).
- Observed: the field beside the buttons scrolled the card 68 px at 320 × 568 Large → in their place (D-449). The
  default Begin button read as disabled (white box) → cyan fill. Screenshot viewed (320 × 568 Large).
- `worldcode.cjs` + 4 browser checks (typo refused, Esc closes the field only, typed lower-case code = direct Game cells,
  Surge kept, Ledger row seed, Guide row); `textsweep.cjs` 14 overlays (the field with WWWW-WWWW). No bug.

## Design 372 — M37 played across modes, M38 planned (v1.31.313, D-450)
- Play-test (scratch Playwright, 360 × 640 and 740 × 360 landscape): one code (seed 555123, Welling) begun from a Drift
  save and a Surge save → equal cell hashes, the code's leaning, the player's mode, the same code on the Ending; Plain
  and Knotted codes also read and begin; 0 page errors. Screenshots viewed (field, play, ending in landscape).
- Observed: a replayed code has nothing to beat (only "Best of n cycles"), the Cycles sheet's code can't be copied, and
  a never-finished player has no field for a friend's code (by design, Q-081). No bug.
- Planned M38 the world remembered: S-109a / b (`07-Build-Specs-55.md`, D-450). Next: Build 373 S-109a.

## Build 373 — S-109a this world's best (v1.31.314, D-451)
- `worldRuns` / `worldRow` in `worldcode.js` (imports `fmtTime`; `main.js` call only widened, still 590 lines);
  `ledgerui.js` run markers. `worldcode.cjs`: 2 Node + 2 browser checks (fail on the old code: no `worldRuns`);
  `textsweep.cjs` plants one code played 3 times (cycle 4).
- Observed: the label and value touched ("This worldrun 3") at 320 × 568 Large → `gap: 10px` on the code rows;
  card still no scroll. Screenshot viewed. No bug.

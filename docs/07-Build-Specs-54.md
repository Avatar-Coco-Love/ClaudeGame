# 07 — Build Specs, part 54: S-107e (Q-080) and M37 the World code (Design 367, D-445 / D-446)

Continues `07-Build-Specs-53.md` (M36 c2 / d). One PR each (D-063); each slice usable end to end (D-139).

**Design 367 play-test** (v1.30.307, after D-444): `bossrun --boss=anti` 8 seeds × 2 modes: all down, Drift 0.74 /
Surge 0.82 min, deaths 0, 66 return hits (Surge), pins 60–72 per down, ~10 bores per down, walk median 0.15 s; no blink.
`ANTIVIEW_SHOT` at 390 × 844 (free / pinned / beam, viewed): plates part, the return beam reads; crystal and prism sit in
the rim box. Scratch probe (rim as re-formed, 9 seeds incl. 7919): 0–3 of the 40–49 room spots mirror first into ore at
the rise; a player picking random spots 2–3.4 cells out (any mirror into a solid in reach), 24 pins a fight, 40 fights
per seed: **149 / 360 fights (41 %) hit a pin that never ends** (crystal 78, lumen 44, prism 27); with ore bored, 0 / 360.

## S-107e — the Antipode bores ore (no yield) (D-445, Q-080)
- `anti.js` `BORE` gains the ore tiles (`ORE_KIND` keys: crystal, prism, lumen, tide, calx): opened like rock, no yield,
  no pickup, no stat (`w.destroy`, as now). Bedrock, sites (vault, Spire, facet, chord, knot, seam, Temper, boss
  plates) and anything past ANTI_R still hold it. Header comments in `anti.js` / `config-2.js` say "rock, dense, woven, ore".
- Checks (`anti.cjs`): the bore check's "never ore" turns into "ore opens, no pickup spawned, bank unchanged"; a mirror
  set into a crystal cell (the room's rock around it) frees within 2 bores (fails on the old code: pinned 10 s, 0 bores);
  a Temper cell and bedrock still hold. The `bossrun --boss=anti` gate stays green (the bot may drop its ore filter,
  D-443: log the change in pins / time).
- Guide row unchanged (it never named ore). Changelog: the Antipode no longer stays stuck on an ore vein.

## M37 the World code (D-446) → v1.31
A short code names a New Cycle's world (seed + leaning). Two players type the same code, play the same world each in
their own mode, and compare Ledger rows. No accounts, no network, no ranking (pillar 2: Drift and Surge are equals).

### S-108a — the code, kept and shown
- `worldcode.js`: `encode(seed, lean)` → 8 characters, Crockford base 32 (`0-9 A-Z` minus I L O U), shown as `XXXX-XXXX`:
  31 seed bits + 3 lean bits (0 Plain, 1…5 `LEAN_KEYS` order) + a 6-bit check (seeded hash of the rest). `decode(text)`
  ignores case, spaces and the dash, reads I/L as 1 and O as 0; returns `{ seed, lean }` or null (bad length, bad
  character, bad check, lean index > 5). Node check: round trip on 1000 seeds × 6 leans; 1 changed character → null.
- Save 46: `records.cycles[n].seed` (absent on old rows = no code; upgrade step is identity, `saveformat.cjs` check).
  The current world's seed is already in the save; a finished cycle writes its seed into its row.
- Shown: the Ending card ("World code XXXX-XXXX", a Copy button: `navigator.clipboard`, else the text selected) and
  each Ledger row that has a seed (Cycles sheet, one more short line). Cycle 0 / New World show none (they never lean
  and are not New Cycles). `textsweep.cjs` clean at 320 × 568 Large.

### S-108b — begin a New Cycle from a code
- The New Cycle card (`leanui.js`) gets a row "Have a world code?" opening a text field (inputmode text, maxlength
  12, autocapitalize characters). A valid code shows "Cycle n from XXXX-XXXX: <leaning or Plain>" and a Begin
  button; an invalid one says "That code doesn't read" inline (no toast). Begin starts the cycle with that seed and
  lean (the same `start(null, { seed, lean, … })` path); the mode is the player's own.
- The row's seed is the code's, so its Ledger row shows the same code (S-108a): that is the comparison.
- Checks: a typed code starts that seed and lean (world cells equal a direct `new Game` on the same seed / lean); a bad
  code never starts; Escape / back closes the field, not the card; keyboard + touch reach it (`textsweep.cjs`).
- M37 ✅ after b: VERSION minor 1.31, `historyparts.js` names "M37 the World code", Guide row (Leanings card: "A world
  code on the Ending or the Ledger starts that world again, for you or a friend").

## Cut (this pass)
- A code that also fixes the mode or the upgrades (a run code): the world is what's shared; a build or mode in the code
  would rank one mode's run over the other's (pillar 2).
- A code for cycle 0 / New World: they never lean and teach the base game; a friend can share a New Cycle instead.

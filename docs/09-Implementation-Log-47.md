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

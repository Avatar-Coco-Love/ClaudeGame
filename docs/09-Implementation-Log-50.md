# 09 — Implementation Log, part 50

Continues `09-Implementation-Log-49.md` (part 49 at 8.0 KB after session 390). Newest last.

## Build 391 — touch / worldcode wait on state (v1.35.332, D-468)
- Session 378's smoke-time debt, slice 2 (slice 1: `hudzone`, audit 389). New `tests/waits.cjs` (`titleUp`, `inGame`,
  `until`, `settle`); `touch.cjs` lost all 60 fixed sleeps, `worldcode.cjs` 20 of 40 (the rest time a label or a key).
- Observed (alone, 4 cores): `touch.cjs` 75 → 50 s, `worldcode.cjs` 23 → 17 s, same PASS counts (39, 24), no `until`
  timed out (logged once with a probe, then removed). Where `touch` still goes: world generation ~11 s (29 New Worlds,
  ~370 ms each, the click itself), page loads ~14 s, `settle` ~6 s, the camera wait ~2 s. Next wins need fewer
  worlds per file (one world, many viewports via `setViewportSize`) or parallel workers, both in `04` Debt.
- No visual change (tests only), so no screenshot.

## Design 392 — Q-083 scored, M42 specced (v1.35.333, D-469)
- Played a clean profile on iPhone 12 touch: title, "New here?", the tutorial to "Tutorial complete", and Skip with a
  scripted greedy miner for 4 min (screenshots viewed, no page errors). A headless 15-min probe (seeds 1–3, both modes)
  buys every affordable Matrix row: all 12 ◆-only rows by 1.1–1.8 min, then the ▲ wall: longest upgrade gap 6.5 to
  > 13.9 min, ◆ idle (167 at 4 min on the phone, 443–496 at 15 min). Rewarding is the weakest of the five words.
- B-178: the anomaly hint outranks the ▲ wall line (`hint()`), so "Prisms ▲ grow past 32 cells" was hidden at 4 min.
- No haptics anywhere (`navigator.vibrate` unused). Specs S-113a…c in `07-…-59`; "a new ring or biome" cut.

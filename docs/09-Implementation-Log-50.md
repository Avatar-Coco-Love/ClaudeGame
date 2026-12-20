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

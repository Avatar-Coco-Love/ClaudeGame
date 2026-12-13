# 09 — Implementation Log, part 45

Continues `09-Implementation-Log-44.md` (part 44 at 7.5 KB after session 350). Newest last.

## Session 351 — Build: S-106a the Large-text sweep (v1.28.292)
- `tests/textsweep.cjs` (D-428), in smoke beside `textsize`. First run: 2 findings, fixed in `style.css` (coarse):
  **B-166** `#guide-close` 40 × 40 (missing from the 44 px list), **B-167** `#fb-incl` 18 × 18 with an 18 px row (the
  label is now a 44 px row). Proven: the sweep failed before the CSS fix and passes after; screenshots viewed.
- Observed: the self-test caught a hole in the first measure: a sheet that scrolls y computes overflow-x auto, so "inside
  a scroller" excused everything; now a y-scroller wider than itself fails (`xscroll`). Subagent inventory for S-106b:
  `tests/colours.cjs` already checks CVD ΔE with shape proofs; gaps are listed for Design 352.

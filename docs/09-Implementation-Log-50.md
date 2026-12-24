# 09 — Implementation Log, part 50

Continues `09-Implementation-Log-49.md` (part 49 at 8.0 KB after session 390). Newest last.

Sessions 391–393 → `archive/2026-12-24-09-sessions-389-393.md` (audit 399).

Sessions 394–398 → `archive/2026-12-24-09-sessions-394-398.md` (audit 404).

## Audit 399 — S-114a / b sweep, B-180, B-181, densemark tightened, touch ores loop, 09 archive (v1.35.340, D-477)
- No subagent tool: sweep in-session (D-232): `placemenu`, `placeui`, `beamlabel`, `geode`, `craft`, `pausemenu`, `menusound`,
  `mapview`, `drawGrid`, `keys` / `settings`, then their tests, `README`, the Guide.
- **B-180** (fixed): the page losing focus with a move key held left that direction set for good, so the next place ring
  pointed at nothing. **B-181** (fixed): title sound asked to start only as a finger lands; iOS allows it as it lifts, and
  its "interrupted" state (after a call or a lock) was never resumed. Tested by events only: not heard on a real iPhone.
- A ring choice no longer carried could fall through to a pick-up; now it does nothing. New checks fail on v1.35.339.
- #407's tests against what they replaced: `colours.cjs` equal (same regex anchors, same pairs, dense count 10).
  `densemark.cjs` equal (both read where a stroke starts, not where it ends); now each cell's 8 lines must match end to
  end, and a hatch cut 1 px short fails.
- Drift fixed: `README` still said M mutes (N since S-114a) and "places the item crafted last"; the Guide's Place card
  didn't name the hold (screenshot viewed, 320 × 568 Large); two test file headers.
- Perf: painting a chunk with the hatch 1.1–1.2 ms median against 1.0–1.1 with the ticks (unthrottled, 256 chunks), and it is cached.
- Debt (378's smoke time), slice 4: `touch.cjs` ores loop in one world, the file 36 → 30 s.
- D-471…D-476 match the code. Workflow review (D-138): keys were changed without a grep of `README`, the one player text no
  test reads; rule D-477. Archives: `09` sessions 389–393.

## Session 400 — Build: S-115a the Log (v1.35.341, D-478)
- New `log.js`, `logui.js`, `log.cjs`; `guide.js` lost its eight site / boss paragraphs. `main.js` 590 → 593.
- Caught while building: `persist()` runs inside the event loop, so an Anomaly's event would have counted twice in a frame; only the
  frame's own `tick` reads events (checked).
- `guide.cjs`: the eight row checks became eight word-for-word checks of the Log's rules; the row-size check covers what is left.
- Screenshots viewed: 390 × 844 with every rule showing, 320 × 568 Large, the pause menu, Guide and Nexus tab. Text fits.
- Observed: the longest rules (Temper, Seam, Gel) are 3 lines on a phone; S-115b's toasts need their own ≤ 60-character lines.

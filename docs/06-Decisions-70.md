# 06 — Decisions log, part 70

Continues `06-Decisions-69.md` (part 69 at 7.0 KB after D-467; same rules: supersede, never edit; list rejected
alternatives). D-468 on.

## D-468 — Build 391: touch / worldcode wait on state (session 378's smoke-time debt, slice 2)
- New `tests/waits.cjs`, the one copy of the waits: `titleUp` (New World laid out), `inGame` (title hidden, a player),
  `until` (a `waitForFunction` that returns false instead of throwing, so the check after it fails on the real state)
  and `settle` (n frames, then every finite CSS transition / animation finished, e.g. the toast's .25 s slide).
  `touch.cjs` has no fixed sleep left (75 → 50 s alone); `worldcode.cjs` keeps only its timer sleeps (B-172 / B-174
  measure a 1.5 s label, the Escape / field steps) and the shared-address load (23 → 17 s). `hudzone.cjs` imports `TITLE_UP`.
- Measured, the floor: `touch.cjs` spends ~11 s generating 29 worlds and ~14 s loading pages; the rest is checks.
- Rejected: a shorter fixed sleep (flaky on a loaded runner, D-466's reason); `until` that throws (a timeout would hide
  which check failed); fewer viewports (coverage cut, not a wait).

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

## D-469 — Design 392: Q-083 settled; M42 the steady glow (reward cadence, then feel), `07-Build-Specs-59.md`
- Scored on a phone play-test + a 15-min headless probe (both modes): fun, relaxing, challenging read well; engaging is
  held back by rewarding, the weakest: every ◆-only row is bought by 1.1–1.8 min, then the ▲ wall leaves 6.5 to > 13.9
  min with nothing to buy while ◆ piles up. Play launch needs only owner steps (Q-067 / Q-068 / Console, `11`):
  sessions keep building; the day Q-067 lands, its steps go first (D-427 stands).
- M42: S-113a refract (◆ pays a Matrix row's missing ▲ at 12 : 1; the ▲ wall line outranks the anomaly line, B-178),
  S-113b haptics on touch (a Settings toggle, no save change), S-113c `pacerun` gate (longest upgrade gap ≤ 180 s in
  the first 15 min, both modes): M42 → v1.36. Cut: "a new ring or biome" (parked since M35).
- Rejected: Prisms nearer (PRISM_D 32 → 24: undoes D-454's push outward and the Veil's identity); ▲ in the first two
  levels' price (moves the wall to 20 s, a worse cliff); a cheaper rate (≤ 6 ◆: going out stops paying); a ◆ → ▲
  exchange into the bank (would feed Spires: the goal bought by grinding); a daily world first (no play data, D-450).

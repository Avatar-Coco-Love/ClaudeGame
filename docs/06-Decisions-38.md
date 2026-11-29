# 06 — Decisions log, part 38

Continues `06-Decisions-37.md` (part 37 neared the 8 KB cap at D-248; same rules: supersede, never edit; list rejected
alternatives). D-249 on.

## D-249 — Audit 204: the `--why` trace counts other hunters; one seed gives no verdict (B-124, B-125)
- "Stacked" = distinct other hunters touching in the 2 s before or in the same frame; a hunter's own re-hits are not a
  stack. `huntrun --seed=k` is one run per row: means divide by 1, the Echo row runs that seed only, the gate line
  says "no verdict" (B-092's rule), a k past `--seeds` is an error.
- Rule (workflow, second case after B-118): a new measure tool's smoke check asserts at least one value on a known
  input (a fake game or a fixed seed), not only the printed row's shape.
- Rejected: dropping `--seed` (it is how S-79d1b reads one bad seed), scaling one seed's means up (hides that it is one),
  and leaving "stacked" as all contacts with a new name (the D-248 read wants other hunters).

## D-250 — S-79d1b not merged: the B-123 fix breaks the Deep Surge floor under every knob (Build 205)
- Fix (written, smoke-checked, kept out): beam and Pulse hit a foe on the core (t ≥ −NOSE, at t = max(0, t)). For every foe
  it fails the Lens gate (Kiln Surge call / mine 1.257) and the Burrower gate (gap 0.065); for hunters only, those pass.
- Hunter retune with the hunter-only fix: `HUNTER_TIER_MAX` 3 + `PINCER_DMG` 9 passes the 16-seed run (pooled 10.1 / 10.5 %,
  0.955; Decoy 1.054; Feint ok), but the 8-seed Deep run (S-74b2a check) has Surge −2.5 %: floor FAIL. Every try there
  failed: fix alone −4.5, + Tracer 9 / 10 −2.8 / −2.7, Pincer 8 −2.6, + loot 1 / 0 −2.3 / −1.7, Tracer 10 + Pincer 9 −6.3.
  16-seed single knobs (`TRACER_DMG` 12…24, cap 2 / 3, loot 0 / 1) all failed the band, floor or Decoy ratio.
- So: nothing merged; Design 207 takes Q-053 (Deep Surge hunters add haul even with no loot; is the floor measuring
  noise?) and re-specs S-79d1b. Rejected: weakening the Deep floor check (hard rule), a fix only past the Deep (games the
  gate), a hunter-only fix shipped alone (Deep floor still fails), more knobs blind (16 tries, no trend in the Deep).

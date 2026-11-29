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

## D-250 — S-79d1b: B-123 fixed; Surge hunter damage takes the full tier, Pincer 9 (Build 205)
- The beam and Pulse skip a foe only when its centre is behind the core's centre (t < −NOSE) and hit it at t = max(0, t).
- Retune (Surge only, Drift rows unchanged at 10.1 %): `HUNTER_TIER_MAX` 1 → 3 (supersedes D-205's cap: the full Glitch
  tier), `PINCER_DMG` 6 → 9. 16 seeds: pooled Drift 10.1 / Surge 10.5 % (0.955), Deep / Shoal / Kiln Surge 0.5 / 10.0 /
  20.3 %, Decoy saving 75.1 / 71.3 % (1.054), Feint ok. Two knobs, not the spec's one: no single knob passed (below).
- Rejected (all with the fix): `TRACER_DMG` 12 / 14 / 16 / 24 (ratio 2.13 / 1.89 / 1.57 / 1.27), tier cap 2 (1.48) or 3
  alone (1.11, Deep Surge −0.2 % floor FAIL), Surge kill loot 0 / 1 (1.58 / 2.22), cap 3 + loot 0 / 1 (Decoy ratio
  1.33 / 1.48), cap 3 + `TRACER_DMG` 12 (Deep floor). Cap 3 + Tracer 9 / 10 or Pincer 8 also pass; Pincer 9 is the most
  centred. Deep Surge sits at −2.4…+1.6 % under every try: its floor is a knife-edge (Q-052 note, Design 207).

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

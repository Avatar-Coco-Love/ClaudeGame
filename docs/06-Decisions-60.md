# 06 — Decisions log, part 60

Continues `06-Decisions-59.md` (part 59 at 7.6 KB after D-389; D-390 would pass 8 KB; same rules: supersede, never
edit; list rejected alternatives). D-390 on.

## D-390 — S-102c: the `seamrun` gate; `SEAM_PAY` Veil 5◆ + 4▲, Deep 7◆ + 6▲ (Build 323)
- `tools/seamrun.mjs` as `knotrun`: a lane to the cell one past the nearer end, in line with its leg (`laneEnd`), then
  each path cell beamed from the one before it, round the bend. Seam worth = the **pay** over seam time (spec); the lane's
  own ore is reported as "held gain", not banded.
- Start pay (3◆+1▲ / 4◆+2▲) read 0.38–0.43× the ring's mine (pay) → 5◆+4▲ / 7◆+6▲: seam ÷ mine Drift 1.17, Surge
  1.01; Surge ÷ Drift 0.934 (90 % 0.89–0.98, leave-one-out 0.92–0.95); snap 0 % (no cause seen); cut med 11.3 s;
  ~75 / 80 paid a mode over 32 seeds. `SEAM_LEN` kept (7–9). In smoke beside knotrun (`gates.cjs`), checks in `seam.cjs`.
- Guide test builds the pay text from `SEAM_PAY` (a tune moves no text).
- Rejected: held gain as the worth (D-328's knot rule): Surge ÷ Drift 1.19 (interval 1.10–1.29), Surge's faster lane
  digging, not the seam; would leave S-102d's 0.9–1.1 band at its edge. A longer seam first (spec: pay first).

## D-391 — B-158: site draws refuse a try without copying lists; knots test a near-grid (Audit 324)
- `seep` / `bolide` / `chord` / `temper` / `knot` draws built `[...taken, ...out]` on every try (up to 1000 a site):
  now `taken.some(f) || out.some(f)`. `knotSites` marks every cell < KNOT_GAP from a site in a grid, as `seamSites`
  does (same `hypot` test, so the same refusals). Sites byte-identical (16 seeds × 160 / 256 × plain + 4 leanings).
- `new Game` 256 ÷ plain: Knotted 1.15 → 1.02–1.05, Welling 1.09–1.13 → 1.03, all ≤ 1.09; plain 26.6 → 27.0 ms (noise).
- Rejected: raise the 1.15 cap (weakens a check); more reps / seeds in `buildRatio` (hides a real cost, slower smoke).
- Workflow (D-138): a gate within 5 % of its cap that fails once under load is measured alone in that session and its
  cost found there, not carried to the next audit (B-158 waited three sessions; the fix was five lines).

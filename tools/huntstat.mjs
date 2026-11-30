// S-79d1b2 (D-253): the spread of a per-seed cost list, so an 8-seed floor reads beside its noise. Report only (no gate).
// costs: one time cost per seed (haul without / with − 1). Returns { sd, se }: sample sd (n − 1) and standard error sd / √n.
export function spread(costs) {
  const n = costs.length;
  if (n < 2) return { sd: NaN, se: NaN };
  const m = costs.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(costs.reduce((a, c) => a + (c - m) ** 2, 0) / (n - 1));
  return { sd, se: sd / Math.sqrt(n) };
}
// S-79d1b3 (D-258): the floor reads "no face pays beyond noise". faces: [{ name, cost, se }]; a face passes when cost > −2 SE,
// a face with no SE (one seed) when cost > 0. Returns { fails: [names], worst } (worst = the smallest cost + 2 SE).
export function floorCheck(faces) {
  const bar = f => (Number.isFinite(f.se) ? -2 * f.se : 0), fails = faces.filter(f => !(f.cost > bar(f))).map(f => f.name);
  const worst = faces.reduce((w, f) => (!w || f.cost - bar(f) < w.cost - bar(w) ? f : w), null);
  return { fails, worst: worst && { ...worst, bar: bar(worst) } };
}
// S-79d1b3 (D-258): power where a sign is real. cost = a mode's pooled cost; seedCosts = per seed, (Σ rings without) / (Σ rings
// with) − 1. Passes when cost ≥ 2 SE of those per-seed costs; no SE (one seed) has no verdict (ok null).
export function powerCheck(cost, seedCosts) {
  const { se } = spread(seedCosts);
  return { se, ok: Number.isFinite(se) ? cost >= 2 * se : null };
}

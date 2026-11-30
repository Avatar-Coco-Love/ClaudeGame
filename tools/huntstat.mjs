// S-79d1b2 (D-253): the spread of a per-seed cost list, so an 8-seed floor reads beside its noise. Report only (no gate).
// costs: one time cost per seed (haul without / with − 1). Returns { sd, se }: sample sd (n − 1) and standard error sd / √n.
export function spread(costs) {
  const n = costs.length;
  if (n < 2) return { sd: NaN, se: NaN };
  const m = costs.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(costs.reduce((a, c) => a + (c - m) ** 2, 0) / (n - 1));
  return { sd, se: sd / Math.sqrt(n) };
}

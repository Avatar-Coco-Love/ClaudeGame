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
// S-86 (D-265): the pooled band's bootstrap over seeds. seeds: per seed { drift: { on, off }, surge: { on, off } } (hauls
// summed over the rings run). Each draw resamples the seeds with replacement and pools Drift / Surge = cost / cost (a free
// Drift reads 0, a free Surge ∞, both free is dropped). Returns { lo, hi, inBand, overlaps, n }: the 5th / 95th percentile,
// the share of draws in 0.8–1.25, and whether lo–hi meets the band. Report only. A fixed salt: the same seeds, the same line.
export const BAND_DRAWS = 4000, BAND_SALT = 0x5086;
export function bandInterval(seeds, draws = BAND_DRAWS, salt = BAND_SALT) {
  const n = seeds.length;
  if (n < 2) return { lo: NaN, hi: NaN, inBand: NaN, overlaps: null, n };
  let a = salt >>> 0;
  const rand = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const qs = [];
  for (let d = 0; d < draws; d++) {
    let don = 0, doff = 0, son = 0, soff = 0;
    for (let i = 0; i < n; i++) { const s = seeds[Math.floor(rand() * n)]; don += s.drift.on; doff += s.drift.off; son += s.surge.on; soff += s.surge.off; }
    const pd = doff / Math.max(1e-9, don) - 1, ps = soff / Math.max(1e-9, son) - 1;
    const q = ps > 0 ? Math.max(0, pd) / ps : pd > 0 ? Infinity : NaN;
    if (!Number.isNaN(q)) qs.push(q);
  }
  if (!qs.length) return { lo: NaN, hi: NaN, inBand: NaN, overlaps: null, n };
  qs.sort((x, y) => x - y);
  const at = p => qs[Math.min(qs.length - 1, Math.floor(p * qs.length))], lo = at(0.05), hi = at(0.95);
  return { lo, hi, inBand: qs.filter(q => q >= 0.8 && q <= 1.25).length / draws, overlaps: lo <= 1.25 && hi >= 0.8, n };
}

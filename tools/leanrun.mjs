// S-100c (M29, D-371 / D-376): the leanrun gate: each leaning plays fair. For each leaning, the doubled family's own gate
// (knotrun / chordrun / seeprun / bolidrun / seamrun) replays in worlds leaning that way (--lean=<key>, 32 seeds; knotrun and seamrun cover
// 160 / 256 by seed bit 0, the others by --mix: odd seeds at 160, even at 256) and must print its own PASS: a doubled
// family's sites may sit closer together, and the second site of a pair must not pay as if free. Surge ÷ Drift (that gate's
// own worth ratio) must meet the D-002 band 0.9…1.1: its 90 % seed-resampled interval overlaps it (a 16-seed point can sit
// a hair outside on plain worlds too: chord 0.899 plain, D-376). And `new Game` at 256 in a leaning world ≤ plain + 15 %:
// per seed the fastest of 5 interleaved builds each, summed over 12 seeds (a GC pause or load beside it only adds time).
// On a miss the fix is that family's LEANINGS x (2 → 1.5), never its per-site pay (one pay a site kind).
// Usage: node tools/leanrun.mjs [--seeds=32] [--time-only | --no-time] [--v]
import { execFile } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';
import { LEANINGS } from '../src/config-2.js';

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const SEEDS = Number(arg('seeds', 32)), V = process.argv.includes('--v');
export const BAND = [0.9, 1.1], TIME_MAX = 1.15;
/** Each family's gate tool, its gate-line name, and the args that cover both world sizes. */
export const GATE = { knot: ['knotrun.mjs', 'knot d1', []], chord: ['chordrun.mjs', 'chord', ['--mix']],
  seep: ['seeprun.mjs', 'seep', ['--mix']], bolide: ['bolidrun.mjs', 'bolide', ['--mix']],
  seam: ['seamrun.mjs', 'seam', []] }; // S-102d: seamrun covers 160 / 256 by seed bit 0, as knotrun

/** One gate's output → { pass, q, lo, hi }: its own verdict and its Surge / Drift point and 90 % interval. */
export function readGate(out, name) {
  const g = out.match(new RegExp(`^gate: ${name} (PASS|FAIL|no verdict[^\\n]*)`, 'm'));
  const b = out.match(/band: Surge \/ Drift [^\n]*? ([\d.]+) \[90 % interval ([\d.]+)–([\d.]+|∞)/);
  return { pass: g ? g[1] : 'missing', q: b ? Number(b[1]) : NaN, lo: b ? Number(b[2]) : NaN, hi: b ? (b[3] === '∞' ? Infinity : Number(b[3])) : NaN };
}
/** A leaning's verdict: its gate passed and its Surge / Drift interval meets 0.9…1.1. */
export const leanOk = r => r.pass === 'PASS' && r.lo <= BAND[1] && r.hi >= BAND[0];

/** Lean ÷ plain `new Game` time at 256: per seed the fastest of `reps` interleaved builds each (a GC pause or a busy core
 *  only slows a build, so the minimum is the build's own cost), summed over the seeds. */
export async function buildRatio(lean, seeds = 12, reps = 5) {
  const { Game } = await import('../src/game.js'), quiet = new Proxy({}, { get: () => () => {} });
  const t = (l, seed) => { const a = performance.now(); new Game({ seed, mode: 'drift', audio: quiet, size: 256, lean: l }); return performance.now() - a; };
  for (let s = 1; s <= 2; s++) { t(null, s); t(lean, s); } // warm-up
  let plain = 0, leaning = 0;
  for (let s = 1; s <= seeds; s++) {
    let p = Infinity, q = Infinity;
    for (let r = 0; r < reps; r++) { const seed = s * 7919; if (r & 1) { q = Math.min(q, t(lean, seed)); p = Math.min(p, t(null, seed)); } else { p = Math.min(p, t(null, seed)); q = Math.min(q, t(lean, seed)); } }
    plain += p; leaning += q;
  }
  return leaning / plain;
}

const run = args => new Promise((res, rej) => execFile(process.execPath, args, { encoding: 'utf8', maxBuffer: 1 << 24 }, (e, out) => (e ? rej(e) : res(out))));
if (process.argv[1] && process.argv[1].endsWith('leanrun.mjs')) main();
async function main() {
  const dir = path.dirname(fileURLToPath(import.meta.url)), keys = Object.keys(LEANINGS), rows = {};
  const timeOnly = process.argv.includes('--time-only'), noTime = process.argv.includes('--no-time'); // smoke: --no-time, lean.cjs times once the gates are idle
  for (const k of keys) rows[k] = { time: noTime ? NaN : await buildRatio(k) };
  if (!timeOnly) {
    const outs = await Promise.all(keys.map(k => { const [tool, , extra] = GATE[LEANINGS[k].family];
      return run([path.join(dir, tool), `--lean=${k}`, `--seeds=${SEEDS}`, ...extra]); }));
    keys.forEach((k, i) => { Object.assign(rows[k], readGate(outs[i], GATE[LEANINGS[k].family][1])); if (V) console.log(outs[i]); });
  }
  let pass = true;
  const f = (v, d) => (Number.isFinite(v) ? v.toFixed(d) : '—');
  for (const k of keys) {
    const r = rows[k], fair = timeOnly || leanOk(r), quick = noTime || r.time <= TIME_MAX;
    pass = pass && fair && quick;
    console.log(`${k} (${LEANINGS[k].family} × ${LEANINGS[k].x}): ${GATE[LEANINGS[k].family][0]} ${r.pass ?? '—'}, Surge / Drift ${f(r.q, 3)} ` +
      `[90 % ${f(r.lo, 2)}–${f(r.hi, 2)}] (meets ${BAND.join('–')}) ${fair ? 'ok' : 'FAIL'}; ` +
      `new Game 256 ${f(r.time, 3)}× plain (≤ ${TIME_MAX}) ${quick ? 'ok' : 'FAIL'}`);
  }
  console.log(`gate: lean ${SEEDS < 8 ? `no verdict (${SEEDS} seeds < 8)` : pass ? 'PASS' : 'FAIL'} (S-100c, ${SEEDS} seeds × 20 min a leaning, 160 / 256)`);
}

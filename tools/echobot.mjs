// S-42 (D-108): the Echo bot. Runs surgebot's `mine` route with and without the Echo over many seeds and reports
// strand rate (path or straight distance > 10 cells for > 3 s), lag (cells from the core, median / p90 of per-seed
// medians), blinks per minute, and ◆/min with vs without the Echo in each mode (Drift and Surge gains should match).
// Usage: node tools/echobot.mjs [--seeds=12] [--minutes=10] [--build=mid] [--mode=drift,surge]
// S-71a (D-186, D-187): `--orders [--seeds=48] [--bases=1000,2000,3000]`, the M16 measure: surgebot's `deep` route, mid, 5 min,
// no Echo vs Mine / Defend / Auto at Echo levels 0 and 2 (all rows); means of gain / min (banked + carried), damage / min.
// 48 seeds a base, three bases pooled (S-120a, D-518: on 48 the Auto / Defend damage ratio still lands anywhere in 0.88–1.26),
// ~19 CPU-minutes, one worker thread a base. The `set` lines show each base alone (level 2; no verdict on them).
// S-71b (D-189): the M16 gate in smoke (tests/echoorder.cjs via gates.cjs).
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
import { runBot } from './surgebot.mjs';
import { CELL, ECHO_BLINK_CELLS } from '../src/config.js';
const SET = 48, BASES = [1000, 2000, 3000], GATE_SEEDS = SET * BASES.length; // S-120a (D-518): a verdict needs all 144

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const seeds = +arg('seeds', 12), minutes = +arg('minutes', 10), build = arg('build', 'mid');
const med = v => { const s = [...v].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : NaN; };
const p90 = v => { const s = [...v].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(0.9 * s.length))] : NaN; };

/** One seed with the Echo: the bot's own numbers plus the Echo's lag samples, strands and blinks. */
export function echoRun(seed, mode, mins = minutes) {
  const lags = []; let far = 0, strands = 0, blinks = 0, n = 0;
  const out = runBot({ seed, route: 'mine', build, mode, minutes: mins, echo: true, onTick: (g, dt) => {
    const e = g.echo; if (!e) return;
    if (e.blink && e.blink.phase === 'out' && e.blink.t <= dt + 1e-9) blinks++;
    const d = Math.hypot(e.x - g.player.x, e.y - g.player.y) / CELL;
    if (!e.blink && n++ % 30 === 0) lags.push(d);
    if (!e.blink && d > ECHO_BLINK_CELLS) { far += dt; if (far > 3 && far - dt <= 3) strands++; } else far = 0;
  } });
  return { ...out, lag: med(lags), strands, blinksMin: blinks / Math.max(out.minutes, 1e-9) };
}

const mean = v => v.reduce((a, b) => a + b, 0) / Math.max(v.length, 1);
const ORDER_ID = { mine: 'gather', defend: 'guard', auto: 'auto' };

/** S-71: one deep-route run; order null = no Echo. Damage = every integrity drop the core takes (heals don't count). */
export function orderRun(seed, mode, order, level, mins = 5) {
  let dmg = 0, last = null, sw = 0, e = null;
  const out = runBot({ seed, route: 'deep', build: 'mid', mode, minutes: mins, echo: !!order,
    setup: g => { if (order) { g.echoOrder = ORDER_ID[order]; g.echoLevels = { focus: level, volley: level, tether: level }; } },
    onTick: g => {
      const h = g.player.integrity; if (last !== null && h < last) dmg += last - h; last = h;
      if (g.echo !== e) { sw += e ? e.switches : 0; e = g.echo; } } });
  return { gain: out.gainMin, dmg: dmg / mins, sw: (sw + (e ? e.switches : 0)) / mins, out };
}

/** Every run of one base's seeds: { row name: [{ gain, dmg, sw }] }. */
export function orderSet(n, mins, base) {
  const runs = {};
  const row = (mode, order, level) => { const v = runs[`${mode} ${order || 'none'}${order ? ' L' + level : ''}`] = [];
    for (let s = 1; s <= n; s++) { const { gain, dmg, sw } = orderRun(base + s, mode, order, level, mins); v.push({ gain, dmg, sw }); } };
  for (const mode of ['surge', 'drift']) {
    row(mode, null, 0);
    for (const order of mode === 'surge' ? ['mine', 'defend', 'auto'] : ['auto']) for (const l of [0, 2]) row(mode, order, l);
  }
  return runs;
}
const means = sets => Object.fromEntries(Object.keys(sets[0]).map(k => { const v = sets.flatMap(s => s[k]);
  return [k, { gain: mean(v.map(x => x.gain)), dmg: mean(v.map(x => x.dmg)), sw: mean(v.map(x => x.sw)) }]; }));

/** S-71 (D-186): the pooled means of every set of runs and the gate verdict. Share = 1 − no-Echo gain / with-Echo gain (the gain it adds). */
export function ordersGate(sets, mins = 5) {
  const rows = means(sets), n = sets.reduce((k, s) => k + s['surge none'].length, 0), lines = [];
  for (const [k, r] of Object.entries(rows))
    lines.push(`${k.padEnd(16)} gain/min ${r.gain.toFixed(1)}, damage/min ${r.dmg.toFixed(1)}${/auto/.test(k) ? `, switches/min ${r.sw.toFixed(2)}` : ''}`);
  const band = x => x >= 0.8 && x <= 1.25, fails = [];
  for (const l of [0, 2]) {
    const [m, d, a, ad] = ['surge mine', 'surge defend', 'surge auto', 'drift auto'].map(k => rows[`${k} L${l}`]);
    const share = mode => 1 - rows[`${mode} none`].gain / rows[`${mode} auto L${l}`].gain;
    const added = mode => rows[`${mode} auto L${l}`].gain - rows[`${mode} none`].gain;
    const checks = [[`L${l} Auto gain / Mine ${(a.gain / m.gain).toFixed(3)} ≥ 0.9`, a.gain >= 0.9 * m.gain],
      [`L${l} Auto damage / Defend ${(a.dmg / d.dmg).toFixed(3)} ≤ 1.1`, a.dmg <= 1.1 * d.dmg],
      [`L${l} Auto gain Drift / Surge ${(ad.gain / a.gain).toFixed(3)} in 0.8–1.25`, band(ad.gain / a.gain)],
      // S-71b (D-189, Q-040): the added gain is a difference of noisy means and Surge's Echo spends time saving damage, so
      // the band is on Auto gain (line above); the added-gain ratio only has a 1.5 ceiling (144 seeds read 1.28 / 1.34).
      [`L${l} added gain Drift / Surge ${(added('drift') / added('surge')).toFixed(3)} ≤ 1.5 (D-189)`, added('drift') / added('surge') <= 1.5]];
    if (l === 2) for (const mode of ['surge', 'drift'])
      checks.push([`L2 ${mode} share ${(100 * share(mode)).toFixed(1)} % in 15–35 %`, share(mode) >= 0.15 && share(mode) <= 0.35]);
    for (const [txt, ok] of checks) { lines.push(`${ok ? 'ok  ' : 'FAIL'} ${txt}`); if (!ok) fails.push(txt); }
  }
  for (const [k, s] of sets.length > 1 ? sets.entries() : []) {
    const r = means([s]), g = key => r[key].gain, add = m => g(`${m} auto L2`) - g(`${m} none`), pc = m => (100 * add(m) / g(`${m} auto L2`)).toFixed(1);
    lines.push(`set ${k + 1} L2: share drift ${pc('drift')} / surge ${pc('surge')} %, Auto ÷ Mine ${(g('surge auto L2') / g('surge mine L2')).toFixed(3)}, Auto ÷ Defend ${(r['surge auto L2'].dmg / r['surge defend L2'].dmg).toFixed(3)}, ` +
      `Drift ÷ Surge ${(g('drift auto L2') / g('surge auto L2')).toFixed(3)}, added ${(add('drift') / add('surge')).toFixed(3)}`);
  }
  lines.push(n < GATE_SEEDS ? `gate: no verdict (${n} seeds < ${GATE_SEEDS}, D-518)` : `gate: ${fails.length ? 'FAIL' : 'PASS'} (${n} seeds × ${mins} min)`);
  return { rows, lines, pass: !fails.length };
}

const main = isMainThread && process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop());
if (!isMainThread && workerData?.orderSet) parentPort.postMessage(orderSet(...workerData.orderSet));
else if (main && process.argv.includes('--orders')) {
  const mins = +arg('minutes', 5), bases = arg('bases', BASES.join()).split(',').map(Number);
  const sets = await Promise.all(bases.map(base => new Promise((resolve, reject) => {
    const w = new Worker(new URL(import.meta.url), { workerData: { orderSet: [+arg('seeds', SET), mins, base] } });
    w.once('message', resolve); w.once('error', reject); w.once('exit', code => reject(new Error(`base ${base}: worker ended without a result (${code})`)));
  })));
  console.log(ordersGate(sets, mins).lines.join('\n'));
} else if (main) {
  for (const mode of arg('mode', 'drift,surge').split(',')) {
    const withE = [], without = [];
    for (let s = 1; s <= seeds; s++) {
      withE.push(echoRun(1000 + s, mode));
      without.push(runBot({ seed: 1000 + s, route: 'mine', build, mode, minutes }));
    }
    const a = med(withE.map(r => r.shardMin)), b = med(without.map(r => r.shardMin));
    console.log(`${mode} ${build} (${seeds} seeds × ${minutes} min): strands ${withE.reduce((k, r) => k + r.strands, 0)}, ` +
      `lag med ${med(withE.map(r => r.lag)).toFixed(2)} / p90 ${p90(withE.map(r => r.lag)).toFixed(2)} cells, ` +
      `blinks/min med ${med(withE.map(r => r.blinksMin)).toFixed(2)} / p90 ${p90(withE.map(r => r.blinksMin)).toFixed(2)}, ` +
      `◆/min ${b.toFixed(1)} → ${a.toFixed(1)} with Echo (×${(a / b).toFixed(3)}), stuck ${withE.filter(r => r.stuck).length}/${without.filter(r => r.stuck).length}`);
  }
}

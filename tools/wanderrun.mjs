// S-118b (M45, D-495 / D-500): the Wanderer's pay gate. Per seed, mode and ring: runBot route 'hook' (site families off; hunters, Glitches
// and weather on, as a real run) mines that ring's ore for MINE_S, then a visit is called (again every second until a path is clean).
// Follow: the bot flies after it down its tunnel until the gift is in its hold. Mine on: the same seed, the same minutes, no visit, goes on
// mining: its rate over RATE_S from that moment (a visit's half minute alone holds too few cells to say).
// Visit's worth = what the follower holds and banks over those minutes (ORE_WORTH; the gift, and what it met on the way).
// The bot holds its fire while its beam would cross the star it follows, as a player told that a beam sends it off does (S-121: all
// the 67 visits lost of 864 went to the bot's own beam). `dug`: a ring with no ore left before a visit was due (seed 42's Hearth holds 146 cells): no visit and no
// mining to weigh, so out of the pay and the band, but still a gift missed; any other visit that never comes fails the gate.
// Gate (smoke, mid build, 72 seeds × both modes × Hearth, Veil, Deep): visit ÷ mined 0.9–1.2 pooled, Surge ÷ Drift 0.9–1.1, ≥ 90 % of the
// visits end in a gift. Each ring is printed, not judged. The start build is info. Tune WANDER_PAY on a miss.
// Usage: node tools/wanderrun.mjs [--seeds=72] [--from=1] [--builds=mid] [--v]
import { runBot } from './surgebot.mjs';
import { CELL, T, ORE_KIND, ORE_WORTH } from '../src/config.js';
import { WANDER_HIT } from '../src/config-2.js';
import { callWanderer } from '../src/wander.js';

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
// --from=N (D-521): seeds N … N + seeds − 1, a second and a third set to read a miss or a pass on (D-518); the smoke's set starts at 1.
const FROM = Number(arg('from', 1)), SEEDS = Number(arg('seeds', 72)), BUILDS = arg('builds', 'mid').split(','), V = process.argv.includes('--v');
const MINE_S = 240, RATE_S = 240, CAP_MIN = 15, PAR = [0.9, 1.2], BAND = [0.9, 1.1], RINGS = ['hearth', 'veil', 'deep'];
const worthOf = b => Object.entries(ORE_WORTH).reduce((a, [k, v]) => a + (b[k] || 0) * v, 0), sum = (a, f) => a.reduce((x, y) => x + f(y), 0);

/** One run: { took (minutes from its coming to the gift in hand, or its end), got (worth in them), gift, rate (worth a minute, mining on) }. */
export function wanderRun(seed, mode, build, ring, follow) {
  let g = null, phase = 'mine', t0 = 0, w0 = 0, took = 0, got = 0, next = 0, seen = 0, home = false, v0 = null, dug = false; const bad = new Set();
  const held = () => worthOf(g.bank) + worthOf(g.cargo);
  const setup = q => { g = q; g.wander.force = 'calls'; const note = g.notify.bind(g); g.notify = ev => { if (ev === 'wander') seen = g.stats.time; note(ev); };
    const up = g.update.bind(g); g.update = (dt, m) => up(dt, m.fire && onStar(m.aim) ? { ...m, fire: false } : m); };
  /** Its beam, as aimed or as the core points now, would cross the star it follows: hold fire. */
  const onStar = aim => { const p = g.player, v = g.wander.visit; if (!follow || !v || v.gone !== null || !aim) return false;
    const dx = v.x - p.x, dy = v.y - p.y, R = (WANDER_HIT + 0.3) * CELL;
    return [Math.atan2(aim.y, aim.x), p.angle].some(a => { const ux = Math.cos(a), uy = Math.sin(a), k = Math.max(0, Math.min(g.beamRange(), dx * ux + dy * uy)), hit = g.world.raycast(p.x, p.y, ux, uy, g.beamRange()), e = hit ? Math.min(k, hit.dist) : k;
      return Math.hypot(dx - ux * e, dy - uy * e) <= R; }); };
  const mine = api => {
    if (g.cargoRoom() < 2) home = true; // all of it: the ring's edge already makes room
    if (home) { if (api.bankRun() === 'skip') api.tick(g.player); home = g.cargoTotal() > 0; return null; }
    api.setGoal('ore', i => ORE_KIND[g.world.cells[i]] && g.world.rings[i] === ring && !bad.has(i));
    const r = api.drive();
    if (r === 'skip') { const e = api.end(); if (e < 0) { dug = phase === 'mine' && !g.world.cells.some((c, i) => ORE_KIND[c] && g.world.rings[i] === ring && !bad.has(i)); return 'stop'; } bad.add(e); api.setGoal('', null); api.tick(g.player); }
    else if (r === 'arrived') { for (let k = 0; k < 50; k++) api.tick(g.player); api.setGoal('', null); }
    return null;
  };
  const brain = api => {
    const t = api.now(), p = g.player, W = g.wander;
    if (phase === 'mine') {
      const here = g.world.ring(Math.floor(p.x / CELL), Math.floor(p.y / CELL));
      if (t >= Math.max(MINE_S, next) && here === ring && !g.inNexus() && g.cargoRoom() >= Math.min(30, g.stat('cargo') - 1)) { // as a visit is met: out in the caves, with room for its gift
        next = t + 1;
        if (callWanderer(g)) { t0 = t; w0 = held(); phase = 'visit'; v0 = W.visit; if (!follow) W.visit = null; api.setGoal('', null); }
      }
      return mine(api);
    }
    if (!follow) { if (t - t0 >= RATE_S) { took = (t - t0) / 60; got = held() - w0; return 'stop'; } return mine(api); }
    const v = W.visit, loot = g.pickups.some(q => q.kept);
    if (!v && !loot || (seen && !loot)) { took = (t - t0) / 60; got = held() - w0; return 'stop'; }
    if (seen) { const q = g.pickups.find(q => q.kept), c = api.cellOf(q.x, q.y); api.setGoal('gift' + c, i => i === c); if (api.drive() !== 'moving') { api.tick(q); api.setGoal('', null); } return null; }
    // after it: the open floor of its tunnel some cells behind, re-planned as it goes
    const [x, y] = v.pts[Math.max(0, Math.floor((v.s - 3) / 0.5))], c = Math.floor(y) * g.world.w + Math.floor(x);
    if (Math.hypot(p.x - v.x, p.y - v.y) < 4 * CELL) { api.tick(p); return null; }
    api.setGoal('after' + Math.floor(t), i => i === c || (g.world.cells[i] === T.EMPTY && Math.hypot(i % g.world.w + 0.5 - v.x / CELL, Math.floor(i / g.world.w) + 0.5 - v.y / CELL) < 3.5));
    if (api.drive() !== 'moving') api.tick(p);
    return null;
  };
  // How the visit went (S-121; printed with --v): why it left, s until the bot was first near it, s near, s lost after that (of those: a foe about,
  // healing) and the farthest it fell behind, in cells.
  const how = { why: '', to: 0, near: 0, lost: 0, foe: 0, heal: 0, far: 0 };
  const onTick = (q, dt, { foe, healing }) => {
    if (!follow || !v0 || seen || v0.gone > dt) return;
    if (v0.close) { how.near += dt; return; }
    if (!how.near) { how.to += dt; return; }
    how.lost += dt; if (foe) how.foe += dt; if (healing) how.heal += dt; how.far = Math.max(how.far, Math.hypot(q.player.x - v0.x, q.player.y - v0.y) / CELL);
  };
  const r = runBot({ seed, route: 'hook', build, mode, minutes: CAP_MIN, anomaly: 'off', wander: 'on', setup, brain, onTick });
  if (v0) how.why = v0.why; for (const k in how) if (typeof how[k] === 'number') how[k] = +how[k].toFixed(1);
  return { seed, mode, build, ring, took, got, gift: seen > 0, came: phase === 'visit', dug, deaths: r.deaths, how };
}

if (process.argv[1].endsWith('wanderrun.mjs')) main();
function main() {
  let ok = SEEDS >= 8 && BUILDS.includes('mid');
  for (const build of BUILDS) {
    const rows = [], judged = build === 'mid', tag = judged ? '' : 'info: ';
    for (let ring = 0; ring < RINGS.length; ring++) for (const mode of ['drift', 'surge']) for (let k = FROM; k < FROM + SEEDS; k++) {
      const a = wanderRun(k * 7919, mode, build, ring, true), b = wanderRun(k * 7919, mode, build, ring, false);
      const r = { ...a, rate: b.got / Math.max(1e-9, b.took), both: a.came && b.came, dug: a.dug && b.dug }; if (V) console.log(JSON.stringify(r)); rows.push(r); }
    // Pooled by minutes: what the visits' minutes gave ÷ what the mean rate would have dug in them
    const par = all => { const R = all.filter(r => !r.dug); return sum(R, r => r.got) / Math.max(1e-9, sum(R, r => r.took) * sum(R, r => r.rate) / R.length); }, mean = (R, f) => sum(R, r => r[f]) / R.length;
    const say = (name, R) => `${name}: visit / mined ${par(R).toFixed(3)}, ${(mean(R, 'took') * 60).toFixed(0)} s, got ${mean(R, 'got').toFixed(1)}, mining ${mean(R, 'rate').toFixed(1)} worth/min, gifts ${R.filter(r => r.gift).length}/${R.length}, dug out ${R.filter(r => r.dug).length}, deaths ${sum(R, r => r.deaths)}`;
    RINGS.forEach((n, i) => { for (const mode of ['drift', 'surge']) console.log(`${tag}${build} ${n} ${mode} ${say('', rows.filter(r => r.ring === i && r.mode === mode)).slice(2)}`); });
    const v = par(rows), q = par(rows.filter(r => r.mode === 'surge')) / par(rows.filter(r => r.mode === 'drift')), g = rows.filter(r => r.gift).length / rows.length;
    const fine = v >= PAR[0] && v <= PAR[1], even = q >= BAND[0] && q <= BAND[1], given = g >= 0.9 && rows.every(r => r.both || r.dug);
    if (judged) ok = ok && fine && even && given;
    console.log(`${tag}${say(build + ' all', rows)}${judged ? (fine && given ? ' ok' : ' FAIL') : ''}`);
    console.log(`${tag}${build} band: Surge / Drift ${q.toFixed(3)} (${BAND.join('–')})${judged ? (even ? ' ok' : ' FAIL') : ''}`);
  }
  console.log(`gate: wanderer ${SEEDS < 8 || !BUILDS.includes('mid') ? 'no verdict (needs the mid build, ≥ 8 seeds)' : ok ? 'PASS' : 'FAIL'} (S-118b, ${SEEDS} seeds × 2 modes × ${RINGS.length} rings)`);
}

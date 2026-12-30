// S-117b a road carries power (power.js, D-492). smoke.cjs calls both. Node: each kind on and off by one Beacon, the 4 cells, a cut
// road, both modes, a reload, an old work's posts, the `geoderun --powered` gate's own line. Browser: the four tie lines on the real
// screen, the Relay's ring as wide as it banks, the Craft rows, the cost a frame. POWER_SHOT=file writes a 1280×720 screenshot.
const { newWorld } = require('./pinworld.cjs');
const quiet = new Proxy({}, { get: () => () => {} });
const go = (more = {}) => ({ move: { x: 0, y: 0 }, aim: null, fire: false, ...more });
const J = JSON.stringify, near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js'), { upgradeSave } = await import('../src/save.js');
  const { T, CELL, WARD_S, HEATSINK_MUL, HEATSINK_R, RELAY_R } = await import('../src/config.js'), C2 = await import('../src/config-2.js');
  const { roadGraph } = await import('../src/road.js'), { clearWorks } = await import('../src/work.js'), P = await import('../src/power.js');
  const { makeGeode, geodeWork, growS, updateGeodes } = await import('../src/geode.js'), { makeWard, updateWards } = await import('../src/ward.js');
  const { makeSink, sinkMul } = await import('../src/heatsink.js'), { makeRelay, relayAt, tryPlace } = await import('../src/craft.js');
  /** An open hall along the Nexus's row, Beacons laid at 13, 22, 31 through B: the last one is what powers. */
  const world = (mode = 'drift', more = {}) => {
    const g = new Game({ seed: 41, mode, audio: quiet, ...more }), w = g.world, cx = Math.floor(g.nexus.x / CELL), cy = Math.floor(g.nexus.y / CELL);
    g.spawnTimer = 1e9; g.god = true; g.hunters.length = 0; g.hunt.off = true; clearWorks(g);
    const i = (dx, dy = 0) => w.idx(cx + dx, cy + dy);
    const at = (dx, dy = 0) => Object.assign(g.player, { x: (cx + dx + 0.5) * CELL, y: (cy + dy + 0.5) * CELL, vx: 0, vy: 0 });
    const step = (o = go(), n = 1) => { for (let k = 0; k < n; k++) g.update(1 / 60, o); };
    const b = (dx, dy = 0) => { g.craft.beacon = Math.max(1, g.craft.beacon); g.craft.last = 'beacon'; at(dx, dy); step(go({ place: true })); return g.placeResult; };
    if (!more.save) { for (let x = cx; x <= cx + 50; x++) for (let y = cy - 3; y <= cy + 3; y++) if (w.cells[w.idx(x, y)] !== T.EMPTY) w.destroy(x, y); [13, 22, 31].forEach(d => b(d)); }
    return { g, w, i, at, step, b, rock: (dx, dy = 0) => w.retype(cx + dx, cy + dy, T.ROCK), mine: (dx, dy = 0) => w.destroy(cx + dx, cy + dy) };
  };

  { const W = world(), s = (dx, dy) => makeRelay(W.w, W.i(dx, dy)), on = [[35, 0], [31, 3], [34, 2]].map(q => !!P.powerOf(W.g, s(...q))), off = [[35, 1], [36, 0], [34, 3]].map(q => !!P.powerOf(W.g, s(...q)));
    W.rock(33); const buried = !!P.powerOf(W.g, s(34, 0));
    check('S-117b power reaches 4 cells from a lit Beacon, rock between or not, and no further', on.every(Boolean) && !off.some(Boolean) && buried, J({ on, off, buried })); }

  // The Geode: the clock, what the hint says is left, a cut road, a reload.
  const geode = mode => { const W = world(mode), { g } = W, s = makeGeode(W.w, W.i(35)); W.rock(36); g.geodes.push(s); W.at(45);
    const run = n => { const t = s.t; for (let k = 0; k < n; k++) updateGeodes(g, 1 / 60); return s.t - t; };
    const lit = run(60), left = geodeWork(g, s).left, says = (growS(s.kind) - s.t) / 1.5, t0 = s.t; W.rock(27); const kept = s.t, dark = run(60), slowLeft = geodeWork(g, s).left;
    W.mine(27); const back = run(60), h = world(mode, { save: upgradeSave(JSON.parse(J(g.toSave()))) }).g, q = h.geodes[0];
    let n = 0; while (!s.n && n < 9999) { updateGeodes(g, 1 / 60); n++; }
    return { lit, left: near(left, says), kept: kept === t0, dark, slow: near(slowLeft, growS(s.kind) - t0 - 1, 1e-3), back, load: !!q && near(q.t, t0 + 2.5, 1e-3) && P.geodeRate(h, q) === 1.5, grew: s.n, secs: n / 60, full: (growS(s.kind) - t0 - 2.5) / 1.5 }; };
  const gd = geode('drift'), gs = geode('surge');
  check('S-117b Geode: its clock runs 1.5 × in both modes and the seconds left say so; a rock on the road stops that at once and takes nothing it has grown; mined, or after a reload, it is back',
    [gd, gs].every(r => near(r.lit, 1.5, 1e-6) && r.left && r.kept && near(r.dark, 1, 1e-6) && r.slow && near(r.back, 1.5, 1e-6) && r.load && r.grew === 1 && near(r.secs, r.full, 0.05)), J({ gd, gs }));

  // The Relay: banks from 4 cells, picked up only from 2; the last Beacon taken away on the frame it would bank.
  const relay = mode => { const W = world(mode), { g } = W, r = makeRelay(W.w, W.i(35)); g.relays.push(r);
    const bank = dx => { g.cargo.shard = 5; g.depositTimer = 0; const b0 = g.bank.shard; W.at(dx); W.step(go(), 30); const n = g.bank.shard - b0; g.cargo.shard = 0; return n; };
    const wide = [bank(37), bank(38), bank(39)], reach = P.relayReach(g, r) / CELL; W.at(38); const pick = relayAt(g); g.craft.relay = 0; g.craft.beacon = 0; tryPlace(g); const still = g.relays.length === 1;
    W.at(31); W.step(go({ place: true })); const up = g.placeResult, dark = [bank(36), bank(38)], small = P.relayReach(g, r) === RELAY_R; W.b(31); return { wide, reach, pick: !pick && still, up, dark, small, again: bank(38) }; };
  const rd = relay('drift'), rs = relay('surge');
  check('S-117b Relay: on a lit road it banks from under 4 cells (3 yes, 4 no), B there still leaves it; its Beacon picked up: 2 cells again; laid again: back; the same in Surge',
    [rd, rs].every(r => r.wide[0] === 5 && r.wide[1] === 5 && r.wide[2] === 0 && r.reach === 4 && r.pick && r.up === 'picked' && r.dark[0] === 5 && r.dark[1] === 0 && r.small && r.again === 5), J({ rd, rs }));

  { const W = world('surge'), { g } = W, s = makeWard(W.w, W.i(33, 1)), f = { x: s.x + 2 * CELL, y: s.y, r: 4, hp: 1e6, maxHp: 1e6, flash: 0 };
    const shots = () => { s.t = 0; g.wards.push(s); g.enemies.push(f); g.wardShots = 0; for (let k = 0; k < 600; k++) updateWards(g, 1 / 60); g.wards.length = g.enemies.length = 0; return g.wardShots; };
    const lit = shots(); W.rock(27); const dark = shots(); s.t = WARD_S; g.wards.push(s); W.mine(27); updateWards(g, 1 / 60);
    check('S-117b Ward: a bolt every 0.5 s on a lit road, every 0.8 s off it (10 s: 20 and 13); lit while it waits, it waits no longer than 0.5 s', lit >= 19 && lit <= 20 && dark >= 12 && dark <= 13 && s.t <= C2.WARD_POWER_S, J({ lit, dark, t: s.t })); }

  { const W = world(), { g } = W, s = makeSink(W.w, W.i(35)); g.sinks.push(s); const mul = dx => { W.at(dx); return sinkMul(g); }, on = [mul(42), mul(43)]; W.rock(27); const off = [mul(40), mul(42)];
    check('S-117b Heat Sink: cools 7 cells round on a lit road, 5 off it', on[0] === HEATSINK_MUL && on[1] === 1 && off[0] === HEATSINK_MUL && off[1] === 1 && HEATSINK_R === 5, J({ on, off })); }

  // D-493: a reach ring shows only while it answers a question.
  { const { relayRingA } = await import('../src/craft.js'), { sinkRingA } = await import('../src/heatsink.js'), { wardRingA } = await import('../src/ward.js');
    const W = world(), { g } = W, r = makeRelay(W.w, W.i(35)), s = makeSink(W.w, W.i(35)); g.relays.push(r); g.sinks.push(s);
    const relay = (dx, n) => { W.at(dx); g.cargo.shard = n; return relayRingA(g, r); }, rl = [relay(39, 3), relay(39, 0), relay(35, 3), relay(42, 3), relay(43, 3)]; W.rock(27); rl.push(relay(40, 3), relay(41, 3)); W.mine(27);
    const sink = (dx, h) => { W.at(dx); g.heat = h; return sinkRingA(g, s); }, sk = [sink(42, 0.2), sink(42, 0), sink(43, 0.2)];
    W.at(45); const ward = (n, last) => { g.craft.ward = n; g.craft.relay = 1; g.craft.last = last; return wardRingA(g); }, wd = [ward(1, 'ward'), ward(1, 'relay'), ward(0, 'ward')]; W.at(35); wd.push(ward(1, 'ward'));
    check('S-115b rings: a Relay\'s at 4 cells (its reach lit) and up to 3 outside with cargo, none without or further; a Heat Sink\'s inside it with a hot beam; the Wards\' while B would place one',
      J(rl) === J([0.5, 0, 0.5, 0.5, 0, 0.5, 0]) && J(sk) === J([0.35, 0, 0]) && J(wd) === J([0.35, 0, 0, 0]), J({ rl, sk, wd })); }

  // An old work's posts: asleep nothing, awake power and a tie; a post not seen yet gets no tie.
  { const g = new Game({ seed: 4242, mode: 'drift', audio: quiet, size: 256 }), w = g.world, s = g.works.sites[0], p = s.posts[1], c = w.idx(Math.floor(p.x / CELL) + 2, Math.floor(p.y / CELL));
    g.spawnTimer = 1e9; g.hunters.length = 0; g.hunt.off = true; const q = makeGeode(w, c); g.geodes.push(q); const asleep = P.powerOf(g, q);
    const b = s.lay[0]; Object.assign(g.player, { x: b.x, y: b.y, vx: 0, vy: 0 }); g.craft.beacon = 1; g.craft.last = 'beacon'; g.update(1 / 60, go({ place: true })); g.update(1 / 60, go());
    const n = P.powerOf(g, q); w.explored[n ? n.i : 0] = 0; const hid = P.ties(g).length; w.explored[n ? n.i : 0] = 1; const seen = P.ties(g).length;
    check('S-117b an old work\'s post powers a Geode beside it once the work is awake, not before; no tie to a post not seen yet', !asleep && !!n && !!n.work && hid === 0 && seen === 1, J({ asleep: !!asleep, n: n && n.i, hid, seen })); }

  { const out = await require('./gates.cjs').run('geoderun.mjs', ['--powered']), line = k => out.split('\n').find(l => l.startsWith(k)) || '';
    check('S-117b powered Geode gate: three on lit roads from the start bank ≤ 1.15 × the unpowered whole on the same seeds, share ≤ 25 %, Drift / Surge 0.8–1.25 (geoderun.mjs --powered, 32 seeds × 20 min)',
      /gate: powered geode PASS \(S-117b, 32 seeds × 20 min, GEODE_POWER 1\.5/.test(out) && /share ≤ 25 % .* ok;/.test(line('powered mid band:')) && / ok$/.test(line('powered bank:')), [line('powered bank:'), line('powered mid band:')].join(' | ').slice(0, 330)); }
}

async function browserChecks(browser, url, check, errors, shot) {
  const pg = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  pg.on('pageerror', e => errors.push('power: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200); await pg.evaluate(() => { try { localStorage.clear(); } catch {} }); await pg.reload(); await pg.waitForTimeout(200);
  await newWorld(pg); await pg.waitForTimeout(200);
  const r = await pg.evaluate(async () => {
    const g = window.__lumen.game, R = window.__lumen.renderer, w = g.world, cx = w.w / 2, cy = w.h / 2, C = 32; g.ringsSeen = new Set([0, 1, 2, 3, 4]); g.spawnTimer = 1e9; g.scan.marks.length = 0;
    const [{ makeRelay }, { makeGeode }, { makeWard }, { makeSink }, P] = await Promise.all(['craft', 'geode', 'ward', 'heatsink', 'power'].map(f => import(`/src/${f}.js`)));
    for (let x = cx; x <= cx + 44; x++) for (let y = cy - 4; y <= cy + 4; y++) if (w.cells[w.idx(x, y)]) w.destroy(x, y);
    const i = (dx, dy) => w.idx(cx + dx, cy + dy);
    for (const [dx, dy] of [[37, -3], [36, -4], [37, -4], [38, -4]]) w.retype(cx + dx, cy + dy, 1);
    g.beacons.push(...[13, 22, 31, 38].map(d => ({ i: i(d, 0), x: (cx + d + 0.5) * C, y: (cy + 0.5) * C, r: 140 }))); g.relays.push(makeRelay(w, i(34, 2))); g.wards.push(makeWard(w, i(40, 2))); g.sinks.push(makeSink(w, i(41, -1))); g.geodes.push(makeGeode(w, i(36, -3)));
    for (let k = 0; k < w.explored.length; k++) w.explored[k] = 1;
    Object.assign(g.player, { x: (cx + 36.5) * C, y: (cy + 0.5) * C, vx: 0, vy: 0 });
    window.__P = P; window.__frame = () => new Promise(q => requestAnimationFrame(() => requestAnimationFrame(q)));
    return P.ties(g).length; });
  await pg.waitForTimeout(1200);
  if (shot) await pg.screenshot({ path: shot });
  const a = await pg.evaluate(async () => {
    const g = window.__lumen.game, R = window.__lumen.renderer, w = g.world, P = window.__P; await window.__frame();
    const lum = (x, y) => { const k = R.chunkK, X = Math.round(R.canvas.width / 2 + (x - R.cam.x) * k), Y = Math.round(R.canvas.height / 2 + (y - R.cam.y) * k), d = R.ctx.getImageData(X - 1, Y - 1, 3, 3).data; let m = 0; for (let i = 0; i < d.length; i += 4) m = Math.max(m, d[i + 1]); return m; };
    const mids = () => P.ties(g).map(({ s, n }) => [(s.x + n.x) / 2, (s.y + n.y) / 2]), pts = mids(), on = pts.map(p => lum(...p));
    const cost = []; for (let k = 0; k < 300; k++) { const t = performance.now(); for (let j = 0; j < 10; j++) { P.drawTies(R, R.ctx, g.player.x - 640, g.player.y - 360, 1280, 720); g.atDeposit(); } cost.push((performance.now() - t) / 10); }
    const reach = P.relayReach(g, g.relays[0]);
    w.retype(w.w / 2 + 17, w.h / 2, 1); await window.__frame(); const off = pts.map(p => lum(...p)), left = P.ties(g).length;
    return { on, off, left, reach, cost: cost.sort((x, y) => x - y)[150] }; });
  check('S-117b on the real screen: a tie line to each of a Geode, Relay, Ward and Heat Sink; the road cut, all four are gone the next frame',
    r === 4 && a.on.length === 4 && a.on.every((v, k) => v > a.off[k] + 40) && a.left === 0 && a.reach === 128, J(a));
  check('S-117b the ties and the wider Relay add ≤ 0.05 ms of script a frame', a.cost <= 0.05, String(a.cost));
  await pg.evaluate(() => { const g = window.__lumen.game; Object.assign(g.player, { x: g.nexus.x, y: g.nexus.y + 32, vx: 0, vy: 0 }); }); await pg.waitForTimeout(80);
  await pg.keyboard.press('e'); await pg.waitForTimeout(80); await pg.click('#matrix .tabs button[data-tab="craft"]');
  const rows = await pg.evaluate(() => Object.fromEntries([...document.querySelectorAll('#upgrade-list [data-id]')].map(e => [e.dataset.id, e.textContent])));
  check('S-117b the Craft rows of a Relay, Heat Sink, Ward and Geode say what a lit road adds; the Beacon\'s and no other', ['relay', 'sink', 'geode'].every(k => /Beside a lit road/.test(rows[k] || '')) && /Shoots faster next to a line of Beacons connected to the Nexus\./.test(rows.ward || '') && !/Beside a lit road/.test(rows.beacon || ''), J(Object.keys(rows)));
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.POWER_SHOT });

// S-118b the Wanderer (src/wander.js, src/wanderview.js, D-495 / D-500). smoke.cjs calls both. Node: over 24 seeds × 6 distances its path is
// whole, passes near the core and opens natural rock only, never near a site; 20 s near pays the ring's gift once, the same in both modes;
// a beam sends it off; when it comes and what it waits for; death, a mode switch, a hidden page and a reload in mid-visit; a Beacon and
// woven rock in its way stand; the Log; the pay's gate (tools/wanderrun.mjs). Browser: it comes in play, is seen in the dark, its mark, its
// gift's toast, reduced motion. WANDER_SHOT=prefix writes screenshots.
const { newWorld, findCard } = require('./pinworld.cjs'), { until } = require('./waits.cjs');
const J = JSON.stringify, SEEDS = 24, OUT = [12, 25, 40, 60, 85, 110];
const go = (more = {}) => ({ move: { x: 0, y: 0 }, aim: null, fire: false, ...more });

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js'), { T, CELL, NEXUS_RADIUS } = await import('../src/config.js'), C = await import('../src/config-2.js');
  const { callWanderer, updateWander } = await import('../src/wander.js'), { wanderHum, wanderToast } = await import('../src/wanderview.js'), { scanLog } = await import('../src/log.js');
  const { upgradeSave } = await import('../src/save.js'), { makeTutorial } = await import('../src/tutorial.js');
  const { WANDER_EVERY_S, WANDER_S, WANDER_SPEED, WANDER_NEAR, WANDER_KEEP_S, WANDER_PAY, WANDER_HURT_S, WANDER_FADE_S, WANDER_RETRY_S } = C;
  const cues = [], audio = new Proxy({}, { get: (_, k) => () => { cues.push(k); } });
  const mk = (o = {}) => { const g = new Game({ seed: 4242, mode: 'drift', audio, size: 256, settings: { reducedMotion: true }, ...o }); g.spawnTimer = 1e9; g.god = true; g.hunt.off = g.burrow.off = g.swarm.off = true; g.weather.force = g.rift.force = 'off'; return g; };
  const put = (g, x, y) => Object.assign(g.player, { x: x * CELL, y: y * CELL, vx: 0, vy: 0 });
  const spot = (g, d, a) => { const c = g.world.cx; put(g, Math.floor(c + Math.cos(a) * d) + 0.5, Math.floor(c + Math.sin(a) * d) + 0.5); };
  /** A visit called `d` cells out: the first heading round the Nexus that takes one. */
  const visit = (g, d = 30) => { for (let k = 0; k < 24; k++) { spot(g, d, k * 0.7); if (callWanderer(g)) return g.wander.visit; } return null; };
  const step = (g, s, each = null) => { for (let k = Math.round(s * 60); k > 0; k--) { if (each) each(g); g.update(1 / 60, go()); } };
  const beside = (cells = 2) => g => { const v = g.wander.visit; if (v) put(g, v.x / CELL + cells, v.y / CELL); };
  const kept = g => g.pickups.filter(p => p.kept).reduce((o, p) => ({ ...o, [p.kind]: (o[p.kind] || 0) + 1 }), {}), n = (g, ev) => g.events.filter(e => e === ev).length;

  { const bad = [], N = 256; let found = 0, near = 0, cut = 0; const all = SEEDS * OUT.length;
    for (let k = 1; k <= SEEDS; k++) for (const d of OUT) {
      const g = mk({ seed: k * 7919 }), w = g.world; spot(g, d, k * 1.3 + d);
      const px = g.player.x, py = g.player.y, tag = `${k}/${d}`; if (!callWanderer(g)) continue;
      found++; const v = g.wander.visit, was = w.cells.slice(), len = v.pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - v.pts[i][0], p[1] - v.pts[i][1]), 0);
      if (len < WANDER_S * WANDER_SPEED - 1 || Math.abs(Math.hypot(v.pts[0][0] - px / CELL, v.pts[0][1] - py / CELL) - C.WANDER_IN) > 0.01) bad.push(`${tag}: ${len.toFixed(0)} cells long`);
      if (v.pts.some(p => Math.hypot(p[0] - px / CELL, p[1] - py / CELL) <= WANDER_NEAR)) near++;
      while (g.wander.visit) { g.stats.time += 0.05; updateWander(g, 0.05); }
      const xy = i => [i % N, Math.floor(i / N)], site = [...g.chords.sites, ...g.seeps.sites, ...g.bolides.sites, ...g.knots.sites, ...g.anomaly.sites, ...w.allVaults, ...g.spires, ...g.vents.sites, ...g.bosses.list].map(s => [s.x, s.y]).concat([g.gel, g.seams, g.tempers, g.works, g.chords].flatMap(f => f.sites.flatMap(s => s.cells)).map(xy));
      for (let i = 0; i < was.length; i++) if (w.cells[i] !== was[i]) { cut++; const [x, y] = xy(i);
        if (was[i] !== T.ROCK && was[i] !== T.DENSE || w.cells[i] !== T.EMPTY || !w.broken[i] || site.some(q => Math.hypot(q[0] - x, q[1] - y) < 2) || Math.hypot(x + 0.5 - w.cx, y + 0.5 - w.cy) < NEXUS_RADIUS / CELL + 1) bad.push(`${tag}: cell ${x},${y} was ${was[i]}`); }
      if (g.stats.mined || g.pickups.length) bad.push(`${tag}: mined or paid`); }
    check(`S-118b its path, ${SEEDS} seeds × ${OUT.length} distances: ≥ 85 % have one, each ${WANDER_S * WANDER_SPEED} cells long from 14 cells off to within ${WANDER_NEAR} of the core; it opens natural rock only, ≥ 2 cells from every site, unmined, unpaid`,
      !bad.length && found >= all * 0.85 && near === found && cut / found > 30, J({ found, near, all, cut: Math.round(cut / found), bad: bad.slice(0, 4) })); }

  { const out = {}; for (const mode of ['drift', 'surge']) { const g = mk({ mode }), v = visit(g); cues.length = 0; g.events.length = 0;
      step(g, WANDER_KEEP_S - 1, beside()); const early = v.paid; step(g, 2, beside()); const pay = kept(g), floor = g.pickups.every(p => !g.world.solidAtPx(p.x, p.y)), evs = n(g, 'wander');
      g.events.length = 0; step(g, 15, beside(4)); const again = [n(g, 'wander'), cues.filter(c => c === 'wanderGift').length]; while (g.wander.visit) step(g, 1); out[mode] = { early, pay, floor, evs, again, end: n(g, 'wander-dive') }; }
    const D = out.drift; check(`S-118b ${WANDER_KEEP_S} s near it in all: its gift lies behind it on open floor, kept, once; the same in Surge`, !D.early && D.floor && D.evs === 1 && J(D.again) === '[0,1]' && D.end === 0 && [0, 1, 2].some(r => J(D.pay) === J(WANDER_PAY[r])) && J(out.surge) === J(D), J(out));
    const g = mk(), v = visit(g); step(g, 40, q => { put(q, q.wander.visit.x / CELL + WANDER_NEAR + 1, q.wander.visit.y / CELL); }); const off = !v.paid && v.near === 0;
    const h = mk(), u = visit(h); let k = 0; step(h, 44, q => { beside(k++ % 120 < 72 ? 2 : 9)(q); }); check('S-118b beyond 6 cells counts nothing; time near adds up over breaks', off && u.paid, J({ off, near: u.near })); 
    const rings = [12, 30, 60, 85, 110].map(d => { const q = mk(); visit(q, d); let ring = -1; const drop = q.spawnPickup.bind(q); q.spawnPickup = (x, y, ...r) => { ring = q.world.ring(Math.floor(x / CELL), Math.floor(y / CELL)); return drop(x, y, ...r); }; step(q, WANDER_KEEP_S + 1, beside()); return [ring, q.wander.last]; });
    check('S-118b the gift is its ring\'s, one of its ring\'s ore from the Shoal out', new Set(rings.map(r => r[0])).size === 5 && rings.every(([r, pay]) => J(pay) === J(WANDER_PAY[r])), J(rings)); }

  { const aim = (g, v, s, mode = 'focus') => { g.beamMode = mode; g.research[mode] = true; for (let k = Math.round(s * 60); k > 0 && g.wander.visit; k--) { put(g, v.x / CELL - 2.5, v.y / CELL); g.player.angle = 0; for (let x = -3; x <= 0; x++) { const cx = Math.floor(v.x / CELL) + x, cy = Math.floor(v.y / CELL); if (g.world.solid(cx, cy)) g.world.destroy(cx, cy); } g.update(1 / 60, go({ aim: { x: 1, y: 0 }, fire: true })); } };
    const run = (s, mode, paid = false) => { const g = mk(), v = visit(g); step(g, 3); if (paid) { step(g, WANDER_KEEP_S + 1, beside()); g.pickups.length = 0; } g.events.length = 0; aim(g, v, s, mode); step(g, WANDER_FADE_S + 0.1); const why = v.why; return { why, there: !!g.wander.visit, dive: n(g, 'wander-dive'), gift: Object.keys(kept(g)).length }; };
    const graze = run(WANDER_HURT_S / 2, 'focus'), hit = run(WANDER_HURT_S + 0.2, 'focus'), wide = run(1, 'wide'), pulse = run(2.5, 'pulse'), weave = run(1, 'weave'), after = run(1, 'focus', true);
    check('S-118b a beam held on it sends it off, gift lost (Focus, Wide, a Pulse burst); a graze or Weave does not; after its gift nothing is said',
      graze.there && !graze.dive && [hit, wide, pulse].every(r => r.why === 'beam' && !r.there && r.dive === 1 && !r.gift) && weave.there && !weave.dive && after.why === 'beam' && after.dive === 0, J({ graze, hit, wide, pulse, weave, after })); }

  { const a = mk(), b = mk({ mode: 'surge' }), start = a.wander.start, same = start === b.wander.start && start >= WANDER_EVERY_S[0] && start <= WANDER_EVERY_S[0] + WANDER_EVERY_S[1];
    const due = (setup, clear) => { const g = mk(); visit(g); g.wander.visit = null; const at = [g.player.x, g.player.y]; g.wander.fresh = false; setup(g); g.wander.start = g.stats.time; for (let k = 0; k < 20; k++) updateWander(g, 0.1, g.sheet); const held = !g.wander.visit;
      clear(g); [g.player.x, g.player.y] = at; for (let k = 0; k < 20; k++) updateWander(g, 0.1); return held && !!g.wander.visit && g.wander.start >= g.stats.time + WANDER_EVERY_S[0] - 1; };
    const w = { rift: due(g => { g.rift.open = {}; }, g => { g.rift.open = null; }), weather: due(g => { g.weather.kind = 'aurora'; }, g => { g.weather.kind = null; }), wake: due(g => { g.wake = {}; }, g => { g.wake = null; }),
      boss: due(g => { g.bossAwake = true; }, g => { g.bossAwake = false; }), sheet: due(g => { g.sheet = true; }, g => { g.sheet = false; }), nexus: due(g => put(g, g.world.cx, g.world.cy), () => {}) };
    const t = mk({ size: 160 }); makeTutorial(t); t.wander.fresh = false; let tut = 0; for (let s = 0; s < 3600; s += 5) { t.stats.time = s; updateWander(t, 5); if (t.wander.visit) tut++; }
    const m = mk(); m.wander.fresh = false; m.wander.start = 0; const pp = m.wander.path; let draws = 0; m.wander.path = () => { draws++; return pp(); }; m.stats.time = 1; const mid = [...m.chords.sites, ...m.knots.sites][0]; put(m, mid.x + 0.5, mid.y + 0.5); m.gel.sites.length = 0;
    const shut = [], real = m.world.w; for (let i = 0; i < real * real; i++) if (m.world.cells[i] !== T.BEDROCK) shut.push(i); m.works.sites.push({ cells: shut, on: false }); updateWander(m, 0.1); updateWander(m, 0.1); const once = draws; m.stats.time += WANDER_RETRY_S; updateWander(m, 0.1);
    check('S-118b the first comes 7–10 min in, the same in both modes; a due one waits out a rift, weather, a Wake, a boss, an open sheet and the Nexus ring, then comes; never in the tutorial; no clean path: again 5 s later',
      same && Object.values(w).every(Boolean) && tut === 0 && once === 2 && draws === 4 && !m.wander.visit, J({ start, w, tut, once, draws })); }

  { const g = mk({ mode: 'surge' }), v = visit(g); step(g, 10, beside()); const near = v.near; g.god = false; g.hurtPlayer(1e9, 0, 0); g.god = true; step(g, 0.1); const died = g.wander.visit === v && !v.paid && g.inNexus();
    g.setMode('drift'); step(g, 1); const sw = g.wander.visit === v && v.near === near; step(g, 11, beside()); const paid = J(kept(g)); g.update(0, go()); const cells = Buffer.from(g.world.broken).toString('base64');
    const save = JSON.parse(J(g.toSave())), h = mk({ save: upgradeSave(save) }); h.update(1 / 60, go()); const gone = !h.wander.visit && h.wander.start > h.stats.time && Buffer.from(h.world.broken).toString('base64') === cells && J(kept(h)) === paid && !('wander' in save);
    const late = { ...save, stats: { ...save.stats, time: 5000 } }, l = mk({ save: upgradeSave(JSON.parse(J(late))) }); l.update(1 / 60, go()); const skip = !l.wander.visit && l.wander.start > 5000 && l.wander.start <= 5000 + WANDER_EVERY_S[0] + WANDER_EVERY_S[1] + 1;
    const q = mk(), u = visit(q); q.wake = null; q.bossAwake = true; updateWander(q, 0.1); const off = u.why === 'end' && !u.paid;
    check('S-118b in mid-visit: your death, a mode switch or a still clock change nothing of it; a reload finds it gone, its tunnel open, its gift there, the next one ahead; a boss waking sends it on', died && sw && paid !== '{}' && gone && skip && off, J({ died, sw, paid, gone, skip, off })); }

  { const g = mk(), v = visit(g), w = g.world, at = s => { const [x, y] = v.pts[s * 2]; return [Math.floor(x), Math.floor(y)]; }, put1 = (s, t) => { const [x, y] = at(s); w.retype(x, y, t); return [x, y]; };
    const lay = put1(20, T.EMPTY); g.beacons.push({ i: w.idx(...lay), x: (lay[0] + 0.5) * CELL, y: (lay[1] + 0.5) * CELL, r: 160 }); const wove = put1(26, T.WOVEN), ore = put1(32, T.PRISM), rock = put1(38, T.DENSE), pos = [g.player.x, g.player.y];
    while (g.wander.visit) { g.stats.time += 0.05; updateWander(g, 0.05); } check('S-118b a Beacon, woven rock and ore in its way are left standing; dense rock opens', g.beacons.length === 1 && w.get(...wove) === T.WOVEN && w.get(...ore) === T.PRISM && w.get(...rock) === T.EMPTY && pos[0] === g.player.x); }

  { const g = mk(), v = visit(g), log = { met: {}, done: {}, foes: {} }; scanLog(log, g); const far = !!log.met.wander, hum = [wanderHum(g)]; step(g, 2, beside(3)); scanLog(log, g); const met = log.met.wander === 1 && !log.done.wander; hum.push(wanderHum(g)); put(g, v.x / CELL + 10, v.y / CELL); hum.push(wanderHum(g));
    step(g, 20, beside(3)); scanLog(log, g, { events: ['wander'] }); check('S-118b the Log: met once it is in your light, done by its gift; its bed is full near, half at 10 cells, silent from 14', !far && met && log.done.wander === 1 && hum[0] < 0.01 && hum[1] === 1 && Math.abs(hum[2] - 0.5) < 0.01 && wanderToast({ shard: 16, prism: 3 }) === 'The Wanderer leaves 16 ◆ + 3 ▲', J({ far, met, hum })); }

  { const out = await require('./gates.cjs').run('wanderrun.mjs'), line = k => out.split('\n').find(l => l.startsWith(k)) || '';
    check('S-118b Wanderer gate, mid build: ≥ 90 % of the visits followed end in a gift; their worth ÷ the mining they take the place of 0.9–1.2, Surge / Drift 0.9–1.1 (wanderrun.mjs, 72 seeds × 2 modes × 3 rings)',
      /gate: wanderer PASS/.test(out), `${line('mid all')} | ${line('mid band')}`); }
}

async function browserChecks(browser, url, check, errors, shot) {
  for (const [vw, vh, touch] of [[1280, 800, false], [390, 844, true]]) {
    const ctx = await browser.newContext({ viewport: { width: vw, height: vh }, hasTouch: touch, isMobile: touch }), pg = await ctx.newPage(), tag = `${vw}×${vh}`;
    pg.on('pageerror', e => errors.push('wander: ' + e.message));
    await pg.goto(url); await pg.waitForFunction(() => window.__lumen); await newWorld(pg, touch); await until(pg, () => window.__lumen.game.stats.time > 0.2);
    // Due now, by the game's own clock; the core out in the Veil, then kept 3 cells beside it.
    await pg.evaluate(async () => { const g = window.__lumen.game, { clearToasts } = await import('/src/toast.js'), { planPath } = await import('/src/wander.js'), { CELL } = await import('/src/config.js');
      g.god = true; g.stats.upgrades = 1; g.stats.mined = 5; g.ringsSeen = new Set([0, 1, 2, 3, 4]); g.burrow.off = g.swarm.off = g.hunt.off = true; g.weather.force = g.rift.force = 'off'; g.nexusLevels.radiance = 0;
      for (let k = 0; k < 24; k++) { const x = Math.floor(g.world.cx + Math.cos(k * 0.7) * 30), y = Math.floor(g.world.cy + Math.sin(k * 0.7) * 30); if (planPath(g, x + 0.5, y + 0.5, (() => { let q = 0; return () => (q++ ? 0.2 : 0.5); })())) { Object.assign(g.player, { x: (x + 0.5) * CELL, y: (y + 0.5) * CELL, vx: 0, vy: 0 }); break; } }
      clearToasts(); g.wander.start = g.stats.time; });
    const came = await until(pg, () => !!window.__lumen.game.wander.visit, null, 9000);
    await pg.evaluate(() => { const g = window.__lumen.game, up = g.update.bind(g); window.__near = 7; g.update = (dt, i) => { const v = g.wander.visit; if (v && window.__near) { g.player.x = v.x + window.__near * 32; g.player.y = v.y; g.player.vx = g.player.vy = 0; } return up(dt, i); }; });
    const said = (await findCard(pg, 'wander', 9000)) === 'wander' && (await pg.evaluate(() => document.getElementById('find-act').textContent)) === "Fly beside it for 20 seconds and it leaves you a gift. Don't shoot it, or it runs away.";
    // Its own pixels over the darkness, against the same place without it; still under reduced motion, turning without.
    await until(pg, () => window.__lumen.game.wander.visit?.age > 2.5);
    const px = await pg.evaluate(async () => { const L = window.__lumen, g = L.game, { drawWander, drawWanderMark } = await import('/src/wanderview.js'), c = document.createElement('canvas'); c.width = c.height = 240; const k = c.getContext('2d', { willReadFrequently: true }), v = g.wander.visit;
      const look = (motion, time) => { k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, 240, 240); k.translate(120 - v.x, 120 - v.y); drawWander({ game: { wander: { visit: v, lights: [] }, motionOn: () => motion }, time, glowPad: b => b * 2 }, k, v.x - 120, v.y - 120, 240, 240); return [...k.getImageData(0, 0, 240, 240).data].filter((_, i) => i % 4 === 3); };
      const diff = (a, b) => a.reduce((s, q, i) => s + (Math.abs(q - b[i]) > 40 ? 1 : 0), 0), a = look(true, 1), wide = a.reduce((m, q, i) => (q > 120 ? Math.max(m, Math.abs(i % 240 - 120)) : m), 0); const lights = g.wander.lights.length;
      let marks = 0; drawWanderMark(new Proxy({}, { get: (_, q) => (q === 'fill' ? () => { marks++; } : () => {}), set: () => true }), g, 0.1); return { wide, turn: diff(a, look(true, 2)), still: diff(look(false, 1), look(false, 2)), lights, marks }; });
    if (shot) await pg.screenshot({ path: `${shot}-dark-${vw}.png` });
    check(`S-118b ${tag}: it comes in play by its clock; the first one has its card; a star 4 cells across that turns (still under reduced motion), a light of its own and a mark on the map`, came && said && px.wide >= 58 && px.wide <= 76 && px.turn > 200 && px.still === 0 && px.lights === 1 && px.marks === 1, J({ came, said, px }));
    await pg.evaluate(() => { window.__near = 3; window.__lumen.game.wander.visit.near = 17; });
    await until(pg, () => window.__lumen.game.wander.visit?.near > 18.5); if (shot) await pg.screenshot({ path: `${shot}-near-${vw}.png` });
    const gift = await until(pg, () => /^The Wanderer leaves 16 ◆ \+ 3 ▲$|^The Wanderer leaves 12 ◆$/.test(document.getElementById('toast').textContent), null, 6000), saved = await pg.evaluate(() => { const g = window.__lumen.game, s = JSON.parse(localStorage.getItem('lumencore.save.v1') || 'null'); return s ? s.pickups.filter(p => p[3] === 1).length : Object.keys(localStorage); });
    const done = await until(pg, () => /^Log: Wanderer done \(1 \/ 19\)$/.test(document.getElementById('toast').textContent), null, 6000); if (shot) await pg.screenshot({ path: `${shot}-gift-${vw}.png` });
    check(`S-118b ${tag}: its gift says what it is, then the Log; the gift is in the save at once`, gift && done && saved > 0, J({ gift, done, saved }));
    await ctx.close();
  }
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.WANDER_SHOT });

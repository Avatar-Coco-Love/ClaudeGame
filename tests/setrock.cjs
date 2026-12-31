// S-117c set rock (M44, D-496 / D-504, src/weave.js `setHere`). smoke.cjs calls both. Node: a cell woven ≤ 4 cells from a lit road node is set
// (T.SET): no clock, its ◆ back once at one beam hit, on the floor when the hold is full; elsewhere, on a road's line, within 12 cells of a Spire
// or lair, on an old work's missing post or past 160 it is woven as before; B-187: never on a post or machine; saved, format 48, junk, Grow;
// a closed den: no hunter comes or waits, one gap: they do; no kind of cell list forgets it. B-191: a core hugging a wall loads where it was.
// Browser: laid in play by a lit Beacon, steady on the screen, there after a reload. SETROCK_SHOT=dir writes screenshots.
const { newWorld } = require('./pinworld.cjs'), { until } = require('./waits.cjs');
const J = JSON.stringify, quiet = new Proxy({}, { get: () => () => {} }), still = { move: { x: 0, y: 0 }, fire: false, aim: null };

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js'), { layWoven, weaveRefusal, setHere } = await import('../src/weave.js'), { roadGraph } = await import('../src/road.js');
  const { CELL, T, WEAVE_LIFE_S, WEAVE_MAX, MATERIAL } = await import('../src/config.js'), { SET_MAX } = await import('../src/config-2.js');
  const { upgradeSave, STEPS } = await import('../src/save.js'), { growSave } = await import('../src/grow.js'), { frameOffset } = await import('../src/world.js'), { BEAM_NOTE } = await import('../src/beamnote.js');
  /** A clear square 26 cells to the east of the Nexus with a row of Beacons out to it. */
  const lab = ({ mode = 'drift', seed = 4242, size = 256, to = 26 } = {}) => {
    const g = new Game({ seed, mode, audio: quiet, size }), w = g.world, cx = w.cx, cy = w.cy;
    g.burrow.off = g.swarm.off = g.hunt.off = true; g.wander.force = 'off'; g.spawnTimer = 1e9; g.god = true; g.cargo.shard = 40; g.upgrades.cargo = 8;
    const open = (x0, y0, x1, y1, t = T.EMPTY) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { w.retype(cx + x, cy + y, t); if (!t) w.broken[w.idx(cx + x, cy + y)] = 1; } };
    open(6, -9, 44, 9); w.breaks++;
    const lay = (x, y = 0) => g.beacons.push({ i: w.idx(cx + x, cy + y), x: (cx + x + 0.5) * CELL, y: (cy + y + 0.5) * CELL, r: 160 });
    for (let x = 10; x <= to; x += 8) lay(x);
    const at = (x, y) => { Object.assign(g.player, { x: (cx + x + 0.5) * CELL, y: (cy + y + 0.5) * CELL, vx: 0, vy: 0 }); }; at(26, 3);
    return { g, w, cx, cy, open, lay, at, get: (x, y) => w.get(cx + x, cy + y), weave: (x, y) => { const why = weaveRefusal(g, cx + x, cy + y); if (!why) layWoven(g, cx + x, cy + y); return why || (w.get(cx + x, cy + y) === T.SET ? 'set' : 'woven'); },
      step: (s, intent = still) => { for (let k = 0; k < Math.round(s * 30); k++) { const { x, y } = g.player; g.update(1 / 30, intent); Object.assign(g.player, { x, y, vx: 0, vy: 0 }); } } };
  };

  { const out = {}; for (const mode of ['drift', 'surge']) { const L = lab({ mode }), g = L.g, n = g.cargo.shard, lit = roadGraph(g).lit.length, r = [L.weave(26, 4), L.weave(26, -3), L.weave(30, 0), L.weave(26, 5), L.weave(22, 0)];
      g.beacons.length = 0; g.stats.time = 100; L.step(WEAVE_LIFE_S + 1); out[mode] = [lit, r.join(), n - g.cargo.shard, L.get(26, 4) === T.SET && L.get(26, -3) === T.SET && L.get(30, 0) === T.SET, L.get(26, 5), L.get(22, 0), g.weave.live.length, g.weave.set.size].join('|'); }
    check('S-117c woven ≤ 4 cells from a lit Beacon it stays, 45 s and the road itself gone; 5 cells off or on the road\'s line it is woven and opens as before; 1 ◆ each; Drift = Surge',
      out.drift === '3|set,set,set,woven,woven|3|true|0|0|0|3' && out.surge === out.drift, J(out)); }

  // A box round the outer Beacon, laid cell after cell across the road that lights it: set but for the gate, which opens and lights it again.
  { const L = lab({ to: 18 }), g = L.g, out = []; L.at(18, 1); for (let y = -3; y <= 3; y++) for (let x = 16; x <= 20; x++) if (x === 16 || x === 20 || Math.abs(y) === 3) out.push([x, y, L.weave(x, y)]);
    const wove = out.filter(o => o[2] !== 'set'), dark = roadGraph(g).lit.length, past = L.weave(12, 0); g.beacons.pop(); const gone = L.weave(20, 4); L.lay(18); L.step(WEAVE_LIFE_S + 1);
    check('S-117c a ring drawn across your own road is set all the way but for the cell on the line, a gate that opens again', out.length === 20 && wove.length === 1 && J(wove[0]) === '[16,0,"woven"]' && dark === 1 && past === 'woven' && gone === 'woven' && roadGraph(g).lit.length === 2 && g.weave.set.size === 19, J({ wove, dark, past, gone, lit: roadGraph(g).lit.length, set: g.weave.set.size })); }

  { const D = lab({ to: 18 }); D.g.beacons.splice(0, 1); const dark = [roadGraph(D.g).lit.length, D.weave(18, 3)];
    const S = lab(); S.at(26, -1); const sp = S.g.spires[0], was = { x: sp.x, y: sp.y }; Object.assign(sp, { x: S.cx + 26, y: S.cy + 15 }); const near = S.weave(26, 3), off = S.weave(26, 2); Object.assign(sp, was);
    const B = lab(); B.at(26, 1); const b = B.g.bosses.list[0]; Object.assign(b, { x: B.cx + 26, y: B.cy - 15 }); const lair = B.weave(26, -3), out = B.weave(26, -2);
    check('S-117c by a dark road, or within 12 cells of a Spire or a lair, it is woven', dark.join() === '0,woven' && near === 'woven' && off === 'set' && lair === 'woven' && out === 'set', J({ dark, near, off, lair, out })); }

  { const L = lab(), W = L.g.weave.set; for (let k = 1; k < SET_MAX; k++) W.add(-k); const last = L.weave(26, 4), full = L.weave(26, -4);
    check('S-117c at most 160 a world: past it a woven cell is laid', SET_MAX === 160 && last === 'set' && full === 'woven' && W.size === 160, J({ last, full, n: W.size })); }

  // One beam hit, by play; the ◆ comes back once; a full hold drops it; the floor keeps its own past.
  { const L = lab(), g = L.g, i = L.w.idx(L.cx + 28, L.cy + 3), bit = L.w.broken[i]; L.at(26, 3); g.player.angle = 0; const w1 = L.weave(28, 3), c0 = g.cargo.shard, m = g.stats.mined, east = { move: { x: 0, y: 0 }, fire: true, aim: { x: 1, y: 0 } };
    g.update(1 / 60, east); const c1 = g.cargo.shard; for (let k = 0; k < 20; k++) g.update(1 / 60, still); const one = [w1, c1 - c0, g.cargo.shard - c0, L.get(28, 3), g.stats.mined - m, L.w.broken[i] === bit, g.weave.set.size].join();
    const F = lab(), f = F.g; F.at(26, 3); f.player.angle = 0; F.weave(28, 3); f.cargo.shard += f.cargoRoom(); const full = f.cargo.shard; f.update(1 / 60, east); const loose = f.pickups.filter(p => p.kind === 'shard' && p.kept).length;
    check('S-117c one beam hit opens set rock, not mined; its ◆ is back in the hold once, or on the floor when the hold is full', one === `set,1,1,${T.EMPTY},0,true,0` && f.cargo.shard === full && loose === 1, J({ one, full, now: f.cargo.shard, loose })); }

  // B-187 and the missing posts.
  { const L = lab(), g = L.g, s = g.works.sites.find(q => q.on), at = n => [n.i % L.w.w, Math.floor(n.i / L.w.w)], no = [s.machine, ...s.posts].map(n => weaveRefusal(g, ...at(n))), gap = weaveRefusal(g, ...at(s.lay[0]));
    s.awake = true; g.road.dirty = true; const lit = roadGraph(g).lit.some(n => n.work === s), stands = weaveRefusal(g, ...at(s.lay[0])); s.awake = false; g.road.dirty = true;
    const [lx, ly] = at(s.lay[0]), b = [[1, 1], [1, -1], [-1, 1], [-1, -1], [0, 1], [1, 0], [0, -1], [-1, 0]].map(([a, c]) => [lx + a, ly + c]).find(([x, y]) => L.w.get(x, y) === T.EMPTY);
    roadGraph(g); g.road.dirty = false; g.road.lit = [{ x: (b[0] + 0.5) * CELL, y: (b[1] + 0.5) * CELL }]; g.road.links = []; const post = setHere(g, lx, ly), beside = setHere(g, 2 * b[0] - lx, 2 * b[1] - ly);
    check('S-117c B-187: rock is never woven over an old work\'s posts or machine, nor over the posts it sets on waking; before that only for 45 s', no.every(v => v === 'body') && gap === null && lit && stands === 'body' && !post && beside, J({ no, gap, lit, stands, post, beside })); }

  // Saved; format 48; junk; Grow.
  { const L = lab({ size: 160, to: 26 }), g = L.g; for (const [x, y] of [[26, 4], [27, 3], [24, -2]]) L.weave(x, y); L.weave(26, 7); L.at(27, 1); L.step(0.1); const s = JSON.parse(J(g.toSave())), cells = g.weave.set;
    const back = new Game({ seed: 4242, mode: 'drift', audio: quiet, save: upgradeSave(JSON.parse(J(s))) }), same = s.set.length === 3 && s.set.every(i => back.world.cells[i] === T.SET && back.weave.set.has(i)) && back.weave.set.size === 3 && !back.world.cells.includes(T.WOVEN) && back.player.x === g.player.x;
    const rock = back.world.cells.findIndex(t => t === T.ROCK), bad = [1.5, -1, 1e9, '7', null, s.set[0], s.set[0], rock, back.beacons[0].i, L.w.idx(L.cx, L.cy), L.w.idx(L.cx + 27, L.cy + 1)];
    const j = new Game({ seed: 4242, mode: 'drift', audio: quiet, save: { ...JSON.parse(J(s)), set: bad } }), junk = [...j.weave.set].join() === String(s.set[0]) && j.world.cells.filter(t => t === T.SET).length === 1 && j.world.cells[rock] === T.ROCK && new Game({ seed: 4242, mode: 'drift', audio: quiet, save: { ...s, set: 'x' } }).weave.set.size === 0;
    const open = []; for (let i = 0; i < s.size * s.size && open.length < 200; i++) if (back.world.cells[i] === T.EMPTY) open.push(i); const cap = new Game({ seed: 4242, mode: 'drift', audio: quiet, save: { ...JSON.parse(J(s)), set: open } }).weave.set.size;
    check('S-117c saved and loaded where it stands, woven cells not; junk, rock, a placed thing, the Nexus and the core are left alone; ≤ 160', same && junk && cap <= SET_MAX && cap > 100, J({ set: s.set, same, junk, cap }));
    const old = JSON.parse(J(s)); delete old.set; delete old.mods; old.v = STEPS.findIndex(f => /set: \[\]/.test(String(f))) + 1; const from = old.v, up = upgradeSave(JSON.parse(J(old))), o = new Game({ seed: 4242, mode: 'drift', audio: quiet, save: up }), t = JSON.parse(J(o.toSave())), diff = Object.keys(old).filter(k => k !== 'v' && J(old[k]) !== J(t[k]));
    check('S-117c a save from before (format 48) loads with none and everything else as it was (D-005)', from === 48 && up.set.length === 0 && o.weave.set.size === 0 && !diff.length, J({ from, diff }));
    const O = frameOffset(256, 160), G = new Game({ seed: 4242, mode: 'drift', audio: quiet, save: upgradeSave(growSave(JSON.parse(J(s)))) }), want = [...cells].map(i => (Math.floor(i / 160) + O) * 256 + i % 160 + O).sort();
    check('S-117c Grow moves it with the ground; a new world starts with none', [...G.weave.set].sort().join() === want.join() && lab().g.toSave().set.length === 0, J({ grown: [...G.weave.set], want })); }

  // B-191: natural rock (the Nexus's own room) and a set wall, pressed from each side.
  { const { collides } = await import('../src/body.js'), out = []; for (const walls of ['rock', 'set']) for (const [x, y] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const L = lab({ size: 160 }), g = L.g, room = walls === 'set'; g.upgrades.thrust = 0;
      if (room) { for (let b = -3; b <= 3; b++) for (let a = 23; a <= 29; a++) if (a === 23 || a === 29 || Math.abs(b) === 3) { const i = L.w.idx(L.cx + a, L.cy + b); L.w.cells[i] = T.SET; g.weave.set.add(i); } L.at(26, 1); }
      else { const f = new Game({ seed: 4242, mode: 'drift', audio: quiet, size: 160 }); g.world.cells.set(f.world.cells); g.world.broken.fill(0); L.at(0, 0); }
      g.beacons.length = 0; for (let k = 0; k < 120; k++) g.update(1 / 60, { move: { x, y }, fire: false, aim: null });
      const b = new Game({ seed: 4242, mode: 'drift', audio: quiet, save: JSON.parse(J(g.toSave())) }), d = Math.hypot(b.player.x - g.player.x, b.player.y - g.player.y); if (d > 1.5 || collides(b.world, b.player.x, b.player.y, b.player.r) || b.weave.set.size !== g.weave.set.size) out.push(`${walls} ${x},${y}: ${d.toFixed(1)} px`); }
    check('S-117c B-191: a core pressed against a wall, natural or set, loads where it was, never sent home', !out.length, out.join(' · ')); }

  // A den. The hunters' own clock, Surge, 90 s, the core still inside.
  { const den = (type, gap) => { const L = lab({ mode: 'surge' }), g = L.g; g.hunt.off = false; g.weave.set.clear();
      for (let y = -4; y <= 4; y++) for (let x = 22; x <= 30; x++) if (x === 22 || x === 30 || Math.abs(y) === 4) { if (gap && x === 30 && y === 2) continue; const i = L.w.idx(L.cx + x, L.cy + y); L.w.cells[i] = type; if (type === T.SET) g.weave.set.add(i); else g.weave.live.push({ x: L.cx + x, y: L.cy + y, age: -1e9 }); }
      L.w.breaks++; g.road.dirty = true; L.at(26, 0); let stuck = 0, sealed = 0; g.enemies.length = 0;
      for (let k = 0; k < 90 * 30; k++) { L.at(26, 0); g.spawnTimer = 1e9; g.player.invuln = 1e9; g.update(1 / 30, still); g.events.length = 0; for (const e of g.hunters) { stuck = Math.max(stuck, e.stall || 0); if (e.sealed) sealed++; } }
      return { spawned: g.hunt.spawned, waiting: g.hunters.length, reached: g.hunt.reached, sealed, stuck: +stuck.toFixed(1) }; };
    const shut = den(T.SET, false), one = den(T.SET, true);
    const { makeTracer } = await import('../src/hunter.js'); // one already out when the last cell closes
    const wait = type => { const L = lab({ mode: 'surge' }), h = L.g; h.hunt.off = false; h.hunt.timer = h.hunt.pincer = 1e9; for (let y = -4; y <= 4; y++) for (let x = 22; x <= 30; x++) if (x === 22 || x === 30 || Math.abs(y) === 4) { const i = L.w.idx(L.cx + x, L.cy + y); L.w.cells[i] = type; if (type === T.SET) h.weave.set.add(i); else h.weave.live.push({ x: L.cx + x, y: L.cy + y, age: -1e9 }); }
      L.w.breaks++; const e = makeTracer(h, L.cx + 36, L.cy); h.hunters.push(e); let sealed = false; for (let k = 0; k < 10 * 30; k++) { L.at(26, 0); h.player.invuln = 1e9; h.update(1 / 30, still); sealed ||= !!e.sealed; } return { gone: !h.hunters.includes(e), sealed }; };
    const set = wait(T.SET), wove = wait(T.WOVEN);
    check('S-117c a closed den of set rock: no hunter comes and none waits; with one cell open they reach the core; none stalls past its 6 s', shut.spawned === 0 && shut.waiting === 0 && shut.sealed === 0 && one.spawned > 0 && one.reached > 0 && one.sealed === 0 && shut.stuck <= 6 && one.stuck <= 6, J({ shut, one }));
    check('S-117c one that was already out gives up at set rock (behind a woven wall it waits)', set.gone && !set.sealed && !wove.gone && wove.sealed, J({ set, wove })); }

  { const { faceted } = await import('../src/facets.js'), L = lab(), g = L.g, w = L.w, k = g.knots.sites.find(s => s.on), { islandSize } = await import('../src/knot.js');
    for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (x || y) w.cells[w.idx(k.x + x, k.y + y)] = Math.max(Math.abs(x), Math.abs(y)) === 1 ? T.SET : T.EMPTY;
    check('S-117c set rock is open floor to a Knot\'s moat, has no facets, no yield and a note of its own', islandSize(w, k) === 1 && !faceted(T.SET) && MATERIAL[T.SET].yield === null && /◆ back/.test(BEAM_NOTE[T.SET]) && WEAVE_MAX === 24, islandSize(w, k)); }
}

async function browserChecks(browser, url, check, errors, shot) {
  for (const [vw, vh] of [[1280, 800], [390, 844]]) {
    const touch = vw < 500, ctx = await browser.newContext({ viewport: { width: vw, height: vh }, hasTouch: touch, isMobile: touch }), pg = await ctx.newPage(); pg.on('pageerror', e => errors.push('setrock: ' + e.message));
    await pg.goto(url); await pg.waitForTimeout(200); await newWorld(pg); await pg.waitForTimeout(200);
    await pg.evaluate(async () => {
      const g = window.__lumen.game, { CELL } = await import('/src/config.js'), W = await import('/src/weave.js'), w = g.world, cx = w.cx, cy = w.cy;
      g.demo = false; g.burrow.off = g.swarm.off = g.hunt.off = true; g.wander.force = 'off'; g.spawnTimer = 1e9; g.research.weave = true; g.upgrades.cargo = 8; g.cargo.shard = 60;
      for (let y = -7; y <= 7; y++) for (let x = 6; x <= 28; x++) { const i = w.idx(cx + x, cy + y); if (w.cells[i]) w.destroy(cx + x, cy + y); }
      for (const x of [10, 18]) g.beacons.push({ i: w.idx(cx + x, cy), x: (cx + x + 0.5) * CELL, y: (cy + 0.5) * CELL, r: 160 });
      Object.assign(g.player, { x: (cx + 18.5) * CELL, y: (cy + 1.5) * CELL, vx: 0, vy: 0, angle: 0 }); w.reveal(g.player.x, g.player.y, 500);
      for (let y = -3; y <= 3; y++) for (let x = 15; x <= 21; x++) if ((x === 15 || x === 21 || Math.abs(y) === 3) && !W.weaveRefusal(g, cx + x, cy + y)) W.layWoven(g, cx + x, cy + y); // on the road's line (x 15): woven
      for (let y = -2; y <= 2; y++) if (!W.weaveRefusal(g, cx + 24, cy + y)) W.layWoven(g, cx + 24, cy + y); // too far: woven
      window.__cells = () => { const c = window.__lumen.game.world.cells; return [c.filter(t => t === 21).length, c.filter(t => t === 16).length]; };
    });
    await pg.waitForTimeout(400); const now = await pg.evaluate(() => window.__cells());
    // The terrain's own drawing of a set cell: a plate and the lattice, no blink.
    const px = await pg.evaluate(async () => { const { paintChunk } = await import('/src/terrain.js'), { CELL, CHUNK } = await import('/src/config.js'), g = window.__lumen.game, w = g.world, i = [...g.weave.set][0], x = i % w.w, y = Math.floor(i / w.w), c = document.createElement('canvas'); c.width = c.height = CELL * CHUNK;
      paintChunk(w, c, Math.floor(x / CHUNK), Math.floor(y / CHUNK)); const d = c.getContext('2d', { willReadFrequently: true }), at = (a, b) => [...d.getImageData((x % CHUNK) * CELL + a, (y % CHUNK) * CELL + b, 1, 1).data]; return { mid: at(CELL / 2, CELL / 2), side: at(CELL / 2, 9) }; });
    if (shot) await pg.screenshot({ path: `${shot}/setrock-${vw}.png` });
    await pg.evaluate(() => { window.dispatchEvent(new Event('pagehide')); }); const saved = await pg.evaluate(() => (JSON.parse(localStorage.getItem('lumencore.save.v1')) || {}).set?.length);
    await pg.reload(); await pg.waitForTimeout(300); await pg.click('#continue').catch(() => {}); await until(pg, () => window.__lumen.game && window.__lumen.game.weave.set.size > 0).catch(() => {});
    const back = await pg.evaluate(() => { const c = window.__lumen.game.world.cells; return [c.filter(t => t === 21).length, c.filter(t => t === 16).length]; });
    check(`S-117c ${vw}×${vh}: laid by a lit Beacon it is set, on the line and past 4 cells woven; drawn as a lit lattice on a plate; a reload keeps the set ones only`,
      now[0] === 19 && now[1] >= 5 && saved === now[0] && back[0] === now[0] && back[1] === 0 && px.mid[0] > 180 && px.side[3] > 200 && px.side[0] < 90, J({ now, saved, back, px }));
    await ctx.close();
  }
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.SETROCK_SHOT });

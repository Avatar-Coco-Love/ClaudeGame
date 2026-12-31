// S-127 dim ore (D-543, oredim.js). smoke.cjs calls nodeChecks + browserChecks. Node, on a planted field of plain rock: each of the five
// ores at depth 0 / 1 / 2 is painted with ORE_DIM's share of its gem, glow only at 0, the rock's own fill at 2; what is not ore never dims;
// woven rock counts as floor; an open Rift's pocket and the tutorial's vein stay bright; the Scanner's marks last SCAN_SHOW_S = 15 s. Browser: breaking
// the cell between lights ore 2 cells off in the cached chunks and on the map, across a chunk's edge and its corner (stale without the
// wider rim in markDirty and render.js onBreak). Usage: node tests/oredim.cjs [--browser]; OREDIM_SHOT=path.png: a phone's view of a field.
const { newWorld } = require('./pinworld.cjs');
const quiet = new Proxy({}, { get: () => () => {} });

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js'), { T, CELL, CHUNK, ORE_KIND, SCAN_COOLDOWN_S } = await import('../src/config.js');
  const { ORE_DIM } = await import('../src/config-2.js'), { oreDepth } = await import('../src/oredim.js'), { paintChunk } = await import('../src/terrain.js');
  const { openRift, closeRift } = await import('../src/rift.js'), { markAlpha } = await import('../src/research.js');
  const g = new Game({ seed: 4242, mode: 'drift', audio: quiet, size: 256 }), w = g.world, ores = Object.keys(ORE_KIND).map(Number);
  // A chunk of plain rock with rock round it, and one open cell in its middle row; ore is planted 1, 2 and 3 cells from the hole.
  const cx = 11, cy = 8, x0 = cx * CHUNK, y0 = cy * CHUNK, hole = [x0 + 5, y0 + 8];
  const clear = () => { for (let y = y0 - 4; y < y0 + CHUNK + 4; y++) for (let x = x0 - 4; x < x0 + CHUNK + 4; x++) { w.cells[w.idx(x, y)] = T.ROCK; w.gel && (w.gel[w.idx(x, y)] = 0); } w.cells[w.idx(...hole)] = T.EMPTY; };
  // A 2D context that notes, per cell, the strongest gem (a path fill or stroke centred there) and the glow it was drawn with.
  const seen = new Map(), fills = new Map(), path = { pts: [], t: [0, 0] };
  const note = o => { if (!path.pts.length) return; const m = [0, 1].map(k => (Math.min(...path.pts.map(p => p[k])) + Math.max(...path.pts.map(p => p[k]))) / 2 + path.t[k]);
    if (m.some(v => Math.abs(v % CELL - CELL / 2) > 4)) return; // a wall's neon edge, no gem
    const c = m.map(v => Math.floor(v / CELL)).join(), q = seen.get(c) || { a: 0, glow: 0 }; if (o.globalAlpha > q.a) seen.set(c, { a: o.globalAlpha, glow: o.shadowBlur }); };
  const ctx = new Proxy({}, { set: (o, k, v) => { o[k] = v; return true; }, get: (o, k) => k in o ? o[k] : ({
    beginPath: () => { path.pts = []; }, moveTo: (x, y) => path.pts.push([x, y]), lineTo: (x, y) => path.pts.push([x, y]), arc: (x, y, r) => path.pts.push([x - r, y - r], [x + r, y + r]),
    translate: (x, y) => { path.t = [x, y]; }, restore: () => { path.t = [0, 0]; }, fill: () => note(o), stroke: () => note(o),
    fillRect: (x, y, n) => { if (n === CELL) fills.set(`${x / CELL},${y / CELL}`, o.fillStyle); else { path.pts = [[x, y], [x + n, y + n]]; note(o); } } })[k] || (() => {}) });
  const cv = { width: CHUNK * CELL, height: CHUNK * CELL, getContext: () => ctx };
  const paint = () => { seen.clear(); fills.clear(); paintChunk(w, cv, cx, cy, 1, false); };
  const at = k => seen.get(`${5 + k},8`) || { a: 0, glow: 0 }, rock = w.look(...hole, T.ROCK).fill, bad = [], rows = {};
  for (const t of ores) {
    const got = [1, 2, 3, 6].map(k => { clear(); w.cells[w.idx(hole[0] + k, hole[1])] = t; paint(); return { ...at(k), fill: fills.get(`${5 + k},8`), d: oreDepth(w, hole[0] + k, hole[1]) }; });
    const [a, b, c, far] = got, own = w.look(...hole, t).fill, near = (v, s) => Math.abs(v - a.a * s) < 1e-6;
    rows[ORE_KIND[t]] = got.map(q => `${q.d}:${+q.a.toFixed(3)}`).join(' ');
    if (got.map(q => q.d).join() !== '0,1,2,2' || !near(b.a, ORE_DIM[1]) || !near(c.a, ORE_DIM[2]) || !near(far.a, ORE_DIM[2])) bad.push(`${ORE_KIND[t]} gem`);
    if (!a.glow || b.glow || c.glow) bad.push(`${ORE_KIND[t]} glow`);
    if (a.fill !== own || b.fill !== own || c.fill !== rock) bad.push(`${ORE_KIND[t]} fill`);
  }
  check('S-127 oredim: each of the 5 ores is drawn × 1 / 0.7 / 0.35 with 0 / 1 / 2+ cells of rock before the floor, glowing only at 0, its cell plain rock at 2+', !bad.length && ORE_DIM.join() === '1,0.7,0.35', bad.join(', ') + ' ' + JSON.stringify(rows));
  const same = [T.CACHE, T.CHORD, T.TEMPER].map(t => [1, 6].map(k => { clear(); w.cells[w.idx(hole[0] + k, hole[1])] = t; paint(); return JSON.stringify(at(k)); }));
  check('S-127 oredim: a cache, a chord and temper deep in rock are drawn as at the floor', same.every(([a, b]) => a === b && !a.includes('"a":0,')), JSON.stringify(same));
  clear(); w.cells[w.idx(hole[0] + 1, hole[1])] = T.CRYSTAL; const before = oreDepth(w, hole[0] + 1, hole[1]);
  const laid = [T.WOVEN, T.SET].map(t => { w.cells[w.idx(...hole)] = t; return oreDepth(w, hole[0] + 1, hole[1]); });
  check('S-127 oredim: woven or set rock laid over the floor puts no ore out', before === 0 && laid.join() === '0,0', laid.join());
  {
    const h = new Game({ seed: 4242, mode: 'drift', audio: quiet, size: 256 }), v = h.world; let deep = 0, dark = 0, opened = 0;
    for (let k = 0; k < 40 && opened < 5; k++) {
      h.player.x = v.cx * CELL + Math.cos(k) * 34 * CELL; h.player.y = v.cy * CELL + Math.sin(k) * 34 * CELL;
      if (!openRift(h)) continue; opened++;
      const mid = h.rift.open; for (const c of mid.cells) { if (oreDepth(v, c.x, c.y)) dark++; const keep = v.bright; v.bright = null; if (oreDepth(v, c.x, c.y) === 2) deep++; v.bright = keep; }
      closeRift(h); if (v.bright) dark += 100;
    }
    check("S-127 oredim: an open Rift's ore is full bright in whole rock, and only while it is open", opened === 5 && !dark && deep > 0, JSON.stringify({ opened, dark, deep }));
  }
  {
    const { makeTutorial } = await import('../src/tutorial.js'), dark = [];
    for (let seed = 1; seed <= 20; seed++) { const h = new Game({ seed, mode: 'drift', audio: quiet, size: 160 }); if (makeTutorial(h).some(c => oreDepth(h.world, c.x, c.y))) dark.push(seed); }
    check("S-127 oredim: the tutorial's vein is full bright on 20 seeds (lesson 3 sends the player to it)", !dark.length, dark.join());
  }
  {
    clear(); w.cells[w.idx(hole[0] + 3, hole[1])] = T.CRYSTAL; g.research.scanner = true; g.player.x = (hole[0] + 0.5) * CELL; g.player.y = (hole[1] + 0.5) * CELL;
    const go = (s, scan) => { for (let i = 0; i < s * 60; i++) g.update(1 / 60, { move: { x: 0, y: 0 }, aim: null, fire: false, scan }); };
    go(1 / 60, true); const m = g.scan.marks.find(q => q.x === hole[0] + 3 && q.y === hole[1]), a = [];
    for (const s of [7, 7, 2]) { go(s); a.push(m ? +markAlpha(g, m).toFixed(2) : -1); }
    check('S-127 oredim: a ping marks ore deep in rock for 15 of its 20 s', a[0] > 0.4 && a[1] > 0 && a[2] === 0 && SCAN_COOLDOWN_S === 20, a.join());
  }
}

async function browserChecks(browser, url, check, errors, shot) {
  const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
  pg.on('pageerror', e => errors.push('oredim: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200); await newWorld(pg); await pg.waitForTimeout(300);
  const r = await pg.evaluate(async () => {
    const { T, CELL, CHUNK } = await import('/src/config.js'), { paintChunk } = await import('/src/terrain.js'), L = window.__lumen, g = L.game, w = g.world, R = L.renderer, out = {};
    g.god = true; g.undertow.off = true; const X = 11 * CHUNK, Y = 8 * CHUNK; // a chunk corner in the Deep
    const wait = () => new Promise(f => setTimeout(f, 120)), px = (x, y) => [...R.miniData.data.slice(w.idx(x, y) * 4, w.idx(x, y) * 4 + 3)].join();
    const stale = () => { let n = 0; for (const [key, ch] of R.chunks) { if (w.dirtyChunks.has(key)) continue; const t = document.createElement('canvas'); t.width = t.height = ch.canvas.width; paintChunk(w, t, key % w.chunksW, Math.floor(key / w.chunksW), R.chunkK, R.facetsOn());
      const [a, b] = [ch.canvas, t].map(c => c.getContext('2d').getImageData(0, 0, t.width, t.height).data); let d = 0; for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 8) d++; if (d > 50) n++; } return n; };
    // `cut` is broken, `ore` is 2 cells from it: beside a chunk's edge (its neighbour's ore) and diagonally across the corner.
    for (const [name, cut, ore] of [['edge', [X - 2, Y + 6], [X, Y + 6]], ['corner', [X - 2, Y - 2], [X, Y]]]) {
      for (let y = Y - 9; y < Y + 14; y++) for (let x = X - 9; x < X + 9; x++) { w.cells[w.idx(x, y)] = T.ROCK; if (w.gel) w.gel[w.idx(x, y)] = 0; w.markDirty(x, y); }
      for (let x = X - 6; x < X - 2; x++) w.cells[w.idx(x, cut[1])] = T.EMPTY; // the tunnel the core stands in
      w.cells[w.idx(...ore)] = T.CRYSTAL; g.pickups.length = 0;
      g.player.x = (X - 4.5) * CELL; g.player.y = (cut[1] + 0.5) * CELL; g.player.vx = g.player.vy = 0; R.cam.x = g.player.x; R.cam.y = g.player.y;
      w.reveal(g.player.x, g.player.y, 9 * CELL); R.setMini(w.idx(...ore)); await wait();
      const was = px(...ore), fresh = stale(); w.destroy(...cut); await wait();
      out[name] = { was, now: px(...ore), fresh, stale: stale(), chunks: R.chunks.size };
    }
    return out;
  });
  const lit = '46,242,255', fine = q => q.was !== lit && q.now === lit && !q.fresh && !q.stale && q.chunks > 3;
  check('S-127 oredim: breaking the cell between lights the ore 2 cells off, in the drawn chunks and on the map, over a chunk edge and a corner', fine(r.edge) && fine(r.corner), JSON.stringify(r));
  if (shot) {
    await pg.evaluate(async () => { const { T, CELL } = await import('/src/config.js'), L = window.__lumen, g = L.game, w = g.world, ax = w.cx + 57, ay = w.cy + 4;
      for (let y = -11; y < 12; y++) for (let x = -11; x < 12; x++) { const i = w.idx(ax + x, ay + y); w.cells[i] = Math.abs(y) < 2 && x < 3 ? T.EMPTY : (x * 7 + y * 13 + 400) % 5 === 0 ? [T.CRYSTAL, T.PRISM, T.LUMEN, T.TIDE, T.CALX][(x + y * 2 + 90) % 5] : T.ROCK; w.markDirty(ax + x, ay + y); }
      g.pickups.length = 0; g.player.x = (ax + 0.5) * CELL; g.player.y = (ay + 0.5) * CELL; g.player.vx = g.player.vy = 0; w.explored.fill(0); L.renderer.attach(g); });
    await pg.waitForTimeout(500); await pg.screenshot({ path: shot });
  }
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: process.argv.includes('--browser') || !!process.env.OREDIM_SHOT, shot: process.env.OREDIM_SHOT });

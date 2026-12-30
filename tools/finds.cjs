// S-123 (D-531): the first-find pictures, icons/finds.webp: every kind of the Log but the weather, and its creatures (S-125), drawn by the game's own renderer in one
// pinned world, the darkness and the core left out, TILE_PX square, in TILES' order (src/finds.js). A dev tool; look at the sheet once
// after a run. `--check` writes nothing: it draws the tiles anew and compares each one's mean colour (whole, and in a 4 × 4 grid) with the
// sheet's, so changed art asks for a new sheet; tests/findcard.cjs runs it too. Usage: node tools/finds.cjs [--check]
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'icons/finds.webp');
const TOLERANCE = 10; // of 255, a grid square's mean per channel (webp's own loss is ≤ 3)

/** Draws every tile → { sheet: a webp data URL, means: { id: [[r, g, b] whole, then 16 squares] }, spans }. With `from`, a sheet's data URL, reads the tiles there instead. */
async function tiles(browser, url, from = null) {
  const pg = await browser.newPage({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 1 });
  try {
    await pg.goto(url); await pg.waitForFunction(() => window.__lumen);
    return await pg.evaluate(async from => {
      window.requestAnimationFrame = () => 0; await new Promise(q => setTimeout(q, 60)); // the page's own loop stands
      const { TILES, TILE_PX: P, SHEET_COLS, SHEET_ROWS } = await import('/src/finds.js'), sheet = document.createElement('canvas'); sheet.width = P * SHEET_COLS; sheet.height = P * SHEET_ROWS;
      const S = sheet.getContext('2d', { willReadFrequently: true }), at = k => [k % SHEET_COLS * P, Math.floor(k / SHEET_COLS) * P];
      if (from) { const im = new Image(); im.src = from; await im.decode(); if (im.width !== sheet.width || im.height !== sheet.height) return { bad: `${im.width} × ${im.height}` }; S.drawImage(im, 0, 0); }
      else {
        const { Game } = await import('/src/game.js'), { CELL, CHUNK, T, GYRE_RING, KILN_RING, BOLT_R, BURROW_R } = await import('/src/config.js'), { openRift } = await import('/src/rift.js');
        const { callWanderer, updateWander } = await import('/src/wander.js'), { updateTriad } = await import('/src/triad.js'), { updateAnti } = await import('/src/anti.js'), { updateSeeps } = await import('/src/seep.js'), { makeGlitch } = await import('/src/glitch.js'), { makeSpitter } = await import('/src/spitter.js'), { makeTracer } = await import('/src/hunter.js'), { spawnSwarm } = await import('/src/mote.js'), { workNodes } = await import('/src/work.js');
        const r = window.__lumen.renderer, input = window.__lumen.input; r.drawLight = r.drawPlayer = () => {};
        const cut = document.createElement('canvas'); cut.width = cut.height = 2 * P; const C = cut.getContext('2d'), world = () => { const g = new Game({ seed: 4242, mode: 'drift', audio: new Proxy({}, { get: () => () => {} }), size: 256 }); g.world.explored.fill(1); return g; };
        const on = f => f.sites.find(s => s.on), mid = (g, s) => { const xs = s.cells.map(c => c % g.world.w), ys = s.cells.map(c => Math.floor(c / g.world.w)), m = a => (Math.min(...a) + Math.max(...a)) / 2 + 0.5; return [m(xs), m(ys)]; };
        const c = s => [s.x + 0.5, s.y + 0.5], put = (g, x, y) => Object.assign(g.player, { x: x * CELL, y: y * CELL, vx: 0, vy: 0 }), dig = (g, x, y, R) => { for (let j = -Math.ceil(R); j <= R; j++) for (let i = -Math.ceil(R); i <= R; i++) if (Math.hypot(i, j) <= R) g.world.cells[g.world.idx(x + i, y + j)] = T.EMPTY; };
        const lair = (g, ring) => g.bosses.list.find(B => B.ring === ring);
        /** S-125: a creature's place, `d` cells out in its ring, a tunnel dug round it; → its cell. */
        const den = (g, d, a, R = 1.6) => { const x = Math.round(g.world.cx + Math.cos(a) * d), y = Math.round(g.world.cy + Math.sin(a) * d); for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) g.world.cells[g.world.idx(x + i, y + j)] = T.ROCK; dig(g, x, y, R); for (let i = -5; i <= 5; i++) dig(g, x + i, y, 0.5); return [x, y]; };
        const hunt = (g, d, kind, spin, dx = 0, dy = 0) => { const [x, y] = den(g, d, 0.6), e = makeTracer(g, x, y, kind); e.spin = spin; e.x += dx; e.y += dy; g.hunters.push(e); return [e, x + 0.5, y + 0.5]; };
        /** id → [cells across, stage(g) → the centre in cells] */
        const STAGE = {
          anomaly: [7, g => { const s = g.anomaly.sites.find(q => !q.void && q.ring === 1); dig(g, s.x, s.y, 1); return c(s); }],
          vault: [9, g => { const L = [...g.locks.sites, ...g.locks.tides]; return c(g.world.vaults.find(v => !L.some(l => l.x === v.x && l.y === v.y))); }],
          rift: [7, g => { for (let k = 0; k < 24 && !g.rift.open; k++) { put(g, g.world.cx + Math.cos(k) * 30, g.world.cy + Math.sin(k) * 30); openRift(g); } return c(g.rift.open); }],
          wander: [9, g => { for (let k = 0; k < 24 && !g.wander.visit; k++) { put(g, g.world.cx + Math.cos(k * 0.7) * 30, g.world.cy + Math.sin(k * 0.7) * 30); callWanderer(g); } for (let k = 0; k < 200; k++) { g.stats.time += 0.05; updateWander(g, 0.05); } const v = g.wander.visit; return [v.x / CELL, v.y / CELL]; }],
          chord: [8, g => c(on(g.chords))], seep: [9, g => { const s = on(g.seeps); for (let i = -3; i <= 4; i++) dig(g, s.x + i, s.y + (i > 1 ? 1 : 0), 0.5); for (let k = 0; k < 300; k++) { g.stats.time += 0.05; updateSeeps(g, 0.05); } return c(s); }], knot: [9, g => c(on(g.knots))], seam: [11, g => mid(g, on(g.seams))], work: [11, g => { const s = on(g.works), m = s.machine, n = workNodes(g).filter(q => q.work === s && q !== m).sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y))[0]; return [(m.x * 0.6 + n.x * 0.4) / CELL, (m.y * 0.6 + n.y * 0.4) / CELL]; }],
          bolide: [7, g => { const s = on(g.bolides); dig(g, s.x, s.y, 2.3); return [s.b.x / CELL, s.b.y / CELL]; }],
          gel: [12, g => mid(g, on(g.gel))], spire: [13, g => c(g.spires[0])], temper: [8, g => mid(g, on(g.tempers))], lock: [9, g => c(g.locks.tides[0] || g.locks.sites[0])],
          gyre: [11, g => c(lair(g, GYRE_RING))], crucible: [11, g => c(lair(g, KILN_RING))],
          glitch: [4, g => { const [x, y] = den(g, 34, 0.6), e = makeGlitch((x + 0.5) * CELL, (y + 0.5) * CELL, 1, 0); e.spin = 0.4; g.enemies.push(e); return [x + 0.5, y + 0.5]; }],
          spitter: [4, g => { const [x, y] = den(g, 62, 0.6), e = makeSpitter(makeGlitch((x + 0.1) * CELL, (y + 0.5) * CELL, 2, 0)); g.enemies.push(e); g.bolts.push({ bolt: true, x: (x + 1.6) * CELL, y: (y + 0.5) * CELL, vx: 1, vy: 0, r: BOLT_R, hp: 1, flash: 0, life: 1 }); return [x + 0.7, y + 0.5]; }],
          tracer: [4.5, g => { const [e, x, y] = hunt(g, 34, 'tracer', 0, 20); e.trail = [-3, -2, -1, 0, 1].flatMap(i => [x - 0.5 + i, y - 0.5]); return [x, y]; }],
          feint: [4, g => hunt(g, 62, 'feint', -0.5).slice(1)],
          pincer: [5, g => { const [e, x, y] = hunt(g, 62, 'lead', 0, -30, -16), m = makeTracer(g, x - 0.5, y - 0.5, 'flank'); m.x += 30; m.y += 16; e.mate = m; m.mate = e; g.hunters.push(m); return [x, y]; }],
          motes: [4.5, g => { const [x, y] = den(g, 92, 0.6, 2.3); spawnSwarm(g, (x + 0.5) * CELL, (y + 0.5) * CELL); g.swarm.motes.forEach((m, i) => { const [dx, dy] = [[30, -8], [8, 16], [2, -24], [-18, 2], [-34, 22], [-38, -20]][i]; m.x += dx; m.y += dy; m.vx = 5; m.vy = -1; m.trail = [4, 3, 2, 1, 0].flatMap(k => [m.x - k * 5, m.y + k]); }); return [x + 0.5, y + 0.5]; }],
          burrower: [4, g => { const [x, y] = den(g, 112, 0.6); g.burrow.b = { burrower: true, cx: x, cy: y, x: (x + 0.75) * CELL, y: (y + 0.5) * CELL, r: BURROW_R, state: 'up', t: 1, hp: 1, maxHp: 1, flash: 0, heading: 0 }; return [x + 0.5, y + 0.5]; }],
          triad: [11, g => { g.bosses.list.forEach(B => { B.down = true; }); const t = g.triad; dig(g, t.cx, t.cy, 7); put(g, t.cx + 9, t.cy); for (let k = 0; k < 400 && t.state !== 'live'; k++) updateTriad(g, 0.05); updateTriad(g, 0.05); return [t.heart.x / CELL, t.heart.y / CELL]; }],
          anti: [11, g => { g.bosses.list.forEach(B => { B.down = true; }); const a = g.anti; dig(g, a.cx, a.cy, 5); put(g, a.cx + 3.5, a.cy + 0.5); for (let k = 0; k < 400 && a.state !== 'live'; k++) updateAnti(g, 0.05); for (let k = 0; k < 40; k++) updateAnti(g, 0.02); return [a.x / CELL, a.y / CELL]; }],
        };
        for (const [k, id] of TILES.entries()) {
          const g = world(), [across, stage] = STAGE[id], [x, y] = stage(g); g.particles.length = g.pickups.length = 0; g.shake = 0; put(g, x, y);
          r.attach(g); r.time = 1.3; r.zoom = r.chunkK = 2 * P / (across * CELL); r.chunkPx = Math.ceil(CHUNK * CELL * r.chunkK) + 1; r.maxChunks = 64; r.cam.x = x * CELL; r.cam.y = y * CELL;
          r.draw(0, input); C.drawImage(r.canvas, 450 - P, 450 - P, 2 * P, 2 * P, 0, 0, 2 * P, 2 * P);
          S.imageSmoothingQuality = 'high'; S.drawImage(cut, ...at(k), P, P);
        }
      }
      const means = {}, spans = {}, mean = (x, y, n) => { const d = S.getImageData(x, y, n, n).data, m = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let q = 0; q < 3; q++) m[q] += d[i + q]; return m.map(v => Math.round(v / (n * n))); };
      TILES.forEach((id, k) => { const [x, y] = at(k), n = P / 4; means[id] = [mean(x, y, P), ...Array.from({ length: 16 }, (_, i) => mean(x + i % 4 * n, y + Math.floor(i / 4) * n, n))]; const g = S.getImageData(x, y, P, P).data.filter((_, i) => i % 4 === 1); spans[id] = g.reduce((a, b) => Math.max(a, b), 0) - g.reduce((a, b) => Math.min(a, b), 255); });
      return { means, spans, sheet: from ? null : sheet.toDataURL('image/webp', 0.82) };
    }, from);
  } finally { await pg.close(); }
}
const stored = () => 'data:image/webp;base64,' + fs.readFileSync(OUT).toString('base64');

/** The stored sheet against the game's art now: { bad: the kinds that differ, spans: each stored tile's darkest to brightest green }. */
async function compare(browser, url) {
  const now = await tiles(browser, url), was = await tiles(browser, url, stored()); if (was.bad) return { bad: [was.bad], spans: {} };
  const off = id => Math.max(...now.means[id].flatMap((m, i) => m.map((v, q) => Math.abs(v - was.means[id][i][q]))));
  return { bad: Object.keys(now.means).filter(id => off(id) > TOLERANCE).map(id => `${id} ${off(id)}`), spans: was.spans };
}
module.exports = { compare, OUT };

if (require.main === module) (async () => {
  const { chromium } = require('playwright'), srv = await require('../tests/serve.cjs').serve(ROOT), browser = await chromium.launch();
  try {
    if (process.argv.includes('--check')) { const { bad } = await compare(browser, srv.url); console.log(bad.length ? `icons/finds.webp is out of date: ${bad.join(', ')}` : 'icons/finds.webp matches the game'); process.exitCode = bad.length ? 1 : 0; }
    else { const { sheet } = await tiles(browser, srv.url), b = Buffer.from(sheet.split(',')[1], 'base64'); fs.writeFileSync(OUT, b); console.log(`wrote icons/finds.webp (${(b.length / 1024).toFixed(0)} KB)`); }
  } finally { await browser.close(); await srv.close(); }
})();

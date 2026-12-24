// S-106b1 dense rock reads by shape (D-430), S-114b as a hatched mass (D-476, terrain.js paintDenseMarks). smoke.cjs calls
// nodeChecks + browserChecks. Node: in every ring, with facets on and off, a painted chunk strokes the diagonal hatch on each
// dense cell (and on no other cell) in that ring's dense edge colour, every line on x + y = gap / 2 (mod gap) so it runs on
// into the next cell and spans the whole cell; and dense is greyer than its ring's old gem hues (Hearth / Veil / Deep: chroma under a third of Prism's).
// Browser: idle frames repaint no cached chunk (the mark is in the chunk cache, no per-frame cost); DENSEMARK_SHOT=path writes
// a Hearth screenshot, and path-prot.png the same under protanopia. The hatch checks fail on v1.35.338 (corner ticks, violet
// and pink). Usage: node tests/densemark.cjs [--browser]
async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { paintChunk } = await import('../src/terrain.js');
  const { T, CELL, CHUNK, RINGS } = await import('../src/config.js');
  const { DENSE_MARK } = await import('../src/config-2.js');
  const quiet = new Proxy({}, { get: () => () => {} });
  const g = new Game({ seed: 4242, mode: 'drift', audio: quiet, size: 256 }), w = g.world;
  // A recording 2D context: each stroke keeps its style, alpha, cap and the moveTo points since beginPath.
  const strokes = [], ctx = new Proxy({ moves: [] }, {
    get: (o, k) => k === 'beginPath' ? () => { o.moves = []; } : k === 'moveTo' ? (x, y) => { o.at = [x, y]; } : k === 'lineTo' ? (x, y) => { o.moves.push([...o.at, x, y]); o.at = [x, y]; }
      : k === 'stroke' ? () => { strokes.push({ style: o.strokeStyle, alpha: o.globalAlpha, width: o.lineWidth, cap: o.lineCap, moves: o.moves }); }
      : k in o ? o[k] : () => {},
    set: (o, k, v) => { o[k] = v; return true; },
  });
  const cv = { width: CHUNK * CELL, height: CHUNK * CELL, getContext: () => ctx };
  const out = {};
  let ok = true;
  for (let r = 0; r < RINGS.length; r++) {
    // the chunk with the most dense cells of ring r
    let best = null, most = 0;
    for (let cy = 0; cy < w.chunksH; cy++) for (let cx = 0; cx < w.chunksW; cx++) {
      let n = 0;
      for (let y = 0; y < CHUNK; y++) for (let x = 0; x < CHUNK; x++) { const gx = cx * CHUNK + x, gy = cy * CHUNK + y; if (w.get(gx, gy) === T.DENSE && w.ring(gx, gy) === r) n++; }
      if (n > most) { most = n; best = [cx, cy]; }
    }
    if (!best) { ok = false; out[RINGS[r].name] = 'no dense chunk'; continue; }
    const [cx, cy] = best, want = new Map();
    for (let y = 0; y < CHUNK; y++) for (let x = 0; x < CHUNK; x++) {
      const gx = cx * CHUNK + x, gy = cy * CHUNK + y;
      if (w.get(gx, gy) === T.DENSE) want.set(`${x},${y}`, w.look(gx, gy, T.DENSE).edge);
    }
    for (const facets of [true, false]) {
      strokes.length = 0;
      paintChunk(w, cv, cx, cy, 1, facets);
      const got = new Map();
      let joined = true; const lines = new Map(), whole = Array.from({ length: 2 * CELL / DENSE_MARK.gap }, (_, i) => { const s = (i + 0.5) * DENSE_MARK.gap, a = Math.max(0, s - CELL); return `${a},${s - a},${s - a},${a}`; }).sort().join(' ');
      for (const s of strokes) if (s.alpha === DENSE_MARK.alpha && s.width === DENSE_MARK.width) for (const [ax, ay, bx, by] of s.moves) {
        const c = `${Math.floor((ax + bx) / 2 / CELL)},${Math.floor((ay + by) / 2 / CELL)}`; got.set(c, s.style); const [ox, oy] = c.split(',').map(n => n * CELL); if (!lines.has(c)) lines.set(c, []); lines.get(c).push([ax - ox, ay - oy, bx - ox, by - oy].join());
        if (ax + ay !== bx + by || (ax + ay) % DENSE_MARK.gap !== DENSE_MARK.gap / 2) joined = false;
      }
      const same = joined && [...lines.values()].every(l => l.sort().join(' ') === whole) && got.size === want.size && [...want].every(([k, e]) => got.get(k) === e);
      out[`${RINGS[r].name}${facets ? '' : ' flat'}`] = `${got.size}/${want.size}`;
      if (!same) ok = false;
    }
  }
  check('S-106b1 densemark: in every ring, facets on and off, each dense cell of a chunk is hatched in its ring\'s dense edge, the lines joined across cells (S-114b); no other cell is', ok, JSON.stringify(out));
  const chroma = h => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return Math.max(...v) - Math.min(...v); }, { MATERIAL } = await import('../src/config.js');
  const greys = RINGS.slice(0, 3).map(r => chroma(r.denseEdge)), gem = chroma(MATERIAL[T.PRISM].edge);
  check('S-114b dense rock is grey stone, not a gem hue: Hearth, Veil and Deep dense edges under a third of the Prism\'s chroma', greys.every(c => c < gem / 3), JSON.stringify({ greys, gem }));
  // B-168 (audit 354): the gel rims painted after the ticks inherited their square caps (and a reused canvas's round
  // ones): every chunk with gel and dense, facets on and off, a context left at 'round', strokes its rims with butt caps.
  const { GEL_RGB } = await import('../src/config.js'), rim = `rgba(${GEL_RGB}, 0.9)`, caps = new Set();
  let both = 0;
  for (let cy = 0; cy < w.chunksH; cy++) for (let cx = 0; cx < w.chunksW; cx++) {
    let gel = 0, dense = 0;
    for (let y = 0; y < CHUNK; y++) for (let x = 0; x < CHUNK; x++) {
      const gx = cx * CHUNK + x, gy = cy * CHUNK + y, t = w.get(gx, gy);
      if (t === T.EMPTY && w.gel[gy * w.w + gx]) gel++; else if (t === T.DENSE) dense++;
    }
    if (!gel || !dense) continue;
    both++;
    for (const facets of [true, false]) {
      strokes.length = 0; ctx.lineCap = 'round';
      paintChunk(w, cv, cx, cy, 1, facets);
      for (const s of strokes) if (s.style === rim) caps.add(s.cap);
    }
  }
  check('B-168 densemark: gel rims in a chunk with dense cells keep butt caps (nor a reused canvas\'s round)',
    both > 0 && caps.size === 1 && caps.has('butt'), JSON.stringify({ chunks: both, caps: [...caps] }));
}

async function browserChecks(browser, url, check, errors, shot) {
  const { newWorld } = require('./pinworld.cjs');
  const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
  pg.on('pageerror', e => errors.push('densemark: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.removeItem('lumencore.save.v1'); } catch {} });
  await pg.reload(); await pg.waitForTimeout(200);
  await newWorld(pg); await pg.waitForTimeout(300);
  // Park in a carved pocket in Hearth beside the nearest dense cell, everything hostile off.
  await pg.evaluate(() => {
    const L = window.__lumen, g = L.game, w = g.world, cx = w.w / 2, cy = w.h / 2;
    g.god = true; g.burrow.off = true; g.swarm.off = true; g.hunters.length = 0; g.hunt.off = true;
    let best = null;
    for (let y = 0; y < w.h; y++) for (let x = 0; x < w.w; x++) if (w.get(x, y) === 2 && w.ring(x, y) === 0) {
      const d = Math.hypot(x - cx, y - cy); if (!best || d < best[2]) best = [x, y, d];
    }
    const [x, y] = best;
    for (let j = -1; j <= 1; j++) for (let i = 1; i <= 3; i++) if (w.get(x - i, y + j) !== 2) w.destroy(x - i, y + j);
    g.player.x = (x - 2) * 32; g.player.y = (y + 0.5) * 32; g.player.vx = g.player.vy = 0;
  });
  await pg.waitForTimeout(800);
  // Idle frames: count paints of cached chunk canvases (paintChunk calls getContext once per paint).
  const paints = await pg.evaluate(async () => {
    const R = window.__lumen.renderer; let n = 0;
    for (const ch of R.chunks.values()) { const c = ch.canvas, gc = c.getContext.bind(c); c.getContext = (...a) => { n++; return gc(...a); }; }
    const before = R.chunks.size;
    await new Promise(res => setTimeout(res, 1000));
    return { n, before, after: R.chunks.size };
  });
  check('S-106b1 densemark (browser): a second of idle frames repaints no cached chunk and adds none (the hatch lives in the chunk cache)',
    paints.n === 0 && paints.after === paints.before, JSON.stringify(paints));
  if (shot) {
    await pg.screenshot({ path: shot });
    // Protanopia (Machado 2009, severity 1): an SVG colour matrix in linear RGB (the filter default) over the page.
    await pg.evaluate(() => {
      const m = '0.152286 1.052583 -0.204868 0 0 0.114503 0.786281 0.099216 0 0 -0.003882 -0.048116 1.051998 0 0 0 0 0 1 0';
      document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute"><filter id="prot"><feColorMatrix type="matrix" values="${m}"/></filter></svg>`);
      document.documentElement.style.filter = 'url(#prot)';
    });
    await pg.waitForTimeout(100);
    await pg.screenshot({ path: shot.replace(/\.png$/, '-prot.png') });
  }
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: process.argv.includes('--browser'), shot: process.env.DENSEMARK_SHOT });

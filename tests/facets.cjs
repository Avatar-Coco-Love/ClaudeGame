// S-80 faceted rock checks (D-247, facets.js). smoke.cjs calls nodeChecks + browserChecks. Node: the facet function is
// pure; two chunks sharing a border compute the same triangles across it; bedrock / open / woven cells get none.
// Browser: paint a chunk with a dug tunnel facets on and off: no pixel differs over an open cell, rock pixels do; a border
// chunk's bedrock is untouched; Low (quality 2) paints exactly today's fill; chunk paint median (logged, ≤ 3 ms budget).
// FACETS_SHOT=dir writes a Deep and a Kiln screenshot.
const { newWorld } = require('./pinworld.cjs');

async function nodeChecks(check) {
  const { facetTriangles, faceted, latticePoint } = await import('../src/facets.js');
  const { T, CELL, CHUNK } = await import('../src/config.js');
  const S = CELL * CHUNK, key = t => JSON.stringify(t.p.map(q => [q.x, q.y, q.z]));
  const a = facetTriangles(3 * S, 5 * S, S, S), b = facetTriangles(3 * S, 5 * S, S, S);
  check('S-80 facets: the facet function is pure (same inputs, same triangles)', a.length > 0 && JSON.stringify(a) === JSON.stringify(b)
    && JSON.stringify(latticePoint(7, -2)) === JSON.stringify(latticePoint(7, -2)), `${a.length} triangles`);
  const edge = 4 * S, across = l => new Set(l.filter(t => t.minX < edge && t.maxX > edge).map(key));
  const L = across(a), R = across(facetTriangles(4 * S, 5 * S, S, S));
  check('S-80 facets: two chunks sharing a border compute the same triangles across it', L.size > 0 && L.size === R.size && [...L].every(k => R.has(k)), `${L.size} / ${R.size}`);
  check('S-80 facets: bedrock, open, woven and structure cells get none; rock, dense and ore do (D-251)', !faceted(T.BEDROCK) && !faceted(T.EMPTY) && !faceted(T.WOVEN)
    && ![T.VAULT, T.CACHE, T.SPIRE_SHELL, T.SPIRE, T.FACET, T.BOSS_CORE, T.BOSS_PLATE].some(faceted)
    && [T.ROCK, T.DENSE, T.CRYSTAL, T.PRISM, T.LUMEN, T.TIDE, T.CALX].every(faceted));
}

async function browserChecks(browser, url, check, errors, shot) {
  const pg = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  pg.on('pageerror', e => errors.push('facets: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.removeItem('lumencore.save.v1'); } catch {} });
  await pg.reload(); await pg.waitForTimeout(200);
  await newWorld(pg); await pg.waitForTimeout(300);
  const r = await pg.evaluate(async () => {
    const { T, CELL, CHUNK } = await import('/src/config.js'), { paintChunk } = await import('/src/terrain.js');
    const L = window.__lumen, g = L.game, w = g.world, R = L.renderer, P = CELL * CHUNK;
    // A chunk 3 chunks east of the Nexus: all rock, then a dug tunnel along row 7 and a 3×3 room.
    const cx = Math.floor(w.cx / CHUNK) + 3, cy = Math.floor(w.cy / CHUNK), x0 = cx * CHUNK, y0 = cy * CHUNK;
    for (let y = 0; y < CHUNK; y++) for (let x = 0; x < CHUNK; x++) {
      const open = y === 7 || (x >= 9 && x <= 11 && y >= 2 && y <= 4);
      w.cells[w.idx(x0 + x, y0 + y)] = open ? T.EMPTY : T.ROCK;
    }
    const paint = (X, Y, on) => { const c = document.createElement('canvas'); c.width = c.height = P; paintChunk(w, c, X, Y, 1, on); return c.getContext('2d').getImageData(0, 0, P, P).data; };
    const diff = (A, B, X, Y, pick) => { let n = 0; // pixels that differ inside the cells `pick` keeps
      for (let y = 0; y < CHUNK; y++) for (let x = 0; x < CHUNK; x++) {
        if (!pick(w.get(X * CHUNK + x, Y * CHUNK + y))) continue;
        for (let py = 0; py < CELL; py++) for (let px = 0; px < CELL; px++) {
          const i = ((y * CELL + py) * P + x * CELL + px) * 4;
          if (A[i] !== B[i] || A[i + 1] !== B[i + 1] || A[i + 2] !== B[i + 2] || A[i + 3] !== B[i + 3]) n++;
        }
      }
      return n; };
    const on = paint(cx, cy, true), off = paint(cx, cy, false);
    const overOpen = diff(on, off, cx, cy, t => t === T.EMPTY), overRock = diff(on, off, cx, cy, t => t === T.ROCK);
    const b0 = paint(0, 0, true), b1 = paint(0, 0, false), overBed = diff(b0, b1, 0, 0, t => t === T.BEDROCK);
    let bed = 0; for (let y = 0; y < CHUNK; y++) for (let x = 0; x < CHUNK; x++) if (w.get(x, y) === T.BEDROCK) bed++;
    // Low (quality 2): the renderer's own chunk paints exactly what facets-off paints; High differs.
    const hash = c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < d.length; i++) h = (Math.imul(h, 31) + d[i]) | 0; return h; };
    const ref = on2 => { const c = document.createElement('canvas'); c.width = c.height = R.chunkPx; paintChunk(w, c, cx, cy, R.chunkK, on2); return hash(c); };
    R.setQuality(0); R.chunks.clear(); const high = hash(R.getChunk(cx, cy));
    R.setQuality(2); const low = hash(R.getChunk(cx, cy)), lowRef = ref(false), highRef = (R.setQuality(0), hash(R.getChunk(cx, cy)));
    // Paint cost: 24 Hearth chunks around the Nexus (the most mixed materials), 1× scale, getImageData flushing the raster.
    // On and off interleaved per chunk, each the best of 5 (load noise), then the median of each over the chunks.
    const c = document.createElement('canvas'); c.width = c.height = P; const gc = c.getContext('2d');
    const time = (X, Y, f) => { let best = 1e9; for (let rep = 0; rep < 5; rep++) { const s = performance.now(); paintChunk(w, c, X, Y, 1, f); gc.getImageData(0, 0, 1, 1); best = Math.min(best, performance.now() - s); } return best; };
    const med = t => t.sort((p, q) => p - q)[12];
    // Up to 3 rounds (a load spike beside the gates can cover one); the first within the budget, else the last.
    let msOn = 0, msOff = 0, rounds = 0;
    while (rounds++ < 3) {
      const tOn = [], tOff = [];
      for (let k = 0; k < 24; k++) { const X = cx - 6 + (k % 6) * 2, Y = cy - 3 + Math.floor(k / 6) * 2; time(X, Y, true); tOn.push(time(X, Y, true)); tOff.push(time(X, Y, false)); }
      msOn = med(tOn); msOff = med(tOff);
      if (msOn <= 3 * Math.max(1, msOff / 1.2)) break;
    }
    return { overOpen, overRock, overBed, bed, low, lowRef, high, highRef, msOn, msOff, rounds: Math.min(rounds, 3) };
  });
  check('S-80 facets: a painted chunk has no facet pixel over an open cell; rock pixels carry facets', r.overOpen === 0 && r.overRock > 2000, `open ${r.overOpen}, rock ${r.overRock}`);
  check('S-80 facets: bedrock (the world border) stays flat', r.bed > 0 && r.overBed === 0, `${r.bed} bedrock cells, ${r.overBed} px differ`);
  check('S-80 facets: graphics Low paints the same pixels as facets off; High does not', r.low === r.lowRef && r.high !== r.lowRef && r.high === r.highRef, JSON.stringify({ low: r.low, lowRef: r.lowRef, high: r.high }));
  console.log(`TIME facets chunk paint median: on ${r.msOn.toFixed(2)} ms, off ${r.msOff.toFixed(2)} ms (round ${r.rounds})`);
  // D-247's budget is 3 ms beside a 1.2 ms facets-off paint; a slower (loaded) machine scales it by its own off time.
  const cap = 3 * Math.max(1, r.msOff / 1.2);
  check('S-80 facets: chunk paint median ≤ 3 ms (D-247 budget, scaled by off / 1.2 ms when slower)', r.msOn <= cap, `on ${r.msOn.toFixed(2)} ms, off ${r.msOff.toFixed(2)} ms, cap ${cap.toFixed(2)}`);
  // S-84 (D-256): Settings → Faceted rock. Clicking the switch off saves `facets: false`, the renderer's chunk then paints
  // facets-off pixels at High; a reload keeps it off; on again paints facets.
  const sw = () => pg.evaluate(async () => {
    const { CHUNK } = await import('/src/config.js'), { paintChunk } = await import('/src/terrain.js');
    const L = window.__lumen, w = L.game.world, R = L.renderer, cx = Math.floor(w.cx / CHUNK) + 3, cy = Math.floor(w.cy / CHUNK);
    const hash = c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < d.length; i++) h = (Math.imul(h, 31) + d[i]) | 0; return h; };
    const ref = on => { const c = document.createElement('canvas'); c.width = c.height = R.chunkPx; paintChunk(w, c, cx, cy, R.chunkK, on); return hash(c); };
    R.setQuality(0); const b = document.querySelector('#settings [data-setting="facets"]');
    return { saved: JSON.parse(localStorage.getItem('lumencore.settings.v1') || '{}').facets, label: b.textContent, got: hash(R.getChunk(cx, cy)), on: ref(true), off: ref(false) };
  });
  const s0 = await sw();
  await pg.evaluate(() => document.querySelector('#settings [data-setting="facets"]').click());
  const s1 = await sw();
  await pg.reload(); await pg.waitForTimeout(200); await newWorld(pg); await pg.waitForTimeout(300);
  const s2 = await sw();
  await pg.evaluate(() => document.querySelector('#settings [data-setting="facets"]').click());
  const s3 = await sw();
  check('S-84 Faceted rock switch: on by default; off saves, survives a reload and paints flat rock at High; on again paints facets',
    s0.got === s0.on && s0.label === 'On' && s1.saved === false && s1.got === s1.off && s1.label === 'Off'
    && s2.saved === false && s2.got === s2.off && s3.saved === true && s3.got === s3.on && s0.on !== s0.off,
    JSON.stringify({ s0, s1, s2, s3 }));
  if (shot) {
    for (const [name, d] of [['deep', 60], ['kiln', 110]]) {
      await pg.evaluate(d => { const L = window.__lumen; L.renderer.chunks.clear(); L.game.spawnTimer = 1e9; L.game.enemies = []; L.dev.teleport(d); }, d);
      await pg.waitForTimeout(600);
      await pg.screenshot({ path: `${shot}/facets-${name}.png` });
    }
  }
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };

if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.FACETS_SHOT });

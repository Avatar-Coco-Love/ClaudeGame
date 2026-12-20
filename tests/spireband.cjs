// S-112b (M41, D-464): the map view rings the Spire band. While any Spire is unseen the big map draws two faint dashed
// circles about the Nexus at SPIRE_D (64 and 74 cells), under the marks, both modes; gone once all are seen; never in the
// tutorial. The legend's Spire row reads "Spires" with a dashed-ring glyph while drawn (D-467: the band shares the Spire row, so the
// legend keeps its 25 kinds and line ceiling), "Spire" once all are seen. Fails on v1.34.330 (no drawSpireBand).
// smoke.cjs calls both. Usage: node tests/spireband.cjs   (SPIREBAND_SHOT=path.png)
const { newWorld } = require('./pinworld.cjs');
const quiet = new Proxy({}, { get: () => () => {} });
const J = JSON.stringify;

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { bandShown, drawSpireBand } = await import('../src/spirehint.js');
  const { makeTutorial } = await import('../src/tutorial.js');
  const arcs = g => { const k = new Map(), r = []; let n = 0;
    const m = new Proxy({}, { get: (_, p) => p === 'arc' ? (x, y, rad) => { n++; r.push(Math.round(rad)); } : () => {}, set: () => true });
    drawSpireBand(m, g, 1, k); return { n, r, legend: !!(k.get('spire') && k.get('spire').has('band')) }; };
  const out = {};
  for (const size of [256, 160]) for (const mode of ['drift', 'surge']) {
    const g = new Game({ seed: 4242, mode, audio: quiet, size });
    const r = { none: arcs(g) }; g.spires[0].seen = true; r.one = bandShown(g);
    for (const s of g.spires) s.seen = true; r.all = arcs(g);
    for (const s of g.spires) s.seen = false; g.tutorial = makeTutorial(g); r.tut = arcs(g);
    out[size + mode] = r;
  }
  const want = { none: { n: 2, r: [2048, 2368], legend: true }, one: true, all: { n: 0, r: [], legend: false }, tut: { n: 0, r: [], legend: false } };
  check('S-112b drawSpireBand: two arcs at 64 / 74 cells (2048 / 2368 px at sc 1) + a legend kind while a Spire is unseen; none once all are seen or in the tutorial; both modes, 256 and 160 worlds',
    Object.values(out).every(r => J(r) === J(want)), J(out));
}

async function browserChecks(browser, url, check, errors, shot) {
  const pg = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  pg.on('pageerror', e => errors.push('spireband: ' + e.message));
  await pg.goto(url); await pg.evaluate(() => localStorage.setItem('lumencore.settings.v1', JSON.stringify({ tutorialAsked: true })));
  await pg.reload(); await pg.waitForTimeout(200);
  await newWorld(pg); await pg.waitForTimeout(300);
  // The map at the Nexus, Spires all unseen or all seen: pixels sampled on the 64-cell circle (72 angles, each the brightest of 5 points along the tangent, skipping any
  // within 4 cells of a Spire, whose seen mark would differ anyway), and the legend's band row.
  const look = (mode, seen) => pg.evaluate(async ([mode, seen]) => {
    const { miniWindow } = await import('/src/hud.js'), { CELL, SPIRE_D } = await import('/src/config.js'), L = window.__lumen, g = L.game;
    g.mode = mode; g.god = true; g.player.x = g.nexus.x; g.player.y = g.nexus.y; g.player.vx = g.player.vy = 0;
    for (const s of g.spires) s.seen = seen;
    L.mapView.close(); L.mapView.show(); L.mapView.draw();
    const b = document.getElementById('bigmap'), v = L.mapView.gesture.view(), { sc, ox, oy } = miniWindow(g.world, v.x, v.y, b.width, v.cells);
    const d = b.getContext('2d').getImageData(0, 0, b.width, b.height).data, px = [];
    for (let k = 0; k < 72; k++) {
      const t = k * Math.PI / 36, wx = g.nexus.x + Math.cos(t) * SPIRE_D[0] * CELL, wy = g.nexus.y + Math.sin(t) * SPIRE_D[0] * CELL;
      if (g.spires.some(s => Math.hypot((s.x + 0.5) * CELL - wx, (s.y + 0.5) * CELL - wy) < 4 * CELL)) { px.push(null); continue; }
      let best = null; // the brightest of 5 points along the tangent, 2 px apart (a dash gap is 5 px)
      for (let j = -2; j <= 2; j++) {
        const x = Math.round((wx - ox) * sc - Math.sin(t) * j * 2), y = Math.round((wy - oy) * sc + Math.cos(t) * j * 2), i = (y * b.width + x) * 4;
        if (x >= 0 && y >= 0 && x < b.width && y < b.height) best = Math.max(best ?? 0, d[i] + d[i + 1] + d[i + 2]);
      }
      px.push(best);
    }
    const row = document.querySelector('.maplegend .lg[data-kind=spire]');
    return { px, row: row ? row.textContent : '' };
  }, [mode, seen]);
  const out = {};
  for (const mode of ['drift', 'surge']) {
    const on = await look(mode, false);
    if (shot && mode === 'drift') await pg.screenshot({ path: shot });
    const off = await look(mode, true);
    const pairs = on.px.map((p, i) => [p, off.px[i]]).filter(([p, q]) => p !== null && q !== null);
    out[mode] = { n: pairs.length, brighter: pairs.filter(([p, q]) => p > q).length, row: on.row, rowOff: off.row };
  }
  check('S-112b map view (1280 × 800): with Spires unseen most pixels on the 64-cell circle are brighter than with all seen; the legend Spire row reads "Spires" (a dashed-ring glyph) while drawn (D-467: one row with the Spire), "Spire" once all are seen; both modes',
    ['drift', 'surge'].every(m => out[m].n >= 50 && out[m].brighter >= 0.8 * out[m].n && out[m].row === 'Spires' && out[m].rowOff === 'Spire'), J(out));
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.SPIREBAND_SHOT });

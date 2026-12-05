// S-99b3 Knot on the map (D-365, knotview.js drawKnotMarks / knotMapMark). smoke.cjs calls nodeChecks / browserChecks.
// A seen live knot marks the map at its cell (the ivory loop, noted as kind 'knot'); unseen, freed or shattered: no mark.
// The minimap paints T.KNOT in KNOT_EDGE. S-99b3b (D-367): the open map's legend has a "Knot" row while a seen knot
// lives, none once it shatters (fails on v1.21.243: no row); the fit at 320 / 360: mapview.cjs. The Guide row: guide.cjs.
// Fails on v1.21.240 (no drawKnotMarks). Usage: node tests/knotmap.cjs [--browser]
const J = JSON.stringify;

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { drawKnotMarks } = await import('../src/knotview.js');
  const { FREED, SHATTERED } = await import('../src/knot.js');
  const { T, CELL } = await import('../src/config.js');
  const quiet = new Proxy({}, { get: () => () => {} });
  const make = () => { const g = new Game({ seed: 4242, mode: 'drift', audio: quiet, size: 256 }); g.god = true; g.hunters.length = 0; g.hunt.off = true; return g; };
  const m = new Proxy({}, { get: (o, k) => k in o ? o[k] : () => {}, set: (o, k, v) => { o[k] = v; return true; } });
  const marks = g => { const l = []; drawKnotMarks(m, g, 1, (k, x, y) => l.push([k, x, y])); return l; };
  const at = s => [(s.x + 0.5) * CELL, (s.y + 0.5) * CELL];
  {
    const g = make(), [s, s2] = g.knots.sites, out = {};
    out.unseen = marks(g).length;
    g.world.explored[s.y * g.world.w + s.x] = 1; g.world.explored[s2.y * g.world.w + s2.x] = 1;
    const l = marks(g); out.seen = l.length; out.atCell = l.filter(q => q[0] === 'knot' && J(q.slice(1)) === J(at(s))).length;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if ((i || j) && g.world.get(s.x + i, s.y + j) !== T.EMPTY) g.world.destroy(s.x + i, s.y + j);
    g.world.hit(s2.x, s2.y, 1e9);
    out.states = [s.state === FREED, s2.state === SHATTERED]; out.spent = marks(g).length;
    check('S-99b3 knotmap: a knot marks the map only once seen, at its cell ("knot"); freed or shattered, no mark',
      out.unseen === 0 && out.seen === 2 && out.atCell === 1 && J(out.states) === '[true,true]' && out.spent === 0, J(out));
  }
  { // the minimap's cell colour is the mark's ivory (was the D-360 blue)
    const src = require('fs').readFileSync(require('path').join(__dirname, '../src/hud.js'), 'utf8');
    const { KNOT_EDGE } = await import('../src/config-2.js'), want = [1, 3, 5].map(i => parseInt(KNOT_EDGE.slice(i, i + 2), 16)).join(', ');
    check('S-99b3 knotmap: the minimap paints a knot cell in KNOT_EDGE ivory, as its mark', src.includes(`[T.KNOT]: [${want}]`), want);
  }
}

async function browserChecks(browser, url, check, errors, shot) {
  const { newWorld } = require('./pinworld.cjs');
  const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
  pg.on('pageerror', e => errors.push('knotmap: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.removeItem('lumencore.save.v1'); } catch {} });
  await pg.reload(); await pg.waitForTimeout(200);
  await newWorld(pg); await pg.waitForTimeout(300);
  // Park beside the first knot (a carved pocket), the knot's cell seen: the open map draws the loop (kind 'knot').
  await pg.evaluate(() => {
    const L = window.__lumen, g = L.game, w = g.world, s = g.knots.sites[0];
    g.god = true; g.burrow.off = true; g.swarm.off = true; g.hunters.length = 0; g.hunt.off = true;
    for (let j = -1; j <= 1; j++) for (let i = 2; i <= 4; i++) w.destroy(s.x - i, s.y + j);
    w.explored[s.y * w.w + s.x] = 1;
    g.player.x = (s.x - 3.5) * 32; g.player.y = (s.y + 0.5) * 32; g.player.vx = g.player.vy = 0;
  });
  await pg.waitForTimeout(400);
  const legend = () => pg.evaluate(() => { const L = window.__lumen; L.mapView.close(); L.mapView.show();
    return [L.mapView.kinds.has('knot') ? 1 : 0, ...[...document.querySelectorAll('.maplegend .lg[data-kind="knot"]')].map(e => e.textContent)]; });
  const live = await legend();
  if (shot) await pg.screenshot({ path: shot });
  await pg.evaluate(() => { const L = window.__lumen, g = L.game, s = g.knots.sites[0]; L.mapView.close(); g.world.hit(s.x, s.y, 1e9); });
  await pg.waitForTimeout(200);
  const spentRow = await legend(), state = await pg.evaluate(() => { window.__lumen.mapView.close(); return window.__lumen.game.knots.sites[0].state; });
  check('S-99b3 / S-99b3b knotmap (browser): the open map draws a seen live knot\'s loop and its legend reads "Knot"; once shattered, neither',
    J(live) === J([1, 'Knot']) && state === 2 && J(spentRow) === J([0]), J({ live, state, spentRow }));
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: process.argv.includes('--browser'), shot: process.env.KNOTMAP_SHOT });

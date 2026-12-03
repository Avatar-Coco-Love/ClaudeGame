// S-94b1 Temper reads in play (D-316, temperview.js). smoke.cjs calls nodeChecks. The lit outline shows only hot (heat ≥ 0.5)
// and within 6 cells of a seen vein, pulses (steady under reduced motion); the heat arc's two key ticks show only near a seen
// vein; a beam on cold temper sparks dull grey (LOCK_SPARK), hot it sparks the ember edge; a temper cell paints a cross-hatch.
// Fails on v1.20.201 (no temperview.js). Usage: node tests/temperview.cjs [--browser]   (TEMPERVIEW_SHOT=path.png)
const quiet = new Proxy({}, { get: () => () => {} });

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { drawTempers } = await import('../src/temperview.js');
  const { drawHeat } = await import('../src/heat.js');
  const { paintChunk } = await import('../src/terrain.js');
  const { T, CELL, LOCK_SPARK, CHUNK } = await import('../src/config.js');
  const { TEMPER_HEAT, TEMPER_EDGE } = await import('../src/config-2.js');
  const J = JSON.stringify;
  const make = (seed = 4242) => { const g = new Game({ seed, mode: 'drift', audio: quiet, size: 256 }); g.god = true; g.hunters.length = 0; g.hunt.off = true; return g; };
  const ctxRec = () => { const log = { alpha: [] }; return { log, ctx: new Proxy({}, { get: (o, k) => k in o ? o[k] : () => {}, set: (o, k, v) => { if (k === 'globalAlpha') log.alpha.push(v); o[k] = v; return true; } }) }; };
  const at = (g, s, d) => { const w = g.world, c = s.cells[0]; g.player.x = ((c % w.w) + 0.5) * CELL + d * CELL; g.player.y = (Math.floor(c / w.w) + 0.5) * CELL; };
  const draw = (g, time = 0) => { const r = { game: g, time }, { ctx, log } = ctxRec(); drawTempers(r, ctx, 0, 0, 1e6, 1e6); return { ...r.temperDrawn, log }; };
  const ticks = g => { drawHeat(ctxRec().ctx, g); return g.heatTicks; };

  // Lit only hot + near + seen; the arc's ticks only near a seen vein.
  {
    const g = make(), s = g.tempers.sites[0], n = s.cells.length, out = {};
    at(g, s, 3); g.heat = 0.9; out.unseen = [draw(g).lit, ticks(g)];
    for (const c of s.cells) g.world.explored[c] = 1;
    g.heat = TEMPER_HEAT - 0.01; out.cold = [draw(g).lit, draw(g).near, ticks(g)];
    g.heat = TEMPER_HEAT; out.hot = [draw(g).lit, ticks(g)];
    at(g, s, 12); out.far = [draw(g).lit, ticks(g)];
    at(g, s, 3); g.world.cells[s.cells[0]] = T.EMPTY; out.cut = draw(g).lit;
    const ok = J(out.unseen) === '[0,0]' && J(out.cold) === '[0,1,2]' && J(out.hot) === J([n, 2]) && J(out.far) === '[0,0]' && out.cut === n - 1;
    check('S-94b1 temperview: a vein lights (TEMPER_LIT outline a standing cell) only while the heat is at the key and the core is ≤ 6 cells from it, once seen; the heat arc shows its key ticks only near a seen vein',
      ok, J({ n, ...out }));
  }
  // Pulse: the outline's alpha moves with time, steady under reduced motion.
  {
    const g = make(), s = g.tempers.sites[0];
    for (const c of s.cells) g.world.explored[c] = 1;
    at(g, s, 2); g.heat = 0.8;
    const a = [0, 0.2, 1.0].map(t => draw(g, t).log.alpha[0]);
    g.settings = { ...(g.settings || {}), reducedMotion: true };
    const b = [0, 0.4, 0.8].map(t => draw(g, t).log.alpha[0]);
    check('S-94b1 temperview: the lit outline pulses (alpha moves with time); reduced motion holds it steady',
      new Set(a.map(v => v.toFixed(3))).size === 3 && new Set(b).size === 1, J({ a, b }));
  }
  // The spark, through the real beam: cold → dull grey, hot → the ember edge.
  {
    const spark = heat => {
      const g = make(), w = g.world, W = w.w, s = g.tempers.sites[0], cols = new Set();
      const c = s.cells.find(q => w.cells[q - 1] !== T.TEMPER && w.cells[q - 2] !== T.TEMPER && w.cells[q - 3] !== T.TEMPER), x = c % W, y = Math.floor(c / W);
      for (let j = -1; j <= 1; j++) for (let i = 1; i <= 4; i++) { const q = (y + j) * W + x - i; if (w.cells[q] !== T.TEMPER) w.cells[q] = T.EMPTY; }
      g.player.x = (x - 2.5) * CELL + 16; g.player.y = (y + 0.5) * CELL; g.player.vx = g.player.vy = 0;
      const p0 = g.particle.bind(g); g.particle = (...a) => { if (a[4] === 0.35) cols.add(a[5]); return p0(...a); };
      for (let k = 0; k < 20; k++) { g.heat = heat; g.update(1 / 60, { move: { x: 0, y: 0 }, aim: { x: 1, y: 0 }, fire: true }); g.enemies.length = 0; g.hunters.length = 0; g.events.length = 0; }
      return [...cols];
    };
    const cold = spark(0.2), hot = spark(0.7);
    check('S-94b1 temperview: a beam on cold temper sparks dull grey (LOCK_SPARK, as a quenched lock), at the key it sparks the ember edge',
      cold.includes(LOCK_SPARK) && !cold.includes(TEMPER_EDGE) && hot.includes(TEMPER_EDGE) && !hot.includes(LOCK_SPARK), J({ cold, hot }));
  }
  // The terrain glyph: a temper cell strokes its cross-hatch (4 lines) in the ember edge; plain Kiln rock strokes no glyph.
  {
    const g = make(), w = g.world, s = g.tempers.sites[0], c = s.cells[0], cx = Math.floor((c % w.w) / CHUNK), cy = Math.floor(Math.floor(c / w.w) / CHUNK);
    let moves = 0, hatch = 0;
    const g2 = new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'moveTo' ? () => { moves++; } : k === 'stroke' ? () => { if (o.strokeStyle === TEMPER_EDGE && o.lineWidth === 1.5) hatch++; } : () => {}, set: (o, k, v) => { o[k] = v; return true; } });
    const cv = { width: CHUNK * CELL, height: CHUNK * CELL, getContext: () => g2 };
    let ran = true;
    try { paintChunk(w, cv, cx, cy, 1, false); } catch (e) { ran = e.message; }
    const inChunk = s.cells.filter(q => Math.floor((q % w.w) / CHUNK) === cx && Math.floor(Math.floor(q / w.w) / CHUNK) === cy).length;
    check('S-94b1 temperview: each temper cell paints a cross-hatch in its ember edge (terrain pass 2)', ran === true && hatch === inChunk && inChunk > 0, J({ ran, hatch, inChunk, moves }));
  }
}

// Browser (390×844): parked 2 cells off a vein in a carved pocket, cold it draws no outline but the arc's ticks; held hot it
// lights every standing cell (screenshot: TEMPERVIEW_SHOT).
async function browserChecks(browser, url, check, errors, shot) {
  const { newWorld } = require('./pinworld.cjs');
  const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
  pg.on('pageerror', e => errors.push('temperview: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.removeItem('lumencore.save.v1'); } catch {} });
  await pg.reload(); await pg.waitForTimeout(200);
  await newWorld(pg); await pg.waitForTimeout(300);
  await pg.evaluate(() => {
    const L = window.__lumen, g = L.game, w = g.world, s = g.tempers.sites[0], W = w.w;
    g.god = true; g.burrow.off = true; g.swarm.off = true; g.hunters.length = 0; g.hunt.off = true;
    const xs = s.cells.map(c => c % W), ys = s.cells.map(c => Math.floor(c / W)), x0 = Math.min(...xs), y = s.y;
    for (let j = -1; j <= 1; j++) for (let i = 1; i <= 4; i++) if (w.get(x0 - i, y + j) !== 18) w.destroy(x0 - i, y + j);
    for (const c of s.cells) w.explored[c] = 1;
    g.player.x = (x0 - 2.5) * 32; g.player.y = (y + 0.5) * 32; g.player.vx = g.player.vy = 0;
    L.heatHold = 0.2; L.heatTimer = setInterval(() => { g.heat = L.heatHold; }, 5);
  });
  await pg.waitForTimeout(1200);
  const cold = await pg.evaluate(() => ({ ...window.__lumen.renderer.temperDrawn, ticks: window.__lumen.game.heatTicks }));
  await pg.evaluate(() => { window.__lumen.heatHold = 0.7; });
  await pg.waitForTimeout(400);
  const hot = await pg.evaluate(() => ({ ...window.__lumen.renderer.temperDrawn, ticks: window.__lumen.game.heatTicks, n: window.__lumen.game.tempers.sites[0].cells.length }));
  if (shot) await pg.screenshot({ path: shot });
  await pg.evaluate(() => clearInterval(window.__lumen.heatTimer));
  check('S-94b1 temperview (browser): parked by a seen vein, cold it is unlit with the arc ticks shown; hot every standing cell lights',
    cold.lit === 0 && cold.near === 1 && cold.ticks === 2 && hot.lit === hot.n && hot.ticks === 2, JSON.stringify({ cold, hot }));
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: process.argv.includes('--browser'), shot: process.env.TEMPERVIEW_SHOT });

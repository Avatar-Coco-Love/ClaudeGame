// S-94b2 Temper reads off the vein (D-316, D-318, D-321): smoke.cjs calls nodeChecks / browserChecks. A beam on cold temper
// ticks dull and raises the hint; the heat crossing the key near a seen vein rings once a crossing; the pay plays the bank
// chime; a seen live vein marks the map (an ember cross-hatched square) and lists "Temper" in the map legend (S-94d, D-329); on the page, the hint line shows whole while beaming a cold vein. The Guide row: guide.cjs; levels: audio.cjs.
// Fails on v1.20.205 (no temperCues / drawTemperMarks). Usage: node tests/tempermap.cjs [--browser]   (TEMPERMAP_SHOT=path.png)
const J = JSON.stringify;

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { drawTemperMarks, temperHint } = await import('../src/temperview.js');
  const { T, CELL } = await import('../src/config.js');
  const { TEMPER_HEAT } = await import('../src/config-2.js');
  const record = () => { const n = {}; return { n, audio: new Proxy({}, { get: (o, k) => (...a) => { n[k] = (n[k] || 0) + 1; if (k === 'depositDone') n.kinds = a[0]; } }) }; };
  const make = audio => { const g = new Game({ seed: 4242, mode: 'drift', audio, size: 256 }); g.god = true; g.hunters.length = 0; g.hunt.off = true; return g; };

  // Beam a vein from cold: dull ticks + the hint while cold; one ring as the heat passes the key; the hint gone once hot.
  {
    const { n, audio } = record(), g = make(audio), w = g.world, W = w.w, s = g.tempers.sites[0];
    const c = s.cells.find(q => w.cells[q - 1] !== T.TEMPER && w.cells[q - 2] !== T.TEMPER && w.cells[q - 3] !== T.TEMPER), x = c % W, y = Math.floor(c / W);
    for (let j = -1; j <= 1; j++) for (let i = 1; i <= 4; i++) { const q = (y + j) * W + x - i; if (w.cells[q] !== T.TEMPER) w.cells[q] = T.EMPTY; }
    for (const q of s.cells) w.explored[q] = 1;
    g.player.x = (x - 2.5) * CELL + 16; g.player.y = (y + 0.5) * CELL; g.player.vx = g.player.vy = 0;
    const out = { hintCold: 0, hintHot: 0, ringAt: null, dull: 0 };
    for (let k = 0; k < 60 * 7; k++) {
      g.update(1 / 60, { move: { x: 0, y: 0 }, aim: { x: 1, y: 0 }, fire: true }); g.enemies.length = 0; g.hunters.length = 0; g.events.length = 0;
      g.player.x = (x - 2.5) * CELL + 16; g.player.y = (y + 0.5) * CELL; g.player.vx = g.player.vy = 0;
      if (temperHint(g)) out[g.heat < TEMPER_HEAT ? 'hintCold' : 'hintHot']++;
      if (n.temperKey && out.ringAt === null) out.ringAt = +g.heat.toFixed(2);
      if (g.heatState.over > 0) break;
    }
    out.dull = n.temperDull || 0; out.rings = n.temperKey || 0;
    g.heat = 0.2; g.update(1 / 60, { move: { x: 0, y: 0 }, aim: { x: 0, y: 0 }, fire: false });
    for (let k = 0; k < 30; k++) g.update(1 / 60, { move: { x: 0, y: 0 }, aim: { x: 0, y: 0 }, fire: false });
    out.hintAfter = temperHint(g); g.heat = 0.7; g.update(1 / 60, { move: { x: 0, y: 0 }, aim: { x: 0, y: 0 }, fire: false }); out.rings2 = n.temperKey || 0;
    check('S-94b2 tempermap: beaming a cold vein ticks dull and raises the hint; the heat passing the key rings once (no hint hot); off the beam the hint drops; a second crossing rings again',
      out.dull > 10 && out.hintCold > 60 && out.hintHot === 0 && out.rings === 1 && out.ringAt >= TEMPER_HEAT && out.ringAt < TEMPER_HEAT + 0.05 && !out.hintAfter && out.rings2 === 2, J(out));
  }
  // The key turning far from any vein rings nothing; the pay plays the bank chime once.
  {
    const { n, audio } = record(), g = make(audio), w = g.world, W = w.w, s = g.tempers.sites[0];
    g.heat = 0.7; g.update(1 / 60, { move: { x: 0, y: 0 }, aim: { x: 0, y: 0 }, fire: false });
    const far = n.temperKey || 0;
    g.heat = 0.9; for (const c of s.cells) w.hit(c % W, Math.floor(c / W), 1e9);
    check('S-94b2 tempermap: the key turning far from a vein rings nothing; the vein paying plays the bank chime once (2 kinds)',
      far === 0 && n.depositDone === 1 && n.kinds === 2 && s.paid, J({ far, n }));
  }
  // The map: a vein marks once seen, at its centre, until paid.
  {
    const g = make(new Proxy({}, { get: () => () => {} })), s = g.tempers.sites[0], m = new Proxy({}, { get: (o, k) => k in o ? o[k] : () => {}, set: (o, k, v) => { o[k] = v; return true; } });
    const marks = () => { const l = []; drawTemperMarks(m, g, 1, (k, x, y) => l.push([k, x, y])); return l; };
    const unseen = marks().length;
    g.world.explored[s.cells[0]] = 1; const seen = marks().filter(q => q[0] === 'temper' && q[1] === (s.x + 0.5) * CELL && q[2] === (s.y + 0.5) * CELL).length;
    g.heat = 0.9; for (const c of s.cells) g.world.hit(c % g.world.w, Math.floor(c / g.world.w), 1e9);
    const paid = marks().filter(q => q[1] === (s.x + 0.5) * CELL).length;
    check('S-94b2 tempermap: a vein marks the map only once seen, at its centre, and not once paid', unseen === 0 && seen === 1 && paid === 0, J({ unseen, seen, paid }));
  }
}

async function browserChecks(browser, url, check, errors, shot) {
  const { newWorld } = require('./pinworld.cjs');
  const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
  pg.on('pageerror', e => errors.push('tempermap: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.removeItem('lumencore.save.v1'); } catch {} });
  await pg.reload(); await pg.waitForTimeout(200);
  await newWorld(pg); await pg.waitForTimeout(300);
  // Park west of a seen vein, cold, and hold the cold-hit window open: the hint line shows; hot, it clears.
  await pg.evaluate(() => {
    const L = window.__lumen, g = L.game, w = g.world, s = g.tempers.sites[0], W = w.w;
    g.god = true; g.burrow.off = true; g.swarm.off = true; g.hunters.length = 0; g.hunt.off = true;
    g.stats.mined = 20; g.heatState.taught = true; // past the first-steps hints
    const xs = s.cells.map(c => c % W), x0 = Math.min(...xs), y = s.y;
    for (let j = -1; j <= 1; j++) for (let i = 1; i <= 4; i++) if (w.get(x0 - i, y + j) !== 18) w.destroy(x0 - i, y + j);
    for (const c of s.cells) w.explored[c] = 1;
    g.player.x = (x0 - 2.5) * 32; g.player.y = (y + 0.5) * 32; g.player.vx = g.player.vy = 0;
    L.heatHold = 0.2; L.heatTimer = setInterval(() => { g.heat = L.heatHold; g.tempers.cold = 1; }, 5);
  });
  await pg.waitForTimeout(800);
  const hint = () => pg.evaluate(() => { const h = document.getElementById('hint'); return h.classList.contains('hidden') ? '' : h.textContent + (h.scrollWidth > h.clientWidth + 1 ? ' [cut]' : ''); });
  const cold = await hint();
  if (shot) await pg.screenshot({ path: shot });
  await pg.evaluate(() => { window.__lumen.heatHold = 0.7; });
  await pg.waitForTimeout(400);
  const hot = await hint();
  await pg.evaluate(() => clearInterval(window.__lumen.heatTimer));
  check('S-94b2 tempermap (browser): parked by a seen vein, beaming it cold shows the hint "Temper: keep beaming until heat passes the tick", whole on one line at 390 px (D-321); hot, it clears',
    cold === 'Temper: keep beaming until heat passes the tick' && hot !== cold, J({ cold, hot }));
  // S-94d (D-329): the map legend lists "Temper" while the seen vein is live, and drops it once the vein is paid.
  const legend = () => pg.evaluate(() => { const L = window.__lumen; L.mapView.close(); L.mapView.show();
    const r = [...document.querySelectorAll('.maplegend .lg')].filter(e => e.dataset.kind === 'temper').map(e => e.textContent); L.mapView.close(); return r; });
  const live = await legend();
  await pg.evaluate(() => { const g = window.__lumen.game, w = g.world, s = g.tempers.sites[0]; g.heat = 0.9;
    for (const c of s.cells) if (w.cells[c] === 18) w.hit(c % w.w, Math.floor(c / w.w), 1e9); });
  await pg.waitForTimeout(200);
  const paidRow = await legend(), paid = await pg.evaluate(() => window.__lumen.game.tempers.sites[0].paid);
  check('S-94d tempermap (browser): a seen live vein lists "Temper" in the map legend; once paid, the row is gone (D-329)',
    J(live) === J(['Temper']) && paid && paidRow.length === 0, J({ live, paid, paidRow }));
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: process.argv.includes('--browser'), shot: process.env.TEMPERMAP_SHOT });

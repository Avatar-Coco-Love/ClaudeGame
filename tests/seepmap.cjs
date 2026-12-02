// S-91b Seeps read (D-297, seepview.js). smoke.cjs calls nodeChecks + browserChecks. Node: a drip a flooded cell only while
// the core is within SEEP_HEAR cells, one settle tone when the volume is used; the inner line's cells are exactly the ore that
// seepBonus pays on; the map shows nothing until the spring is seen, then a dot (noted "seep") and the explored flood pale.
// Browser (390×844): a dormant spring draws its dot; a woken one in view fills every flooded cell, the front brighter, and
// lines the steeped ore; the legend lists Seep only once seen (screenshot). The Guide row: guide.cjs; levels: audio.cjs.
// Usage: node tests/seepmap.cjs [--browser]   (SEEPMAP_SHOT=path.png)
const { newWorld } = require('./pinworld.cjs');

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { seepBonus } = await import('../src/seep.js');
  const V = await import('../src/seepview.js');
  const { T, CELL, SEEP_REACH, SEEP_HEAR } = await import('../src/config.js');
  const heard = [];
  const audio = new Proxy({}, { get: (o, k) => typeof k === 'string' && k.startsWith('seep') ? (...a) => heard.push(k) : () => {} });
  const still = { move: { x: 0, y: 0 }, fire: false, aim: null };
  const make = () => { const g = new Game({ seed: 4242, mode: 'drift', audio }); g.god = true; g.hunters.length = 0; g.hunt.off = true; return g; };
  const step = (g, s) => { for (let t = 0; t < s - 1e-9; t += 1 / 60) { g.update(1 / 60, still); g.events.length = 0; g.hunters.length = 0; } };
  const open = (g, s) => { for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (i || j) g.world.destroy(s.x + i, s.y + j); };
  const park = (g, s, d) => { g.player.x = (s.x + 0.5 + d) * CELL; g.player.y = (s.y + 0.5) * CELL; g.player.vx = g.player.vy = 0; };

  // Sound: near → a drip a cell and one settle at SEEP_REACH; far → silent.
  const g = make(), s = g.seeps.sites.find(q => q.on);
  park(g, s, 2); open(g, s); heard.length = 0; step(g, 20);
  const near = heard.splice(0), drips = near.filter(k => k === 'seepDrip').length;
  const g2 = make(), s2 = g2.seeps.sites.find(q => q.on);
  park(g2, s2, SEEP_HEAR + 6); open(g2, s2); heard.length = 0; step(g2, 20);
  const far = heard.splice(0);
  check('S-91b seep sound: a drip a cell the flood reaches past the spring while the core is within SEEP_HEAR cells, one settle tone at SEEP_REACH; none from afar',
    s.flood.length === SEEP_REACH && drips === SEEP_REACH - 1 && near.filter(k => k === 'seepFull').length === 1 && near.indexOf('seepFull') === near.length - 1
      && s2.flood.length === SEEP_REACH && far.length === 0, JSON.stringify({ flood: s.flood.length, drips, near: near.length, far: far.length }));

  // The inner line marks exactly the ore seepBonus pays on: re-type the 9×9's rim as ore, compare cell by cell.
  const w = g.world, W = w.w, ores = [T.CRYSTAL, T.PRISM, T.LUMEN], rim = [];
  for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) if (Math.max(Math.abs(i), Math.abs(j)) === 5) { const k = (s.y + j) * W + s.x + i; w.cells[k] = ores[rim.length % 3]; rim.push(k); }
  const lined = V.steepedCells(w, s), paid = rim.filter(k => seepBonus(g, k % W, Math.floor(k / W)) > 0);
  check('S-91b seep look: the inner line marks exactly the ore a flooded cell steeps (seepBonus), and only ore',
    paid.length > 0 && paid.length < rim.length && lined.size === paid.length && paid.every(k => lined.has(k)) && [...lined].every(k => V.ORE.has(w.cells[k])),
    JSON.stringify({ rim: rim.length, paid: paid.length, lined: lined.size }));

  // Map: nothing until the 3×3 is explored; then one dot, a note, and a pale cell per explored flood cell.
  const g3 = make(), s3 = g3.seeps.sites.find(q => q.on), w3 = g3.world;
  open(g3, s3); park(g3, s3, SEEP_HEAR + 6); step(g3, 6); w3.explored.fill(0);
  const mark = () => { let dots = 0, cells = 0; const noted = [];
    const m = new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'fill' ? () => dots++ : k === 'fillRect' ? () => cells++ : () => {}, set: (o, k, v) => { o[k] = v; return true; } });
    V.drawSeepMarks(m, g3, 0.1, (k, x, y) => noted.push([k, x, y])); return { dots, cells, noted }; };
  const unseen = mark();
  w3.explored[(s3.y + 1) * w3.w + s3.x] = 1; s3.flood.slice(0, 5).forEach(c => { w3.explored[c] = 1; });
  const seen = mark();
  check('S-91b seep map: no mark until the spring is seen; then a pale dot noted "seep" at the spring and a pale cell per explored flood cell',
    unseen.dots === 0 && unseen.cells === 0 && !unseen.noted.length && seen.dots === 1 && seen.noted.length === 1 && seen.noted[0][0] === 'seep'
      && seen.noted[0][1] === (s3.x + 0.5) * CELL && seen.cells === s3.flood.slice(0, 5).filter(c => w3.explored[c]).length && seen.cells >= 4,
    JSON.stringify({ unseen, seen: { dots: seen.dots, cells: seen.cells }, flood: s3.flood.length }));
}

async function browserChecks(browser, url, check, errors, shot) {
  const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
  pg.on('pageerror', e => errors.push('seepmap: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.removeItem('lumencore.save.v1'); } catch {} });
  await pg.reload(); await pg.waitForTimeout(200);
  await newWorld(pg); await pg.waitForTimeout(300);
  const legend = () => pg.evaluate(() => { const L = window.__lumen; L.mapView.close(); L.mapView.show(); const k = [...document.querySelectorAll('.maplegend .lg')].map(e => e.dataset.kind); L.mapView.close(); return k; });
  const before = await legend();
  // Park 3 cells east of a Veil spring, still sealed: its dot draws. Then open a cross of tunnels: it wakes.
  await pg.evaluate(() => {
    const L = window.__lumen, g = L.game, s = g.seeps.sites.find(q => q.on && q.key === 'veil');
    g.god = true; g.burrow.off = true; g.swarm.off = true; g.hunters.length = 0; g.hunt.off = true;
    g.player.x = (s.x + 3.5) * 32; g.player.y = (s.y + 0.5) * 32; g.player.vx = g.player.vy = 0; L.seepAt = s;
    for (let i = 2; i <= 4; i++) g.world.destroy(s.x + i, s.y); // a pocket to stand in, not touching the spring
  });
  await pg.waitForTimeout(1200); // the camera settles on the parked core
  const dormant = await pg.evaluate(() => ({ ...window.__lumen.renderer.seepDrawn }));
  await pg.evaluate(() => {
    const L = window.__lumen, w = L.game.world, s = L.seepAt;
    for (let i = -5; i <= 5; i++) { if (i) { w.destroy(s.x + i, s.y); w.destroy(s.x, s.y + i); } }
  });
  await pg.waitForTimeout(2500);
  const live = await pg.evaluate(() => { const L = window.__lumen, s = L.seepAt; return { flood: s.flood.length, drawn: { ...L.renderer.seepDrawn } }; });
  if (shot) await pg.screenshot({ path: shot });
  const after = await legend();
  check('S-91b seep in play: a sealed spring draws one dim dot; once woken every flooded cell in view fills, the front one brighter',
    dormant.dormant >= 1 && dormant.fill === 0 && live.flood >= 5 && live.drawn.fill === live.flood && live.drawn.front === 1 && live.drawn.dormant === dormant.dormant - 1,
    JSON.stringify({ dormant, live }));
  check('S-91b seep map: the legend lists Seep only once a spring is seen', !before.includes('seep') && after.includes('seep'), JSON.stringify({ before, after }));
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: process.argv.includes('--browser'), shot: process.env.SEEPMAP_SHOT });

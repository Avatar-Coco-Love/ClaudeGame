// S-92b Bolides read (D-310, bolideview.js). smoke.cjs calls nodeChecks + browserChecks. Node: unseen while its pocket is
// sealed (explored through rock is not enough), seen once a ring cell is open and explored, and it stays seen; the map draws
// nothing until then, then one hexagon + dot noted "bolide" where the bolide is, none once banked; towing hums, going taut
// knocks once (not again while it stays taut), banking plays the deposit chime; the toast text. Browser (390×844): a sealed
// bolide draws nothing; carved open it draws its hexagon; towed, the line, brighter when taut; the legend lists Bolide only
// once seen, its glyph unlike every other legend glyph (screenshot). The Guide row: guide.cjs; levels: audio.cjs.
// Usage: node tests/bolidemap.cjs [--browser]   (BOLIDEMAP_SHOT=path.png)
const { newWorld } = require('./pinworld.cjs');

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const V = await import('../src/bolideview.js');
  const { T, CELL } = await import('../src/config.js');
  const { BOLIDE_TAUT } = await import('../src/config-2.js');
  const J = JSON.stringify, heard = [];
  const audio = new Proxy({}, { get: (o, k) => typeof k === 'string' && /^(bolide|depositDone)/.test(k) ? () => heard.push(k) : () => {} });
  const make = () => { const g = new Game({ seed: 4242, mode: 'drift', audio, size: 256 }); g.god = true; g.hunters.length = 0; g.hunt.off = true; return g; };
  const drive = (g, s, x = 0, y = 0) => { for (let t = 0; t < s - 1e-9; t += 1 / 60) { g.update(1 / 60, { move: { x, y }, fire: false, aim: null }); g.events.length = 0; g.hunters.length = 0; g.enemies.length = 0; } };
  const pen = () => { let strokes = 0, fills = 0; const noted = [];
    const m = new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'stroke' ? () => strokes++ : k === 'fill' ? () => fills++ : () => {}, set: (o, k, v) => { o[k] = v; return true; } });
    return { m, note: (k, x, y) => noted.push([k, x, y]), out: () => ({ strokes, fills, noted }) }; };

  // Seen: explored through rock is not enough; a carved, explored ring cell is; sticky. The map follows it.
  {
    const g = make(), w = g.world, W = w.w, s = g.bolides.sites[0];
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) w.explored[(s.y + j) * W + s.x + i] = 1;
    const p0 = pen(); V.drawBolideMarks(p0.m, g, 0.1, p0.note);
    const sealed = !V.bolideSeen(w, s) && p0.out().strokes === 0 && !p0.out().noted.length;
    w.destroy(s.x + 2, s.y); const opened = V.bolideSeen(w, s);
    w.cells[s.y * W + s.x + 2] = T.ROCK; const sticky = V.bolideSeen(w, s);
    const p1 = pen(); V.drawBolideMarks(p1.m, g, 0.1, p1.note); const o1 = p1.out();
    const one = o1.strokes === 1 && o1.fills === 1 && o1.noted.length === 1 && o1.noted[0][0] === 'bolide' && o1.noted[0][1] === s.b.x && o1.noted[0][2] === s.b.y;
    s.on = false; s.state = 1; const p2 = pen(); V.drawBolideMarks(p2.m, g, 0.1, p2.note);
    check('S-92b bolide seen: not while its pocket is sealed (explored through rock), once a ring cell is open and explored, and it stays; the map then marks it (hexagon + dot, noted "bolide" at the bolide), none once banked',
      sealed && opened && sticky && one && p2.out().strokes === 0, J({ sealed, opened, sticky, o1, banked: p2.out() }));
  }

  // Sound: towing hums; going taut knocks once and not again while it stays taut; banking chimes. The toast text.
  {
    const g = make(), w = g.world, W = w.w, s = g.bolides.sites[0];
    for (let j = -4; j <= 4; j++) for (let i = -3; i <= 28; i++) w.cells[(s.y + j) * W + s.x + i] = T.ROCK;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) w.cells[(s.y + j) * W + s.x + i] = T.EMPTY;
    for (let i = 2; i <= 26; i++) w.cells[s.y * W + s.x + i] = T.EMPTY; // a 1-wide road: the bolide snags, the line goes taut
    g.player.x = s.b.x + CELL; g.player.y = s.b.y; g.player.vx = g.player.vy = 0;
    heard.length = 0; drive(g, 1 / 60); const hum = heard.filter(k => k === 'bolideHum').length;
    drive(g, 3, 1, 0); const knocks = heard.filter(k => k === 'bolideKnock').length, taut = g.bolides.taut;
    const n = g.nexus, s2 = g.bolides.sites[1]; g.bolides.latched = -1; g.player.x = n.x; g.player.y = n.y; s2.b.x = n.x + CELL; s2.b.y = n.y;
    heard.length = 0; drive(g, 1 / 60); const chime = heard.includes('depositDone') && s2.state === 1;
    const toast = [V.bankToast({ shard: 30, prism: 6 }), V.bankToast({ shard: 40, prism: 12, lumen: 0 })];
    check('S-92b bolide sound: towing hums, going taut knocks once (not again while it stays taut), banking plays the deposit chime; toast "Bolide banked +n ◆ +n ▲"',
      hum === 1 && taut && knocks === 1 && chime && toast[0] === 'Bolide banked +30 ◆ +6 ▲' && toast[1] === 'Bolide banked +40 ◆ +12 ▲' && BOLIDE_TAUT > 0,
      J({ hum, knocks, taut, chime, toast }));
  }
}

async function browserChecks(browser, url, check, errors, shot) {
  const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
  pg.on('pageerror', e => errors.push('bolidemap: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.removeItem('lumencore.save.v1'); } catch {} });
  await pg.reload(); await pg.waitForTimeout(200);
  await newWorld(pg); await pg.waitForTimeout(300);
  const legend = () => pg.evaluate(() => { const L = window.__lumen; L.mapView.close(); L.mapView.show(); const k = [...document.querySelectorAll('.maplegend .lg')].map(e => e.dataset.kind); L.mapView.close(); return k; });
  const before = await legend();
  // Park 3 cells east of a Veil bolide, its pocket still sealed: nothing draws. Then carve a road east: it shows.
  await pg.evaluate(() => {
    const L = window.__lumen, g = L.game, s = g.bolides.sites.find(q => q.on && q.key === 'veil');
    g.god = true; g.burrow.off = true; g.swarm.off = true; g.hunters.length = 0; g.hunt.off = true;
    for (let j = -1; j <= 1; j++) for (let i = 3; i <= 9; i++) g.world.destroy(s.x + i, s.y + j); // a pocket to stand in, not touching the ring
    g.player.x = (s.x + 5.5) * 32; g.player.y = (s.y + 0.5) * 32; g.player.vx = g.player.vy = 0; L.bolideAt = s;
  });
  await pg.waitForTimeout(1200); // the camera settles on the parked core
  const sealed = await pg.evaluate(() => ({ ...window.__lumen.renderer.bolideDrawn }));
  await pg.evaluate(() => { const L = window.__lumen, s = L.bolideAt; for (let j = -1; j <= 1; j++) L.game.world.destroy(s.x + 2, s.y + j); });
  await pg.waitForTimeout(400);
  const open = await pg.evaluate(() => ({ ...window.__lumen.renderer.bolideDrawn }));
  // Tow: touch it, then hold east into the 3-wide road: slack first, then hold it still while the core pulls past taut.
  await pg.evaluate(() => { const L = window.__lumen, p = L.game.player, s = L.bolideAt; p.x = s.b.x + 32; p.y = s.b.y; p.vx = p.vy = 0; });
  await pg.waitForTimeout(300);
  const slack = await pg.evaluate(() => ({ latched: window.__lumen.game.bolides.latched, ...window.__lumen.renderer.bolideDrawn }));
  await pg.evaluate(() => { const L = window.__lumen, s = L.bolideAt; L.pin = setInterval(() => { s.b.vx = s.b.vy = 0; s.b.x = (s.x + 0.5) * 32; s.b.y = (s.y + 0.5) * 32; L.game.player.x = s.b.x + 32 * 3.6; }, 4); });
  await pg.waitForTimeout(400);
  const taut = await pg.evaluate(() => ({ held: window.__lumen.game.bolides.taut, ...window.__lumen.renderer.bolideDrawn }));
  await pg.evaluate(() => clearInterval(window.__lumen.pin));
  if (shot) await pg.screenshot({ path: shot });
  const after = await legend();
  const glyphs = await pg.evaluate(async () => {
    const { allKinds } = await import('./src/maplegend.js'), L = window.__lumen;
    L.mapView.close(); L.mapView.show(); L.mapView.buildLegend(allKinds());
    const d = [...document.querySelectorAll('.maplegend .lg')].map(e => [e.dataset.kind, e.querySelector('canvas').toDataURL()]);
    L.mapView.close();
    const b = d.find(x => x[0] === 'bolide');
    return { has: !!b, same: b ? d.filter(x => x[0] !== 'bolide' && x[1] === b[1]).map(x => x[0]) : null };
  });
  check('S-92b bolide in play: a sealed pocket draws nothing; carved open its hexagon draws; towed, the line draws, brighter once taut',
    sealed.hex === 0 && sealed.line === 0 && open.hex === 1 && slack.latched >= 0 && slack.line === 1 && slack.taut === 0 && taut.held && taut.line === 1 && taut.taut === 1,
    JSON.stringify({ sealed, open, slack, taut }));
  check('S-92b bolide map: the legend lists Bolide only once its pocket is seen; its glyph (outlined hexagon + dot) is unlike every other legend glyph',
    !before.includes('bolide') && after.includes('bolide') && glyphs.has && glyphs.same.length === 0, JSON.stringify({ before, after, glyphs }));
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: process.argv.includes('--browser'), shot: process.env.BOLIDEMAP_SHOT });

// S-88b Geode readable from afar (D-284, geode.js). smoke.cjs calls nodeChecks + browserChecks. Node: the map mark is a
// filled hexagon in the ore's colour, half-bright with nothing grown; it notes the legend kind; the toast fires on a
// Geode's first growth after a deposit, at most once a minute of play, and never before a deposit; each growth chimes.
// Browser (390×844): the map legend lists Geode only once one is placed; the minimap pixel at a grown Geode is its ore's
// colour. The Guide card is checked in guide.cjs, the chime's level in audio.cjs.
// Usage: node tests/geodemap.cjs [--browser]   (GEODEMAP_SHOT=path.png)
const { newWorld } = require('./pinworld.cjs');
const F = 1 / 60;

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const G = await import('../src/geode.js');
  const { T, MATERIAL, GEODE_TOAST_S } = await import('../src/config.js');
  // A recording fake 2D context: each fill() keeps the fill colour and alpha it drew with.
  const fills = [], m = new Proxy({ fillStyle: '', globalAlpha: 1 }, {
    get: (o, k) => k in o ? o[k] : k === 'fill' ? () => fills.push([o.fillStyle, o.globalAlpha]) : () => {},
    set: (o, k, v) => { o[k] = v; return true; } });
  const noted = [], note = (k, x, y, c) => noted.push([k, c]);
  const g0 = { geodes: [{ x: 100, y: 100, kind: T.CRYSTAL, grown: [] }, { x: 300, y: 300, kind: T.PRISM, grown: [5] }] };
  G.drawGeodeMarks(m, g0, 0.1, note);
  check('S-88b geode map mark: a filled hexagon in its ore colour, half-bright until it holds a grown cell; the legend notes it',
    fills.length === 2 && fills[0][0] === MATERIAL[T.CRYSTAL].edge && fills[0][1] < 1 && fills[1][0] === MATERIAL[T.PRISM].edge && fills[1][1] === 1
      && noted.length === 2 && noted.every(([k]) => k === 'geode') && noted[1][1] === MATERIAL[T.PRISM].edge, JSON.stringify({ fills, noted }));

  let chimes = 0;
  const audio = new Proxy({}, { get: (o, k) => k === 'geode' ? () => chimes++ : () => {} });
  const g = new Game({ seed: 4242, mode: 'drift', audio }), w = g.world;
  let c = -1; // a Veil ROCK cell with 8 ROCK neighbours, opened
  for (let i = 0; i < w.cells.length && c < 0; i++) {
    const x = i % w.w, y = Math.floor(i / w.w);
    if (x < 2 || y < 2 || x > w.w - 3 || y > w.h - 3 || w.ring(x, y) !== 1 || w.cells[i] !== T.ROCK) continue;
    if ([-1, 0, 1].every(dy => [-1, 0, 1].every(dx => w.cells[i + dy * w.w + dx] === T.ROCK && w.ring(x + dx, y + dy) === 1))) c = i;
  }
  w.cells[c] = T.EMPTY; w.broken[c] = 1; w.cells[c - 1] = T.EMPTY; w.broken[c - 1] = 1; // its left side open: 5 slots (B-138), room for 5 growths
  g.geodes.push(G.makeGeode(w, c));
  const s = g.geodes[0], P = G.growS(s.kind), toasts = [];
  const run = sec => { for (let t = 0; t < sec - 1e-9; t += F) { G.updateGeodes(g, F); if (g.events.includes('geode-grew')) toasts.push(g.geodeGrew); g.events.length = 0; } };
  run(P + F); const noDeposit = toasts.length;
  G.armGeodes(g); run(P); const first = toasts.length;          // growth 2, after a deposit: toast
  G.armGeodes(g); run(P); const tooSoon = toasts.length;        // growth 3, 40 s later: rate-limited
  run(P); const unarmed = toasts.length;                         // growth 4, no deposit since
  G.armGeodes(g); run(GEODE_TOAST_S); const later = toasts.length; // a minute on, armed: the next growth toasts
  check('S-88b geode toast: "Geode grew ◆" on the first growth after a deposit, none before one, at most one a minute; each growth chimes',
    noDeposit === 0 && first === 1 && tooSoon === 1 && unarmed === 1 && later === 2 && toasts[0] === 'Geode grew ◆' && G.growText(T.PRISM) === 'Geode grew ▲' && chimes === s.n,
    JSON.stringify({ noDeposit, first, tooSoon, unarmed, later, toasts, chimes, n: s.n }));
  // The deposit itself arms: game.js calls armGeodes when the hold empties at the Nexus.
  s.armed = false; g.god = true; g.player.x = g.nexus.x; g.player.y = g.nexus.y; g.cargo.shard = 1;
  for (let k = 0; k < 120 && g.cargoTotal() > 0; k++) g.update(F, { move: { x: 0, y: 0 }, aim: null, fire: false });
  check('S-88b geode toast: a deposit at the Nexus arms every placed Geode', g.cargoTotal() === 0 && s.armed === true, JSON.stringify({ cargo: g.cargoTotal(), armed: s.armed }));
}

async function browserChecks(browser, url, check, errors, shot) {
  const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
  pg.on('pageerror', e => errors.push('geodemap: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.removeItem('lumencore.save.v1'); } catch {} });
  await pg.reload(); await pg.waitForTimeout(200);
  await newWorld(pg); await pg.waitForTimeout(300);
  const legend = () => pg.evaluate(() => { const L = window.__lumen; L.mapView.close(); L.mapView.show(); const k = [...document.querySelectorAll('.maplegend .lg')].map(e => e.dataset.kind); L.mapView.close(); return k; });
  const before = await legend();
  await pg.evaluate(() => {
    const L = window.__lumen, g = L.game, w = g.world;
    L.dev.teleport(34, 0.6);
    const cx = Math.floor(g.player.x / 32), cy = Math.floor(g.player.y / 32);
    for (let y = cy - 4; y <= cy + 4; y++) for (let x = cx - 6; x <= cx + 4; x++) if (w.solid(x, y) && w.get(x, y) !== 5) w.destroy(x, y);
    for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) if (x !== cx || y !== cy) w.retype(x, y, 1);
    g.pickups.length = 0; g.god = true; g.burrow.off = true; g.swarm.off = true; g.player.vx = g.player.vy = 0;
    g.craft.geode = 1; g.craft.last = 'geode';
  });
  await pg.waitForTimeout(150);
  await pg.keyboard.press('KeyB'); await pg.waitForTimeout(150);
  await pg.evaluate(() => { const g = window.__lumen.game, s = g.geodes[0]; if (s) { g.player.x = s.x - 3 * 32; s.t = (s.kind === 4 ? 90 : 40) - 0.02; } });
  await pg.waitForFunction(() => { const s = window.__lumen.game.geodes[0]; return s && s.grown.length >= 1; }, null, { timeout: 3000 }).catch(() => {});
  await pg.waitForTimeout(200);
  const after = await legend();
  const px = await pg.evaluate(async () => { // drawn from 12 cells off: the player's own arrow (S-114a) lies over a mark within ~4 cells
    const { drawMinimap } = await import('/src/hud.js'), L = window.__lumen, g = L.game, r = L.renderer, s = g.geodes[0];
    if (!s) return null;
    g.player.x -= 12 * 32; drawMinimap(r); g.player.x += 12 * 32; const mw = r.miniWin;
    const d = r.mctx.getImageData(Math.round((s.x - mw.ox) * mw.sc), Math.round((s.y - mw.oy) * mw.sc), 1, 1).data;
    return { rgb: [d[0], d[1], d[2]], kind: s.kind, grown: s.grown.length };
  });
  if (shot) await pg.screenshot({ path: shot });
  check('S-88b geode map: the legend lists Geode only once one is placed', !before.includes('geode') && after.includes('geode'), JSON.stringify({ before, after }));
  const want = px && (px.kind === 4 ? [255, 79, 216] : [46, 242, 255]);
  check('S-88b geode map: the minimap pixel at a grown Geode is its ore colour (Crystal cyan / Prism magenta)',
    !!px && px.grown >= 1 && want.every((v, i) => Math.abs(px.rgb[i] - v) <= 40), JSON.stringify({ px, want }));
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: process.argv.includes('--browser') || !!process.env.GEODEMAP_SHOT, shot: process.env.GEODEMAP_SHOT });

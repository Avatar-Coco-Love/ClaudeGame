// S-102b Seams read (D-388, seamview.js). smoke.cjs calls nodeChecks / browserChecks. Sounds: a soft click a cell cut in
// grain, the copper chime on pay, a dry crack on a snap (levels: audio.cjs). The warn tick: a beam held ≥ SEAM_WARN_S on an
// out-of-grain cell ticks ≤ 1 / SEAM_TICK_S; in grain never; a 1–2-frame graze is quiet (the knot's rule, D-361 / D-362).
// The open front's caps pulse, an untouched end's do not. The map: a seen live seam draws its path in copper (kind 'seam'),
// none unseen, paid or snapped; the legend's "Seam" row (browser; the fit at 320 / 360: mapview.cjs; Guide row: guide.cjs).
// Fails on v1.24.261 (no seamHit / drawSeamMarks, the pay played the bank chime). Usage: node tests/seamview.cjs [--browser]
const J = JSON.stringify;

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { drawSeams, seamHit, drawSeamMarks } = await import('../src/seamview.js');
  const { LIVE, PAID, SNAPPED } = await import('../src/seam.js');
  const { T, CELL } = await import('../src/config.js');
  const { SEAM_WARN_S, SEAM_TICK_S } = await import('../src/config-2.js');
  const quiet = new Proxy({}, { get: () => () => {} });
  const make = (mode = 'drift') => { const g = new Game({ seed: 4242, mode, audio: quiet, size: 256 }); g.god = true; g.hunters.length = 0; g.hunt.off = true; return g; };
  const spy = g => { const n = {}; g.audio = new Proxy({}, { get: (o, k) => () => { n[k] = (n[k] || 0) + 1; } }); return n; };
  const ctx = new Proxy({}, { get: (o, k) => k in o ? o[k] : () => {}, set: (o, k, v) => { o[k] = v; return true; } });
  const xy = (g, c) => [c % g.world.w, Math.floor(c / g.world.w)];
  const cut = (g, s, ks) => { for (const k of ks) { const [x, y] = xy(g, s.cells[k]); if (g.world.get(x, y) !== T.EMPTY) g.world.destroy(x, y); } };
  const see = (g, s) => { for (const c of s.cells) g.world.explored[c] = 1; };
  const range = n => Array.from({ length: n }, (_, i) => i);

  { // the sounds, in Drift and Surge
    const run = mode => {
      const g = make(mode), [a, , , d] = g.seams.sites, n = spy(g);
      cut(g, a, range(a.cells.length)); const clean = { ...n };
      cut(g, d, [Math.floor(d.cells.length / 2)]);
      return { clean, after: n, states: [a.state === PAID, d.state === SNAPPED], len: a.cells.length };
    };
    const dr = run('drift'), su = run('surge');
    check('S-102b seamview: a seam cut clean clicks once a cell in grain (not the last), then chimes once (not the bank chime); a snap cracks once; Drift = Surge',
      dr.clean.seamClick === dr.len - 1 && dr.clean.seamChime === 1 && !dr.clean.depositDone && !dr.clean.seamCrack && dr.after.seamCrack === 1 && !dr.after.knotCrack && J(dr.states) === '[true,true]' && J(dr) === J(su), J({ dr, su }));
  }

  { // the warn tick: out of grain only; a graze quiet; a gap resets; the rate
    const g = make(), s = g.seams.sites[0], n = spy(g), mid = xy(g, s.cells[2]), end = xy(g, s.cells[0]);
    const frames = (at, f, per = 1) => { for (let i = 0; i < f; i++) { g.stats.time += 1 / 60; for (let k = 0; k < per; k++) seamHit(g, at[0], at[1], 1 / 60); } };
    frames(mid, 2); frames(mid, 0); g.stats.time += 0.1; frames(mid, 3, 2); const graze = n.seamTick || 0;
    g.stats.time += 1; frames(end, 120); const inGrain = n.seamTick || 0;
    g.stats.time += 1; frames(mid, 120); const held = n.seamTick || 0;
    cut(g, s, [0]); g.stats.time += 1; const at1 = xy(g, s.cells[1]); frames(at1, 120); const opened = (n.seamTick || 0) - held;
    check('S-102b seamview: a beam on an out-of-grain seam cell ticks only once held ≥ SEAM_WARN_S (a 2–3-frame graze, arcs twice a frame: quiet), ≤ 1 / SEAM_TICK_S (2 s: 7); an end, or a cell next to an open one, never',
      SEAM_WARN_S === 0.08 && SEAM_TICK_S === 0.3 && graze === 0 && inGrain === 0 && held === 7 && opened === 0 && s.state === LIVE, J({ graze, inGrain, held, opened }));
  }

  { // the real beam, aimed across the grain at cell 1 (its neighbours 0 and 2 on one line), ticks through beam.js
    const g = make(), s = g.seams.sites[0], n = spy(g), w = g.world, [x1, y1] = xy(g, s.cells[1]), [x0, y0] = xy(g, s.cells[0]);
    const ax = x1 - x0, ay = y1 - y0, px = -ay, py = ax; // across the grain
    for (let i = 1; i <= 4; i++) for (let j = -1; j <= 1; j++) w.cells[w.idx(x1 + px * i + ax * j, y1 + py * i + ay * j)] = T.EMPTY;
    g.player.x = (x1 + px * 2.5 + 0.5) * CELL; g.player.y = (y1 + py * 2.5 + 0.5) * CELL; g.player.vx = g.player.vy = 0;
    for (let f = 0; f < 30 && s.state === LIVE; f++) { g.update(1 / 60, { move: { x: 0, y: 0 }, aim: { x: -px, y: -py }, fire: true }); g.enemies.length = 0; g.hunters.length = 0; }
    check('S-102b seamview: the real beam held across the grain on a seam\'s middle ticks through beam.js', (n.seamTick || 0) >= 1, J({ ticks: n.seamTick, state: s.state }));
  }

  { // the caps: an untouched end's steady; the open front's pulse
    const g = make(), s = g.seams.sites[0], draw = () => { const r = { game: g }; drawSeams(r, ctx, 0, 0, 1e6, 1e6); return r.seamDrawn; };
    see(g, s); const fresh = draw(); cut(g, s, [0]); const front = draw();
    check('S-102b seamview: before a cut both ends cap steady (2 caps, 0 pulse); one cell cut from an end, the front\'s cap pulses (1) and the far end stays steady',
      fresh.caps === 2 && fresh.pulse === 0 && front.caps === 2 && front.pulse === 1, J({ fresh, front }));
  }

  { // the map: path in copper once seen, noted at the bend; paid or snapped none
    const g = make(), [a, b] = g.seams.sites, marks = () => { const l = []; drawSeamMarks(ctx, g, 1, (k, x, y) => l.push([k, x, y])); return l; };
    const unseen = marks().length; see(g, a); see(g, b);
    const seen = marks(), atBend = seen.some(q => q[0] === 'seam' && q[1] === (a.x + 0.5) * CELL && q[2] === (a.y + 0.5) * CELL);
    cut(g, a, range(a.cells.length)); cut(g, b, [Math.floor(b.cells.length / 2)]);
    const spent = marks().length;
    const src = require('fs').readFileSync(require('path').join(__dirname, '../src/hud.js'), 'utf8');
    const { SEAM_EDGE } = await import('../src/config-2.js'), want = [1, 3, 5].map(i => parseInt(SEAM_EDGE.slice(i, i + 2), 16)).join(', ');
    check('S-102b seamview: the map marks a seam only once seen ("seam", at its bend); paid or snapped, none; the minimap paints its cells SEAM_EDGE copper',
      unseen === 0 && seen.length === 2 && atBend && spent === 0 && src.includes(`[T.SEAM]: [${want}]`), J({ unseen, seen: seen.length, atBend, spent, want }));
  }
}

async function browserChecks(browser, url, check, errors, shot) {
  const { newWorld } = require('./pinworld.cjs');
  const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
  pg.on('pageerror', e => errors.push('seamview: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.removeItem('lumencore.save.v1'); } catch {} });
  await pg.reload(); await pg.waitForTimeout(200);
  await newWorld(pg); await pg.waitForTimeout(300);
  // Park beside the first seam's end (a carved pocket), its cells seen: the open map draws its path (kind 'seam').
  await pg.evaluate(() => {
    const L = window.__lumen, g = L.game, w = g.world, s = g.seams.sites[0], W = w.w;
    g.god = true; g.burrow.off = true; g.swarm.off = true; g.hunters.length = 0; g.hunt.off = true;
    const [x0, y0] = [s.cells[0] % W, Math.floor(s.cells[0] / W)], [x1, y1] = [s.cells[1] % W, Math.floor(s.cells[1] / W)];
    const dx = x0 - x1, dy = y0 - y1;
    for (let i = 2; i <= 4; i++) for (let j = -1; j <= 1; j++) w.destroy(x0 + dx * i + dy * j, y0 + dy * i + dx * j);
    for (const c of s.cells) w.explored[c] = 1;
    g.player.x = (x0 + dx * 3 + 0.5) * 32; g.player.y = (y0 + dy * 3 + 0.5) * 32; g.player.vx = g.player.vy = 0;
  });
  await pg.waitForTimeout(400);
  if (shot) await pg.screenshot({ path: shot.replace(/(\.png)?$/, '-world.png') });
  const legend = () => pg.evaluate(() => { const L = window.__lumen; L.mapView.close(); L.mapView.show();
    return [L.mapView.kinds.has('seam') ? 1 : 0, ...[...document.querySelectorAll('.maplegend .lg[data-kind="seam"]')].map(e => e.textContent)]; });
  const live = await legend();
  if (shot) await pg.screenshot({ path: shot.replace(/(\.png)?$/, '-map.png') });
  await pg.evaluate(() => { const L = window.__lumen, g = L.game, s = g.seams.sites[0], W = g.world.w, c = s.cells[3]; L.mapView.close(); g.world.destroy(c % W, Math.floor(c / W)); });
  await pg.waitForTimeout(200);
  const spentRow = await legend(), state = await pg.evaluate(() => { window.__lumen.mapView.close(); return window.__lumen.game.seams.sites[0].state; });
  check('S-102b seamview (browser): the open map draws a seen live seam\'s path and its legend reads "Seam"; once snapped, neither',
    J(live) === J([1, 'Seam']) && state === 2 && J(spentRow) === J([0]), J({ live, state, spentRow }));
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: process.argv.includes('--browser'), shot: process.env.SEAMVIEW_SHOT });

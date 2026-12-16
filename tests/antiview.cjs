// S-107c1 the Antipode's reads (antiview.js, bossbar.js; D-439). smoke.cjs calls nodeChecks + browserChecks. Node: the look
// per state (rise: the closing ring; free: shut, filled, no plates; pinned: two parted plates + the ghost pulsing); a real bore leaves a rim on that cell, gone after ANTI_MARK_S; off screen nothing is drawn; the banner names the
// Antipode from its rise (not at rest), one bar by hp that falls only with an open hit, gone past BOSS_WAKE_R and once
// undone, the same in Drift and Surge. Browser (390 × 844 phone): free, pinned and the Surge return beam drawn, the banner
// "The Antipode" shown; S-107c2: the map mark (rise → undone) and the legend's "Antipode" row while it lives. Fails on v1.29.301 (no antiview.js). Usage: node tests/antiview.cjs [--browser]
// (ANTIVIEW_SHOT=prefix writes prefix-free/-pinned/-beam.png)
const J = JSON.stringify, quiet = new Proxy({}, { get: () => () => {} });

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { stampBosses } = await import('../src/boss.js');
  const { makeTriad } = await import('../src/triad.js');
  const { makeAnti, updateAnti, antiHit } = await import('../src/anti.js');
  const { drawAnti, drawAntiMark } = await import('../src/antiview.js');
  const { bossRead } = await import('../src/bossbar.js');
  const { CELL, GYRE_RING, BOSS_WAKE_R } = await import('../src/config.js');
  const { ANTI_RISE_S, ANTI_MARK_S, ANTI_HP, ANTI_R } = await import('../src/config-2.js');
  const make = (seed = 4242, mode = 'drift') => { const g = new Game({ seed, mode, audio: quiet }); g.undertow.off = true; g.vents.off = true; g.enemies.length = 0; g.spawnTimer = 1e9; g.burrow.off = true; return g; };
  const at = (g, x, y) => { g.player.x = (x + 0.5) * CELL; g.player.y = (y + 0.5) * CELL; g.player.vx = g.player.vy = 0; };
  const run = (g, s, dt = 1 / 60) => { for (let t = 0; t < s - 1e-9; t += dt) updateAnti(g, dt); };
  const ctx = new Proxy({}, { get: (o, k) => k in o ? o[k] : () => {}, set: (o, k, v) => { o[k] = v; return true; } });
  const look = (g, view) => { const r = { game: g, time: 1.3 }; view ? drawAnti(r, ctx, ...view) : drawAnti(r, ctx); return r.antiDrawn; };
  const fresh = (seed, mode) => { const g = make(seed, mode); stampBosses(g, g.bosses.list.map(B => ({ ring: B.ring, down: B.ring === GYRE_RING })), false); g.triad = makeTriad(g); g.anti = makeAnti(g); return g; };

  { // the look per state, and the bore rims
    const g = fresh(4242), a = g.anti, out = {};
    at(g, a.cx - 1, a.cy); run(g, 0.5); out.rise = look(g);
    run(g, ANTI_RISE_S); out.free = [a.pinned, look(g)];
    let pinned = null, bored = null;
    at(g, a.cx - 2, a.cy);
    for (let k = 0; k < 6 * 60 && !bored; k++) { run(g, 1 / 60); if (a.pinned && !pinned) pinned = look(g); if (a.marks.length) bored = { m: { ...a.marks[0] }, drawn: look(g) }; }
    out.pinned = pinned; out.bored = bored && { t: +bored.m.t.toFixed(2), rims: bored.drawn.rims };
    at(g, a.cx - ANTI_R - 4, a.cy); run(g, ANTI_MARK_S - 0.3); const mid = a.marks.length; run(g, 0.4); out.fade = [mid, a.marks.length, a.pinned];
    const view = [a.x + 40 * CELL, a.y + 40 * CELL, 390, 844]; out.off = look(g, view);
    const D = out.free[1], P = out.pinned, R = out.rise;
    check('S-107c1 Antipode look: the rise draws its closing ring; free it is shut (filled, no plates, no pulse); pinned the plates part (2) and the ghost pulses; a bore leaves a rim on that cell, gone after ANTI_MARK_S; off screen nothing',
      !!R && R.rise === 1 && !out.free[0] && D && D.plates === 0 && D.open === 0 && D.pulse === 0 && !!P && P.plates === 2 && P.open === 1 && P.ghost === 1 && P.pulse === 1 &&
      !!bored && bored.drawn.rims >= 1 && bored.m.t <= ANTI_MARK_S && out.fade[0] >= 1 && out.fade[1] === 0 && out.off === null, J(out));
  }
  { // the banner
    const res = {};
    for (const mode of ['drift', 'surge']) {
      const g = fresh(4242, mode), a = g.anti, r = {};
      at(g, a.cx - 1, a.cy); r.rest = bossRead(g); g.anti.state === 'rest' && (r.rest0 = 1);
      run(g, 1 / 60); const rise = bossRead(g); r.rise = rise && [a.state, rise.name, rise.frac];
      run(g, ANTI_RISE_S); r.shut = (antiHit(g, 30), bossRead(g).frac);
      a.open = true; antiHit(g, 30); r.open = bossRead(g).frac;
      g.player.x = a.x + (BOSS_WAKE_R + 1) * CELL; g.player.y = a.y; r.far = bossRead(g);
      g.player.x = a.x + CELL; a.open = true; antiHit(g, ANTI_HP); r.down = a.down; r.after = bossRead(g);
      res[mode] = r;
    }
    const ok = r => r.rest === null && r.rise && r.rise[0] === 'rise' && r.rise[1] === 'The Antipode' && r.rise[2] === 1 && r.shut === 1 && Math.abs(r.open - (1 - 30 / ANTI_HP)) < 1e-9 && r.far === null && r.down && r.after === null;
    check('S-107c1 boss read: the Antipode engaged from its rise (not at rest), one bar by hp that a shut hit leaves whole and an open hit lowers, gone past BOSS_WAKE_R and once undone; the same in Drift and Surge',
      ok(res.drift) && ok(res.surge), J(res));
  }
  { // S-107c2 the map mark: none at rest, one 'anti' at its body from the rise on (minimap + map share drawMinimap), none once undone
    const g = fresh(4242), a = g.anti, m = new Proxy({}, { get: (o, k) => k in o ? o[k] : () => {}, set: (o, k, v) => { o[k] = v; return true; } });
    const marks = () => { const l = []; drawAntiMark(m, g, 1, (k, x, y) => l.push([k, x, y])); return l; };
    const rest = marks().length; at(g, a.cx - 1, a.cy); run(g, 0.5); const rise = marks();
    run(g, ANTI_RISE_S); const live = marks(), on = live.length === 1 && live[0][0] === 'anti' && live[0][1] === a.x && live[0][2] === a.y;
    a.held = 0; a.open = true; antiHit(g, 1); const gone = marks().length;
    check('S-107c2 Antipode map mark: none at rest; one ("anti", at its body) from the rise and while live; none once undone',
      rest === 0 && rise.length === 1 && on && a.down && gone === 0, J({ rest, rise, live, gone, down: a.down }));
  }
}

async function browserChecks(browser, url, check, errors, shot) {
  const { newWorld } = require('./pinworld.cjs');
  const cx = await browser.newContext({ deviceScaleFactor: 1, viewport: { width: 390, height: 844 } }); // a mouse (held beam), at the phone's size
  const pg = await cx.newPage();
  pg.on('pageerror', e => errors.push('antiview: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.removeItem('lumencore.save.v1'); } catch {} });
  await pg.reload(); await pg.waitForTimeout(200);
  await newWorld(pg); await pg.waitForTimeout(300);
  await pg.evaluate(async () => {
    const g = window.__lumen.game, w = g.world, { stampBosses } = await import('./src/boss.js'), { makeAnti } = await import('./src/anti.js'), { T } = await import('./src/config.js');
    g.god = true; g.burrow.off = true; g.swarm.off = true; g.hunters.length = 0; g.hunt.off = true;
    stampBosses(g, g.bosses.list.map(B => ({ ring: B.ring, down: B.ring === 3 })), false); g.anti = makeAnti(g);
    const a = g.anti;
    for (let j = -1; j <= 1; j++) for (let i = 4; i <= 8; i++) { w.cells[(a.cy + j) * w.w + a.cx + i] = T.BEDROCK; w.markDirty(a.cx + i, a.cy + j); } // it pins east
    w.breaks++; w.reveal((a.cx + 0.5) * 32, (a.cy + 0.5) * 32, 10 * 32);
    g.player.x = (a.cx - 0.5) * 32; g.player.y = (a.cy + 0.5) * 32; g.player.vx = g.player.vy = 0;
  });
  const put = dx => pg.evaluate(dx => { const g = window.__lumen.game, t = g.anti; g.player.x = (t.cx + dx + 0.5) * 32; g.player.y = (t.cy + 0.5) * 32; g.player.vx = g.player.vy = 0; }, dx);
  const read = () => pg.evaluate(() => { const t = window.__lumen.game.anti, d = window.__lumen.renderer.antiDrawn, bar = document.getElementById('boss-bar');
    return { state: t.state, pinned: t.pinned, drawn: d && { ...d }, bar: !bar.classList.contains('hidden') && bar.querySelector('b').textContent }; });
  await pg.waitForTimeout(2800); await put(-1); await pg.waitForTimeout(500);
  const free = await read();
  if (shot) await pg.screenshot({ path: shot + '-free.png' });
  await put(-2); await pg.waitForTimeout(700);
  const pin = await read();
  if (shot) await pg.screenshot({ path: shot + '-pinned.png' });
  await pg.evaluate(() => { const g = window.__lumen.game; g.setMode('surge'); g.god = true; });
  await put(-1); await pg.waitForTimeout(500);
  await pg.mouse.move(370, 422); await pg.mouse.down(); await pg.waitForTimeout(700);
  const beam = await pg.evaluate(() => { const g = window.__lumen.game, d = window.__lumen.renderer.antiDrawn; return { mode: g.mode, ret: d && d.ret, live: !!(g.anti.ret && g.anti.ret.live) }; });
  if (shot) await pg.screenshot({ path: shot + '-beam.png' });
  await pg.mouse.up();
  const legend = () => pg.evaluate(() => { const L = window.__lumen; L.mapView.close(); L.mapView.show(); const r = [L.mapView.kinds.has('anti') ? 1 : 0, ...[...document.querySelectorAll('.maplegend .lg[data-kind="anti"]')].map(e => e.textContent)]; L.mapView.close(); return r; });
  const row = await legend();
  if (shot) { await pg.waitForTimeout(200); await pg.screenshot({ path: shot + '-minimap.png' }); }
  await pg.evaluate(() => { const g = window.__lumen.game, a = g.anti; a.open = true; a.held = 1; g.anti.hp = 0; });
  await pg.waitForTimeout(300);
  const gone = await legend(), down = await pg.evaluate(() => window.__lumen.game.antiDown);
  check('S-107c2 Antipode legend: the open map\'s legend reads "Antipode" while it lives; none once undone', J(row) === J([1, 'Antipode']) && down === true && J(gone) === J([0]), J({ row, gone, down }));
  check('S-107c1 Antipode reads (browser, 390 × 844): free drawn shut; pinned the plates part and the ghost pulses; the Surge return beam drawn bright; the banner reads "The Antipode"',
    free.state === 'live' && !free.pinned && free.drawn && free.drawn.plates === 0 && free.drawn.open === 0 && free.bar === 'The Antipode' &&
    pin.pinned && pin.drawn && pin.drawn.plates === 2 && pin.drawn.pulse === 1 && pin.bar === 'The Antipode' && beam.mode === 'surge' && beam.ret === 2 && beam.live, J({ free, pin, beam }));
  await cx.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: process.argv.includes('--browser'), shot: process.env.ANTIVIEW_SHOT });

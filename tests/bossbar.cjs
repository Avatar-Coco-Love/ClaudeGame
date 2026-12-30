// S-103c1 boss read checks (D-396, D-400; bossbar.js, the boss outline in boss.js). smoke.cjs calls nodeChecks + browserChecks.
// Node: `bossRead` per boss (Crucible, Gyre, Triad) in Drift and Surge: engaged only near a live boss, one health bar that
// falls with a plate / Node / Heart hit, gone once down; `place` keeps a banner off every box. Browser (390 × 844 portrait):
// the banner shows in a real fight in both modes, clear of the HUD boxes, hidden under the map / far off / once down; the
// outline is drawn over the darkness. Usage: node tests/bossbar.cjs [--browser] (BOSSBAR_SHOT=path.png)
const quiet = new Proxy({}, { get: () => () => {} });

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { stampBosses, PLATES } = await import('../src/boss.js');
  const { makeTriad, updateTriad, triadHit } = await import('../src/triad.js');
  const { bossRead, place } = await import('../src/bossbar.js');
  const { CELL, BOSS_WAKE_R } = await import('../src/config.js');
  const { TRIAD_RISE_S, TRIAD_ENGAGE_R } = await import('../src/config-2.js');
  const make = mode => { const g = new Game({ seed: 4242, mode, audio: quiet, save: null }); g.undertow.off = true; g.vents.off = true; g.enemies.length = 0; g.spawnTimer = 1e9; g.burrow.off = true; return g; };
  const at = (g, x, y) => { g.player.x = (x + 0.5) * CELL; g.player.y = (y + 0.5) * CELL; g.player.vx = g.player.vy = 0; };
  const out = {};
  for (const mode of ['drift', 'surge']) for (const ring of [4, 3]) {
    const g = make(mode), B = g.bosses.list.find(b => b.ring === ring), w = g.world, r = {};
    at(g, B.x - BOSS_WAKE_R - 1, B.y); r.far = bossRead(g);
    at(g, B.x - 3, B.y); const a = bossRead(g); r.name = a && a.name; r.full = a && a.frac;
    const [i, j] = PLATES[B.lit]; w.hit(B.x + i, B.y + j, 8); r.hit = bossRead(g).frac;
    for (const [pi, pj] of PLATES) w.destroy(B.x + pi, B.y + pj); r.bare = bossRead(g).frac;
    w.hit(B.x, B.y, 10); r.core = bossRead(g).frac;
    w.destroy(B.x, B.y); r.down = B.down; r.after = bossRead(g);
    out[mode + ring] = r;
  }
  const ok = (r, name) => r.far === null && r.name === name && r.full === 1 && r.hit < 1 && Math.abs(r.bare - 40 / 168) < 1e-6 && r.core < r.bare && r.down && r.after === null;
  check('S-103c1 boss read: the Crucible / Gyre engaged within BOSS_WAKE_R only, named, one bar (plates + core by hp) that falls with a plate hit and a core hit, gone once down; the same in Drift and Surge',
    ok(out.drift4, 'The Crucible') && ok(out.surge4, 'The Crucible') && ok(out.drift3, 'The Gyre') && ok(out.surge3, 'The Gyre'), JSON.stringify(out));

  const tri = {};
  for (const mode of ['drift', 'surge']) {
    const g = make(mode), r = {};
    stampBosses(g, g.bosses.list.map(B => ({ ring: B.ring, down: true })), false); const t = g.triad = makeTriad(g);
    at(g, t.cx - 3, t.cy); r.rest = bossRead(g);
    const run = s => { for (let k = 0; k < s * 60; k++) updateTriad(g, 1 / 60); };
    run(1 / 60); const rise = bossRead(g); r.rise = rise && [t.state, rise.name, rise.frac];
    run(TRIAD_RISE_S); t.nodes[0].open = true; const before = bossRead(g).frac; triadHit(g, t.nodes[0], 99); r.node = [before, bossRead(g).frac];
    for (const n of t.nodes) { n.open = true; triadHit(g, n, 99); } const bare = bossRead(g).frac; triadHit(g, t.heart, 30); r.heart = [bare, bossRead(g).frac];
    const hx = t.heart.x, hy = t.heart.y; g.player.x = hx + (TRIAD_ENGAGE_R + 1) * CELL; g.player.y = hy; r.far = bossRead(g);
    g.player.x = hx + 2 * CELL; triadHit(g, t.heart, 999); r.down = t.down; r.after = bossRead(g);
    tri[mode] = r;
  }
  const tok = r => r.rest === null && r.rise && r.rise[0] === 'rise' && r.rise[1] === 'The Triad' && r.rise[2] === 1 && r.node[1] < r.node[0] && r.heart[1] < r.heart[0] && r.far === null && r.down && r.after === null;
  check('S-103c1 boss read: the Triad engaged from its rise (not at rest), one bar (Nodes + Heart by hp) that falls with a Node and a Heart hit, gone past TRIAD_ENGAGE_R and once broken; the same in Drift and Surge',
    tok(tri.drift) && tok(tri.surge), JSON.stringify(tri));

  const hitBox = (a, b) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
  const boxes = [{ l: 12, t: 12, r: 166, b: 165 }, { l: 282, t: 12, r: 378, b: 108 }, { l: 230, t: 12, r: 274, b: 108 }, { l: 334, t: 116, r: 378, b: 368 }];
  const p = place(boxes, 390, 844, 39), q = p && { l: p.left, t: p.top, r: p.left + p.width, b: p.top + 39 }, wide = place([], 1280, 800, 39), none = place([{ l: 0, t: 0, r: 390, b: 844 }], 390, 844, 39);
  check('S-103c1 banner place: off every box and on screen at 390 × 844 (≥ 150 px wide, top 40 %), top centre on an empty desktop, null with no room',
    !!q && !boxes.some(b => hitBox(b, q)) && q.l >= 0 && q.r <= 390 && p.width >= 150 && q.b <= 844 * 0.4 && wide.top === 12 && wide.left === 490 && wide.width === 300 && none === null, JSON.stringify({ p, wide, none }));
}

async function browserChecks(browser, url, check, errors, shot) {
  const { newWorld } = require('./pinworld.cjs'), { devices } = require('playwright');
  const ctx = await browser.newContext({ isMobile: true, hasTouch: true, deviceScaleFactor: 1, userAgent: devices['Pixel 7'].userAgent, viewport: { width: 390, height: 844 } });
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errors.push('bossbar: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.removeItem('lumencore.save.v1'); } catch {} });
  await pg.reload(); await pg.waitForTimeout(200);
  await newWorld(pg, true); await pg.waitForTimeout(300);
  const go = cells => pg.evaluate(cells => { const g = window.__lumen.game, B = g.bosses.list.find(b => b.ring === 4);
    g.god = true; g.burrow.off = true; g.swarm.off = true; g.hunters.length = 0; g.hunt.off = true; g.enemies.length = 0;
    g.world.reveal((B.x + 0.5) * 32, (B.y + 0.5) * 32, 12 * 32);
    g.player.x = (B.x - cells + 0.5) * 32; g.player.y = (B.y + 0.5) * 32; g.player.vx = g.player.vy = 0; }, cells);
  const read = () => pg.evaluate(() => { const e = document.getElementById('boss-bar'), shown = !!e.getClientRects().length, b = e.getBoundingClientRect();
    const hud = ['#hud-card', '#minimap', '#mute-btn', '#menu-btn', '#log-btn', '#hint'].map(s => document.querySelector(s)).filter(x => x && x.getClientRects().length).map(x => x.getBoundingClientRect());
    return { shown, text: e.textContent, bar: e.querySelector('span').style.width, on: hud.filter(q => b.left < q.right && q.left < b.right && b.top < q.bottom && q.top < b.bottom).length,
      inScreen: b.left >= 0 && b.right <= innerWidth && b.top >= 0, top: Math.round(b.top), outlined: window.__lumen.renderer.bossOutlined }; });
  await go(3); await pg.waitForTimeout(500); const drift = await read();
  if (shot) await pg.screenshot({ path: shot });
  // Audit 334 (D-410): the HUD boxes are measured ≤ every 0.25 s while shown (not 12 a frame), and again on a resize
  const meas = await pg.evaluate(() => new Promise(res => { const P = Element.prototype, o = P.getBoundingClientRect; let n = 0, f = 0;
    P.getBoundingClientRect = function () { n++; return o.call(this); };
    const tick = () => { f++; if (f < 60) requestAnimationFrame(tick); else { P.getBoundingClientRect = o; res({ n, f }); } }; requestAnimationFrame(tick); }));
  await pg.setViewportSize({ width: 844, height: 390 }); await pg.waitForTimeout(100); const turned = await read();
  await pg.setViewportSize({ width: 390, height: 844 }); await pg.waitForTimeout(100);
  check('Audit 334 banner: HUD boxes measured ≤ 5 times in 60 frames (was every frame), re-placed at once on a turn to 844 × 390',
    meas.n <= 5 * 12 && turned.shown && turned.on === 0 && turned.inScreen, JSON.stringify({ meas, turned }));
  await pg.evaluate(() => { window.__lumen.game.mode = 'surge'; }); await pg.waitForTimeout(300); const surge = await read();
  await pg.keyboard.press('m'); await pg.waitForTimeout(300); const map = await read();
  await pg.keyboard.press('m'); await pg.waitForTimeout(300);
  await go(14); await pg.waitForTimeout(300); const far = await read();
  await go(3); await pg.evaluate(() => { const g = window.__lumen.game, B = g.bosses.list.find(b => b.ring === 4), w = g.world;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (i || j) w.destroy(B.x + i, B.y + j); w.destroy(B.x, B.y); });
  await pg.waitForTimeout(300); const down = await read();
  const ok = drift.shown && /The Crucible/i.test(drift.text) && parseFloat(drift.bar) >= 99.9 && !drift.on && drift.inScreen && drift.top < 844 * 0.4 && drift.outlined >= 1
    && surge.shown && surge.on === 0 && !map.shown && !far.shown && !down.shown && down.outlined === 0;
  check('S-103c1 banner (390 × 844 portrait): shown at the Crucible in Drift and Surge, full bar, top 40 %, on no HUD box, outline drawn; hidden under the map, out of reach and once down',
    ok, JSON.stringify({ drift, surge, map, far, down }));
  await ctx.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: process.argv.includes('--browser'), shot: process.env.BOSSBAR_SHOT });

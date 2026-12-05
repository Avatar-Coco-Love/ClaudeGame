// S-99b1 Knot reads in play (D-361, knotview.js). smoke.cjs calls nodeChecks. The loop mark draws only on a seen live knot;
// the islet's outline draws while its solid region is ≤ KNOT_LINE_MAX (18) cells, none at 19, re-flooded only after a
// nearby break; a beam hit ticks ≤ 1 / KNOT_TICK_S; the toasts; the free chimes, the shatter cracks; the hint shows once,
// on the first hit on a seen knot, for KNOT_HINT_S. Fails on v1.21.236 (no knotview.js).
// Usage: node tests/knotview.cjs [--browser]   (KNOTVIEW_SHOT=path.png: 1280×720, a moat cut to one tie cell)
const quiet = new Proxy({}, { get: () => () => {} });

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { drawKnots, knotHit, knotHint, knotToast } = await import('../src/knotview.js');
  const { LIVE, FREED, SHATTERED } = await import('../src/knot.js');
  const { T, CELL } = await import('../src/config.js');
  const { KNOT_LINE_MAX, KNOT_TICK_S, KNOT_HINT_S, KNOT_PAY } = await import('../src/config-2.js');
  const J = JSON.stringify;
  const make = () => { const g = new Game({ seed: 4242, mode: 'drift', audio: quiet, size: 256 }); g.god = true; g.hunters.length = 0; g.hunt.off = true; return g; };
  const spy = g => { const n = {}; g.audio = new Proxy({}, { get: (o, k) => (...a) => { n[k] = (n[k] || 0) + 1; if (k === 'depositDone') n.kinds = a[0]; } }); return n; };
  const ctx = new Proxy({}, { get: (o, k) => k in o ? o[k] : () => {}, set: (o, k, v) => { o[k] = v; return true; } });
  const draw = g => { const r = { game: g, time: 0 }; drawKnots(r, ctx, 0, 0, 1e6, 1e6); return r.knotDrawn; };
  const see = (g, s) => { g.world.explored[s.y * g.world.w + s.x] = 1; };
  const ring = (s, d) => { const o = []; for (let j = -d; j <= d; j++) for (let i = -d; i <= d; i++) if (Math.max(Math.abs(i), Math.abs(j)) === d) o.push([s.x + i, s.y + j]); return o; };
  const carve = (g, cells) => { for (const [x, y] of cells) if (g.world.get(x, y) !== T.EMPTY) g.world.destroy(x, y); };
  const beam = (g, s, frames) => { // the core 2.5 cells left of the knot in a carved lane, aiming at it
    const w = g.world;
    for (let j = -1; j <= 1; j++) for (let i = 1; i <= 4; i++) w.cells[w.idx(s.x - i, s.y + j)] = T.EMPTY;
    g.player.x = (s.x - 2.5) * CELL + 16; g.player.y = (s.y + 0.5) * CELL; g.player.vx = g.player.vy = 0;
    for (let f = 0; f < frames && s.state === LIVE; f++) { g.update(1 / 60, { move: { x: 0, y: 0 }, aim: { x: 1, y: 0 }, fire: true }); g.enemies.length = 0; g.hunters.length = 0; }
  };

  // The mark: only once the knot's cell is explored; gone once the knot is freed.
  {
    const g = make(), s = g.knots.sites[0], out = {};
    out.unseen = draw(g).marks; see(g, s); out.seen = draw(g).marks;
    carve(g, ring(s, 1)); out.freed = [s.state === FREED, draw(g).marks];
    check('S-99b1 knotview: the loop mark draws only on a seen live knot (none unseen, none once freed)',
      out.unseen === 0 && out.seen === 1 && J(out.freed) === '[true,0]', J(out));
  }
  // The outline: an 18-cell strand draws its outer edge (2·18 + 2 sides), 19 draws none; a far break re-floods it.
  {
    const g = make(), w = g.world, s = g.knots.sites[0], N = KNOT_LINE_MAX, out = {};
    for (let j = -22; j <= 22; j++) for (let i = -22; i <= 22; i++) if (i || j) w.cells[w.idx(s.x + i, s.y + j)] = T.EMPTY;
    for (let i = 1; i <= N; i++) w.cells[w.idx(s.x + i, s.y)] = T.ROCK; // the knot + 18: 19 cells
    see(g, s); s.isle = null;
    out.at19 = draw(g).edges;
    w.destroy(s.x + N, s.y); // 18 cells away (> KNOT_NEAR: no free check), so only the outline's cache clears
    out.at18 = draw(g).edges;
    w.cells[w.idx(s.x + N - 1, s.y)] = T.EMPTY; out.cached = draw(g).edges; // no break, no re-flood
    w.destroy(s.x + N - 2, s.y); out.after = draw(g).edges;
    check('S-99b1 knotview: the islet outline draws at ≤ 18 cells (its outer edge, 38 sides for an 18-cell strand), none at 19; flooded again only after a nearby break',
      s.state === LIVE && out.at19 === 0 && out.at18 === 2 * N + 2 && out.cached === out.at18 && out.after === 2 * (N - 2) + 2, J(out));
  }
  // The tick rate: 60 hits a second tick ≤ 1 / 0.3 s; the real beam on the knot ticks through beam.js.
  {
    const g = make(), s = g.knots.sites[0], n = spy(g);
    for (let f = 0; f < 120; f++) { g.stats.time += 1 / 60; knotHit(g, s.x, s.y); }
    const direct = n.knotTick, g2 = make(), s2 = g2.knots.sites[0], n2 = spy(g2);
    beam(g2, s2, 30);
    check('S-99b1 knotview: a beam hit on a knot ticks at most once a KNOT_TICK_S (2 s of hits: 7 ticks); the real beam ticks through beam.js',
      KNOT_TICK_S === 0.3 && direct === 7 && n2.knotTick >= 1 && n2.knotTick <= 2, J({ direct, beam: n2.knotTick }));
  }
  // Toasts and the free / shatter sounds.
  {
    const g = make(), s = g.knots.sites[0], n = spy(g);
    carve(g, ring(s, 1));
    const freed = knotToast(g.knots.last), chime = n.kinds;
    const g2 = make(), s2 = g2.knots.sites[1], n2 = spy(g2);
    beam(g2, s2, 2400);
    const shat = knotToast(g2.knots.last);
    check('S-99b1 knotview: toasts "Knot freed +8 ◆ +1 ▲" (the deposit chime) and "Knot shattered" (a dull crack)',
      freed === `Knot freed +${KNOT_PAY.veil.shard} ◆ +${KNOT_PAY.veil.prism} ▲` && freed === 'Knot freed +8 ◆ +1 ▲' && chime === 2 && !n.knotCrack
        && s2.state === SHATTERED && shat === 'Knot shattered' && n2.knotCrack === 1 && !n2.depositDone, J({ freed, chime, shat, n2 }));
  }
  // The hint: no hit on an unseen knot; the first hit on a seen one shows it KNOT_HINT_S; a later hit does not again.
  {
    const g = make(), s = g.knots.sites[0], out = {};
    knotHit(g, s.x, s.y); out.unseen = knotHint(g);
    see(g, s); knotHit(g, s.x, s.y); out.first = knotHint(g);
    g.stats.time += KNOT_HINT_S - 0.1; out.held = knotHint(g);
    g.stats.time += 0.2; out.gone = knotHint(g);
    knotHit(g, s.x, s.y); out.again = knotHint(g);
    check('S-99b1 knotview: the hint shows on the first beam hit on a seen knot (not an unseen one) for KNOT_HINT_S, once',
      J(out) === J({ unseen: false, first: true, held: true, gone: false, again: false }), J(out));
  }
}

// Browser (1280×720): a Veil knot's distance-2 moat cut to one tie cell (its 3×3 + the tie: 10 cells), the core parked
// left of it: the loop and the islet's outline draw (screenshot: KNOTVIEW_SHOT).
async function browserChecks(browser, url, check, errors, shot) {
  const { newWorld } = require('./pinworld.cjs');
  const pg = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  pg.on('pageerror', e => errors.push('knotview: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.removeItem('lumencore.save.v1'); } catch {} });
  await pg.reload(); await pg.waitForTimeout(200);
  await newWorld(pg); await pg.waitForTimeout(300);
  await pg.evaluate(() => {
    const L = window.__lumen, g = L.game, w = g.world, s = g.knots.sites[0];
    g.god = true; g.burrow.off = true; g.swarm.off = true; g.hunters.length = 0; g.hunt.off = true;
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.max(Math.abs(i), Math.abs(j)) === 2 && !(i === 2 && j === 0)) w.destroy(s.x + i, s.y + j);
    for (let j = -1; j <= 1; j++) w.destroy(s.x + 3, s.y + j);
    for (let j = -1; j <= 1; j++) for (let i = 3; i <= 5; i++) w.destroy(s.x - i, s.y + j);
    g.player.x = (s.x - 4.5) * 32; g.player.y = (s.y + 0.5) * 32; g.player.vx = g.player.vy = 0;
  });
  await pg.waitForTimeout(800);
  const got = await pg.evaluate(() => ({ ...window.__lumen.renderer.knotDrawn, state: window.__lumen.game.knots.sites[0].state }));
  if (shot) await pg.screenshot({ path: shot });
  check('S-99b1 knotview (browser): a moat cut to one tie cell leaves the knot live, its loop and its 10-cell islet outline drawn',
    got.state === 0 && got.marks === 1 && got.edges === 14, JSON.stringify(got));
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: process.argv.includes('--browser'), shot: process.env.KNOTVIEW_SHOT });

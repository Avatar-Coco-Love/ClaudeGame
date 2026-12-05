// S-99b1 / S-99b2 Knot reads in play (D-361, D-362, knotview.js). smoke.cjs calls nodeChecks. The loop mark draws only on a
// seen live knot; tie marks on the still-solid cells of the more-cut ring once ≥ half of it is open (S-99b2, replaces the
// islet outline); a beam held ≥ KNOT_WARN_S ticks ≤ 1 / KNOT_TICK_S, a graze stays quiet; the toasts; the free chimes, the
// shatter cracks; the hint shows once, on the first held hit on a seen knot, for KNOT_HINT_S. b1 checks fail on v1.21.236
// (no knotview.js); the tie / graze / probe checks fail on v1.21.238 (no ties, a 1-frame hit ticks).
// Usage: node tests/knotview.cjs [--browser]   (KNOTVIEW_SHOT=path.png: 1280×720, a d2 moat cut to one tie cell)
const quiet = new Proxy({}, { get: () => () => {} });

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { drawKnots, knotHit, knotHint, knotToast } = await import('../src/knotview.js');
  const { LIVE, FREED, SHATTERED } = await import('../src/knot.js');
  const { T, CELL } = await import('../src/config.js');
  const { KNOT_TICK_S, KNOT_HINT_S, KNOT_PAY, KNOT_WARN_S } = await import('../src/config-2.js');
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
  // S-99b2 ties: d1 3 of 8 open → none, 4 of 8 → the 4 solid; a woven cell counts open; d2 8 of 16 → 8; unseen / freed → none.
  {
    const out = {}, d1 = g => ring(g.knots.sites[0], 1);
    let g = make(), s = g.knots.sites[0];
    carve(g, d1(g).slice(0, 4)); out.unseen = draw(g).ties;
    g = make(); s = g.knots.sites[0]; see(g, s);
    carve(g, d1(g).slice(0, 3)); out.d1of3 = draw(g).ties;
    carve(g, d1(g).slice(3, 4)); out.d1of4 = draw(g).ties;
    g = make(); s = g.knots.sites[0]; see(g, s);
    carve(g, d1(g).slice(0, 3)); const [wx, wy] = d1(g)[3]; g.world.cells[g.world.idx(wx, wy)] = T.WOVEN; s.ties = null;
    out.woven = draw(g).ties;
    g = make(); s = g.knots.sites[0]; see(g, s);
    carve(g, ring(s, 2).filter((c, i) => i % 2 === 0)); out.d2of8 = draw(g).ties;
    carve(g, d1(g)); out.freed = [s.state === FREED, draw(g).ties];
    check('S-99b2 knotview: tie marks on the still-solid cells of the more-cut ring once ≥ half open (d1 4 of 8 → 4, 3 of 8 → 0, woven counts open, d2 8 of 16 → 8; none unseen or freed)',
      J(out) === J({ unseen: 0, d1of3: 0, d1of4: 4, woven: 4, d2of8: 8, freed: [true, 0] }), J(out));
  }
  // S-99b2 graze: a 2-frame hit (or 3 frames hit twice each, as arcs) neither ticks nor hints; a gap resets; a hold does.
  {
    const g = make(), s = g.knots.sites[0], n = spy(g), dt = 1 / 60, out = {};
    see(g, s);
    const frames = (f, per = 1) => { for (let i = 0; i < f; i++) { g.stats.time += dt; for (let k = 0; k < per; k++) knotHit(g, s.x, s.y, dt); } };
    frames(2); g.stats.time += dt; frames(2); g.stats.time += dt; frames(3, 2);
    out.graze = [n.knotTick || 0, knotHint(g)];
    g.stats.time += dt; frames(120); out.held = [n.knotTick, knotHint(g)];
    check('S-99b2 knotview: a graze (< KNOT_WARN_S straight) is quiet, a frame without a hit resets it; a held beam ticks and hints',
      KNOT_WARN_S === 0.08 && J(out) === J({ graze: [0, false], held: [7, true] }), J(out));
  }
  // S-99b2 probe: a d1 moat cut with the real beam (a 4-cell lane in, each ring cell from the cell before it, firing 2 frames
  // past each break as a player lets go): no tick, no hint, the knot freed, on 8 seeds.
  {
    const order = [[-1, 0], [-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1]], res = [];
    for (let seed = 1; seed <= 8; seed++) {
      const g = new Game({ seed: 900 + seed, mode: seed % 2 ? 'drift' : 'surge', audio: quiet, size: 256 }), w = g.world, s = g.knots.sites[0], n = spy(g);
      g.god = true; g.hunt.off = true; g.burrow.off = true; g.swarm.off = true; see(g, s);
      carve(g, [2, 3, 4, 5].map(i => [s.x - i, s.y]));
      let from = [s.x - 2, s.y], frames = 0;
      for (const [i, j] of order) {
        const tx = s.x + i, ty = s.y + j, ax = tx - from[0], ay = ty - from[1], al = Math.hypot(ax, ay);
        let after = -1;
        for (let f = 0; f < 3000 && after < 2; f++, frames++) {
          g.player.x = (from[0] + 0.5) * CELL; g.player.y = (from[1] + 0.5) * CELL; g.player.vx = g.player.vy = 0;
          g.update(1 / 60, { move: { x: 0, y: 0 }, aim: { x: ax / al, y: ay / al }, fire: true });
          g.enemies.length = 0; g.hunters.length = 0;
          if (after >= 0 || w.get(tx, ty) === T.EMPTY) after++;
        }
        from = [tx, ty];
      }
      res.push({ seed: 900 + seed, ticks: n.knotTick || 0, hint: knotHint(g), state: s.state, frames });
    }
    check('S-99b2 knotview: a d1 moat cut as the probe (real beam, 8 seeds, Drift and Surge): 0 ticks, no hint, every knot freed',
      res.every(r => r.ticks === 0 && !r.hint && r.state === FREED), J(res));
  }
  // The tick rate: 60 hits a second tick ≤ 1 / 0.3 s; the real beam on the knot ticks through beam.js.
  {
    const g = make(), s = g.knots.sites[0], n = spy(g);
    for (let f = 0; f < 120; f++) { g.stats.time += 1 / 60; knotHit(g, s.x, s.y, 1 / 60); }
    const direct = n.knotTick, g2 = make(), s2 = g2.knots.sites[0], n2 = spy(g2);
    beam(g2, s2, 30);
    check('S-99b1 knotview: a beam held on a knot ticks at most once a KNOT_TICK_S (2 s of hits: 7 ticks); the real beam ticks through beam.js',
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
      freed === `Knot freed +${KNOT_PAY.veil.shard} ◆ +${KNOT_PAY.veil.prism} ▲` && freed === 'Knot freed +2 ◆ +1 ▲' && chime === 2 && !n.knotCrack
        && s2.state === SHATTERED && shat === 'Knot shattered' && n2.knotCrack === 1 && !n2.depositDone, J({ freed, chime, shat, n2 }));
  }
  // The hint: no hit on an unseen knot; the first hit on a seen one shows it KNOT_HINT_S; a later hit does not again.
  {
    const g = make(), s = g.knots.sites[0], out = {};
    const hold = () => { for (let f = 0; f < 6; f++) { g.stats.time += 1 / 60; knotHit(g, s.x, s.y, 1 / 60); } };
    hold(); out.unseen = knotHint(g);
    g.stats.time += 1; see(g, s); hold(); out.first = knotHint(g);
    g.stats.time += KNOT_HINT_S - 0.1; out.held = knotHint(g);
    g.stats.time += 0.2; out.gone = knotHint(g);
    hold(); out.again = knotHint(g);
    check('S-99b1 knotview: the hint shows on the first held beam hit on a seen knot (not an unseen one) for KNOT_HINT_S, once',
      J(out) === J({ unseen: false, first: true, held: true, gone: false, again: false }), J(out));
  }
}

// Browser (1280×720): a Veil knot's distance-2 moat cut to one tie cell, the core parked left of it: the loop and one tie
// mark draw (S-99b2; screenshot: KNOTVIEW_SHOT).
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
  check('S-99b2 knotview (browser): a d2 moat cut to one tie cell leaves the knot live, its loop and 1 tie mark drawn',
    got.state === 0 && got.marks === 1 && got.ties === 1, JSON.stringify(got));
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: process.argv.includes('--browser'), shot: process.env.KNOTVIEW_SHOT });

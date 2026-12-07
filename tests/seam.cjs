// S-102a Seams (M31, D-383 / D-387, seam.js). smoke.cjs calls nodeChecks. Placement: 3 Veil + 3 Deep a world at 160 and 256
// (32 seeds each), seeded and stable: a 4-connected 7–9-cell path with one right-angle bend (index 2…len − 3), sealed in
// natural rock of its ring, ≥ SEAM_GAP from every other site. The grain rule: cut end to end (either end, or both toward
// the middle) pays SEAM_PAY once at the last cell; a break out of grain snaps it (cells left dense, no pay); the real
// beam and a Pulse along the grain from an end stay in grain; any carver's break counts (world.hit as the Echo, world.destroy
// as a Burrower); Drift = Surge. Save: round trip; a format-41 save skips a site it had seen; a grown world's are shifted.
// Usage: node tests/seam.cjs
const quiet = new Proxy({}, { get: () => () => {} });

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { World } = await import('../src/world.js');
  const { chooseSpires } = await import('../src/spire.js');
  const { siteChain } = await import('../src/knot.js');
  const { LIVE, PAID, SNAPPED } = await import('../src/seam.js');
  const { seamToast } = await import('../src/seamview.js');
  const { growSave } = await import('../src/grow.js');
  const { upgradeSave, STEPS } = await import('../src/save.js');
  const { releasePulse } = await import('../src/beam.js');
  const { T, MATERIAL, CELL, RINGS } = await import('../src/config.js');
  const { SEAM_GAP, SEAM_PAY } = await import('../src/config-2.js');
  const J = JSON.stringify;
  const make = (mode = 'drift', seed = 4242, size = 256, save) => {
    const g = new Game({ seed, mode, audio: quiet, ...(save ? { save } : { size }) });
    g.god = true; g.hunters.length = 0; g.hunt.off = true; return g;
  };
  const NATURAL = [T.ROCK, T.DENSE, T.CRYSTAL, T.PRISM, T.LUMEN, T.TIDE, T.CALX];
  const xy = (c, W) => [c % W, Math.floor(c / W)];
  const cut = (g, s, order) => { for (const k of order) { const [x, y] = xy(s.cells[k], g.world.w); if (g.world.get(x, y) !== T.EMPTY) g.world.destroy(x, y); } };
  const paid = (g, n0) => J(Object.fromEntries(['shard', 'prism'].map(k => [k, g.pickups.slice(n0).filter(p => p.kind === k).length])));
  const range = n => Array.from({ length: n }, (_, i) => i);

  // Placement: 32 seeds at 160 and at 256.
  {
    const bad = [];
    for (const size of [160, 256]) for (let s = 1; s <= 32; s++) {
      const seed = s * 7919, w = new World(seed, [], size), W = w.w, spires = chooseSpires(seed, null, null, size), ch = siteChain(w, spires), sites = ch.seams;
      if (J(sites.map(q => q.key)) !== J(['veil', 'veil', 'veil', 'deep', 'deep', 'deep'])) bad.push(`${size}/${seed}: ${sites.length} sites`);
      if (s <= 4 && J(siteChain(new World(seed, [], size), spires).seams) !== J(sites)) bad.push(`${size}/${seed} not stable`);
      const others = [...ch.kt.taken, ...ch.knots];
      sites.forEach((q, i) => {
        const p = q.cells.map(c => xy(c, W)), n = p.length;
        const steps = p.slice(1).map(([x, y], k) => [x - p[k][0], y - p[k][1]]), turns = steps.slice(1).map((d, k) => J(d) !== J(steps[k]) ? k + 1 : -1).filter(k => k >= 0);
        if (n < 7 || n > 9 || !steps.every(([a, b]) => Math.abs(a) + Math.abs(b) === 1) || turns.length !== 1 || turns[0] < 2 || turns[0] > n - 3) bad.push(`${size}/${seed} site ${i} shape ${J(p)}`);
        const [bx, by] = p[turns[0]] || [];
        if (bx !== q.x || by !== q.y) bad.push(`${size}/${seed} site ${i} bend not its x, y`);
        for (const [x, y] of p) {
          if ([...others, ...sites.filter(o => o !== q).flatMap(o => o.cells.map(c => { const [a, b] = xy(c, W); return { x: a, y: b }; }))].some(b => Math.hypot(b.x - x, b.y - y) < SEAM_GAP)) { bad.push(`${size}/${seed} site ${i} too close`); break; }
          for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
            const c = (y + j) * W + x + k;
            if (!NATURAL.includes(w.cells[c]) || w.rings[c] !== q.ring || ch.kt.cells.has(c)) bad.push(`${size}/${seed} site ${i} not sealed`);
          }
        }
      });
    }
    check('S-102a seam: 3 Veil + 3 Deep sites at 160 and 256 (32 seeds each), seeded and stable, a 4-connected 7–9-cell path with one right-angle bend (index 2…len − 3, the site\'s x, y), each path cell and 8-neighbour generated rock / ore of the ring and no other site\'s cell, ≥ SEAM_GAP from every other site, knot and seam cell',
      !bad.length, bad.slice(0, 4).join('; '));
  }

  // A game re-types each path T.SEAM: hp = the ring's dense rock, no yield; saves seamSkip [] and 6 zeros.
  {
    const g = make(), w = g.world, s = g.seams.sites;
    const ok = s.length === 6 && s.every(q => q.on && q.cells.every(c => { const [x, y] = xy(c, w.w); return w.get(x, y) === T.SEAM && w.hpAt(x, y, T.SEAM) === w.hpAt(x, y, T.DENSE); }));
    check('S-102a seam: a new game re-types every path cell T.SEAM (hp = its ring\'s dense rock, no yield); saves seamSkip [] and seams [0 × 6]',
      ok && MATERIAL[T.SEAM].yield === null && J(g.toSave().seamSkip) === '[]' && J(g.toSave().seams) === J([0, 0, 0, 0, 0, 0]), J({ ok, n: s.length }));
  }

  // The grain rule, in Drift and in Surge.
  {
    const run = mode => {
      const g = make(mode), [a, b, c, d] = g.seams.sites, n0 = g.pickups.length, na = a.cells.length;
      cut(g, a, range(na - 1)); const early = a.state, before = g.pickups.length - n0;
      cut(g, a, [na - 1]); const got = paid(g, n0), ev = g.events.filter(e => e === 'seam-paid').length, n1 = g.pickups.length;
      cut(g, b, range(b.cells.length).reverse()); const back = b.state === PAID && paid(g, n1) === J(SEAM_PAY[b.key]);
      const nc = c.cells.length, mid = Math.floor(nc / 2), n2 = g.pickups.length;
      cut(g, c, [0, nc - 1, 1, nc - 2, ...range(nc).slice(2, nc - 2)]); const both = c.state === PAID && paid(g, n2) === J(SEAM_PAY[c.key]);
      const n3 = g.pickups.length, nd = d.cells.length; cut(g, d, [Math.floor(nd / 2)]);
      const snap = d.state === SNAPPED && d.cells.every((q, k) => g.world.cells[q] === (k === Math.floor(nd / 2) ? T.EMPTY : T.DENSE)) && g.events.includes('seam-snapped');
      cut(g, d, [0, 1]); const after = g.pickups.length === n3 && d.state === SNAPPED;
      return { early, before, got, ev, open: a.cells.every(q => g.world.cells[q] === T.EMPTY), back, both, mid, snap, after, last: g.seams.last.pay };
    };
    const dr = run('drift'), su = run('surge');
    check('S-102a seam: cut end to end it pays SEAM_PAY once on its last cell (not before), every cell open; from the far end too; from both ends to the middle too; a middle break snaps it (cells left dense, no pay, later breaks pay nothing); Drift = Surge',
      dr.early === LIVE && dr.before === 0 && dr.got === J(SEAM_PAY.veil) && dr.ev === 1 && dr.open && dr.back && dr.both && dr.snap && dr.after && dr.last === null && J(dr) === J(su), J({ dr, su }));
    check('S-102a seam: toasts read "Seam cut clean +3 ◆ +1 ▲" / "The seam snapped"',
      seamToast({ state: PAID, pay: { shard: 3, prism: 1 } }) === 'Seam cut clean +3 ◆ +1 ▲' && seamToast({ state: SNAPPED, pay: null }) === 'The seam snapped');
  }

  // Any carver: world.hit (the Echo's, the Pulse's, a crack's) and world.destroy (a Burrower's) read the same rule.
  {
    const g = make(), w = g.world, [a, b] = g.seams.sites, n0 = g.pickups.length;
    for (const q of a.cells) { const [x, y] = xy(q, w.w); w.hit(x, y, 1e6, [1, 0]); }
    const [mx, my] = xy(b.cells[3], w.w); w.destroy(mx, my);
    check('S-102a seam: breaks by world.hit (the Echo, Pulse, Arc path) in grain pay; a world.destroy (a Burrower) out of grain snaps',
      a.state === PAID && b.state === SNAPPED && paid(g, n0) === J(SEAM_PAY[a.key]), J({ a: a.state, b: b.state }));
  }

  // The real beam and a Pulse along the first leg from an end: in grain.
  {
    const lane = (g, s) => {
      const w = g.world, W = w.w, [x0, y0] = xy(s.cells[0], W), [x1, y1] = xy(s.cells[1], W), dx = x0 - x1, dy = y0 - y1;
      for (let i = 1; i <= 4; i++) for (let j = -1; j <= 1; j++) { const x = x0 + dx * i + (dy ? j : 0), y = y0 + dy * i + (dx ? j : 0); w.cells[w.idx(x, y)] = T.EMPTY; }
      Object.assign(g.player, { x: (x0 + dx * 3 + 0.5) * CELL, y: (y0 + dy * 3 + 0.5) * CELL, vx: 0, vy: 0, angle: Math.atan2(-dy, -dx) });
      return [-dx, -dy];
    };
    const g = make(), s = g.seams.sites[0], [ax, ay] = lane(g, s), bend = s.cells.findIndex(c => c === s.y * g.world.w + s.x);
    let f = 0;
    while (s.open.filter(Boolean).length < bend && s.state === LIVE && f++ < 3000) {
      const k = s.open.indexOf(false), [cx, cy] = xy(s.cells[k], g.world.w); Object.assign(g.player, { x: (cx - ax * 2.5 + 0.5) * CELL, y: (cy - ay * 2.5 + 0.5) * CELL, vx: 0, vy: 0 }); // stays 2.5 cells behind the front
      g.update(1 / 60, { move: { x: 0, y: 0 }, aim: { x: ax, y: ay }, fire: true }); g.enemies.length = 0; g.hunters.length = 0;
    }
    const beam = s.state === LIVE && s.open.slice(0, bend).every(Boolean);
    const h = make(), t = h.seams.sites[3]; lane(h, t);
    h.upgrades.beam = 5; h.research.pulse = true; h.beamMode = 'pulse'; h.beam.charge = 1;
    for (const q of t.cells.slice(0, 3)) h.world.damage[q] = h.world.hpAt(...xy(q, h.world.w), T.SEAM) - 0.01;
    releasePulse(h);
    const pulse = t.state === LIVE && t.open.filter(Boolean).length >= 2 && t.open.slice(0, t.open.filter(Boolean).length).every(Boolean);
    check('S-102a seam: the real beam held along the first leg from an end opens it cell by cell in grain (no snap); a Pulse along it breaks ≥ 2 cells, still in grain',
      beam && pulse, J({ beam, frames: f, state: s.state, open: s.open, pulse, t: t.state, topen: t.open }));
  }

  // Save: round trip; a format-41 save skips a site it had seen; a grown world's seams are the 160 world's, shifted.
  {
    const g = make(), [a, b, c] = g.seams.sites;
    cut(g, a, range(a.cells.length)); cut(g, b, [3]); cut(g, c, [0, 1]);
    const sv = JSON.parse(J(g.toSave())), h = make('drift', 4242, null, upgradeSave(JSON.parse(J(sv)))), hs = h.seams.sites;
    const round = J(sv.seams) === J([PAID, SNAPPED, 0, 0, 0, 0]) && J(h.toSave().seams) === J(sv.seams) && hs[0].state === PAID && hs[1].state === SNAPPED
      && hs[1].cells.every((q, k) => h.world.cells[q] === (k === 3 ? T.EMPTY : T.DENSE)) && hs[2].state === LIVE && J(hs[2].open.slice(0, 3)) === J([true, true, false])
      && hs.slice(3).every(q => q.cells.every(k => h.world.cells[k] === T.SEAM));
    cut(h, hs[2], range(hs[2].cells.length).slice(2)); const resumed = hs[2].state === PAID;
    const old = JSON.parse(J(make().toSave())), s4 = g.seams.sites[4], W = g.world.w;
    delete old.seamSkip; delete old.seams; old.v = STEPS.findIndex(f => String(f).includes('seamSkip')) + 1;
    const ex = new Uint8Array(W * W); ex[s4.cells[2] + W + 1] = 1; // a diagonal neighbour of a path cell
    old.explored = Buffer.from(Array.from({ length: Math.ceil(ex.length / 8) }, (_, i) => { let v = 0; for (let k = 0; k < 8; k++) if (ex[i * 8 + k]) v |= 1 << k; return v; })).toString('base64');
    const up = upgradeSave(old), o = make('drift', 4242, null, up), gen = new World(4242, o.vaultSkip, 256);
    const skipped = J(up.seamSkip) === '[4]' && !o.seams.sites[4].on && o.seams.sites[4].cells.every(q => o.world.cells[q] === gen.cells[q])
      && o.seams.sites.filter((_, i) => i !== 4).every(q => q.on && q.cells.every(k => o.world.cells[k] === T.SEAM)) && J(o.toSave().seams) === J([0, 0, 0, 0, 0, 0]);
    const sm = make('drift', 4242, 160); cut(sm, sm.seams.sites[1], range(sm.seams.sites[1].cells.length));
    const big = make('drift', 4242, null, upgradeSave(growSave(JSON.parse(J(sm.toSave())))));
    const grown = big.world.frame === 160 && big.seams.sites.every((q, i) => q.x === sm.seams.sites[i].x + 48 && q.y === sm.seams.sites[i].y + 48)
      && big.seams.sites[1].state === PAID && big.seams.sites.filter((_, i) => i !== 1).every(q => q.cells.every(k => big.world.cells[k] === T.SEAM));
    check('S-102a seam: save round trip (seams [0 live, 1 paid, 2 snapped]; open cells stay open, a snapped one\'s cells dense, a half-cut one resumes in grain and pays); a format-41 save skips a site with a seen path cell or neighbour (seamSkip, cells as generated), the rest live; a grown world\'s seams are the 160 world\'s, shifted, states kept',
      round && resumed && skipped && grown, J({ round, resumed, skip: up.seamSkip, skipped, grown, seams: sv.seams }));
  }
  // S-102c (D-390): the Seam gate's verdict and lane end, then the gate itself on spare cores (gates.cjs).
  {
    const { seamVerdict, MIN_PAID, laneEnd, cutOrder } = await import('../tools/seamrun.mjs');
    const v = [seamVerdict(8, [9, 20], true), seamVerdict(32, [100, 100], true), seamVerdict(32, [100, 100], false), seamVerdict(4, [20, 20], true)];
    const lanes = [4242, 77, 9001].every(seed => { const g = make('drift', seed), W = g.world.w;
      return g.seams.sites.every(s => [0, 1].every(e => { const l = laneEnd(s, e, W), o = cutOrder(s, e), a = o[0], b = o[1];
        return !s.cells.includes(l) && l - a === a - b && Math.abs(l % W - a % W) + Math.abs(Math.floor(l / W) - Math.floor(a / W)) === 1; })); });
    check('S-102c seamrun: no verdict under 8 seeds or under MIN_PAID (10) paid in a mode, else PASS / FAIL; the lane\'s end cell is one past an end, in line with its leg, never a seam cell (3 seeds × 6 sites × both ends)',
      MIN_PAID === 10 && /^no verdict \(seams paid/.test(v[0]) && v[1] === 'PASS' && v[2] === 'FAIL' && /^no verdict \(4 seeds/.test(v[3]) && lanes, J({ v, lanes }));
    const out = await require('./gates.cjs').run('seamrun.mjs'), line = k => out.split('\n').find(l => l.startsWith(k)) || '';
    check('S-102c Seam gate: seam pay ÷ the ring\'s mine worth/min in 0.8–1.5 each mode, Surge / Drift in 0.8–1.25 (90 % interval meets it, leave-one-seed-out in band), snap ≤ 10 % (by cause), median cut ≤ 20 s (seamrun.mjs, 32 seeds × 20 min, Veil / Deep × 160 / 256)',
      /gate: seam PASS \(S-102c, 32 seeds × 20 min/.test(out) && /in band\] \(0\.8–1\.25\) ok; worth the trip in both modes ok; snap [\d.]+ % \(Wide \d+, Pulse \d+, Arc \d+, other \d+\) \(≤ 10 %\) ok; cut med [\d.]+ s \(≤ 20\) ok$/.test(line('band:'))
      && ['drift:', 'surge:'].every(k => /seam \/ mine [\d.]+ \(0\.8–1\.5\) ok, .* paid [1-9]\d/.test(line(k))), line('band:').slice(0, 300));
  }
}

// The first look in the page: a seam cut 2 cells in from an end, the core beside it: its grain line through the cells left
// and 2 caps (the open front and the far end); a screenshot with SEAM_SHOT.
async function browserChecks(browser, url, check, errors, shot) {
  const { newWorld } = require('./pinworld.cjs');
  const pg = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  pg.on('pageerror', e => errors.push('seam: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.removeItem('lumencore.save.v1'); } catch {} });
  await pg.reload(); await pg.waitForTimeout(200);
  await newWorld(pg); await pg.waitForTimeout(300);
  await pg.evaluate(() => {
    const g = window.__lumen.game, w = g.world, W = w.w, s = g.seams.sites[0], at = c => [c % W, Math.floor(c / W)];
    g.god = true; g.burrow.off = true; g.swarm.off = true; g.hunters.length = 0; g.hunt.off = true;
    for (const k of [0, 1]) w.destroy(...at(s.cells[k]));
    const [x, y] = at(s.cells[0]), [x1, y1] = at(s.cells[1]), dx = x - x1, dy = y - y1;
    for (let i = 1; i <= 3; i++) for (let j = -1; j <= 1; j++) w.destroy(x + dx * i + (dy ? j : 0), y + dy * i + (dx ? j : 0));
    g.player.x = (x + dx * 2 + 0.5) * 32; g.player.y = (y + dy * 2 + 0.5) * 32; g.player.vx = g.player.vy = 0;
    for (const c of s.cells) w.explored[c] = 1;
  });
  await pg.waitForTimeout(800);
  const got = await pg.evaluate(() => { const g = window.__lumen.game, s = g.seams.sites[0]; return { ...window.__lumen.renderer.seamDrawn, n: s.cells.length, state: s.state }; });
  if (shot) await pg.screenshot({ path: shot });
  check('S-102a seam (browser): a seam cut 2 cells in from an end stays live and draws its grain line through the cells left and 2 caps (the front, the far end)',
    got.state === 0 && got.lines === got.n - 2 && got.caps === 2, JSON.stringify(got));
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: process.argv.includes('--browser'), shot: process.env.SEAM_SHOT });

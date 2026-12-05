// S-99a Knots (M28, D-356, knot.js). smoke.cjs calls nodeChecks. Placement: 4 + 4 a world at 160 and 256 (64 seeds each),
// seeded and stable, the 5×5 sealed in generated rock / ore of the ring, ≥ KNOT_GAP from every other site. The island rule:
// a distance-1 ring frees and pays once; a distance-2 ring frees; one cell left, or a join by a diagonal only, does not;
// a woven cell neither frees nor blocks; the beam on the knot shatters it after KNOT_HP, no pay; Drift = Surge pay. Save:
// round trip; a format-38 save skips a site it had explored (knotSkip); a grown world's knots are the 160 world's, shifted.
// Usage: node tests/knot.cjs
const quiet = new Proxy({}, { get: () => () => {} });

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { World } = await import('../src/world.js');
  const { chooseSpires, SPIRE_HALF } = await import('../src/spire.js');
  const { knotSites, knotTaken, islandSize, FREED, SHATTERED, LIVE } = await import('../src/knot.js');
  const { framed, growSave } = await import('../src/grow.js');
  const { upgradeSave, STEPS } = await import('../src/save.js');
  const { T, MATERIAL, CELL } = await import('../src/config.js');
  const { KNOT_COUNT, KNOT_GAP, KNOT_HP, KNOT_PAY } = await import('../src/config-2.js');
  const J = JSON.stringify;
  const make = (mode = 'drift', seed = 4242, size = 256, save) => {
    const g = new Game({ seed, mode, audio: quiet, ...(save ? { save } : { size }) });
    g.god = true; g.hunters.length = 0; g.hunt.off = true; return g;
  };
  const NATURAL = [T.ROCK, T.DENSE, T.CRYSTAL, T.PRISM, T.LUMEN, T.TIDE, T.CALX];
  const ring = (s, d) => { const o = []; for (let j = -d; j <= d; j++) for (let i = -d; i <= d; i++) if (Math.max(Math.abs(i), Math.abs(j)) === d) o.push([s.x + i, s.y + j]); return o; };
  const carve = (g, cells) => { for (const [x, y] of cells) if (g.world.get(x, y) !== T.EMPTY) g.world.destroy(x, y); };
  const paid = (g, n0) => J(Object.fromEntries(['shard', 'prism'].map(k => [k, g.pickups.slice(n0).filter(p => p.kind === k).length])));

  // Placement: 64 seeds at 160 and at 256.
  {
    const bad = [];
    for (const size of [160, 256]) for (let s = 1; s <= 64; s++) {
      const seed = s * 7919, w = new World(seed, [], size), W = w.w, spires = chooseSpires(seed, null, null, size);
      const t = knotTaken(w, spires), sites = knotSites(w, t);
      if (J(sites.map(q => q.key)) !== J(['veil', 'veil', 'veil', 'veil', 'deep', 'deep', 'deep', 'deep'])) bad.push(`${size}/${seed}: ${sites.length} sites`);
      if (s <= 4 && J(knotSites(new World(seed, [], size), knotTaken(new World(seed, [], size), spires))) !== J(sites)) bad.push(`${size}/${seed} not stable`);
      sites.forEach((q, i) => {
        if ([...t.taken, ...sites.filter(o => o !== q)].some(b => Math.hypot(b.x - q.x, b.y - q.y) < KNOT_GAP)) bad.push(`${size}/${seed} site ${i} too close`);
        if (spires.some(p => Math.max(Math.abs(p.x - q.x), Math.abs(p.y - q.y)) <= SPIRE_HALF + 2)) bad.push(`${size}/${seed} site ${i} in a Spire`);
        for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) {
          const c = (q.y + j) * W + q.x + k;
          if (!NATURAL.includes(w.cells[c]) || w.rings[c] !== q.ring || t.cells.has(c)) bad.push(`${size}/${seed} site ${i} not sealed`);
        }
      });
    }
    check('S-99a knot: 4 Veil + 4 Deep sites at 160 and 256 (64 seeds each), seeded and stable, the 5×5 all generated rock / ore of the ring and no other site\'s cell, ≥ KNOT_GAP from vaults / Spires / Anomalies / lairs / gel / chords / springs / bolides / tempers / each other',
      !bad.length, bad.slice(0, 4).join('; '));
  }

  // D-364 (audit 299): knotTaken reuses its temperTaken for the temper sites: the list ends with a fresh draw's sites.
  {
    const { temperSites } = await import('../src/temper.js');
    const bad = [];
    for (const size of [160, 256]) for (let s = 1; s <= 16; s++) {
      const seed = s * 104729, w = new World(seed, [], size), spires = chooseSpires(seed, null, null, size);
      const fresh = temperSites(w, spires), t = knotTaken(w, spires);
      if (J(t.taken.slice(t.taken.length - fresh.length)) !== J(fresh) || (size === 256) !== fresh.length > 0) bad.push(`${size}/${seed}`);
    }
    check('D-364 knot: knotTaken\'s temper sites (its own temperTaken reused) equal a fresh temperSites draw (16 seeds × 160 / 256; none at 160)', !bad.length, bad.slice(0, 4).join('; '));
  }

  // Build 305 (D-369): Game draws its site chain once (siteChain): no seepTaken / bolideTaken / knotSitesOf / ventSites /
  // lairSite of its own; its seeps, bolides, knots, tempers, vents and lairs equal fresh separate draws (160, 256, grown).
  {
    const src = ['game.js', 'worldsetup.js'].map(f => require('fs').readFileSync(require('path').join(__dirname, '../src', f), 'utf8')).join('\n'); // build 306: setup moved
    const own = ['seepTaken', 'bolideTaken', 'knotSitesOf', 'ventSites', 'lairSite', 'framed('].filter(n => src.includes(n));
    const { seepTaken, seepSites } = await import('../src/seep.js'), { bolideTaken, bolideSites } = await import('../src/bolide.js');
    const { temperSites } = await import('../src/temper.js'), { ventSites } = await import('../src/vent.js'), { lairSite } = await import('../src/boss.js');
    const { knotSitesOf } = await import('../src/knot.js'), { LAIR_D } = await import('../src/config.js');
    const P = a => J(a.map(s => [s.x, s.y, s.cells || s.spring || 0]));
    const bad = [];
    for (const kind of [160, 256, 'grown']) for (let s = 1; s <= 6; s++) {
      const seed = s * 15485863;
      const g = kind === 'grown' ? make('drift', seed, 0, upgradeSave(growSave(JSON.parse(J(make('drift', seed, 160).toSave()))))) : make('drift', seed, kind);
      const w = new World(seed, [], g.world.w, g.world.frame), sp = g.spires, an = g.anomaly.sites, vents = ventSites(w, an); // as generated
      const want = [framed(w, sp, (iw, isp) => { const t = seepTaken(iw, isp); return seepSites(iw, t.taken, t.gel); }),
        framed(w, sp, (iw, isp) => { const t = bolideTaken(iw, isp); return bolideSites(iw, t.taken, t.gel); }), framed(w, sp, knotSitesOf),
        temperSites(w, sp, an), vents, Object.keys(LAIR_D).map(Number).sort((a, b) => b - a).map(r => lairSite(w, r, an, vents)).filter(Boolean)];
      const got = [g.seeps.sites, g.bolides.sites, g.knots.sites, g.tempers.sites, g.vents.sites, g.bosses.list];
      want.forEach((v, i) => { if (P(v) !== P(got[i])) bad.push(`${kind}/${seed} list ${i}`); });
    }
    check('D-369 knot: Game draws its sites in one pass (no own seepTaken / bolideTaken / knotSitesOf / ventSites / lairSite) and they equal separate draws (6 seeds × 160 / 256 / grown)',
      !own.length && !bad.length, [...own, ...bad].slice(0, 4).join('; '));
  }

  // A game re-types each centre T.KNOT: hp KNOT_HP (not ring-scaled), no yield, not an ore; saves knotSkip [] and 8 zeros.
  {
    const g = make(), w = g.world, s = g.knots.sites;
    const ok = s.length === 8 && s.every(q => q.on && w.get(q.x, q.y) === T.KNOT && w.hpAt(q.x, q.y, T.KNOT) === KNOT_HP && islandSize(w, q) > 9);
    check('S-99a knot: a new game re-types every site T.KNOT (hp KNOT_HP, not ring-scaled, no yield), each sealed; saves knotSkip [] and knots [0 × 8]',
      ok && MATERIAL[T.KNOT].yield === null && J(g.toSave().knotSkip) === '[]' && J(g.toSave().knots) === J([0, 0, 0, 0, 0, 0, 0, 0]), J({ ok, n: s.length }));
  }

  // The island rule.
  {
    const run = mode => {
      const g = make(mode), s = g.knots.sites[0], d = g.knots.sites[5], n0 = g.pickups.length, r1 = ring(s, 1);
      carve(g, r1.slice(0, 7)); const early = s.state, before = g.pickups.length - n0;
      carve(g, r1.slice(7)); const got = paid(g, n0), ev = g.events.filter(e => e === 'knot-freed').length;
      carve(g, ring(s, 2)); const n1 = g.pickups.length; carve(g, ring(s, 3));
      const n2 = g.pickups.length; carve(g, ring(d, 2)); // a distance-2 ring round a Deep knot: its 3×3 is the island
      return { early, before, got, ev, freed: s.state === FREED, open: g.world.get(s.x, s.y) === T.EMPTY, again: g.pickups.length - n2 === (KNOT_PAY.deep.shard + KNOT_PAY.deep.prism) && n1 === n2,
        wide: d.state === FREED && g.world.get(d.x + 1, d.y + 1) !== T.EMPTY, deep: paid(g, n2) };
    };
    const dr = run('drift'), su = run('surge');
    check('S-99a knot: a distance-1 ring frees the knot on its last cell (not before) and pays KNOT_PAY once as pickups, the cell open; a distance-2 ring frees it too (its 3×3 stands); Drift = Surge',
      dr.early === LIVE && dr.before === 0 && dr.got === J(KNOT_PAY.veil) && dr.ev === 1 && dr.freed && dr.open && dr.again && dr.wide && dr.deep === J(KNOT_PAY.deep) && J(dr) === J(su), J({ dr, su }));
  }
  {
    const g = make(), [a, b, c] = g.knots.sites, n0 = g.pickups.length;
    carve(g, ring(a, 1).slice(1)); // one cell of the 8 left
    const r2 = ring(b, 2), corner = r2.findIndex(([x, y]) => x === b.x + 2 && y === b.y + 2);
    carve(g, r2.filter((_, i) => i !== corner)); // the 3×3 joined to the rock only through a corner, diagonally
    const held = a.state === LIVE && b.state === LIVE && g.pickups.length === n0;
    // A woven cell: laid in c's moat it does not block (the ring still frees); broken it frees nothing on its own.
    const r = ring(c, 1), [wx, wy] = r[0];
    carve(g, [r[0]]); g.world.cells[g.world.idx(wx, wy)] = T.WOVEN; carve(g, r.slice(2));
    const wovenHeld = c.state === LIVE; g.world.destroy(wx, wy); const wovenBreak = c.state === LIVE;
    g.world.cells[g.world.idx(wx, wy)] = T.WOVEN; carve(g, [r[1]]);
    check('S-99a knot: a ring with one cell left, or joined to the rock only by a diagonal, holds (no pay); a woven cell in the moat counts as open (the ring frees round it) and breaking one frees nothing alone',
      held && wovenHeld && wovenBreak && c.state === FREED, J({ held, a: a.state, b: b.state, wovenHeld, wovenBreak, c: c.state }));
  }

  // The real beam on the knot: shatters after KNOT_HP, no pay; the site is spent.
  {
    const g = make(), w = g.world, s = g.knots.sites[1], n0 = g.pickups.length;
    for (let j = -1; j <= 1; j++) for (let i = 1; i <= 4; i++) w.cells[w.idx(s.x - i, s.y + j)] = T.EMPTY;
    g.player.x = (s.x - 2.5) * CELL + 16; g.player.y = (s.y + 0.5) * CELL; g.player.vx = g.player.vy = 0;
    let frames = 0, mid = null;
    while (s.state === LIVE && frames < 2400) {
      g.update(1 / 60, { move: { x: 0, y: 0 }, aim: { x: 1, y: 0 }, fire: true }); g.enemies.length = 0; g.hunters.length = 0; frames++;
      if (mid === null && w.damage[w.idx(s.x, s.y)] > 0) mid = w.damageFrac(s.x, s.y);
    }
    const ev = g.events.filter(e => e === 'knot-shattered').length;
    w.destroy(s.x + 1, s.y); w.destroy(s.x + 2, s.y);
    check('S-99a knot: the beam cuts the knot like any cell; broken it shatters: no pay, the site spent (a "knot-shattered" event; later breaks pay nothing)',
      s.state === SHATTERED && mid > 0 && mid < 1 && frames > 2 && g.pickups.length === n0 && w.get(s.x, s.y) === T.EMPTY && g.knots.last.pay === null, J({ state: s.state, frames, mid, n: g.pickups.length - n0, ev }));
  }

  // Save: round trip; a format-38 save skips a site it explored; a grown world's knots are the 160 world's, shifted.
  {
    const g = make(), [a, b] = g.knots.sites;
    carve(g, ring(a, 1)); carve(g, [[b.x, b.y]]);
    const sv = JSON.parse(J(g.toSave())), h = make('drift', 4242, null, upgradeSave(JSON.parse(J(sv)))), hs = h.knots.sites;
    const round = J(sv.knots) === J([FREED, SHATTERED, 0, 0, 0, 0, 0, 0]) && J(h.toSave().knots) === J(sv.knots) && hs[0].state === FREED && hs[1].state === SHATTERED
      && h.world.get(a.x, a.y) === T.EMPTY && h.world.get(b.x, b.y) === T.EMPTY && hs.slice(2).every(q => h.world.get(q.x, q.y) === T.KNOT);
    const old = JSON.parse(J(make().toSave())), s2 = g.knots.sites[2], W = g.world.w;
    delete old.knotSkip; delete old.knots; old.v = STEPS.findIndex(f => String(f).includes('knotSkip')) + 1;
    const ex = new Uint8Array(W * W); ex[(s2.y + 2) * W + s2.x - 2] = 1;
    old.explored = Buffer.from(Array.from({ length: Math.ceil(ex.length / 8) }, (_, i) => { let v = 0; for (let k = 0; k < 8; k++) if (ex[i * 8 + k]) v |= 1 << k; return v; })).toString('base64');
    const up = upgradeSave(old), o = make('drift', 4242, null, up), gen = new World(4242, o.vaultSkip, 256);
    const skipped = J(up.knotSkip) === '[2]' && !o.knots.sites[2].on && o.world.get(s2.x, s2.y) === gen.get(s2.x, s2.y)
      && o.knots.sites.filter((_, i) => i !== 2).every(q => q.on && o.world.get(q.x, q.y) === T.KNOT) && J(o.toSave().knots) === J([0, 0, 0, 0, 0, 0, 0, 0]);
    const sm = make('drift', 4242, 160); carve(sm, ring(sm.knots.sites[3], 1));
    const big = make('drift', 4242, null, upgradeSave(growSave(JSON.parse(J(sm.toSave())))));
    const grown = big.world.frame === 160 && big.knots.sites.every((q, i) => q.x === sm.knots.sites[i].x + 48 && q.y === sm.knots.sites[i].y + 48)
      && big.knots.sites[3].state === FREED && big.world.get(big.knots.sites[3].x, big.knots.sites[3].y) === T.EMPTY && big.knots.sites.filter((_, i) => i !== 3).every(q => big.world.get(q.x, q.y) === T.KNOT);
    check('S-99a knot: save round trip (knots [0 live, 1 freed, 2 shattered], spent cells stay open); a format-38 save skips a site with an explored cell in its 5×5 (knotSkip, cell as generated), the rest live; a grown world\'s knots are the 160 world\'s, shifted, states kept',
      round && skipped && grown, J({ round, skip: up.knotSkip, skipped, grown, knots: sv.knots }));
  }
  // S-99c (D-366): the Knot gate's verdict and ring walk, then the gate itself on spare cores (gates.cjs), both plans.
  {
    const { knotVerdict, MIN_KNOTS, ringOrder } = await import('../tools/knotrun.mjs');
    const v = [knotVerdict(8, [9, 20], true), knotVerdict(32, [100, 100], true), knotVerdict(32, [100, 100], false), knotVerdict(4, [20, 20], true)];
    const steps = d => { const o = ringOrder({ x: 10, y: 10 }, d); return o.length === 8 * d && new Set(o.map(J)).size === o.length
      && o.every(([x, y], i) => { const [a, b] = o[(i + 1) % o.length]; return Math.max(Math.abs(x - 10), Math.abs(y - 10)) === d && Math.abs(x - a) + Math.abs(y - b) === 1; }); };
    check('S-99c knotrun: no verdict under 8 seeds or under MIN_KNOTS (10) freed in a mode, else PASS / FAIL; the ring walk visits each d1 / d2 cell once, each 4-adjacent to the next',
      MIN_KNOTS === 10 && /^no verdict \(knots/.test(v[0]) && v[1] === 'PASS' && v[2] === 'FAIL' && /^no verdict \(4 seeds/.test(v[3]) && steps(1) && steps(2), J(v));
    const [d1, d2] = await Promise.all([require('./gates.cjs').run('knotrun.mjs'), require('./gates.cjs').run('knotrun.mjs', ['--plan=d2'])]);
    const line = (o, k) => o.split('\n').find(l => l.startsWith(k)) || '';
    check('S-99c Knot gate, d1 plan: knot worth (pay + moat ore) ÷ the ring\'s mine worth/min in 0.8–1.5 each mode, Surge / Drift in 0.8–1.25 (90 % interval meets it, leave-one-seed-out in band), shatter ≤ 10 %, median cut ≤ 20 s (knotrun.mjs, 32 seeds × 20 min, Veil / Deep × 160 / 256)',
      /gate: knot d1 PASS \(S-99c, 32 seeds × 20 min/.test(d1) && /in band\] \(0\.8–1\.25\) ok; worth the trip in both modes ok; shatter [\d.]+ % \(≤ 10 %\) ok; cut med [\d.]+ s \(≤ 20\) ok$/.test(line(d1, 'd1 band:'))
      && ['d1 drift:', 'd1 surge:'].every(k => /knot \/ mine [\d.]+ \(0\.8–1\.5\) ok, .* freed [1-9]\d/.test(line(d1, k))), line(d1, 'd1 band:').slice(0, 300));
    check('S-99c Knot gate, d2 plan (the wide moat, second row; worth reported, D-366): shatter ≤ 10 %, median cut ≤ 20 s, knots freed in both modes',
      /gate: knot d2 PASS \(S-99c, 32 seeds × 20 min/.test(d2) && /shatter [\d.]+ % \(≤ 10 %\) ok; cut med [\d.]+ s \(≤ 20\) ok$/.test(line(d2, 'd2 band:')), line(d2, 'd2 band:').slice(0, 300));
  }
}

module.exports = { nodeChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browser: false });

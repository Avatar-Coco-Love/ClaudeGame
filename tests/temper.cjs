// S-94a Temper veins (M26, D-312, temper.js). smoke.cjs calls nodeChecks. Placement: 6 veins a 256 world on 64 seeds, none at
// 160, seeded and stable, centre in the Kiln band (≥ r0 + 3), 4–6 4-connected cells of generated Kiln ROCK / DENSE, ≥ TEMPER_GAP
// from vaults / Spires / Anomalies / lairs / bolides / each other, ≥ 3 cells from a vent. The rule: cold (heat < 0.5) the beam
// does nothing but heat; hot it cuts; an overheat drops below the key. Pay once at the last cell (Drift = Surge), nothing before.
// Save round trip; an old save skips a seen vein (temperSkip); a grown world gets veins outside the old square.
// S-94c: the gate line (temperrun.mjs).
// Usage: node tests/temper.cjs
const quiet = new Proxy({}, { get: () => () => {} });

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { World } = await import('../src/world.js');
  const { chooseSpires } = await import('../src/spire.js');
  const { anomalySites } = await import('../src/anomaly.js');
  const { temperSites, temperTaken, cellsLeft } = await import('../src/temper.js');
  const { bolideTaken, bolideSites } = await import('../src/bolide.js');
  const { framed, growSave } = await import('../src/grow.js');
  const { upgradeSave, STEPS } = await import('../src/save.js');
  const { T, RINGS, KILN_RING, MATERIAL } = await import('../src/config.js');
  const { TEMPER_COUNT, TEMPER_GAP, TEMPER_HP, TEMPER_HEAT, TEMPER_PAY, TEMPER_VENT } = await import('../src/config-2.js');
  const J = JSON.stringify;
  const make = (mode = 'drift', seed = 4242, size = 256, save) => {
    const g = new Game({ seed, mode, audio: quiet, ...(save ? { save } : { size }) });
    g.god = true; g.hunters.length = 0; g.hunt.off = true; return g;
  };
  const xy = (w, c) => [c % w.w, Math.floor(c / w.w)];

  // Placement: 64 seeds × 256, none at 160 (8 seeds).
  {
    const bad = [];
    for (let s = 1; s <= 64; s++) {
      const seed = s * 7919, w = new World(seed, [], 256), W = w.w, spires = chooseSpires(seed, null, null, 256), sites = temperSites(w, spires);
      if (sites.length !== TEMPER_COUNT) bad.push(`${seed}: ${sites.length} sites`);
      if (s <= 4 && J(temperSites(new World(seed, [], 256), spires)) !== J(sites)) bad.push(`${seed} not stable`);
      const { taken, vents } = temperTaken(w, spires, anomalySites(w));
      const bol = framed(w, spires, (ww, sp) => { const t = bolideTaken(ww, sp); return bolideSites(ww, t.taken, t.gel); });
      sites.forEach((q, i) => {
        if ([...taken, ...bol, ...sites.filter(o => o !== q)].some(b => Math.hypot(b.x - q.x, b.y - q.y) < TEMPER_GAP)) bad.push(`${seed} site ${i} too close`);
        if (Math.hypot(q.x + 0.5 - W / 2, q.y + 0.5 - W / 2) < RINGS[KILN_RING].r0 + 3) bad.push(`${seed} site ${i} off the band`);
        if (q.cells.length < 4 || q.cells.length > 6 || q.cells[0] !== q.y * W + q.x) bad.push(`${seed} site ${i} ${q.cells.length} cells`);
        for (const c of q.cells) {
          const [x, y] = xy(w, c);
          if (![T.ROCK, T.DENSE].includes(w.cells[c]) || w.rings[c] !== KILN_RING) bad.push(`${seed} site ${i} cell not Kiln rock`);
          if (vents.some(v => Math.max(Math.abs(v.x - x), Math.abs(v.y - y)) < TEMPER_VENT)) bad.push(`${seed} site ${i} by a vent`);
        }
        const seen = new Set([q.cells[0]]), todo = [q.cells[0]]; // 4-connected
        while (todo.length) { const c = todo.pop(); for (const d of [1, -1, W, -W]) if (q.cells.includes(c + d) && !seen.has(c + d)) { seen.add(c + d); todo.push(c + d); } }
        if (seen.size !== q.cells.length) bad.push(`${seed} site ${i} not connected`);
      });
    }
    for (let s = 1; s <= 8; s++) if (temperSites(new World(s * 7919, [], 160), chooseSpires(s * 7919, null, null, 160)).length) bad.push(`160/${s} has veins`);
    check('S-94a temper: 6 veins a 256 world (64 seeds), none at 160, seeded and stable, in the Kiln band (≥ r0 + 3), 4–6 4-connected cells of generated Kiln rock, ≥ TEMPER_GAP from vaults / Spires / Anomalies / lairs / bolides / each other, ≥ 3 cells from a vent',
      !bad.length, bad.slice(0, 4).join('; '));
  }

  // A game stamps each vein as T.TEMPER, hp TEMPER_HP (not ring-scaled); no yield, not an ore.
  {
    const g = make(), w = g.world, s = g.tempers.sites;
    const ok = s.length === TEMPER_COUNT && s.every(q => q.on && q.cells.every(c => w.cells[c] === T.TEMPER && w.hpAt(...xy(w, c), T.TEMPER) === TEMPER_HP));
    check('S-94a temper: a new game stamps every vein as T.TEMPER (hp TEMPER_HP, not ring-scaled, no yield); saves temperSkip [] and each vein\'s cell count',
      ok && MATERIAL[T.TEMPER].yield === null && J(g.toSave().temperSkip) === '[]' && J(g.toSave().tempers) === J(s.map(q => q.cells.length)), J({ ok, n: s.length }));
  }

  // The rule, through the real beam: a corridor west of a vein cell, the core 2 cells off, aiming east.
  const rig = (mode = 'drift') => {
    const g = make(mode), w = g.world, W = w.w, s = g.tempers.sites[0];
    const c = s.cells.find(q => w.cells[q - 1] !== T.TEMPER && w.cells[q - 2] !== T.TEMPER && w.cells[q - 3] !== T.TEMPER), [x, y] = xy(w, c);
    for (let j = -1; j <= 1; j++) for (let i = 1; i <= 4; i++) { const q = (y + j) * W + x - i; if (w.cells[q] !== T.TEMPER) w.cells[q] = T.EMPTY; }
    g.player.x = (x - 2.5) * 32 + 16; g.player.y = (y + 0.5) * 32; g.player.vx = g.player.vy = 0;
    const fire = n => { for (let k = 0; k < n; k++) { g.update(1 / 60, { move: { x: 0, y: 0 }, aim: { x: 1, y: 0 }, fire: true }); g.enemies.length = 0; g.hunters.length = 0; g.events.length = 0; } };
    return { g, w, c, s, fire };
  };
  {
    const r = rig(), { g, w, c } = r;
    g.heat = 0; r.fire(60); const cold = w.damage[c], heated = g.heat;
    g.heat = TEMPER_HEAT; r.fire(6); const hot = w.damage[c];
    const q = rig(); q.g.heat = 0.97; q.fire(30); const over = q.g.heatState.over > 0;
    q.fire(80); const after = q.g.heat, d0 = q.w.damage[q.c]; q.fire(30); const d1 = q.w.damage[q.c];
    check('S-94a temper: cold (heat < 0.5) the beam does no damage but the heat rises (Kiln rock); at 0.5 it cuts; an overheat drops the heat to 0.25 and the vein closes',
      cold === 0 && heated > 0.05 && hot > 0 && over && after < TEMPER_HEAT && d0 > 0 && d1 === d0, J({ cold, heated: +heated.toFixed(3), hot: +hot.toFixed(3), over, after: +after.toFixed(3), d0, d1 }));
  }

  // Pay once, at the last cell, Drift = Surge; nothing before.
  {
    const run = mode => {
      const g = make(mode), w = g.world, s = g.tempers.sites[1], kinds = () => J(Object.fromEntries(Object.keys(TEMPER_PAY).map(k => [k, g.pickups.filter(p => p.kind === k).length])));
      g.heat = 1; const n0 = g.pickups.length, mid = [];
      for (const c of s.cells) { const [x, y] = xy(w, c); const res = w.hit(x, y, TEMPER_HP + 1); if (res && res.broken) g.onCellBroken(x, y, res.type); mid.push(g.pickups.length - n0); }
      const got = kinds(), ev = g.events.filter(e => e === 'temper').length;
      w.retype(...xy(w, s.cells[0]), T.EMPTY); const again = g.pickups.length - n0;
      return { got, ev, before: mid.slice(0, -1).every(v => v === 0), last: mid[mid.length - 1], again, paid: s.paid };
    };
    const d = run('drift'), u = run('surge'), want = Object.values(TEMPER_PAY).reduce((a, b) => a + b, 0);
    check('S-94a temper: broken cells drop nothing; the last pays TEMPER_PAY once as pickups (Drift = Surge), a "temper" event',
      d.got === u.got && d.got === J(TEMPER_PAY) && d.before && d.last === want && d.again === want && d.ev === 1 && d.paid, J({ d, u }));
  }

  // Save round trip; an old save skips a seen vein; a grown world gets veins outside the old square.
  {
    const g = make(), w = g.world, [a, b] = g.tempers.sites; g.heat = 1;
    const cut = c => { const [x, y] = xy(w, c), r = w.hit(x, y, 99); if (r && r.broken) g.onCellBroken(x, y, r.type); };
    cut(a.cells[0]); cut(a.cells[1]); b.cells.forEach(cut);
    const sv = JSON.parse(J(g.toSave())), h = make('drift', 4242, null, upgradeSave(JSON.parse(J(sv)))), [ha, hb] = h.tempers.sites;
    const round = cellsLeft(h, ha) === a.cells.length - 2 && hb.paid && !ha.paid && J(h.toSave().tempers) === J(sv.tempers) && sv.tempers[1] === 0;
    const old = JSON.parse(J(make().toSave())), s2 = g.tempers.sites[2];
    delete old.temperSkip; delete old.tempers; old.v = STEPS.findIndex(f => String(f).includes('temperSkip')) + 1;
    const ex = new Uint8Array(w.w * w.h); ex[s2.cells[1]] = 1;
    old.explored = Buffer.from(Array.from({ length: Math.ceil(ex.length / 8) }, (_, i) => { let v = 0; for (let k = 0; k < 8; k++) if (ex[i * 8 + k]) v |= 1 << k; return v; })).toString('base64');
    const up = upgradeSave(old), o = make('drift', 4242, null, up), gen = new World(4242, o.vaultSkip, 256), os = o.tempers.sites[2];
    const asGen = os.cells.every(c => o.world.cells[c] === gen.cells[c]) && !os.on, rest = o.tempers.sites.filter((x, i) => i !== 2).every(x => x.on && x.cells.every(c => o.world.cells[c] === T.TEMPER));
    const sm = make('drift', 4242, 160), big = make('drift', 4242, null, upgradeSave(growSave(JSON.parse(J(sm.toSave())))));
    const inSq = c => { const [x, y] = xy(big.world, c); return x >= 48 && x < 208 && y >= 48 && y < 208; };
    const grown = big.world.frame === 160 && big.tempers.sites.length === TEMPER_COUNT && big.tempers.sites.every(q => q.on && q.cells.every(c => !inSq(c) && big.world.cells[c] === T.TEMPER));
    check('S-94a temper: save round trip (cells cut stay cut, a paid vein stays paid, tempers [cells left]); an old save skips a seen vein (temperSkip, cells as generated), the rest stamped; a grown world gets 6 veins outside the old square',
      round && J(up.temperSkip) === '[2]' && asGen && rest && grown, J({ round, skip: up.temperSkip, asGen, rest, grown, left: sv.tempers }));
  }

  // Audit 269 (D-333): the gate's verdict needs ≥ 8 seeds and ≥ MIN_VEINS veins cleared in each mode (8 seeds: 9 / 2).
  {
    const { temperVerdict, MIN_VEINS } = await import('../tools/temperrun.mjs');
    const v = [temperVerdict(8, [9, 2], false), temperVerdict(32, [19, 12], true), temperVerdict(32, [19, 12], false), temperVerdict(4, [20, 20], true)];
    check('Audit 269 temperrun verdict: no verdict under 8 seeds or under MIN_VEINS (10) veins cleared in a mode, else PASS / FAIL',
      MIN_VEINS === 10 && /^no verdict \(veins/.test(v[0]) && v[1] === 'PASS' && v[2] === 'FAIL' && /^no verdict \(4 seeds/.test(v[3]), J(v));
  }

  // S-94c (D-328): the Temper gate, on a spare core (gates.cjs). 32 seeds × 20 min a mode, the mid build from a Kiln pad.
  {
    const out = await require('./gates.cjs').run('temperrun.mjs'), line = k => out.split('\n').find(l => l.startsWith(k)) || '';
    const band = line('mid band:'), rows = ['mid drift:', 'mid surge:'].map(line);
    check('S-94c Temper gate: vein ÷ Kiln mine worth/min in 0.8–1.5 each mode, Surge / Drift vein worth/min in 0.8–1.25 (90 % interval meets it; any one seed left out stays in it, D-333), median attempts a vein ≤ 3, median clear ≤ 20 s, veins cleared in both modes (temperrun.mjs, 32 seeds × 20 min)',
      /gate: temper PASS \(S-94c, 32 seeds × 20 min/.test(out) && /leave-one-seed-out [\d.]+–[\d.]+ in band\] \(0\.8–1\.25\) ok; worth the trip in both modes ok; attempts a vein med [\d.]+ \(≤ 3\) ok; clear med [\d.]+ s \(≤ 20\) ok; veins cleared in both modes ok$/.test(band) &&
      rows.every(r => /vein \/ mine [\d.]+ \(0\.8–1\.5\) ok, .* cleared [1-9]\d*/.test(r)), band.slice(0, 300));
  }
}

module.exports = { nodeChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browser: false });

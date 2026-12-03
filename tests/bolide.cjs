// S-92a Bolides (M25, D-300, bolide.js). smoke.cjs calls nodeChecks. Placement: 2 Veil + 2 Deep a world on 64 seeds × both
// sizes (+ 16 grown seeds: the 160 world's sites, shifted), seeded and stable, in the band (≥ 4 inside), ≥ BOLIDE_GAP from
// vaults / Spires / gel / chord centres / springs / each other, the 5×5 natural rock / ore of its ring; a game stamps the 3×3
// open. Tow: latch on touch; a 1-wide road stops it and the taut line holds the core; a 2-wide one passes; thrust × drag;
// banked once at the Nexus, Drift = Surge pay; a core death unlatches it where it is, a touch relatches; the Weave refuses
// its cell. Save round trip (+ growSave shifts it); an old save skips a seen site (bolideSkip), the rest rest at the centre.
// S-92c: the gate line (bolidrun.mjs).
// Usage: node tests/bolide.cjs
const quiet = new Proxy({}, { get: () => () => {} });

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { World, vaultSites } = await import('../src/world.js');
  const { chooseSpires } = await import('../src/spire.js');
  const { gelSites } = await import('../src/gel.js');
  const { chordSites } = await import('../src/chord.js');
  const { seepTaken, seepSites } = await import('../src/seep.js');
  const { bolideTaken, bolideSites, towDrag } = await import('../src/bolide.js');
  const { weaveRefusal } = await import('../src/weave.js');
  const { anomalySites } = await import('../src/anomaly.js');
  const { upgradeSave, STEPS } = await import('../src/save.js');
  const { growSave } = await import('../src/grow.js');
  const { T, RINGS, CELL, KINDS } = await import('../src/config.js');
  const { BOLIDE_GAP, BOLIDE_INSET, BOLIDE_TAUT, BOLIDE_DRAG, BOLIDE_PAY } = await import('../src/config-2.js');
  const NATURAL = [T.ROCK, T.DENSE, T.CRYSTAL, T.PRISM, T.LUMEN, T.TIDE, T.CALX];
  const J = JSON.stringify;
  const make = (mode = 'drift', seed = 4242, size = 256, save) => {
    const g = new Game({ seed, mode, audio: quiet, ...(save ? { save } : { size }) });
    g.god = true; g.hunters.length = 0; g.hunt.off = true; return g;
  };
  const drive = (g, s, x = 0, y = 0) => { for (let t = 0; t < s - 1e-9; t += 1 / 60) { g.update(1 / 60, { move: { x, y }, fire: false, aim: null }); g.events.length = 0; g.hunters.length = 0; g.enemies.length = 0; } };
  const sitesOf = (w, sp) => { const t = bolideTaken(w, sp); return bolideSites(w, t.taken, t.gel); };

  // Placement over 64 seeds × both sizes (the world as generated), + 16 grown worlds.
  {
    const bad = [], ano = { pockets: 0, in3: 0 };
    for (const size of [160, 256]) for (let s = 1; s <= 64; s++) {
      const seed = s * 7919, w = new World(seed, [], size), spires = chooseSpires(seed, null, null, size), sites = sitesOf(w, spires);
      const A = anomalySites(new World(seed, [], size)); // audit 259 (D-303's rule): Anomalies are entities, free to overlap; counted
      for (const q of sites) { ano.pockets++; ano.in3 += A.filter(a => Math.max(Math.abs(a.x - q.x), Math.abs(a.y - q.y)) <= 1).length; }
      if (s <= 4) { const w2 = new World(seed, [], size), t2 = seepTaken(w2, spires); seepSites(w2, t2.taken, t2.gel); if (J(sitesOf(w2, spires)) !== J(sites)) bad.push(`${size}/${seed} not stable`); }
      if (sites.filter(q => q.key === 'veil').length !== 2 || sites.filter(q => q.key === 'deep').length !== 2) bad.push(`${size}/${seed} ${sites.length} sites`);
      const t = seepTaken(w, spires), blocks = [...vaultSites(seed, size), ...spires, ...gelSites(seed, size, spires), ...chordSites(w, spires), ...seepSites(w, t.taken, t.gel)], c = size / 2;
      sites.forEach((q, i) => {
        if ([...blocks, ...sites.filter(o => o !== q)].some(b => Math.hypot(b.x - q.x, b.y - q.y) < BOLIDE_GAP)) bad.push(`${size}/${seed} site ${i} too close`);
        const d = Math.hypot(q.x + 0.5 - c, q.y + 0.5 - c), r1 = q.ring + 1 < w.profile.rings ? RINGS[q.ring + 1].r0 : c;
        if (d < RINGS[q.ring].r0 + BOLIDE_INSET || d > r1 - BOLIDE_INSET) bad.push(`${size}/${seed} site ${i} off the band`);
        for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) { const x = (q.y + j) * size + q.x + k; if (!NATURAL.includes(w.cells[x]) || w.rings[x] !== q.ring) bad.push(`${size}/${seed} site ${i} not sealed`); }
      });
    }
    for (let s = 1; s <= 16; s++) {
      const seed = s * 7919, small = make('drift', seed, 160), big = make('drift', seed, null, upgradeSave(growSave(JSON.parse(J(small.toSave())))));
      if (big.world.frame !== 160 || J(big.bolides.sites.map(q => [q.x - 48, q.y - 48, q.key])) !== J(small.bolides.sites.map(q => [q.x, q.y, q.key]))) bad.push(`grown ${seed} sites moved`);
    }
    check('S-92a bolide: 2 Veil + 2 Deep a world (64 seeds × both sizes), seeded and stable, ≥ 4 inside the band, ≥ BOLIDE_GAP from vaults / Spires / gel / chords / springs / each other, the 5×5 natural rock / ore of its ring; a grown world keeps the 160 sites (16 seeds)',
      !bad.length, bad.slice(0, 4).join('; '));
    // An Anomaly in a stamped 3×3 is a buff found in the pocket once carved (no wrong pay; as D-303's seep case): kept rare.
    check('Audit 259 bolide vs Anomaly: Anomaly sites are free to overlap a pocket (an entity, taken once carved) but an Anomaly sits in ≤ 3 % of stamped 3×3s (64 seeds × both sizes)',
      ano.in3 <= 0.03 * ano.pockets, J(ano));
  }

  // A game stamps each 3×3 open, the bolide resting at its centre; the sites are the generated world's.
  {
    const g = make(), w = g.world, gen = new World(4242, [], 256);
    const same = J(g.bolides.sites.map(q => [q.x, q.y])) === J(sitesOf(gen, g.spires).map(q => [q.x, q.y]));
    const open = g.bolides.sites.every(q => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (w.cells[(q.y + j) * w.w + q.x + i] !== T.EMPTY) return false; return q.on && q.b.x === (q.x + 0.5) * CELL && q.b.y === (q.y + 0.5) * CELL; });
    check('S-92a bolide: a new game stamps every site\'s 3×3 open with the bolide resting at its centre (sites as on the generated world)', same && open && g.bolides.sites.length >= 3, J({ same, open, n: g.bolides.sites.length }));
  }

  // A test road east from site 0: everything round it rock, the pocket open, a corridor `wide` cells high and 24 long.
  const road = (wide, mode = 'drift') => {
    const g = make(mode), w = g.world, W = w.w, s = g.bolides.sites[0];
    for (let j = -4; j <= 4; j++) for (let i = -3; i <= 28; i++) w.cells[(s.y + j) * W + s.x + i] = T.ROCK;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) w.cells[(s.y + j) * W + s.x + i] = T.EMPTY;
    for (let j = 0; j < wide; j++) for (let i = 2; i <= 26; i++) w.cells[(s.y + j) * W + s.x + i] = T.EMPTY;
    const cy = (s.y + wide / 2) * CELL; // the road's middle
    s.b.y = cy; g.player.x = s.b.x + CELL; g.player.y = cy; g.player.vx = g.player.vy = 0;
    return { g, s };
  };
  {
    const one = road(1), two = road(2);
    drive(one.g, 1 / 60); drive(two.g, 1 / 60);
    const latched = one.g.bolides.latched === 0 && two.g.bolides.latched === 0;
    const drag = Math.abs(one.g.player.targetVx) < 1e-9 && towDrag(one.g) === BOLIDE_DRAG;
    drive(one.g, 1 / 60, 1, 0); const tv = one.g.player.targetVx, want = one.g.stat('thrust') * BOLIDE_DRAG;
    drive(one.g, 3, 1, 0); drive(two.g, 3, 1, 0);
    const o = one.g, p = o.player, b = one.s.b, d = Math.hypot(p.x - b.x, p.y - b.y);
    const stuck = b.x + b.r <= (one.s.x + 2) * CELL + 0.5, held = d <= BOLIDE_TAUT * CELL + 1 && one.s.on;
    const passed = two.s.b.x > (two.s.x + 8) * CELL;
    check('S-92a bolide: latched on touch; towing, thrust × BOLIDE_DRAG; a 1-wide road stops it and the taut line holds the core at 3 cells; a 2-wide road passes',
      latched && drag && Math.abs(tv - want) < 1e-6 && stuck && held && passed, J({ latched, tv, want, bx: b.x - (one.s.x + 2) * CELL, d: Math.round(d), passed: Math.round(two.s.b.x / CELL - two.s.x) }));
  }

  // Bank once at the Nexus, Drift = Surge; a core death unlatches it where it is, a touch relatches.
  {
    const run = mode => {
      const g = make(mode), s = g.bolides.sites[0], n = g.nexus, before = { ...g.bank };
      g.player.x = n.x; g.player.y = n.y; s.b.x = n.x + CELL; s.b.y = n.y; drive(g, 1 / 60);
      const got = Object.fromEntries(KINDS.map(k => [k, g.bank[k] - before[k]])), mid = J(g.bank);
      drive(g, 1); return { got, once: J(g.bank) === mid, s, g };
    };
    const d = run('drift'), u = run('surge'), pay = BOLIDE_PAY[d.s.key];
    const ok = J(d.got) === J(u.got) && d.got.shard === pay.shard && d.got.prism === pay.prism && d.once && d.s.state === 1 && !d.s.on && d.g.bolides.latched === -1;
    const one = road(2), s = one.s; drive(one.g, 1 / 60); drive(one.g, 0.5, 1, 0);
    const at = [s.b.x, s.b.y], was = one.g.bolides.latched; one.g.destabilize(); drive(one.g, 0.2);
    const dropped = was === 0 && one.g.bolides.latched === -1 && s.b.x === at[0] && s.b.y === at[1] && s.on;
    one.g.player.x = s.b.x + CELL; one.g.player.y = s.b.y; drive(one.g, 1 / 60);
    check('S-92a bolide: banked once at the Nexus (BOLIDE_PAY, Drift = Surge); a core death unlatches it where it is; a touch relatches',
      ok && dropped && one.g.bolides.latched === 0, J({ d: d.got, u: u.got, once: d.once, dropped, re: one.g.bolides.latched }));
  }

  // The Weave never lays a cell a bolide overlaps.
  {
    const g = make(), s = g.bolides.sites[0]; g.cargo.shard = 99;
    check('S-92a bolide: the Weave refuses a cell a bolide overlaps (as B-122)', weaveRefusal(g, s.x, s.y) === 'body' && weaveRefusal(g, s.x + 1, s.y) === 'body' && weaveRefusal(g, s.x + 1, s.y + 1) !== 'body', weaveRefusal(g, s.x, s.y));
  }

  // Save round trip (moved + banked), growSave shifts it; an old save skips a seen site, the rest rest at their centres.
  {
    const g = make(), [a, b] = g.bolides.sites; a.b.x += 7.3; a.b.y -= 3.1; b.state = 1; b.on = false;
    const sv = JSON.parse(J(g.toSave())), h = make('drift', 4242, null, upgradeSave(JSON.parse(J(sv)))), [ha, hb] = h.bolides.sites;
    const round = Math.abs(ha.b.x - a.b.x) < 0.33 && Math.abs(ha.b.y - a.b.y) < 0.33 && hb.state === 1 && !hb.on && J(h.toSave().bolides) === J(sv.bolides);
    const sm = make('drift', 4242, 160), q = sm.bolides.sites[1]; q.b.x += 5; const s160 = JSON.parse(J(sm.toSave())), gs = growSave(s160);
    const grown = gs.bolides[1][1] === s160.bolides[1][1] + 48 && gs.bolides[1][2] === s160.bolides[1][2] + 48;
    const old = JSON.parse(J(g.toSave())), w = g.world, s2 = g.bolides.sites[2];
    delete old.bolideSkip; delete old.bolides; old.v = STEPS.findIndex(f => String(f).includes('bolideSkip')) + 1;
    const ex = new Uint8Array(w.w * w.h); ex[(s2.y - 2) * w.w + s2.x] = 1;
    old.explored = Buffer.from(Array.from({ length: Math.ceil(ex.length / 8) }, (_, i) => { let v = 0; for (let k = 0; k < 8; k++) if (ex[i * 8 + k]) v |= 1 << k; return v; })).toString('base64');
    const up = upgradeSave(old), o = make('drift', 4242, null, up), gen = new World(4242, o.vaultSkip, 256), os = o.bolides.sites[2];
    let asGen = true; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const c = (os.y + j) * w.w + os.x + i; if (o.world.cells[c] !== gen.cells[c]) asGen = false; }
    const rest = o.bolides.sites.filter((x, i) => i !== 2).every(x => x.on && x.state === 0 && x.b.x === (x.x + 0.5) * CELL && x.b.y === (x.y + 0.5) * CELL);
    check('S-92a bolide: save round trip (a moved bolide to 0.01 cell, a banked one stays banked); growSave shifts it 48 cells; an old save skips a seen site (bolideSkip, cells as generated), the rest rest at their centres',
      round && grown && J(up.bolideSkip) === '[2]' && !os.on && asGen && rest, J({ round, grown, skip: up.bolideSkip, asGen, rest }));
  }

  // S-92c (D-313): the Bolide gate, on a spare core (gates.cjs). 32 seeds × 20 min a mode, the mid build, hunters on.
  {
    const out = await require('./gates.cjs').run('bolidrun.mjs'), line = k => out.split('\n').find(l => l.startsWith(k)) || '';
    const band = line('mid band:'), rows = ['mid drift:', 'mid surge:'].map(line);
    check('S-92c Bolide gate: bolide ÷ mine worth/min in 0.8–1.5 each mode, Surge / Drift bolide worth/min in 0.8–1.25 (90 % interval meets it), bolides banked in both modes (bolidrun.mjs, 32 seeds × 20 min)',
      /gate: bolide PASS \(S-92c, 32 seeds × 20 min/.test(out) && /\(0\.8–1\.25\) ok; worth the trip in both modes ok; bolides banked in both modes ok$/.test(band) &&
      rows.every(r => /bolide \/ mine [\d.]+ \(0\.8–1\.5\) ok, seen \d+ banked [1-9]\d*/.test(r)), band.slice(0, 260));
  }
}

module.exports = { nodeChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browser: false });

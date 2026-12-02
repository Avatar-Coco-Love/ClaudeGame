// S-91a Seeps (M24, D-293, seep.js). smoke.cjs calls nodeChecks. Placement: 6 a world (3 Veil + 3 Deep) on 64 seeds × both
// sizes, seeded and stable, ≥ SEEP_GAP from vaults / Spires / gel / chord centres / each other, the 5×5 natural rock / ore of
// its ring as generated; a game stamps the spring open in a ROCK ring, the same sites before and after the gel carve. Flow: a
// sealed spring sleeps; an open 4-neighbour wakes it; SEEP_RATE cells / s; SEEP_REACH; BFS order (ties by index); Drift =
// Surge; a woven flooded cell drops out and frees its volume. Steeped ore yields SEEP_BONUS more, none off the flood. Save
// round trip; an old save skips a seen site (seepSkip) and loads the rest unwoken. S-91c: the gate line (seeprun.mjs).
// Usage: node tests/seep.cjs
const quiet = new Proxy({}, { get: () => () => {} });

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { World, vaultSites } = await import('../src/world.js');
  const { chooseSpires } = await import('../src/spire.js');
  const { gelSites } = await import('../src/gel.js');
  const { chordSites } = await import('../src/chord.js');
  const { seepTaken, seepSites } = await import('../src/seep.js');
  const { upgradeSave, STEPS } = await import('../src/save.js');
  const { T, RINGS, SEEP_GAP, SEEP_RATE, SEEP_REACH, SEEP_BONUS } = await import('../src/config.js');
  const NATURAL = [T.ROCK, T.DENSE, T.CRYSTAL, T.PRISM, T.LUMEN, T.TIDE, T.CALX];
  const make = (mode = 'drift', seed = 4242, size, save) => {
    const g = new Game({ seed, mode, audio: quiet, ...(size ? { size } : {}), ...(save ? { save } : {}) });
    g.god = true; g.hunters.length = 0; g.hunt.off = true; return g;
  };
  const still = { move: { x: 0, y: 0 }, fire: false, aim: null };
  const step = (g, s) => { for (let t = 0; t < s - 1e-9; t += 1 / 60) { g.update(1 / 60, still); g.events.length = 0; g.hunters.length = 0; } };

  // Placement over 64 seeds × both sizes (the world as generated).
  {
    const bad = [];
    for (const size of [160, 256]) for (let s = 1; s <= 64; s++) {
      const seed = s * 7919, w = new World(seed, [], size), spires = chooseSpires(seed, null, null, size), t = seepTaken(w, spires), sites = seepSites(w, t.taken, t.gel);
      if (s <= 4) { const w2 = new World(seed, [], size), t2 = seepTaken(w2, spires); if (JSON.stringify(seepSites(w2, t2.taken, t2.gel)) !== JSON.stringify(sites)) bad.push(`${size}/${seed} not stable`); }
      if (sites.filter(q => q.key === 'veil').length !== 3 || sites.filter(q => q.key === 'deep').length !== 3) bad.push(`${size}/${seed} ${sites.length} sites`);
      const gel = gelSites(seed, size, spires), blocks = [...vaultSites(seed, size), ...spires, ...gel, ...chordSites(w, spires)], c = size / 2;
      sites.forEach((q, i) => {
        if ([...blocks, ...sites.filter(o => o !== q)].some(b => Math.hypot(b.x - q.x, b.y - q.y) < SEEP_GAP)) bad.push(`${size}/${seed} site ${i} too close`);
        const d = Math.hypot(q.x + 0.5 - c, q.y + 0.5 - c), r1 = q.ring + 1 < w.profile.rings ? RINGS[q.ring + 1].r0 : c;
        if (d < RINGS[q.ring].r0 + 3 || d > r1 - 3) bad.push(`${size}/${seed} site ${i} off the band`);
        for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) { const x = (q.y + j) * size + q.x + k; if (!NATURAL.includes(w.cells[x]) || w.rings[x] !== q.ring) bad.push(`${size}/${seed} site ${i} not sealed`); }
      });
    }
    check('S-91a seep: 3 Veil + 3 Deep springs a world (64 seeds × both sizes), seeded and stable, in the band, ≥ SEEP_GAP from vaults / Spires / gel / chords / each other, the 5×5 all natural rock / ore of its ring',
      !bad.length, bad.slice(0, 4).join('; '));
  }

  // A game stamps each spring open in a ROCK ring; the sites are the generated world's (chosen before the gel is carved).
  {
    const g = make('drift', 4242, 256), w = g.world, gen = new World(4242, [], 256), t = seepTaken(gen, g.spires);
    const same = JSON.stringify(g.seeps.sites.map(q => [q.x, q.y])) === JSON.stringify(seepSites(gen, t.taken, t.gel).map(q => [q.x, q.y]));
    const stamped = g.seeps.sites.every(q => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (w.cells[(q.y + j) * w.w + q.x + i] !== (i || j ? T.ROCK : T.EMPTY)) return false; return true; });
    step(g, 2);
    check('S-91a seep: a new game stamps every spring open in a ring of T.ROCK (sites as on the generated world); sealed, none wakes',
      same && stamped && g.seeps.sites.length === 6 && g.seeps.sites.every(q => q.flood.length === 0), JSON.stringify({ same, stamped }));
  }

  // The flow in a 7×7 room (sealed by a 9×9 of rock) round site 0.
  const room = (mode) => {
    const g = make(mode, 4242, 256), w = g.world, s = g.seeps.sites[0], W = w.w;
    for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) w.cells[(s.y + j) * W + s.x + i] = T.ROCK;
    w.cells[s.spring] = T.EMPTY;
    step(g, 1);
    const asleep = s.flood.length === 0;
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i || j) w.destroy(s.x + i, s.y + j);
    const len = []; for (let k = 0; k < 4; k++) { step(g, 1); len.push(s.flood.length); }
    step(g, 16);
    return { g, w, s, asleep, len };
  };
  {
    const d = room('drift'), u = room('surge'), { w, s } = d, W = w.w;
    const dist = c => Math.abs(c % W - s.x) + Math.abs(Math.floor(c / W) - s.y); // the open room: path length = Manhattan
    let order = s.flood[0] === s.spring;
    for (let k = 2; k < s.flood.length; k++) { const a = s.flood[k - 1], b = s.flood[k]; if (dist(a) > dist(b) || (dist(a) === dist(b) && a > b)) order = false; }
    const rate = d.len.every((n, k) => Math.abs(n - (1 + SEEP_RATE * (k + 1))) <= 1);
    check('S-91a seep: a sealed spring sleeps; an open neighbour wakes it; it floods SEEP_RATE cells / s up to SEEP_REACH, nearest first (ties by index); Drift = Surge',
      d.asleep && rate && s.flood.length === SEEP_REACH && order && JSON.stringify(s.flood) === JSON.stringify(u.s.flood) && s.flood.every(c => w.seep[c] === 1),
      JSON.stringify({ asleep: d.asleep, len: d.len, n: s.flood.length, order }));

    // Volume: a woven flooded cell drops out and frees its volume; the flood takes the next open cell instead.
    const k = s.flood[SEEP_REACH - 1], spare = (() => { for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const c = (s.y + j) * W + s.x + i; if (!w.seep[c]) return c; } return -1; })();
    w.cells[k] = T.WOVEN; d.g.update(1 / 60, still);
    const dropped = s.flood.length === SEEP_REACH - 1 && !w.seep[k];
    step(d.g, 1);
    check('S-91a seep: a flooded cell woven solid drops out (volume freed) and the flood takes another open cell, back to SEEP_REACH',
      dropped && s.flood.length === SEEP_REACH && !s.flood.includes(k) && spare >= 0, JSON.stringify({ dropped, n: s.flood.length }));

    // Steeped: an ore cell beside the flood yields SEEP_BONUS more; one off the flood none (the roll itself stubbed out).
    const g = d.g, n = { on: 0, off: 0 };
    g.dropYield = () => {}; const sp = g.spawnPickup.bind(g);
    const strike = (x, y, key) => { g.spawnPickup = (...a) => { n[key]++; return sp(...a); }; w.cells[y * W + x] = T.CRYSTAL; const r = w.hit(x, y, 1e6); g.onCellBroken(x, y, r.type); };
    const edge = s.flood.find(c => Math.abs(c % W - s.x) === 3); const ex = edge % W + Math.sign(edge % W - s.x), ey = Math.floor(edge / W);
    strike(ex, ey, 'on'); strike(s.x, s.y + 20, 'off');
    check('S-91a seep: steeped ore (4-adjacent to the flood) yields SEEP_BONUS more of its kind; ore off the flood none',
      n.on === SEEP_BONUS && n.off === 0, JSON.stringify(n));

    // Save round trip: the flood in order.
    const save = JSON.parse(JSON.stringify(g.toSave())), h = make('drift', 4242, 256, upgradeSave(save));
    check('S-91a seep: save / load keeps each site\'s flood in order (unwoken sites [])',
      JSON.stringify(h.seeps.sites[0].flood) === JSON.stringify(save.seeps[0]) && save.seeps[0].length === SEEP_REACH && save.seeps.slice(1).every(a => a.length === 0) && h.seeps.sites[0].flood.every(c => h.world.seep[c] === 1),
      JSON.stringify(save.seeps.map(a => a.length)));

    // Audit 250 (B-140): a flood saved while a Weave seals its spring (Weaves are never saved) loads whole; the spring
    // goes back in front on the first update (it was dropped and refilled from nothing).
    w.cells[s.spring] = T.WOVEN; g.update(1 / 60, still);
    const ws = JSON.parse(JSON.stringify(g.toSave())), wh = make('drift', 4242, 256, upgradeSave(ws)), wq = wh.seeps.sites[0], n0 = wq.flood.length;
    wh.update(1 / 60, still);
    check('S-91a seep: a flood saved with its spring woven shut loads whole; the open spring rejoins it in front (B-140)',
      ws.seeps[0][0] !== s.spring && ws.seeps[0].length === SEEP_REACH - 1 && n0 === SEEP_REACH - 1 && wq.flood[0] === wq.spring && JSON.stringify(wq.flood.slice(1)) === JSON.stringify(ws.seeps[0]),
      JSON.stringify({ saved: ws.seeps[0].length, loaded: n0, after: wq.flood.length }));
  }

  // An old-format save: a site whose 5×5 was explored is skipped (its cells as generated); the rest stamped and unwoken.
  {
    const g = make('drift', 4242, 256), w = g.world, s = g.seeps.sites[2], save = JSON.parse(JSON.stringify(g.toSave()));
    delete save.seepSkip; delete save.seeps; save.v = STEPS.findIndex(f => String(f).includes('seepSkip')) + 1;
    const ex = new Uint8Array(w.w * w.h); ex[(s.y + 2) * w.w + s.x] = 1;
    save.explored = Buffer.from(Array.from({ length: Math.ceil(ex.length / 8) }, (_, i) => { let v = 0; for (let k = 0; k < 8; k++) if (ex[i * 8 + k]) v |= 1 << k; return v; })).toString('base64');
    const up = upgradeSave(save), h = make('drift', 4242, 256, up), gen = new World(4242, h.vaultSkip, 256), hs = h.seeps.sites[2];
    let asGen = true; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const c = (hs.y + j) * w.w + hs.x + i; if (h.world.cells[c] !== gen.cells[c]) asGen = false; }
    const others = h.seeps.sites.filter((q, i) => i !== 2).every(q => q.on && h.world.cells[q.spring] === T.EMPTY && q.flood.length === 0);
    check('S-91a seep: an old-format save skips a spring it has already looked at (seepSkip, D-296), cells as generated; the rest stamped, unwoken',
      JSON.stringify(up.seepSkip) === '[2]' && JSON.stringify(up.seeps) === '[]' && !hs.on && asGen && others && JSON.stringify(h.toSave().seepSkip) === '[2]',
      JSON.stringify({ skip: up.seepSkip, on: hs.on, asGen, others }));
  }

  // S-91c (D-299 / D-301): the Seep gate, on a spare core (gates.cjs). 32 seeds × 20 min a mode, the mid build, hunters on.
  {
    const out = await require('./gates.cjs').run('seeprun.mjs'), line = k => out.split('\n').find(l => l.startsWith(k)) || '';
    const band = line('mid band:'), rows = ['mid drift:', 'mid surge:'].map(line);
    check('S-91c Seep gate: Surge / Drift steeped worth/min in 0.8–1.25 (90 % interval meets it), springs woken and steeped in both modes, share in 3–10 % (seeprun.mjs, 32 seeds × 20 min)',
      /gate: seep PASS \(S-91c, 32 seeds × 20 min/.test(out) && /\(0\.8–1\.25\) ok; springs found and steeped in both modes ok; share [\d.]+–[\d.]+ % \(expect 3–10 %\) ok$/.test(band) && rows.every(r => /share [\d.]+ %, springs seen \d+ woken [1-9]\d*/.test(r)),
      band.slice(0, 260));
  }
}

module.exports = { nodeChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browser: false });

// S-89a Chords (M23, D-286, chord.js). smoke.cjs calls nodeChecks. Sites are seeded and stable, 3–4 chord cells a site,
// none touching, each generated ROCK / DENSE, never on gel, ≥ CHORD_GAP from vaults / Spires / gel centres / each other, in
// the Veil and Deep bands; 64 seeds × both sizes fit ≥ 5 a ring. Cell hp = CHORD_HP × ring hpMul. Breaking every cell
// within the window pays once, CHORD_PAY a cell in the ring's ore (also when the last two break in one frame); a lapse
// turns the rest to ROCK and pays nothing; a mode switch keeps the window; untouched cells heal; save / load keeps the
// states, a mid-window save loads silenced; an old save skips a seen site; Echo / Burrower ignore chords; colours; the S-89c gate (chordrun.mjs).
// Usage: node tests/chord.cjs
const fs = require('fs');
const path = require('path');
const quiet = new Proxy({}, { get: () => () => {} });

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { World, vaultSites } = await import('../src/world.js');
  const { chooseSpires, SPIRE_HALF } = await import('../src/spire.js');
  const { gelSites } = await import('../src/gel.js');
  const { chordSites, CHORD_MAX } = await import('../src/chord.js');
  const { upgradeSave, STEPS } = await import('../src/save.js');
  const { T, RINGS, ORE_KIND, SPIRE_LANE, CHORD_HP, CHORD_GAP, CHORD_COUNT, CHORD_WINDOW_S, CHORD_PAY, ORE_WORTH } = await import('../src/config.js');
  const make = (mode = 'drift', seed = 4242, size, save) => new Game({ seed, mode, audio: quiet, ...(size ? { size } : {}), ...(save ? { save } : {}) });
  const still = { move: { x: 0, y: 0 }, fire: false, aim: null };
  const step = (g, s) => { for (let t = 0; t < s - 1e-9; t += 1 / 60) { g.update(1 / 60, still); g.events.length = 0; } };
  const xy = (w, c) => [c % w.w, Math.floor(c / w.w)];
  const strike = (g, c) => { const [x, y] = xy(g.world, c), r = g.world.hit(x, y, 1e6); if (r && r.broken) g.onCellBroken(x, y, r.type); };
  const counted = g => { const n = {}; const sp = g.spawnPickup.bind(g); g.spawnPickup = (x, y, k, f) => { n[k] = (n[k] || 0) + 1; return sp(x, y, k, f); }; return n; };
  const quietGame = (...a) => { const g = make(...a); g.god = true; g.hunters.length = 0; g.hunt.off = true; return g; };

  // Sites over 64 seeds × both sizes (the world as generated + the seed's Spires).
  {
    const bad = [], low = { veil: 99, deep: 99 }, lane = { sites: 0, touched: 0, whole: 0 }, supply = { max: 0, sum: 0, n: 0 };
    for (const size of [160, 256]) for (let s = 1; s <= 64; s++) {
      const seed = s * 7919, w = new World(seed, [], size), spires = chooseSpires(seed, null, null, size), sites = chordSites(w, spires);
      if (s <= 4 && JSON.stringify(chordSites(new World(seed, [], size), spires)) !== JSON.stringify(sites)) bad.push(`${size}/${seed} not stable`);
      const gel = gelSites(seed, size, spires), gelCells = new Set(gel.flatMap(q => q.cells)), blocks = [...vaultSites(seed, size), ...spires, ...gel];
      for (const k of Object.keys(CHORD_COUNT)) low[k] = Math.min(low[k], sites.filter(q => q.key === k).length);
      const lanes = new Set(); // audit 239 (D-289): every cell a Wake lane could clear (wake.js clearLanes, before its stops)
      for (const p of spires) for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) for (let k = 1; k <= SPIRE_LANE.len; k++) for (let o = -SPIRE_LANE.half; o <= SPIRE_LANE.half; o++)
        lanes.add((p.y + dy * (SPIRE_HALF + k) + (dy ? 0 : o)) * size + p.x + dx * (SPIRE_HALF + k) + (dx ? 0 : o));
      const worth = sites.reduce((a, q) => a + Object.entries(CHORD_PAY[q.key]).reduce((b, [k, n]) => b + n * ORE_WORTH[k], 0) * q.cells.length, 0);
      supply.max = Math.max(supply.max, worth); supply.sum += worth; supply.n++; // audit 244 (D-295): a world's whole chord pay
      for (const q of sites) { const n = q.cells.filter(c => lanes.has(c)).length; lane.sites++; if (n) lane.touched++; if (n === q.cells.length) lane.whole++; }
      sites.forEach((q, i) => {
        if (q.cells.length < 3 || q.cells.length > 4) bad.push(`${size}/${seed} site ${i} ${q.cells.length} cells`);
        if ([...blocks, ...sites.filter(o => o !== q)].some(b => Math.hypot(b.x - q.x, b.y - q.y) < CHORD_GAP)) bad.push(`${size}/${seed} site ${i} too close`);
        q.cells.forEach((c, a) => {
          const [x, y] = xy(w, c);
          if (Math.max(Math.abs(x - q.x), Math.abs(y - q.y)) !== 2) bad.push(`${size}/${seed} site ${i} off the ring`);
          if (w.cells[c] !== T.ROCK && w.cells[c] !== T.DENSE) bad.push(`${size}/${seed} site ${i} on type ${w.cells[c]}`);
          if (gelCells.has(c) || w.rings[c] !== q.ring) bad.push(`${size}/${seed} site ${i} gel or ring`);
          if (q.cells.some((o, b) => b !== a && Math.max(Math.abs(o % w.w - x), Math.abs(Math.floor(o / w.w) - y)) < 2)) bad.push(`${size}/${seed} site ${i} cells touch`);
        });
      });
    }
    check('S-89a chord: sites seeded and stable; 3–4 cells on the distance-2 ring, none touching, each generated ROCK / DENSE, never gel, in the site\'s ring; ≥ 8 from vaults / Spires / gel / each other; 64 seeds × both sizes fit ≥ 5 a ring',
      !bad.length && low.veil >= 5 && low.deep >= 5, `fewest ${JSON.stringify(low)}; ${bad.slice(0, 4).join('; ')}`);
    // Audit 239 (D-289): D-288 lets a Wake lane spend a chord (a lane break opens its window); that stays rare: ≤ 5 % of
    // sites touched by a lane, ≤ 1 % wholly inside one (a lane resolving a chord pays it free).
    check('Audit 239 chord: Wake lanes touch ≤ 5 % of chord sites and hold ≤ 1 % whole (64 seeds × both sizes; D-288 / D-289)',
      lane.touched <= 0.05 * lane.sites && lane.whole <= 0.01 * lane.sites, JSON.stringify(lane));
    // Audit 244 (D-295): chords are a find, not a farm: 12 one-shot sites, so a world's whole chord pay is bounded (max 345,
    // mean 307 worth at v1.18.184; chordrun's mid-build bot banks ~950–1040 worth in 20 min and resolves ~30 % of it there).
    check('Audit 244 chord: a world\'s whole chord pay ≤ 360 worth (64 seeds × both sizes; D-295)',
      supply.max <= 360, `max ${supply.max}, mean ${(supply.sum / supply.n).toFixed(1)}`);
  }

  // A live game: cells stamped, hp as rock × ring, no ore kind (the Echo's Mine), not dug by the Burrower.
  {
    const g = make(), w = g.world, s = g.chords.sites, burrow = fs.readFileSync(path.join(__dirname, '..', 'src', 'burrower.js'), 'utf8');
    const stamped = s.every(q => q.on && q.state === 0 && q.cells.every(c => w.cells[c] === T.CHORD));
    const hp = s.every(q => q.cells.every(c => Math.abs(w.hpAt(...xy(w, c), T.CHORD) - CHORD_HP * RINGS[q.ring].hpMul) < 1e-9));
    const dig = (burrow.match(/const DIG = new Set\(\[([^\]]*)\]\)/) || [])[1] || 'CHORD';
    check('S-89a chord: a new game stamps every site live as T.CHORD (hp CHORD_HP × the ring\'s hpMul); not an ore kind (Echo Mine), not in the Burrower\'s DIG; saves chordSkip [] and a 0 a site',
      s.length === CHORD_MAX && stamped && hp && !(T.CHORD in ORE_KIND) && !dig.includes('CHORD') && JSON.stringify(g.toSave().chordSkip) === '[]' && g.toSave().chords.every(v => v === 0), JSON.stringify({ n: s.length, stamped, hp, dig }));
  }

  // Resolve: in order, 1 s apart (inside 4 s), with a mode switch mid-window; then one Deep site whose last two break in one frame.
  {
    const g = quietGame(), w = g.world, n = counted(g), v = g.chords.sites.find(q => q.key === 'veil'), d = g.chords.sites.find(q => q.key === 'deep');
    let toast = '';
    const note = g.notify.bind(g); g.notify = k => { if (k === 'chord') toast = g.chords.toast; note(k); };
    v.cells.forEach((c, i) => { if (i === 1) g.setMode('surge'); strike(g, c); if (i < v.cells.length - 1) step(g, 1); });
    const veilPay = { ...n }, veilState = v.state, veilToast = toast;
    strike(g, d.cells[0]); step(g, 0.5);
    for (const c of d.cells.slice(1)) { const [x, y] = xy(w, c), r = w.hit(x, y, 1e6); g.onCellBroken(x, y, r.type); }
    step(g, 5);
    const want = k => Object.values(CHORD_PAY[k])[0];
    const ok = veilState === 1 && veilPay.shard === want('veil') * v.cells.length && !veilPay.prism && d.state === 1 && n.prism === want('deep') * d.cells.length && n.shard === veilPay.shard && /^Chord resolved \+\d+ /.test(veilToast);
    check('S-89a chord: every cell broken inside 4 s (a mode switch mid-window) resolves and pays once — 6 ◆ a Veil cell, 3 ▲ a Deep cell — also when the last two break in one frame; toast "Chord resolved +n"',
      ok, JSON.stringify({ veilState, veilPay, dState: d.state, n, veilToast }));
  }

  // Silence: one cell broken, the window lapses → the rest are ROCK, nothing paid; they mine as rock after.
  {
    const g = quietGame(), w = g.world, n = counted(g), q = g.chords.sites[2];
    let toast = '';
    const note = g.notify.bind(g); g.notify = k => { if (k === 'chord') toast = g.chords.toast; note(k); };
    strike(g, q.cells[0]); step(g, CHORD_WINDOW_S - 0.2);
    const still4 = q.state === 0 && q.cells.slice(1).every(c => w.cells[c] === T.CHORD);
    step(g, 0.4);
    const rock = q.cells.slice(1).every(c => w.cells[c] === T.ROCK);
    strike(g, q.cells[1]); step(g, 0.1);
    check('S-89a chord: a lapsed window silences the chord — standing cells turn to ROCK, toast "The chord fell silent", nothing paid (also not after breaking them)',
      still4 && q.state === 2 && rock && !Object.keys(n).length && toast === 'The chord fell silent', JSON.stringify({ still4, state: q.state, rock, n, toast }));
  }

  // Heal: a pre-crack (90 %) left alone for 1 s starts healing and is gone well inside 2.2 s; a cell hit every frame keeps its damage.
  {
    const g = quietGame(), w = g.world, q = g.chords.sites[0], [x, y] = xy(w, q.cells[0]), hp = w.hpAt(x, y, T.CHORD);
    w.hit(x, y, hp * 0.9); step(g, 0.9);
    const held = w.damage[q.cells[0]];
    step(g, 1.3);
    const healed = w.damage[q.cells[0]];
    const [x2, y2] = xy(w, q.cells[1]);
    for (let t = 0; t < 90; t++) { w.hit(x2, y2, hp * 0.005); g.update(1 / 60, still); }
    check('S-89a chord: an untouched cell holds its crack 1 s, then heals to 0 (CHORD_HEAL); a cell under the beam keeps building',
      Math.abs(held - hp * 0.9) < 1e-6 && healed === 0 && w.damage[q.cells[1]] > hp * 0.4 && q.state === 0, JSON.stringify({ held, healed, hot: w.damage[q.cells[1]] / hp }));
  }

  // Save / load: resolved, silenced and mid-window sites.
  {
    const g = quietGame(), w = g.world, [a, b, c] = g.chords.sites;
    a.cells.forEach(x => strike(g, x)); strike(g, b.cells[0]); step(g, CHORD_WINDOW_S + 0.2); strike(g, c.cells[0]); step(g, 0.5);
    const save = JSON.parse(JSON.stringify(g.toSave())), h = make('drift', 4242, undefined, upgradeSave(save)), hw = h.world, [A, B, C] = h.chords.sites;
    const ok = save.chords.slice(0, 3).join() === '1,2,2' && A.state === 1 && B.state === 2 && C.state === 2 && A.cells.every(x => hw.cells[x] === T.EMPTY)
      && B.cells.slice(1).every(x => hw.cells[x] === T.ROCK) && hw.cells[B.cells[0]] === T.EMPTY && C.cells.slice(1).every(x => hw.cells[x] === T.ROCK)
      && h.chords.sites.slice(3).every(q => q.state === 0 && q.cells.every(x => hw.cells[x] === T.CHORD));
    check('S-89a chord: save / load keeps resolved (open) and silenced (ROCK) chords; a save mid-window loads that chord silenced (no free retry); the rest stay live',
      ok, JSON.stringify({ saved: save.chords, states: h.chords.sites.map(q => q.state).join('') }));
  }

  // An old-format save: a site whose footprint was explored is skipped (its cells as generated); others live.
  {
    const g = make('drift', 4242, 256), w = g.world, s = g.chords.sites[3], save = JSON.parse(JSON.stringify(g.toSave()));
    delete save.chordSkip; delete save.chords; save.v = STEPS.findIndex(f => String(f).includes('chordSkip')) + 1; // the format before chords (B-114's way)
    const ex = new Uint8Array(w.w * w.h); ex[(s.y + 1) * w.w + s.x] = 1;
    save.explored = Buffer.from(Array.from({ length: Math.ceil(ex.length / 8) }, (_, i) => { let v = 0; for (let k = 0; k < 8; k++) if (ex[i * 8 + k]) v |= 1 << k; return v; })).toString('base64');
    const up = upgradeSave(save), h = make('drift', 4242, 256, up), gen = new World(4242, h.vaultSkip, 256);
    const skipped = h.chords.sites[3], asGen = skipped.cells.every(c => h.world.cells[c] === gen.cells[c]);
    const others = h.chords.sites.filter((q, i) => i !== 3).every(q => q.on && q.cells.every(c => h.world.cells[c] === T.CHORD));
    check('S-89a chord: an old-format save skips a chord site it has already looked at (chordSkip, D-023): its cells stay as generated; every other site is live',
      JSON.stringify(up.chordSkip) === '[3]' && !skipped.on && asGen && others && JSON.stringify(h.toSave().chordSkip) === '[3]', JSON.stringify({ skip: up.chordSkip, on: skipped.on, asGen, others }));
  }

  // Colours: the chord's lime is read by colours.cjs against the ring edges (colour) and the ores (its bars).
  {
    const r = require('./colours.cjs').run(), row = r.find(x => /chord/.test(x.name));
    check('S-89a chord: colours.cjs reads the chord\'s lime against the 10 ring edges and the 5 ores', !!row && row.ok, row ? row.detail : 'no chord row');
  }

  // S-89c (D-291): the Chord gate, on a spare core (gates.cjs). Solvable for every site of 64 seeds × both sizes (strike
  // ≤ 80 % of the window at L0 Veil / L2 Deep, every cell in L0 reach); fair: resolved / struck Surge ÷ Drift in 0.8–1.25.
  {
    const out = await require('./gates.cjs').run('chordrun.mjs'), line = k => out.split('\n').find(l => l.startsWith(k)) || '';
    const rows = ['mid drift:', 'mid surge:'].map(line);
    check('S-89c Chord gate: every site solvable (64 seeds × both sizes), resolved / struck Surge ÷ Drift in 0.8–1.25 with its 90 % interval meeting it, chords struck in both modes (chordrun.mjs, 32 seeds × 20 min)',
      /gate: chord PASS \(S-89c, 32 seeds × 20 min/.test(out) && /^solvable: 1536 sites, .* ok$/.test(line('solvable:')) && / \(0\.8–1\.25\) ok; /.test(line('mid band:')) &&
        rows.every(r => /struck ([1-9]\d+), resolved [1-9]\d* /.test(r)), [line('solvable:'), line('mid band:')].join(' | ').slice(0, 300));
  }
}

// Browser: at a Veil chord's carved centre (390×844) the cells draw lime with their bars on screen, the minimap paints a
// seen chord cell lime, and breaking them all toasts the pay.
async function browserChecks(browser, url, check, errors, shot) {
  const { newWorld } = require('./pinworld.cjs');
  const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
  pg.on('pageerror', e => errors.push('chord: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.removeItem('lumencore.save.v1'); } catch {} });
  await pg.reload(); await pg.waitForTimeout(200);
  await newWorld(pg); await pg.waitForTimeout(300);
  const c = await pg.evaluate(() => {
    const L = window.__lumen, g = L.game, w = g.world, s = g.chords.sites.find(q => q.key === 'veil');
    L.dev.teleport(Math.round(Math.hypot(s.x + 0.5 - w.cx, s.y + 0.5 - w.cy)), Math.atan2(s.y + 0.5 - w.cy, s.x + 0.5 - w.cx));
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (w.get(s.x + i, s.y + j) !== 0) w.destroy(s.x + i, s.y + j);
    g.player.x = (s.x + 0.5) * 32; g.player.y = (s.y + 0.5) * 32; g.player.vx = g.player.vy = 0; g.god = true; g.hunt.off = true; g.hunters.length = 0;
    return s.cells[0];
  });
  await pg.waitForTimeout(900);
  const before = await pg.evaluate(cell => {
    const L = window.__lumen, r = L.renderer, d = r.miniData.data, o = cell * 4;
    return { px: [d[o], d[o + 1], d[o + 2]], explored: L.game.world.explored[cell] };
  }, c);
  if (shot) await pg.screenshot({ path: shot });
  const toast = await pg.evaluate(async () => {
    const g = window.__lumen.game, w = g.world, s = g.chords.sites.find(q => q.key === 'veil');
    for (const cell of s.cells) { const x = cell % w.w, y = Math.floor(cell / w.w), res = w.hit(x, y, 1e6); g.onCellBroken(x, y, res.type); }
    const seen = [];
    for (let t = 0; t < 40 && !seen.some(m => /Chord/.test(m)); t++) { await new Promise(r => setTimeout(r, 100)); seen.push(document.getElementById('toast').textContent); }
    return [...new Set(seen)].join(' | '); // a toast already up holds its time first (main.js toast queue)
  });
  check('S-89a chord: at a Veil chord (390×844) the minimap paints a seen chord cell lime; breaking every cell toasts "Chord resolved +n ◆"',
    before.explored === 1 && before.px[1] > 200 && before.px[0] > 150 && before.px[2] < 140 && /Chord resolved \+\d+ ◆/.test(toast), JSON.stringify({ before, toast }));
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: process.argv.includes('--browser') || !!process.env.CHORD_SHOT, shot: process.env.CHORD_SHOT });

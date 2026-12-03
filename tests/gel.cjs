// S-87a Gel pockets (D-270, gel.js). smoke.cjs calls nodeChecks + browserChecks. Node: sites are the seed's, ≥ GEL_GAP
// apart and from vaults / Spires, centred in the Deep, 4 a world; blobs 40–120 Deep cells, open, marked in world.gel; the
// same intent crosses 6 gel cells in ≥ 1.6× the open time while the target velocity stays intent × thrust; cling falls to
// 0 over 2.5 s; beam range (and the beam's reach) × 0.6 inside, back after; Drift = Surge; a respawn clears cling, a mode
// switch keeps it; pickups in gel move at half; a new world saves gelSkip []; an old-format save with an explored site
// loads with that site skipped and its cells as generated. Browser: a 390×844 frame in a pocket (glints ≤ 12 at High,
// none at Low; S-87b beads drawn at both), the minimap's gel colour, the map legend's Gel row. Usage: node tests/gel.cjs   (GEL_SHOT=path.png)
const { newWorld } = require('./pinworld.cjs');
const quiet = new Proxy({}, { get: () => () => {} });

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { clearBolides } = await import('../src/bolide.js');
  const { World, vaultSites, packBits } = await import('../src/world.js');
  const { gelSites, clearGel, noteGel, beadCount, updateGel } = await import('../src/gel.js');
  const { upgradeSave, STEPS } = await import('../src/save.js');
  const { CELL, T, GEL_GAP, GEL_COUNT, GEL_CLING_S, PICKUP_SETTLE_S, GEL_BEADS, GEL_REGROW_S } = await import('../src/config.js');
  const make = (mode = 'drift', seed = 4242, size) => new Game({ seed, mode, audio: quiet, ...(size ? { size } : {}) });
  const step = (g, s, intent) => { for (let t = 0; t < s - 1e-9; t += 1 / 60) { g.update(1 / 60, intent); g.events.length = 0; } };
  const still = { move: { x: 0, y: 0 }, fire: false, aim: null };

  // Sites and blobs over 8 seeds × both sizes.
  {
    let bad = [], n = 0, mn = 1e9, mx = 0;
    for (const size of [160, 256]) for (let s = 1; s <= 8; s++) {
      const seed = s * 7919, g = make('drift', seed, size), w = g.world, sites = g.gel.sites, again = gelSites(seed, size, g.spires);
      if (sites.length !== GEL_COUNT) bad.push(`${size}/${seed} count ${sites.length}`);
      if (JSON.stringify(again) !== JSON.stringify(sites.map(({ on, spots, ...q }) => q))) bad.push(`${size}/${seed} not seed-only`);
      const blocks = [...vaultSites(seed, size), ...g.spires];
      sites.forEach((q, i) => {
        n++; mn = Math.min(mn, q.cells.length); mx = Math.max(mx, q.cells.length);
        if (w.ring(q.x, q.y) !== 2) bad.push(`site ${i} ring ${w.ring(q.x, q.y)}`);
        if ([...blocks, ...sites.filter(o => o !== q)].some(b => Math.hypot(b.x - q.x, b.y - q.y) < GEL_GAP)) bad.push(`site ${i} too close`);
        if (q.cells.length < 40 || q.cells.length > 120) bad.push(`site ${i} ${q.cells.length} cells`);
        if (q.cells.some(c => w.rings[c] !== 2 || w.cells[c] !== T.EMPTY || w.gel[c] !== i + 1)) bad.push(`site ${i} cell not open Deep gel`);
      });
    }
    check('S-87a gel: 4 seeded sites a world (both sizes, 8 seeds), centred in the Deep, ≥ 12 cells from vaults / Spires / each other; blobs 40–120 open Deep cells marked in world.gel',
      !bad.length, `${n} pockets, ${mn}–${mx} cells; ${bad.slice(0, 4).join('; ')}`);
  }

  // A lane east of the Nexus in the Veil (no pocket reaches it): 3 rows, 24 cells; `gel` marks cells [8, 14).
  const lane = (mode, gel) => {
    const g = make(mode), w = g.world, y0 = Math.floor(w.cy), x0 = Math.floor(w.cx) + 22; clearBolides(g); // S-92a: before the carve; a Veil bolide by the lane would tow (thrust × drag)
    for (let y = y0 - 1; y <= y0 + 1; y++) for (let x = x0; x < x0 + 24; x++) { const c = y * w.w + x; w.cells[c] = T.EMPTY; w.gel[c] = gel && x >= x0 + 8 && x < x0 + 14 ? 1 : 0; }
    g.god = true; g.pickups.length = 0; g.hunters.length = 0; g.hunt.off = true;
    const p = g.player; p.x = (x0 + 8) * CELL + 1; p.y = (y0 + 0.5) * CELL; p.vx = p.vy = 0;
    return { g, p, x0, y0, w };
  };
  const cross = (mode, gel) => {
    const { g, p, x0 } = lane(mode, gel), go = { move: { x: 1, y: 0 }, fire: false, aim: null }, end = (x0 + 14) * CELL;
    let t = 0, target = true;
    while (p.x < end && t < 10) { g.update(1 / 60, go); g.events.length = 0; t += 1 / 60; if (p.targetVx !== g.stat('thrust') || p.targetVy !== 0) target = false; }
    return { t, target, x: p.x, y: p.y };
  };
  {
    const open = cross('drift', false), gel = cross('drift', true), surge = cross('surge', true);
    check('S-87a gel: the same intent crosses 6 gel cells in ≥ 1.6× the open time; the target velocity stays intent × thrust (pillar 5); Drift = Surge',
      gel.t >= 1.6 * open.t && gel.target && open.target && surge.t === gel.t && surge.x === gel.x && surge.y === gel.y,
      `open ${open.t.toFixed(2)} s, gel ${gel.t.toFixed(2)} s (${(gel.t / open.t).toFixed(2)}×), surge ${surge.t.toFixed(2)} s, target kept ${gel.target}`);
  }
  // Cling: 1 in gel, half after 1.25 s out, 0 after 2.5 s; beam range × 0.6 inside and back after (the ray's reach too).
  {
    const { g, p, x0, y0 } = lane('drift', true), fire = { move: { x: 0, y: 0 }, fire: true, aim: { x: 1, y: 0 } }, R = g.stat('range');
    p.x = (x0 + 9.5) * CELL; p.angle = 0;
    step(g, 0.5, fire);
    const inCling = g.gel.cling, inRange = g.beamRange(), inReach = g.beam.ex - p.x;
    p.x = (x0 + 2.5) * CELL;
    step(g, GEL_CLING_S / 2, still); const half = g.gel.cling;
    step(g, GEL_CLING_S / 2 + 1 / 60, still); const out = g.gel.cling;
    step(g, 0.2, fire);
    const outRange = g.beamRange(), outReach = g.beam.ex - p.x;
    check('S-87a gel: cling 1 in gel, ~0.5 after 1.25 s out, 0 after 2.5 s; beam range × 0.6 inside (the ray reaches 0.4 × range less) and back after',
      inCling === 1 && Math.abs(half - 0.5) < 0.02 && out === 0 && Math.abs(inRange - 0.6 * R) < 1e-9 && outRange === R && Math.abs(outReach - inReach - 0.4 * R) < 2,
      `cling ${inCling} / ${half.toFixed(3)} / ${out}; range ${inRange.toFixed(1)} → ${outRange} (stat ${R}); reach ${inReach.toFixed(1)} → ${outReach.toFixed(1)}; y0 ${y0}`);
  }
  // Core light × 0.6; a mode switch keeps cling, a respawn clears it; pickups in gel move at half.
  {
    const { g, p, x0, y0 } = lane('surge', true);
    p.x = (x0 + 10.5) * CELL; step(g, 0.1, still);
    const light = g.coreLight(); g.setMode('drift'); const kept = g.gel.cling; g.destabilize(); const cleared = g.gel.cling;
    const drift = gelIn => { const h = lane('drift', true); h.p.x = (h.x0 + 20.5) * CELL; const q = { x: (h.x0 + (gelIn ? 9 : 16)) * CELL, y: (h.y0 + 0.5) * CELL, vx: 40, vy: 0, kind: 'shard', age: PICKUP_SETTLE_S + 1, r: 4 };
      h.g.pickups.push(q); h.g.update(1 / 60, still); return q.x - (h.x0 + (gelIn ? 9 : 16)) * CELL; };
    const slow = drift(true), fast = drift(false);
    check('S-87a gel: core light × 0.6 in gel; a mode switch keeps cling, a respawn clears it; a pickup in gel moves at half',
      Math.abs(light - 0.6 * 260) < 1e-9 && kept === 1 && cleared === 0 && Math.abs(slow / fast - 0.5) < 0.01, `light ${light}, kept ${kept}, cleared ${cleared}, pickup step ${slow.toFixed(3)} vs ${fast.toFixed(3)}; y0 ${y0}`);
  }
  // B-133 (audit 224): the legend noted only a pocket's first seen cell, so a map window over its lower half had no Gel row.
  {
    const g = make('drift', 4242, 256), w = g.world, q = g.gel.sites[0], cut = (q.y + 1) * CELL, got = [];
    for (const c of q.cells) w.explored[c] = 1;
    noteGel(g, (k, x, y) => { if (y >= cut) got.push(k); }); // a window whose top edge crosses the pocket
    check('S-87a gel legend: a map window over only the lower half of a seen pocket still lists Gel (B-133)', got.includes('gel'), `noted ${got.length}`);
  }
  // Tools: clearGel puts every pocket back to generated terrain (runBot's default, D-271), so older bot gates keep their numbers.
  {
    const g = make('drift', 4242, 256), gen = new World(4242, g.vaultSkip, 256), cells = g.gel.sites.flatMap(q => q.cells);
    const carved = cells.some(c => g.world.cells[c] !== gen.cells[c]); clearGel(g);
    check('S-87a gel: clearGel (tools) restores every pocket cell as generated and drops the overlay',
      carved && cells.every(c => g.world.cells[c] === gen.cells[c] && !g.world.gel[c]) && g.gel.sites.every(q => !q.on), `carved before ${carved}`);
  }
  // S-87b beads: a touch takes 1 ▲ (Drift = Surge); full cargo leaves it; 120 s of play regrows one, a long gap does not;
  // a save / load keeps counts and timers; an old save loads full.
  {
    const at = (g, id, k) => { const w = g.world, c = g.gel.sites[id].spots[k]; g.player.x = (c % w.w + 0.5) * CELL; g.player.y = (Math.floor(c / w.w) + 0.5) * CELL; };
    const take = mode => { const g = make(mode, 4242, 256); g.god = true; g.hunt.off = true; const home = [g.player.x, g.player.y];
      at(g, 0, 0); g.update(1 / 60, still); g.events.length = 0; return { g, home, prism: g.cargo.prism, n: beadCount(g, 0) }; };
    const d = take('drift'), su = take('surge'), g = d.g, spots = g.gel.sites.map(q => q.spots.length);
    for (const k of Object.keys(g.cargo)) g.cargo[k] = 0;
    g.cargo.shard = g.stat('cargo'); at(g, 0, 1); g.update(1 / 60, still); const fullLeft = beadCount(g, 0), fullPrism = g.cargo.prism;
    g.cargo.shard = 0; g.player.x = d.home[0]; g.player.y = d.home[1];
    updateGel(g, 600); const gap = beadCount(g, 0);
    step(g, GEL_REGROW_S - 1, still); const before = beadCount(g, 0);
    step(g, 1.2, still); const after = beadCount(g, 0);
    at(g, 0, 2); g.update(1 / 60, still); at(g, 1, 0); g.update(1 / 60, still); g.player.x = d.home[0]; g.player.y = d.home[1];
    step(g, 30, still);
    const sv = JSON.parse(JSON.stringify(g.toSave())), back = new Game({ seed: 4242, mode: 'drift', audio: quiet, save: upgradeSave(JSON.parse(JSON.stringify(sv))) });
    const old = JSON.parse(JSON.stringify(sv)); delete old.gel; old.v = STEPS.findIndex(f => String(f).includes('GEL_BEADS')) + 1;
    const fresh = new Game({ seed: 4242, mode: 'drift', audio: quiet, save: upgradeSave(old) });
    const kept = [0, 1].every(i => beadCount(back, i) === beadCount(g, i) && Math.abs(back.gel.beads[i][1] - g.gel.beads[i][1]) < 0.02);
    check('S-87b beads: 6 a pocket; a touch takes 1 ▲ into cargo (Drift = Surge); full cargo leaves it; 120 s of play regrows one, a 600 s gap grows none; a save keeps counts and timers; an old save loads full',
      spots.every(n => n === GEL_BEADS) && d.prism === 1 && d.n === GEL_BEADS - 1 && su.prism === 1 && su.n === d.n && fullLeft === GEL_BEADS - 1 && fullPrism === 0
        && gap === GEL_BEADS - 1 && before === GEL_BEADS - 1 && after === GEL_BEADS && kept && beadCount(back, 0) === GEL_BEADS - 1 && beadCount(back, 1) === GEL_BEADS - 1
        && back.gel.beads[0][1] > 29 && fresh.gel.sites.every((q, i) => beadCount(fresh, i) === GEL_BEADS),
      JSON.stringify({ spots, prism: d.prism, n: d.n, surge: su.n, fullLeft, fullPrism, gap, before, after, kept, saved: sv.gel }));
  }
  // Saves: a new world saves gelSkip [] and keeps it; an old-format save with site 0 explored skips it, cells as generated.
  {
    const g = make('drift', 4242, 256), s = JSON.parse(JSON.stringify(g.toSave())), gen = new World(s.seed, s.vaultSkip, 256);
    const solid = q => q.cells.filter(c => gen.cells[c] !== T.EMPTY).length, k = g.gel.sites.reduce((m, q, i) => solid(q) > solid(g.gel.sites[m]) ? i : m, 0), site = g.gel.sites[k];
    const round = new Game({ seed: s.seed, mode: 'drift', audio: quiet, save: upgradeSave(JSON.parse(JSON.stringify(s))) });
    const old = JSON.parse(JSON.stringify(s)); delete old.gelSkip; old.v = STEPS.findIndex(f => String(f).includes('gelSkip')) + 1; // the format before gelSkip (B-114's way)
    const ex = new Uint8Array(256 * 256); ex[site.cells[0]] = 1; old.explored = packBits(ex);
    const up = upgradeSave(old), h = new Game({ seed: s.seed, mode: 'drift', audio: quiet, save: up });
    const same = site.cells.every(c => h.world.cells[c] === gen.cells[c] && !h.world.gel[c]), rock = solid(site);
    const others = h.gel.sites.every((q, i) => i === k || (q.on && q.cells.every(c => h.world.gel[c] === i + 1)));
    check('S-87a gel save: a new world saves gelSkip [] (kept by a reload); an old-format save with a pocket explored loads with it skipped and its cells as generated, the rest carved',
      Array.isArray(s.gelSkip) && !s.gelSkip.length && round.gelSkip.length === 0 && JSON.stringify(up.gelSkip) === `[${k}]` && !h.gel.sites[k].on && same && rock > 0 && others,
      `new ${JSON.stringify(s.gelSkip)}, upgraded ${JSON.stringify(up.gelSkip)}, site ${k} as generated ${same} (${rock} solid cells), others carved ${others}`);
  }
}

async function browserChecks(browser, url, check, errors, shot) {
  const frame = async graphics => {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
    pg.on('pageerror', e => errors.push('gel: ' + e.message));
    await pg.goto(url); await pg.waitForTimeout(200);
    await pg.evaluate(gr => { try { localStorage.removeItem('lumencore.save.v1'); localStorage.setItem('lumencore.settings.v1', JSON.stringify({ graphics: gr })); } catch {} }, graphics);
    await pg.reload(); await pg.waitForTimeout(200);
    await newWorld(pg); await pg.waitForTimeout(200);
    const mini = await pg.evaluate(() => {
      const L = window.__lumen, g = L.game, w = g.world, s = g.gel.sites[0];
      L.dev.teleport(Math.round(Math.hypot(s.x + 0.5 - w.cx, s.y + 0.5 - w.cy)), Math.atan2(s.y + 0.5 - w.cy, s.x + 0.5 - w.cx));
      g.player.x = (s.x + 0.5) * 32; g.player.y = (s.y + 0.5) * 32; g.pickups.length = 0; g.god = true;
      return s.cells[Math.floor(s.cells.length / 2)];
    });
    await pg.waitForTimeout(900);
    const out = await pg.evaluate(c => {
      const L = window.__lumen, r = L.renderer, d = r.miniData.data, o = c * 4, g = L.game;
      L.mapView.close(); L.mapView.show(); const legend = [...document.querySelectorAll('.maplegend .lg')].map(e => e.dataset.kind); L.mapView.close();
      return { glints: r.gelGlints, beads: r.gelBeads, cling: g.gel.cling, px: [d[o], d[o + 1], d[o + 2]], explored: g.world.explored[c], legend };
    }, mini);
    if (shot && graphics === 'high') await pg.screenshot({ path: shot });
    await pg.close();
    return out;
  };
  const hi = await frame('high'), lo = await frame('low');
  check('S-87a gel: in a pocket at 390×844 the core clings; 1–12 glints at High, none at Low; beads drawn at both; the minimap paints seen gel jade; the map legend lists Gel',
    hi.cling === 1 && hi.beads > 0 && lo.beads > 0 && hi.glints > 0 && hi.glints <= 12 && lo.glints === 0 && hi.explored && hi.px[1] > hi.px[2] && hi.px[1] > hi.px[0] && hi.legend.includes('gel'),
    JSON.stringify({ hi, lo: [lo.glints, lo.beads] }));
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: process.argv.includes('--browser') || !!process.env.GEL_SHOT, shot: process.env.GEL_SHOT });

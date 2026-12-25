// S-88a Geode checks (D-280, D-281, geode.js). smoke.cjs calls nodeChecks + browserChecks. Node: crafting costs exactly
// ●2 ▲4 ◆20, stock 2, stock + placed ≤ 3; refusals nexus / gap / ring (Shoal) / gel; growth only into plain ROCK, Crystal in
// the Veil and Prism in the Deep, one per GEODE_RATE-derived period (40 s / 90 s), none with no ROCK neighbour; Drift = Surge;
// a mined grown cell yields, is unbroken ROCK again (its yield lifted onto the Geode) and regrows; same cells after save +
// load at the edge (a full Geode, one a frame short of a growth); no wall-clock catch-up on load; pickup refunds and its
// cells stay; format 32 → 33 loads with none; junk loads as none; a Geode on the Veil / Deep line (B-136); a diagonal grows only beside open floor (B-138);
// the S-88c gate line (geoderun.mjs). Browser: Craft row, B places, 3 grown cells; screenshot.
// Usage: node tests/geode.cjs [--browser]   (GEODE_SHOT=path.png)
const { newWorld } = require('./pinworld.cjs');
const quiet = new Proxy({}, { get: () => () => {} });
const F = 1 / 60;

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { upgradeSave, SAVE_FORMAT, STEPS } = await import('../src/save.js');
  const G = await import('../src/geode.js');
  const { tryPlace, placeRefusal } = await import('../src/craft.js');
  const { CELL, T, GEODE_HOLD } = await import('../src/config.js');
  const make = (mode = 'drift') => { const g = new Game({ seed: 4242, mode, audio: quiet }); g.undertow.off = true; g.burrow.off = true; g.swarm.off = true; g.god = true; return g; };
  const give = g => Object.assign(g.bank, { lumen: 20, prism: 40, shard: 200 });
  const at = (g, c) => { const w = g.world; g.player.x = (c % w.w + 0.5) * CELL; g.player.y = (Math.floor(c / w.w) + 0.5) * CELL; };
  const nb = (w, c) => [-1, 0, 1].flatMap(dy => [-1, 0, 1].filter(dx => dx || dy).map(dx => c + dy * w.w + dx));
  /** A generated ROCK cell in `ring` with 8 ROCK neighbours, `from` cells or more out, opened as if mined (broken bit set). */
  const site = (g, ring, from = 0, skip = []) => {
    const w = g.world;
    for (let c = 0; c < w.cells.length; c++) {
      const x = c % w.w, y = Math.floor(c / w.w);
      if (x < 2 || y < 2 || x > w.w - 3 || y > w.h - 3 || w.ring(x, y) !== ring || w.cells[c] !== T.ROCK || Math.hypot(x - w.cx, y - w.cy) < from) continue;
      if (skip.some(s => Math.hypot(s % w.w - x, Math.floor(s / w.w) - y) < 8) || nb(w, c).some(n => w.cells[n] !== T.ROCK || w.ring(n % w.w, Math.floor(n / w.w)) !== ring)) continue;
      w.cells[c] = T.EMPTY; w.broken[c] = 1;
      return c;
    }
    return -1;
  };
  const place = (g, c) => { g.craft.geode = Math.max(1, g.craft.geode); g.craft.last = 'geode'; at(g, c); return tryPlace(g); };
  const run = (g, s) => { for (let t = 0; t < s - 1e-9; t += F) G.updateGeodes(g, F); };

  {
    const g = make(); const no = G.canCraftGeode(g); give(g);
    const b0 = { ...g.bank }; G.craftGeode(g); G.craftGeode(g);
    const third = G.canCraftGeode(g), paid = Object.fromEntries(['lumen', 'prism', 'shard'].map(k => [k, b0[k] - g.bank[k]]));
    g.geodes.push({ i: 0 });
    check('S-88a geode: crafting costs exactly ●2 ▲4 ◆20 each, stock caps at 2, stock + placed ≤ 3, nothing with an empty bank',
      !no && g.craft.geode === 2 && !third && paid.lumen === 4 && paid.prism === 8 && paid.shard === 40 && !G.canCraftGeode(g), JSON.stringify({ paid, stock: g.craft.geode }));
  }
  {
    const g = make(), w = g.world; give(g); g.craft.geode = 2; g.craft.last = 'geode';
    at(g, Math.floor(g.nexus.y / CELL) * w.w + Math.floor(g.nexus.x / CELL) + 1); const nexus = placeRefusal(g, 'geode');
    const veil = site(g, 1, 30); const placed = place(g, veil);
    const near = veil + 2; w.cells[near] = T.EMPTY; at(g, near); const gap = placeRefusal(g, 'geode');
    const sh = site(g, 3); at(g, sh); const ring = placeRefusal(g, 'geode');
    const gc = w.gel ? w.gel.findIndex((v, i) => v && w.cells[i] === T.EMPTY) : -1; at(g, gc); const gel = placeRefusal(g, 'geode');
    check('S-88a geode: refused in the Nexus disc, < 4 cells from a Geode, in the Shoal, on gel; placed on Veil floor',
      nexus === 'nexus' && placed && gap === 'gap' && ring === 'ring' && gel === 'gel' && g.geodes.length === 1 && g.geodes[0].kind === T.CRYSTAL,
      JSON.stringify({ nexus, placed, gap, ring, gel, sh, gc }));
  }
  {
    const g = make(), w = g.world, c = site(g, 1, 30); place(g, c);
    const s = g.geodes[0], n = nb(w, c);
    w.cells[n[0]] = T.DENSE; w.cells[n[1]] = T.CRYSTAL; w.cells[n[2]] = T.EMPTY; w.cells[n[3]] = T.PRISM;
    const P = G.growS(T.CRYSTAL);
    run(g, P - F); const before = s.grown.length; run(g, 2 * F); const after = s.grown.length;
    run(g, 10 * P);
    const into = s.grown.every(q => [n[4], n[6]].includes(q) && w.cells[q] === T.CRYSTAL); // B-138: the boxed diagonals n[5], n[7] never grow
    check('S-88a geode: a Veil Geode grows one Crystal per 40 s (◆2 worth at 3 / min), only into plain ROCK, ≤ the ROCK it can reach (B-138)',
      Math.abs(P - 40) < 1e-9 && before === 0 && after === 1 && s.grown.length === 2 && into && w.cells[n[0]] === T.DENSE, JSON.stringify({ P, before, after, grown: s.grown.length }));
    const t0 = s.t; run(g, 5);
    check('S-88a geode: with no ROCK neighbour its clock holds at 0', s.t === 0 && t0 === 0, JSON.stringify({ t0, t: s.t }));
  }
  {
    const d = make('drift'), s = make('surge'); const cd = site(d, 2, 50), cs = site(s, 2, 50); place(d, cd); place(s, cs);
    const P = G.growS(T.PRISM); run(d, P - F); run(s, P - F); const b = [d.geodes[0].grown.length, s.geodes[0].grown.length];
    run(d, 2 * F); run(s, 2 * F);
    check('S-88a geode: a Deep Geode grows Prism every 90 s, the same in Drift and Surge (same cells)',
      Math.abs(P - 90) < 1e-9 && b[0] === 0 && b[1] === 0 && d.world.cells[d.geodes[0].grown[0]] === T.PRISM && JSON.stringify(d.geodes[0].grown) === JSON.stringify(s.geodes[0].grown),
      JSON.stringify({ P, b, d: d.geodes[0].grown, s: s.geodes[0].grown }));
  }
  {
    const g = make(), w = g.world, c = site(g, 1, 30); place(g, c); const s = g.geodes[0];
    run(g, G.growS(T.CRYSTAL) + F); const q = s.grown[0], x = q % w.w, y = Math.floor(q / w.w);
    g.pickups.length = 0;
    const res = w.hit(x, y, 1e6); if (res && res.broken) g.onCellBroken(x, y, res.type);
    const drops = g.pickups.length, cell = w.cells[q], broken = w.broken[q], slots = s.grown.length;
    G.updateGeodes(g, F);
    const lifted = g.pickups.every(p => !w.solidAtPx(p.x, p.y)), kinds = g.pickups.map(p => p.kind);
    run(g, G.growS(T.CRYSTAL));
    check('S-88a geode: a mined grown cell yields its ore, re-crusts to unbroken ROCK (yield lifted out of it), and the slot regrows',
      res && res.type === T.CRYSTAL && drops > 0 && kinds.every(k => k === 'shard') && cell === T.ROCK && broken === 0 && slots === 0 && lifted && s.grown.length === 1,
      JSON.stringify({ drops, cell, broken, slots, lifted, after: s.grown.length }));
  }
  {
    // B-138 (D-285): a beam from the Geode's cell to a diagonal crosses a side cell, so a diagonal grows only beside open floor.
    const g = make(), w = g.world, c = site(g, 1, 30), n = nb(w, c); w.cells[n[3]] = T.EMPTY; w.broken[n[3]] = 1; place(g, c);
    const s = g.geodes[0]; run(g, GEODE_HOLD * G.growS(T.CRYSTAL) + 5);
    const want = [n[0], n[1], n[4], n[5], n[6]], ok = s.grown.length === 5 && want.every(q => s.grown.includes(q));
    check('B-138 geode: with its left side open a boxed Geode grows its 3 other sides and the 2 diagonals beside the open cell, never the 2 behind rock',
      ok && w.cells[n[2]] === T.ROCK && w.cells[n[7]] === T.ROCK, JSON.stringify({ grown: s.grown.map(q => n.indexOf(q)) }));
  }
  {
    const g = make(), w = g.world, a = site(g, 1, 30), b = site(g, 2, 50); place(g, a); place(g, b);
    const [A, B] = g.geodes, P = G.growS(T.PRISM);
    run(g, GEODE_HOLD * P + 5); B.t = 0; B.n = 0; B.grown.forEach(q => w.retype(q % w.w, Math.floor(q / w.w), T.ROCK)); B.grown = [];
    run(g, 3 * P); B.t = P - F / 2;
    const s = JSON.parse(JSON.stringify(g.toSave()));
    const h = new Game({ seed: 4242, mode: 'drift', audio: quiet, save: upgradeSave(s) });
    const same = (x, y) => x.grown.length === y.grown.length && x.grown.every(q => y.grown.includes(q) && h.world.cells[q] === w.cells[q]) && x.n === y.n;
    const full = A.grown.length === 4 && !G.rockNbrs(w, A).length, kept = h.geodes.length === 2 && same(A, h.geodes[0]) && same(B, h.geodes[1]);
    const len0 = B.grown.length; G.updateGeodes(g, F); G.updateGeodes(h, F);
    const next = len0 >= 2 && B.grown.length === len0 + 1 && JSON.stringify(B.grown) === JSON.stringify(h.geodes[1].grown);
    check('S-88a geode: placed Geodes and their grown cells survive save + load (a full one, its 4 sides boxed in; one a frame short of growing grows the same cell)',
      full && kept && next, JSON.stringify({ full, kept, next, A: A.grown.length, B: B.grown, hB: h.geodes[1] && h.geodes[1].grown }));
    const now = Date.now, s2 = JSON.parse(JSON.stringify(g.toSave())); Date.now = () => now() + 600000;
    let k; try { k = new Game({ seed: 4242, mode: 'drift', audio: quiet, save: upgradeSave(s2) }); } finally { Date.now = now; }
    check('S-88a geode: growth is play time only: a load 10 min later grows nothing and keeps the clock',
      k.geodes[1].grown.length === B.grown.length && Math.abs(k.geodes[1].t - B.t) < 1e-9, JSON.stringify({ t: k.geodes[1].t, bt: B.t }));
    // pickup
    at(g, a); const before = A.grown.slice(); g.craft.geode = 0;
    const up = tryPlace(g), r = { stock: g.craft.geode, placed: g.geodes.length, res: g.placeResult };
    const stay = before.every(q => w.cells[q] === T.CRYSTAL) && before.every(q => g.geodeLoose.includes(q));
    const l = new Game({ seed: 4242, mode: 'drift', audio: quiet, save: upgradeSave(JSON.parse(JSON.stringify(g.toSave()))) });
    check('S-88a geode: B / ✦ on a Geode picks it up (full refund to stock); its grown cells stay, also after a reload',
      up && r.stock === 1 && r.placed === 1 && r.res === 'picked' && stay && before.every(q => l.world.cells[q] === T.CRYSTAL), JSON.stringify({ r, stay }));
    // old save + junk
    const step = STEPS.findIndex(f => { try { return 'geode' in (f({ craft: {} }).craft || {}); } catch { return false; } });
    const old = { ...s, v: step + 1 }; delete old.geodes; delete old.geodeLoose; old.craft = { ...old.craft }; delete old.craft.geode;
    const u = upgradeSave(JSON.parse(JSON.stringify(old)));
    const o = new Game({ seed: 4242, mode: 'drift', audio: quiet, save: u });
    check('S-88a geode: a save from before the Geode step upgrades with no Geodes crafted or placed, and loads with none',
      u && u.v === SAVE_FORMAT && u.craft.geode === 0 && Array.isArray(u.geodes) && !u.geodes.length && o.geodes.length === 0 && o.craft.geode === 0, JSON.stringify(u && { v: u.v, craft: u.craft }));
    const rockCell = w.cells.findIndex(v => v === T.ROCK);
    const j = new Game({ seed: 4242, mode: 'drift', audio: quiet, save: upgradeSave({ ...JSON.parse(JSON.stringify(s)), geodes: [-1, 'x', { i: 3.5 }, { i: rockCell }, { i: a, grown: [a + 5000, -1, 'q'], t: 'z', n: -2 }], geodeLoose: {}, craft: { geode: 99 } }) });
    check('S-88a geode: junk Geodes / grown cells / stock in a save load as none / clamped (B-037)',
      j.geodes.length === 1 && j.geodes[0].grown.length === 0 && j.geodes[0].t === 0 && j.geodes[0].n === 0 && j.craft.geode === 2 && j.geodeLoose.length === 0,
      JSON.stringify({ geodes: j.geodes.map(q => ({ i: q.i, grown: q.grown, t: q.t, n: q.n })), stock: j.craft.geode }));
  }
  {
    // B-136 (D-283): a Veil Geode on the Deep line. Before, it grew Crystal into Deep cells too; picked up, `geodeLoose` (keyed
    // by the cell's own ring) dropped those cells after one frame, so a reload took that ore back to plain ROCK.
    const g = make(), w = g.world, R = q => w.ring(q % w.w, Math.floor(q / w.w));
    let c = -1;
    for (let q = 0; q < w.cells.length && c < 0; q++) {
      if (R(q) !== 1 || w.cells[q] !== T.ROCK || Math.hypot(q % w.w - w.cx, Math.floor(q / w.w) - w.cy) < 20) continue;
      const n = nb(w, q); if (n.every(m => w.cells[m] === T.ROCK) && n.filter(m => R(m) === 2).length >= 2 && n.filter(m => R(m) === 1).length >= 2) c = q;
    }
    w.cells[c] = T.EMPTY; w.broken[c] = 1; place(g, c); const s = g.geodes[0];
    run(g, GEODE_HOLD * G.growS(T.CRYSTAL) + 5);
    const grown = s.grown.slice(), veil = grown.every(q => R(q) === 1 && w.cells[q] === T.CRYSTAL);
    at(g, c); g.craft.geode = 0; tryPlace(g); G.updateGeodes(g, F);
    const kept = grown.length > 0 && grown.every(q => g.geodeLoose.includes(q));
    const l = new Game({ seed: 4242, mode: 'drift', audio: quiet, save: upgradeSave(JSON.parse(JSON.stringify(g.toSave()))) });
    const back = grown.every(q => l.world.cells[q] === T.CRYSTAL);
    check('S-88a geode: on the Veil / Deep line a Veil Geode grows only Veil Crystal; picked up, every cell stays ore after a reload (B-136)',
      c >= 0 && veil && kept && back, JSON.stringify({ c, grown: grown.map(q => [R(q), w.cells[q]]), kept, back }));
  }

  // S-88c (D-285): the Geode gate, on a spare core (gates.cjs). 32 seeds × 20 min a mode, the mid build, hunters on.
  {
    const out = await require('./gates.cjs').run('geoderun.mjs', ['--powered']), line = k => out.split('\n').find(l => l.startsWith(k)) || '';
    const band = line('mid band:'), rows = ['mid drift:', 'mid surge:'].map(line);
    check('S-88c Geode gate: Drift / Surge Geode worth/min in 0.8–1.25 (90 % interval meets it), share ≤ 20 % of banked worth, median pay back ≤ 15 min each mode (geoderun.mjs, 32 seeds × 20 min)',
      /gate: geode PASS \(S-88c, 32 seeds × 20 min/.test(out) && /\(0\.8–1\.25\) ok; .* ok; .* ok$/.test(band) && rows.every(r => /Geode worth\/min [\d.]+ .*share [\d.]+ %, pay back median [\d.]+ min .*Geodes placed 96 \(Deep 32\)/.test(r)),
      band.slice(0, 260));
  }
}

async function browserChecks(browser, url, check, errors, shot) {
  const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
  pg.on('pageerror', e => errors.push('geode: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.removeItem('lumencore.save.v1'); } catch {} });
  await pg.reload(); await pg.waitForTimeout(200);
  await newWorld(pg); await pg.waitForTimeout(300);
  await pg.evaluate(() => { const g = window.__lumen.game; Object.assign(g.bank, { lumen: 4, prism: 10, shard: 50 }); g.stats.lumen = 1; g.player.x = g.nexus.x; g.player.y = g.nexus.y; });
  await pg.waitForTimeout(100);
  const row = await pg.evaluate(() => {
    document.getElementById('matrix-btn').click();
    document.querySelector('#matrix .tabs button[data-tab="craft"]').click();
    const r = document.querySelector('#upgrade-list [data-id="geode"]');
    if (!r) return null;
    const btn = r.querySelector('.buy'), txt = btn.textContent.replace(/\s+/g, ' ').trim();
    btn.click();
    const g = window.__lumen.game;
    document.getElementById('matrix-close').click();
    return { txt, stock: g.craft.geode, bank: { lumen: g.bank.lumen, prism: g.bank.prism, shard: g.bank.shard } };
  });
  check('S-88a geode: the Craft tab shows a Geode row priced ●2 ▲4 ◆20; buying it puts one in stock',
    !!row && /●2/.test(row.txt) && /▲4/.test(row.txt) && /◆20/.test(row.txt) && row.stock === 1 && row.bank.lumen === 2 && row.bank.prism === 6 && row.bank.shard === 30, JSON.stringify(row));
  await pg.evaluate(() => {
    const L = window.__lumen, g = L.game, w = g.world;
    L.dev.teleport(34, 0.6);
    const cx = Math.floor(g.player.x / 32), cy = Math.floor(g.player.y / 32);
    for (let y = cy - 4; y <= cy + 4; y++) for (let x = cx - 6; x <= cx + 4; x++) if (w.solid(x, y) && w.get(x, y) !== 5) w.destroy(x, y);
    for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) if (x !== cx || y !== cy) w.retype(x, y, 1);
    g.pickups.length = 0; g.god = true; g.burrow.off = true; g.swarm.off = true; g.player.vx = g.player.vy = 0;
  });
  await pg.waitForTimeout(200);
  const glyph = await pg.evaluate(() => document.getElementById('place-glyph').textContent);
  await pg.keyboard.press('KeyB'); await pg.waitForTimeout(200);
  const r = await pg.evaluate(() => {
    const g = window.__lumen.game, s = g.geodes[0];
    if (!s) return { geodes: 0 };
    g.player.x = s.x - 4 * 32; g.player.y = s.y; // step off it so the pick-up hint gives way
    s.t = 3 * (s.kind === 4 ? 90 : 40) - 0.02;
    return { geodes: g.geodes.length, stock: g.craft.geode };
  });
  await pg.waitForFunction(() => { const s = window.__lumen.game.geodes[0]; return s && s.grown.length >= 3; }, null, { timeout: 3000 }).catch(() => {});
  const grown = await pg.evaluate(() => { const g = window.__lumen.game, s = g.geodes[0]; return s ? s.grown.map(c => g.world.cells[c]) : []; });
  if (shot) await pg.screenshot({ path: shot });
  check('S-88a geode: B places a Geode (button shows ⬢) and it grows 3 ore cells in the live game',
    glyph === '⬢' && r.geodes === 1 && r.stock === 0 && grown.length === 3 && grown.every(t => t === 3 || t === 4), JSON.stringify({ glyph, r, grown }));
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: process.argv.includes('--browser') || !!process.env.GEODE_SHOT, shot: process.env.GEODE_SHOT });

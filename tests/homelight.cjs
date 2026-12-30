// S-116a (D-486) home light checks (home.js). smoke.cjs calls nodeChecks + browserChecks. Node: from Radiance 1 ore broken inside
// the Nexus's light banks itself, cargo untouched, also with cargo full; level 0 and past the edge it drops as ever; every
// yield roll goes through (Seep, Aurora, Rift, a Geode's cell, a Wake's lane); buffs, Decoys, Geode arming and 'deposited' are
// left alone; kills still drop; nothing is lost or doubled by a save in the same frame; the homerun gate line. Browser, desktop
// and phone: the ring at the light's edge is there at level 1, not at 0, and the streak leaves the broken cell.
// Usage: node tests/homelight.cjs [--browser]   (HOME_SHOT=prefix writes prefix-desktop.png, prefix-phone.png)
const { newWorld } = require('./pinworld.cjs');
const quiet = new Proxy({}, { get: () => () => {} });

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { T, CELL, KINDS, NEXUS_UPGRADES, SEEP_BONUS, AURORA_BONUS } = await import('../src/config.js');
  const { banksHome, yieldOne } = await import('../src/home.js');
  /** A quiet world with Radiance `level`; put(dx, type) sets a cell on the Nexus's row, hit(dx) breaks it as the beam does. */
  const world = (level = 1, mode = 'drift') => {
    const heard = [], g = new Game({ seed: 41, mode, audio: new Proxy({}, { get: (_, k) => () => heard.push(k) }) }), w = g.world, cx = Math.floor(g.nexus.x / CELL), cy = Math.floor(g.nexus.y / CELL);
    g.nexusLevels.radiance = level; g.spawnTimer = 1e9; const events = []; g.notify = e => events.push(e);
    const put = (dx, type) => { w.retype(cx + dx, cy, type); }, hit = dx => { const t = w.get(cx + dx, cy); w.destroy(cx + dx, cy); g.onCellBroken(cx + dx, cy, t); };
    const sum = b => KINDS.reduce((a, k) => a + b[k], 0);
    return { g, w, cx, cy, put, hit, heard, events, bank: () => sum(g.bank), cargo: () => sum(g.cargo) };
  };
  const mine = (W, dx, type = T.CRYSTAL) => { W.put(dx, type); const b = W.bank(), d = W.g.pickups.length; W.hit(dx); return { bank: W.bank() - b, drop: W.g.pickups.length - d }; };
  {
    const A = world(1), in12 = mine(A, 12), out14 = mine(A, 14), c = A.cargo(), O = world(0), zero = [mine(O, 6), mine(O, 9)], F = world(5), in24 = mine(F, 24), out25 = mine(F, 25);
    check('S-116a Radiance 1: a crystal 12 cells from the Nexus banks itself with cargo 0 → 0, one 14 cells off drops as ever; level 5 reaches 25 cells (its 24.5th, not its 25.5th)',
      in12.bank > 0 && !in12.drop && !out14.bank && out14.drop > 0 && c === 0 && in24.bank > 0 && !in24.drop && !out25.bank && out25.drop > 0, JSON.stringify({ in12, out14, in24, out25 }));
    check('S-116a Radiance 0 never banks: ore in the light drops as ever', zero.every(r => !r.bank && r.drop > 0), JSON.stringify(zero));
    const lum = mine(A, 11, T.PRISM), rock = mine(A, 10, T.ROCK);
    check('S-116a the kind banked is the cell\'s own; rock banks nothing; one pickup sound an item, no deposit chime',
      lum.bank >= 1 && A.g.bank.prism === lum.bank && !rock.bank && !rock.drop && A.heard.filter(k => k === 'pickup').length === in12.bank + lum.bank && !A.heard.includes('deposit'), JSON.stringify({ lum, rock }));
  }
  {
    const A = world(1), g = A.g; g.cargo.shard = g.stat('cargo'); const full = g.cargoRoom(), r = mine(A, 12);
    g.buffs = ['overclock']; g.nexusLevels.lure = 1; g.craft.decoy = 0; const geode = { armed: false, grown: [] }; g.geodes = [geode];
    g.player.x = (A.cx + 12) * CELL; A.put(12, T.CRYSTAL); A.hit(12);
    check('S-116a not a deposit: cargo full still banks, cargo stays full, a buff lives on, the Lure refills nothing, no Geode is armed, no "deposited", no "cargo-full"',
      full <= 0 && r.bank > 0 && g.cargoRoom() === full && g.buffs.join() === 'overclock' && g.craft.decoy === 0 && !geode.armed && !A.events.length, JSON.stringify({ full, r, ev: A.events }));
  }
  {
    const n = (W, f) => { const b = W.bank(), d = W.g.pickups.length; f(); return [W.bank() - b, W.g.pickups.length - d]; };
    const S = world(1); if (!S.w.seep) S.w.seep = new Uint8Array(S.w.w * S.w.h); S.put(11, T.EMPTY); S.w.seep[S.w.idx(S.cx + 11, S.cy)] = 1; S.put(12, T.LUMEN); const seep = n(S, () => S.hit(12));
    const A = world(1); A.g.weather.kind = 'aurora'; A.g.weather.bonus = () => 0; A.g.player.x = (A.cx + 10) * CELL; A.put(12, T.CRYSTAL); const aur = n(A, () => A.hit(12));
    const plain = world(1); plain.put(12, T.CRYSTAL); const base = n(plain, () => plain.hit(12));
    const L = world(1); L.put(12, T.CRYSTAL); const lane = n(L, () => L.g.dropYield(L.cx + 12, L.cy, T.CRYSTAL));
    check('S-116a every roll of a cell\'s yield banks (a Seep\'s, an aurora\'s, a Wake lane\'s), nothing drops', seep[0] >= 1 + SEEP_BONUS && !seep[1] && aur[0] === base[0] + AURORA_BONUS && !aur[1] && lane[0] > 0 && !lane[1], JSON.stringify({ seep, aur, base, lane }));
    const K = world(1); const kill = n(K, () => K.g.spawnPickup(K.g.nexus.x + 5 * CELL, K.g.nexus.y, 'shard'));
    check('S-116a what is not ore broken from a cell still drops in the light (kills, caches, scattered cargo)', !kill[0] && kill[1] === 1, JSON.stringify(kill));
  }
  {
    const A = world(1), g = A.g, w = g.world, G = await import('../src/geode.js');
    for (let x = 9; x <= 13; x++) for (let y = -2; y <= 2; y++) { w.retype(A.cx + x, A.cy + y, T.ROCK); w.broken[w.idx(A.cx + x, A.cy + y)] = 0; }
    w.cells[w.idx(A.cx + 11, A.cy)] = T.EMPTY; w.broken[w.idx(A.cx + 11, A.cy)] = 1;
    const s = G.makeGeode(w, w.idx(A.cx + 11, A.cy)); g.geodes.push(s); const c = w.idx(A.cx + 12, A.cy); s.grown.push(c); w.retype(A.cx + 12, A.cy, s.kind);
    const b = A.bank(); A.hit(12);
    check('S-116a a Geode\'s cell broken in the light banks, and is rock again', A.bank() > b && !g.pickups.length && w.cells[c] === T.ROCK && !s.grown.length, JSON.stringify({ got: A.bank() - b, drops: g.pickups.length, cell: w.cells[c] }));
  }
  {
    const A = world(1); mine(A, 12); const flying = A.g.particles.filter(p => p.type === 'streak').length, s = JSON.parse(JSON.stringify(A.g.toSave())), g2 = new Game({ seed: 41, mode: 'drift', audio: quiet, save: s });
    const b2 = KINDS.reduce((a, k) => a + g2.bank[k], 0);
    check('S-116a saved while the streak flies and loaded: banked once, the cell stays broken, no pickup', flying > 0 && b2 === A.bank() && b2 > 0 && !g2.pickups.length && g2.world.get(A.cx + 12, A.cy) === T.EMPTY, JSON.stringify({ flying, before: A.bank(), after: b2 }));
    const g = A.g; check('S-116a the edge is the light\'s own: a cell\'s centre within nexusLight()', banksHome(g, A.cx + 12, A.cy) && !banksHome(g, A.cx + 13, A.cy + 5) && typeof yieldOne === 'function');
    const d = NEXUS_UPGRADES[0].desc; check('S-116a the Radiance row says it', /ore you break in it banks itself/.test(d), d);
  }
  { // F-23 (D-540)
    const A = world(0), g = A.g, tick = s => { for (let i = 0; i < s * 60; i++) g.update(1 / 60, { move: { x: 0, y: 0 }, aim: null, fire: false }); };
    for (let x = 4; x <= 20; x++) A.put(x, T.EMPTY);
    g.enemies.length = 0; for (let i = 0; i < 6; i++) g.spawnPickup(g.nexus.x + 9 * CELL, g.nexus.y, i % 2 ? 'prism' : 'tide', true);
    for (let i = 0; i < 3; i++) g.spawnPickup(g.nexus.x + 18 * CELL, g.nexus.y, 'shard');
    tick(1); const none = A.bank(), lay = g.pickups.length; g.nexusLevels.radiance = 1; g.buffs = ['overclock']; g.cargo.shard = 0; tick(0.05); const first = A.bank(); tick(1);
    check('F-23 loose ore lying in the light banks once Radiance is bought, one at a time; at level 0 and past the light it lies; cargo, a buff and "deposited" are left alone',
      none === 0 && lay === 9 && first >= 1 && first <= 3 && g.bank.prism === 3 && g.bank.tide === 3 && g.stats.tide === 3 && g.pickups.length === 3 && g.cargoTotal() === 0 && g.buffs.join() === 'overclock' && !A.events.includes('deposited'), JSON.stringify({ none, lay, first, bank: g.bank, left: g.pickups.length }));
  }
  {
    const out = await require('./gates.cjs').run('homerun.mjs'), line = out.split('\n').find(l => l.startsWith('mid')) || '';
    check('S-116a home gate: Radiance 5 against 0, mid build: worth/min 1–1.3 × in each mode, Surge ÷ Drift 0.9–1.1 (homerun.mjs, 12 seeds × 12 min)', /^gate: home PASS/m.test(out), line);
  }
}

async function browserChecks(browser, url, check, errors, shot) {
  for (const [name, w, h, m] of [['desktop', 1280, 800, false], ['phone', 390, 844, true]]) {
    const pg = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: m, isMobile: m });
    pg.on('pageerror', e => errors.push('homelight: ' + e.message));
    await pg.goto(url); await pg.waitForTimeout(200);
    await pg.evaluate(() => { try { localStorage.clear(); } catch {} });
    await pg.reload(); await pg.waitForTimeout(200);
    await newWorld(pg); await pg.waitForTimeout(200);
    // The core stands 12 cells out in a dug hall; the light's edge at level 1 is 13 cells out, past an all-dark floor.
    const r = await pg.evaluate(async () => {
      const g = window.__lumen.game, R = window.__lumen.renderer, W = g.world, cx = W.w / 2, cy = W.h / 2, wait = () => new Promise(q => requestAnimationFrame(() => requestAnimationFrame(q)));
      g.spawnTimer = 1e9;
      for (let x = cx - 2; x <= cx + 20; x++) for (let y = cy - 6; y <= cy + 6; y++) if (W.cells[W.idx(x, y)]) W.destroy(x, y);
      Object.assign(g.player, { x: g.nexus.x + 11 * 32, y: g.nexus.y, vx: 0, vy: 0 }); R.cam.x = g.player.x; R.cam.y = g.player.y;
      /** Brightest green of a 5 px box at a world point on the edge, less the mean of two points 8 px either side of it. */
      const at = (x, y) => { const k = R.chunkK, X = Math.round(R.canvas.width / 2 + (x - R.cam.x) * k), Y = Math.round(R.canvas.height / 2 + (y - R.cam.y) * k), d = R.ctx.getImageData(X - 2, Y - 2, 5, 5).data; let v = 0; for (let i = 0; i < d.length; i += 4) v = Math.max(v, d[i + 1]); return v; };
      const edge = () => { let s = 0, n = 0; for (const a of [-0.3, -0.2, -0.13, 0.13, 0.2, 0.3]) { const p = q => at(g.nexus.x + Math.cos(a) * (416 + q), g.nexus.y + Math.sin(a) * (416 + q)); s += p(0) - (p(-8) + p(8)) / 2; n++; } return s / n; };
      await wait(); const off = edge();
      g.nexusLevels.radiance = 1; await wait(); const on = edge();
      const b = g.bank.shard; W.retype(cx + 12, cy + 3, 3); const t = W.get(cx + 12, cy + 3); W.destroy(cx + 12, cy + 3); g.onCellBroken(cx + 12, cy + 3, t);
      const q = g.particles.find(p => p.type === 'streak') || {};
      return { off, on, got: g.bank.shard - b, t, from: [q.x / 32 - cx, q.y / 32 - cy], to: [q.tx, q.ty].join() === [g.nexus.x, g.nexus.y].join() };
    });
    if (shot) { await pg.waitForTimeout(120); await pg.screenshot({ path: `${shot}-${name}.png` }); }
    check(`S-116a on screen (${name}): a thin ring stands at the light's edge from Radiance 1, none at 0; the streak leaves the broken cell for the Nexus`,
      r.on > 12 && r.off < 4 && r.got > 0 && Math.abs(r.from[0] - 12.5) < 0.01 && Math.abs(r.from[1] - 3.5) < 0.01 && r.to, JSON.stringify(r));
    await pg.close();
  }
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.HOME_SHOT });

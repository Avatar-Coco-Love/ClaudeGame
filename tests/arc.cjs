// S-55 Arc beam mode checks (D-151, arc.js). smoke.cjs calls nodeChecks + browserChecks. Node: research 35 ●, cycle order
// focus → wide → pulse → arc, the ray at Focus's own strength (S-126, D-537; × 0.8 before) and each jump at ½ × the ray's dps, jumps
// only to the same kind within 2 cells (a creature never to a bolt; ore only to its own type, never rock), an aim bot clears 3–9 cell
// crystal clusters 1.6–1.9× faster than Focus (1.3–1.5× before) and rock as fast (0.8× before), Drift = Surge. S-126: Arc Jumps and
// Arc Power (● 20, 35 each): their numbers, prices and save (`arcLevels`, format 51), a jumped cell shows its crack, the arcrun gate.
// Browser: buy, Q to Arc, the ↯ glyph, the two rows, a jumped cell's crack drawn, screenshots (ARC_SHOT, ARC_ROWS_SHOT).
const { newWorld } = require('./pinworld.cjs');
const audio = new Proxy({}, { get: () => () => {} });
const fire = () => ({ move: { x: 0, y: 0 }, aim: { x: 1, y: 0 }, fire: true });
const idle = (extra = {}) => ({ move: { x: 0, y: 0 }, aim: null, fire: false, ...extra });

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { T, CELL, BEAM_GLITCH_MUL } = await import('../src/config.js');
  const { buyResearch } = await import('../src/research.js');
  const { castBeam, unlockedModes } = await import('../src/beam.js');
  const { arcCells, arcFoes, arcWidths } = await import('../src/arc.js');
  const { ARC_ROWS, arcStat, arcLevelCost, buyArcLevel, arcRowDef } = await import('../src/arclevels.js');
  const { upgradeSave, STEPS } = await import('../src/save.js');
  const ARC_MUL = 0.5; // a jump's share as bought

  // Research + cycle.
  const g = new Game({ seed: 77, mode: 'drift', audio });
  g.research.wide = true; g.research.pulse = true;
  g.bank.lumen = 34; const poor = buyResearch(g, 'arc');
  g.bank.lumen = 35; const bought = buyResearch(g, 'arc');
  const seq = [];
  for (let i = 0; i < 4; i++) { g.update(1 / 60, idle({ beamMode: true })); seq.push(g.beamMode); }
  check('S-55 arc: research 35 ●; Q cycles focus → wide → pulse → arc → focus', !poor && bought && g.bank.lumen === 0
    && unlockedModes(g).join() === 'focus,wide,pulse,arc' && seq.join() === 'wide,pulse,arc,focus', JSON.stringify({ poor, bought, seq }));

  // A lab near the Nexus: an open box, the core facing east, `fill(w, gx, gy)` lays the cells; `secs` of fire.
  const lab = (mode, fill, secs, m = 'drift') => {
    const h = new Game({ seed: 77, mode: m, audio }), w = h.world, gx = w.cx + 2, gy = w.cy + 6;
    h.spawnTimer = 1e9; h.enemies = [];
    for (let y = gy - 4; y <= gy + 4; y++) for (let x = gx - 4; x <= gx + 16; x++) w.cells[w.idx(x, y)] = T.EMPTY;
    fill(w, gx, gy);
    Object.assign(h.player, { x: (gx + 0.5) * CELL, y: (gy + 0.5) * CELL, vx: 0, vy: 0, angle: 0 });
    if (mode === 'arc') { h.research.arc = true; h.beamMode = 'arc'; }
    let broken = 0; const ob = h.onCellBroken.bind(h); h.onCellBroken = (x, y, t) => { broken++; return ob(x, y, t); };
    for (let i = 0; i < 60 * secs; i++) { h.update(1 / 60, fire()); h.player.x = (gx + 0.5) * CELL; h.player.y = (gy + 0.5) * CELL; h.player.vx = h.player.vy = 0; }
    return { h, w, gx, gy, broken };
  };
  // ×1 / ×0.5: half a second on a lone dense rock, and on a crystal with two crystal neighbours (one rock beside it too).
  const one = (mode, fill) => { const r = lab(mode, fill, 0); r.h.beam.on = true; castBeam(r.h, 0.5); return r; };
  const rockF = one('focus', (w, x, y) => { w.cells[w.idx(x + 3, y)] = T.DENSE; }), rockA = one('arc', (w, x, y) => { w.cells[w.idx(x + 3, y)] = T.DENSE; w.cells[w.idx(x + 3, y + 1)] = T.DENSE; });
  const dF = rockF.w.damage[rockF.w.idx(rockF.gx + 3, rockF.gy)], dA = rockA.w.damage[rockA.w.idx(rockA.gx + 3, rockA.gy)];
  const vein = (w, x, y) => { w.cells[w.idx(x + 3, y)] = T.CRYSTAL; w.cells[w.idx(x + 3, y - 1)] = T.CRYSTAL; w.cells[w.idx(x + 4, y + 1)] = T.CRYSTAL; w.cells[w.idx(x + 3, y + 1)] = T.ROCK; w.cells[w.idx(x + 4, y)] = T.PRISM; };
  const v = one('arc', vein), vw = v.w, dps = v.h.stat('beam'), half = dps * 0.5;
  const dmg = (dx, dy) => +vw.damage[vw.idx(v.gx + dx, v.gy + dy)].toFixed(4);
  const rDmg = +(rockA.w.damage[rockA.w.idx(rockA.gx + 3, rockA.gy + 1)]).toFixed(4);
  check('S-55 arc: the ray deals as much as Focus (S-126; 0.8× before); each jump half of it; rock and another ore type get no jump',
    Math.abs(dA / dF - 1) < 1e-6 && Math.abs(dmg(3, 0) - half) < 1e-4 && Math.abs(dmg(3, -1) - half * ARC_MUL) < 1e-4
    && Math.abs(dmg(4, 1) - half * ARC_MUL) < 1e-4 && dmg(3, 1) === 0 && dmg(4, 0) === 0 && rDmg === 0 && v.h.beam.arcs.length === 2,
    JSON.stringify({ ratio: dA / dF, hit: dmg(3, 0), up: dmg(3, -1), diag: dmg(4, 1), rock: dmg(3, 1), prism: dmg(4, 0), rDmg, dps }));

  // Jumps only to its own type within 2 cells: a crystal 3 rows off and a prism next door get none; a gap is fine.
  const far = lab('arc', (w, x, y) => { for (const [a, b] of [[3, 0], [3, 1], [3, 3], [5, -2], [6, 0]]) w.cells[w.idx(x + a, y + b)] = T.CRYSTAL; w.cells[w.idx(x + 4, y)] = T.PRISM; }, 0);
  const cs = arcCells(far.h, far.gx + 3, far.gy).map(c => `${c.x - far.gx},${c.y - far.gy}`).join(' ');
  check('S-55 arc: an ore cell jumps only to its own type within 2 cells, nearest first (not 3 off, never another ore)', cs === '3,1 5,-2', cs);

  // Creatures: a Glitch hit jumps to the 2 nearest other creatures within 2 cells, never to a bolt or one 3 cells off.
  const s = lab('arc', () => {}, 0, 'surge'), px = s.h.player.x, py = s.h.player.y;
  const mk = (dx, dy) => ({ x: px + dx, y: py + dy, r: 11, hp: 10, maxHp: 10 });
  const hitE = mk(80, 0), n1 = mk(80, 40), n2 = mk(110, 0), n3 = mk(80, -50), off = mk(80 + 3 * CELL, 0);
  s.h.enemies = [hitE, n1, n2, n3, off]; s.h.bolts = [{ bolt: true, x: px + 80, y: py + 20, r: 4, hp: 1, maxHp: 1, vx: 0, vy: 0, life: 9 }];
  s.h.beam.on = true; castBeam(s.h, 0.1);
  const lost = [hitE, n1, n2, n3, off].map(e => +(10 - e.hp).toFixed(4)), base = dps * 0.1 * BEAM_GLITCH_MUL;
  check('S-55 arc: a creature hit jumps to the 2 nearest other creatures within 2 cells at half of its damage, never a bolt',
    Math.abs(lost[0] - base) < 1e-4 && Math.abs(lost[2] - base * ARC_MUL) < 1e-4 && Math.abs(lost[1] - base * ARC_MUL) < 1e-4
    && lost[3] === 0 && lost[4] === 0 && s.h.bolts[0].hp === 1 && s.h.beam.arcs.every(a => a.foe), JSON.stringify({ lost, base }));

  // Rates: an aim bot (nearest remaining cell, from one spot) clears a cluster; Arc vs Focus time. Drift = Surge.
  const clear = (mode, cells, type, m = 'drift') => {
    const r = lab(mode, (w, x, y) => { for (const [a, b] of cells) w.cells[w.idx(x + 3 + a, y + b)] = type; }, 0, m), { h, w, gx, gy } = r;
    const st = h.stat.bind(h); h.stat = k => k === 'range' ? 20 * CELL : st(k);
    const P = { x: h.player.x, y: h.player.y };
    let i = 0;
    for (; i < 60 * 30; i++) {
      let best = null;
      for (const [a, b] of cells) { const x = gx + 3 + a, y = gy + b, d = Math.hypot((x + 0.5) * CELL - P.x, (y + 0.5) * CELL - P.y); if (w.get(x, y) === type && (!best || d < best.d)) best = { x, y, d }; }
      if (!best) break;
      h.update(1 / 60, { move: { x: 0, y: 0 }, aim: { x: ((best.x + 0.5) * CELL - P.x) / best.d, y: ((best.y + 0.5) * CELL - P.y) / best.d }, fire: true });
      Object.assign(h.player, { x: P.x, y: P.y, vx: 0, vy: 0 });
    }
    return i;
  };
  const shapes = { col3: [[0, -1], [0, 0], [0, 1]], L4: [[0, 0], [1, 0], [1, 1], [2, 1]], plus5: [[1, -1], [0, 0], [1, 0], [2, 0], [1, 1]], sq9: [[0, -1], [0, 0], [0, 1], [1, -1], [1, 0], [1, 1], [2, -1], [2, 0], [2, 1]] };
  const rates = {};
  for (const [k, c] of Object.entries(shapes)) rates[k] = +(clear('focus', c, T.CRYSTAL) / clear('arc', c, T.CRYSTAL)).toFixed(3);
  const surgeSame = clear('arc', shapes.sq9, T.CRYSTAL, 'surge') === clear('arc', shapes.sq9, T.CRYSTAL);
  const rock = +(clear('focus', shapes.sq9, T.ROCK) / clear('arc', shapes.sq9, T.ROCK)).toFixed(3);
  check('S-55 arc: 3–9 cell crystal clusters clear 1.6–1.9× faster than Focus (S-126; 1.3–1.5× before); rock as fast (0.8× before); Drift = Surge',
    Object.values(rates).every(r => r >= 1.6 && r <= 1.9) && rock === 1 && surgeSame, JSON.stringify({ rates, rock, surgeSame }));

  // S-126: a jumped cell carries its crack (the ray's own cell does through its target); none once it broke.
  const c1 = lab('arc', vein, 0); c1.h.beam.on = true; castBeam(c1.h, 0.2);
  const cr = c1.h.beam.arcs.map(a => a.cell && [a.cell.x - c1.gx, a.cell.y - c1.gy, +a.cell.frac.toFixed(3)]), hpC = c1.w.hpAt(c1.gx + 3, c1.gy - 1, T.CRYSTAL), wantF = +(c1.h.stat('beam') * 0.5 * 0.2 / hpC).toFixed(3);
  castBeam(c1.h, 50);
  check('S-126 arc: a jumped cell shows how far it is cracked, and nothing once it broke',
    JSON.stringify(cr) === JSON.stringify([[3, -1, wantF], [4, 1, wantF]]) && wantF > 0 && c1.h.beam.arcs.every(a => !a.cell), JSON.stringify({ cr, wantF }));

  // S-126 levels: prices, numbers per level in play (cells, creatures, damage), rows' words.
  const b = new Game({ seed: 77, mode: 'drift', audio }); b.bank.lumen = 200;
  const early = buyArcLevel(b, 'jumps'), spent = []; b.research.arc = true;
  for (const r of ARC_ROWS) for (let k = 0; k < 2; k++) { spent.push(arcLevelCost(b, r)); buyArcLevel(b, r); }
  const over = ARC_ROWS.map(r => buyArcLevel(b, r)), left = b.bank.lumen; b.bank.lumen = 19; b.arcLevels.jumps = 0; const poorL = buyArcLevel(b, 'jumps');
  check('S-126 Arc Jumps and Arc Power: only once Arc is researched, ● 20 then ● 35, two levels each', !early && spent.join() === '20,35,20,35' && left === 90 && !over.includes(true) && !poorL && b.arcLevels.power === 2,
    JSON.stringify({ early, spent, left, over, poorL }));
  const at = [0, 1, 2].map(l => {
    const r = lab('arc', (w, x, y) => { for (const [i, j] of [[3, 0], [3, 1], [3, 2], [3, 3], [3, -1], [3, -2], [3, -3]]) w.cells[w.idx(x + i, y + j)] = T.CRYSTAL; }, 0), h = r.h;
    h.arcLevels = { jumps: l, power: l }; h.beam.on = true; castBeam(h, 0.1);
    const d = (dx, dy) => r.w.damage[r.w.idx(r.gx + dx, r.gy + dy)], hit = d(3, 0), js = h.beam.arcs.length, sh = d(3, 1) / hit;
    const far3 = lab('arc', (w, x, y) => { w.cells[w.idx(x + 3, y)] = T.CRYSTAL; w.cells[w.idx(x + 3, y + 3)] = T.CRYSTAL; }, 0); far3.h.arcLevels.jumps = l;
    const mk2 = (dx, dy) => ({ x: h.player.x + dx, y: h.player.y + dy, r: 11, hp: 99, maxHp: 99 }), e = mk2(0, 0);
    h.setMode('surge'); h.enemies = [e, ...[50, 60, 70, 2.5 * CELL, 80].map(dx => mk2(dx, 0))];
    return [js, +sh.toFixed(3), arcCells(far3.h, far3.gx + 3, far3.gy).length, arcFoes(h, e).length];
  });
  check('S-126 levels: 2 / 3 / 4 jumps, the third cell out from level 1, ½ / ⅝ / ¾ of the ray, creatures by the same numbers',
    JSON.stringify(at) === '[[2,0.5,0,2],[3,0.625,1,3],[4,0.75,1,4]]', JSON.stringify(at));
  const words = ARC_ROWS.map(r => { const d = arcRowDef(r); return [0, 1, 2].map(l => d.fmt(d.value(l))).join(' → '); });
  check('S-126 rows: what each level gives, in words', words[0] === '2 jumps, 2 cells → 3 jumps, 3 cells → 4 jumps, 3 cells' && words[1] === '50 % → 63 % → 75 %', JSON.stringify(words));
  const wd = l => { b.upgrades.beam = l; const q = arcWidths(b); return [q.line, q.glow]; };
  check("S-126 a jump's line widens with Beam Power, 1 to 2.5 px (glow 3.5 to 6), and no more past its base top", JSON.stringify([wd(0), wd(4), wd(8), wd(10)]) === '[[1,3.5],[1.75,4.75],[2.5,6],[2.5,6]]', JSON.stringify([wd(0), wd(4), wd(8), wd(10)]));

  // Saves: round trip, a save from before the levels, junk.
  const sv = new Game({ seed: 77, mode: 'drift', audio }); sv.arcLevels = { jumps: 2, power: 1 };
  const s1 = JSON.parse(JSON.stringify(sv.toSave())), load = s => JSON.stringify(new Game({ seed: 77, mode: 'drift', audio, save: s }).arcLevels);
  const step = STEPS.findIndex(f => { try { return 'arcLevels' in f({}); } catch { return false; } }), old = { ...s1, v: step + 1 }; delete old.arcLevels;
  const got = [load(s1), load(upgradeSave(JSON.parse(JSON.stringify(old)))), load({ ...s1, arcLevels: { jumps: 9, power: 'x' } }), load({ ...s1, arcLevels: 'nope' })];
  check('S-126 save: levels round-trip; an old save has none; malformed clamps to 0…2', got.join() === '{"jumps":2,"power":1},{"jumps":0,"power":0},{"jumps":2,"power":0},{"jumps":0,"power":0}', got.join(' '));

  const gate = await require('./gates.cjs').run('arcrun.mjs');
  check('S-126 arcrun: on a mid build in the Deep, Arc as bought pays at least as much as Focus, fully upgraded 1.15–1.35×', /gate: arc PASS/.test(gate), gate.trim().split('\n').slice(-4).join(' | '));
}

async function browserChecks(browser, url, check, errors, shot) {
  const pg = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  pg.on('pageerror', e => errors.push('arc: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.removeItem('lumencore.save.v1'); } catch {} });
  await pg.reload(); await pg.waitForTimeout(200);
  await newWorld(pg); await pg.waitForTimeout(200);
  await pg.evaluate(() => { const g = window.__lumen.game; g.player.x = g.nexus.x; g.player.y = g.nexus.y + 40; g.bank.lumen = 35; g.demo = true; });
  await pg.keyboard.press('e'); await pg.waitForTimeout(100);
  await pg.click('#matrix .tabs button[data-tab="research"]');
  const before = await pg.locator('#upgrade-list [data-id^="arc-"]').count();
  await pg.click('#upgrade-list [data-id="arc"] .buy:not([disabled])');
  await pg.evaluate(() => { window.__lumen.game.bank.lumen = 20; document.querySelector('#matrix .tabs button[data-tab="core"]').click(); document.querySelector('#matrix .tabs button[data-tab="research"]').click(); });
  const row = k => pg.evaluate(k => { const r = document.querySelector(`#upgrade-list [data-id="arc-${k}"]`), b = r && r.querySelector('.buy'); return r && [r.querySelector('.u-val').textContent.trim(), b.textContent.trim(), !b.disabled].join(' | '); }, k);
  const r0 = [await row('jumps'), await row('power')];
  await pg.click('#upgrade-list [data-id="arc-power"] .buy');
  const r1 = [await row('jumps'), await row('power')], sv = await pg.evaluate(() => window.__lumen.game.toSave().arcLevels);
  if (process.env.ARC_ROWS_SHOT) { await pg.setViewportSize({ width: 390, height: 844 }); await pg.locator('#upgrade-list [data-id="arc-power"]').scrollIntoViewIfNeeded(); await pg.screenshot({ path: process.env.ARC_ROWS_SHOT }); await pg.setViewportSize({ width: 1280, height: 800 }); }
  check('S-126 Research tab: Arc Jumps and Arc Power stand under Arc once it is bought; ● 20 buys Power 1 and it is saved',
    before === 0 && /^2 jumps, 2 cells → 3 jumps, 3 cells \| .*20 \| true$/.test(r0[0]) && /^50 % → 63 % \| .*20 \| true$/.test(r0[1]) && / \| false$/.test(r1[0]) && /^63 % → 75 % \| .*35 \| false$/.test(r1[1]) && JSON.stringify(sv) === '{"jumps":0,"power":1}',
    JSON.stringify({ before, r0, r1, sv }));
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(100);
  await pg.keyboard.press('q'); await pg.waitForTimeout(150);
  const r = await pg.evaluate(async () => {
    const g = window.__lumen.game, { T, CELL } = await import('/src/config.js'), w = g.world;
    const gx = Math.floor(g.nexus.x / CELL) + 12, gy = Math.floor(g.nexus.y / CELL);
    for (let y = gy - 5; y <= gy + 5; y++) for (let x = gx - 5; x <= gx + 10; x++) w.cells[w.idx(x, y)] = Math.abs(y - gy) > 3 ? T.ROCK : T.EMPTY;
    for (let a = 3; a <= 7; a++) for (let b = -1; b <= 1; b++) if ((a + b) % 3) w.cells[w.idx(gx + a, gy + b)] = T.CRYSTAL;
    w.cells[w.idx(gx + 3, gy)] = T.CRYSTAL;
    for (let y = gy - 5; y <= gy + 5; y++) for (let x = gx - 5; x <= gx + 10; x++) w.markDirty(x, y);
    Object.assign(g.player, { x: (gx + 0.5) * CELL, y: (gy + 0.5) * CELL, vx: 0, vy: 0, angle: 0 });
    return { mode: g.beamMode, glyph: document.getElementById('mode-glyph').textContent, name: document.getElementById('mode-name').textContent };
  });
  await pg.mouse.move(1000, 400); await pg.mouse.down(); await pg.waitForTimeout(500);
  const arcs = await pg.evaluate(() => (window.__lumen.game.beam.arcs || []).length);
  const drawn = await pg.evaluate(async () => { // the cells drawCrackAt is asked for in a few frames, less the ray's own
    const { renderer: R, game: g } = window.__lumen, was = R.drawCrackAt, seen = new Set(); R.drawCrackAt = (c, t) => { if (!g.beam.rays.some(r => r.target && r.target.x === t.x && r.target.y === t.y)) seen.add(t.x + ',' + t.y); return was.call(R, c, t); };
    for (let i = 0; i < 20; i++) await new Promise(requestAnimationFrame);
    R.drawCrackAt = was; return seen.size; });
  if (shot) await pg.screenshot({ path: shot });
  await pg.mouse.up();
  check('S-55 arc: bought in the Research tab, Q → Arc, the ⟂ button shows ↯ Arc, a vein shows jumps in play, and the jumped cells are drawn cracked (S-126)',
    r.mode === 'arc' && r.glyph === '↯' && r.name === 'Arc' && arcs > 0 && drawn > 0, JSON.stringify({ ...r, arcs, drawn }));
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: process.argv.includes('--browser') || !!process.env.ARC_SHOT, shot: process.env.ARC_SHOT });

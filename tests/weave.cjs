// S-79a Weave beam mode checks (D-237, weave.js). smoke.cjs calls nodeChecks + browserChecks. Node: research 45 ●, Weave
// last in the Q cycle; held fire lays a woven cell on the open cell before the ray's first hit, one per 0.25 s, 1 ◆ from
// cargo (never the bank; 0 ◆ carried refuses, hinting once per hold); never on a body or in the Nexus ring; any beam hit
// opens it with no loot; it opens at 45 s; the 25th retires the oldest; a save + load has none; `world.breaks` moves on lay
// and open; Drift = Surge. Browser: buy it, Q to Weave (⊠), lay a wall in play, a screenshot (WEAVE_SHOT).
const { newWorld } = require('./pinworld.cjs');
const audio = new Proxy({}, { get: () => () => {} });
const fire = () => ({ move: { x: 0, y: 0 }, aim: { x: 1, y: 0 }, fire: true });
const idle = (extra = {}) => ({ move: { x: 0, y: 0 }, aim: null, fire: false, ...extra });

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { T, CELL, WEAVE_MAX } = await import('../src/config.js');
  const { buyResearch } = await import('../src/research.js');
  const { unlockedModes } = await import('../src/beam.js');
  const { layWoven, weaveRefusal } = await import('../src/weave.js');

  // Research + cycle.
  const g = new Game({ seed: 77, mode: 'drift', audio });
  Object.assign(g.research, { wide: true, pulse: true, arc: true });
  g.bank.lumen = 44; const poor = buyResearch(g, 'weave');
  g.bank.lumen = 45; const bought = buyResearch(g, 'weave');
  const seq = [];
  for (let i = 0; i < 5; i++) { g.update(1 / 60, idle({ beamMode: true })); seq.push(g.beamMode); }
  check('S-79a weave: research 45 ●; Q cycles focus → wide → pulse → arc → weave → focus', !poor && bought && g.bank.lumen === 0
    && unlockedModes(g).join() === 'focus,wide,pulse,arc,weave' && seq.join() === 'wide,pulse,arc,weave,focus', JSON.stringify({ poor, bought, seq }));

  // A lab south of the Nexus, outside its ring: an open hall, a rock wall 3 cells east of the core, which faces east.
  const lab = (m = 'drift', carried = 10) => {
    const h = new Game({ seed: 77, mode: m, audio }), w = h.world, gx = w.cx + 2, gy = w.cy + 12;
    h.spawnTimer = 1e9; h.enemies = [];
    for (let y = gy - 4; y <= gy + 4; y++) for (let x = gx - 4; x <= gx + 12; x++) { w.cells[w.idx(x, y)] = x === gx + 3 ? T.ROCK : T.EMPTY; w.broken[w.idx(x, y)] = x === gx + 3 ? 0 : 1; }
    Object.assign(h.player, { x: (gx + 0.5) * CELL, y: (gy + 0.5) * CELL, vx: 0, vy: 0, angle: 0 });
    h.research.weave = true; h.beamMode = 'weave'; h.cargo.shard = carried; h.bank.shard = 50;
    const run = (secs, intent = fire) => { for (let i = 0; i < Math.round(60 * secs); i++) { h.update(1 / 60, intent()); Object.assign(h.player, { x: (gx + 0.5) * CELL, y: (gy + 0.5) * CELL, vx: 0, vy: 0, angle: 0 }); } };
    return { h, w, gx, gy, run, at: (dx, dy = 0) => w.get(gx + dx, gy + dy) };
  };

  // Lay: first frame of a hold, on the cell before the wall; then one more per 0.25 s, each before the last.
  const a = lab(), b0 = a.w.breaks;
  a.run(1 / 60);
  const first = { cell: a.at(2), cargo: a.h.cargo.shard, bank: a.h.bank.shard, breaks: a.w.breaks - b0 };
  a.run(0.26);
  check('S-79a weave: a hold lays the open cell before the ray\'s hit at once, then the next every 0.25 s; 1 ◆ from cargo, none from the bank; breaks moves',
    first.cell === T.WOVEN && first.cargo === 9 && first.bank === 50 && first.breaks === 1 && a.at(1) === T.WOVEN && a.h.cargo.shard === 8
    && a.h.weave.live.length === 2 && a.at(3) === T.ROCK, JSON.stringify({ first, two: a.at(1), cargo: a.h.cargo.shard, live: a.h.weave.live.length }));

  // 0 ◆ carried (a full bank): refused, the hint once per hold, nothing laid.
  const p = lab('drift', 0);
  let hints = 0; const n0 = p.h.notify.bind(p.h); p.h.notify = k => { if (k === 'weave-refused') hints++; return n0(k); };
  p.run(1); const held1 = hints; p.run(0.1, idle); p.run(0.5);
  check('S-79a weave: 0 ◆ carried refuses (never the bank), the hint once per hold', p.at(2) === T.EMPTY && p.h.weave.live.length === 0
    && p.h.bank.shard === 50 && p.h.weave.refused === 'shards' && held1 === 1 && hints === 2, JSON.stringify({ held1, hints, why: p.h.weave.refused }));

  // Never on a body (a pickup on the cell), never in the Nexus ring, never inside a vault.
  const q = lab();
  q.h.pickups.push({ x: (q.gx + 2.5) * CELL, y: (q.gy + 0.5) * CELL, vx: 0, vy: 0, kind: 'prism', age: 0, r: 4, kept: true });
  const onBody = weaveRefusal(q.h, q.gx + 2, q.gy), onCore = weaveRefusal(q.h, q.gx, q.gy);
  const nx = Math.floor(q.h.nexus.x / CELL), ny = Math.floor(q.h.nexus.y / CELL);
  q.w.cells[q.w.idx(nx + 5, ny)] = T.EMPTY;
  const ring = weaveRefusal(q.h, nx + 5, ny), v = q.w.vaults[0], vault = weaveRefusal(q.h, v.x, v.y + 1);
  q.run(0.3);
  // B-122 (audit 200): a placed item's cell (Beacon, Relay, Heat Sink, Ward, Decoy) is a body too.
  const items = ['beacons', 'relays', 'sinks', 'wards', 'decoys'].map(k => {
    const t = lab(), i = t.w.idx(t.gx + 2, t.gy); t.h[k].push({ i, x: (t.gx + 0.5) * CELL, y: (t.gy + 0.5) * CELL, r: 0, t: 0, hold: 0 });
    t.run(0.3); return `${k}:${weaveRefusal(t.h, t.gx + 2, t.gy)}:${t.at(2) === T.EMPTY ? 'open' : 'woven'}`;
  });
  check('S-79a weave: never on a placed item (Beacon, Relay, Heat Sink, Ward, Decoy; B-122)', items.every(s => s.endsWith(':body:open')), items.join(' '));
  check('S-79a weave: never on a body (pickup, the core), in the Nexus ring + 1 cell, or in a vault', onBody === 'body' && onCore === 'body'
    && ring === 'nexus' && vault === 'site' && q.at(2) === T.EMPTY && q.h.cargo.shard === 10, JSON.stringify({ onBody, onCore, ring, vault, cell: q.at(2) }));

  // Any beam hit opens it: one Focus frame, no loot, not counted as mined; `broken` keeps what the floor was.
  const r = lab();
  r.run(1 / 60); r.h.beamMode = 'focus';
  const mined = r.h.stats.mined, bits = r.w.broken[r.w.idx(r.gx + 2, r.gy)], b1 = r.w.breaks;
  r.run(1 / 60); r.run(0.5, idle);
  check('S-79a weave: one beam hit opens a woven cell; 0 loot, not mined, its broken bit unchanged',
    r.at(2) === T.EMPTY && r.h.pickups.length === 0 && r.h.stats.mined === mined && r.w.broken[r.w.idx(r.gx + 2, r.gy)] === bits
    && r.w.breaks === b1 + 1 && r.h.weave.live.length === 0, JSON.stringify({ cell: r.at(2), pickups: r.h.pickups.length, mined: r.h.stats.mined - mined, live: r.h.weave.live.length }));

  // 45 s: still standing at 44.9, open at 45.1 (breaks moves again).
  const l = lab();
  l.run(1 / 60); const b2 = l.w.breaks;
  l.run(44.8, idle); const at449 = l.at(2);
  l.run(0.3, idle);
  check('S-79a weave: a woven cell stands 45 s, then opens (breaks moves)', at449 === T.WOVEN && l.at(2) === T.EMPTY && l.w.breaks === b2 + 1
    && l.h.weave.live.length === 0, JSON.stringify({ at449, after: l.at(2), breaks: l.w.breaks - b2 }));

  // S-85 (D-264): a cell that opens by itself gives its ◆ back to cargo if there is room; one beamed open, one the cap
  // retires, or one opening on full cargo gives none. Drift = Surge.
  const refund = (m2 = 'drift') => {
    const x = lab(m2); x.run(1 / 60); const laid = x.h.cargo.shard; x.run(45.3, idle);
    return { laid, back: x.h.cargo.shard, cell: x.at(2) };
  };
  const rd = refund('drift'), rs = refund('surge');
  const beamed = lab(); beamed.run(1 / 60); beamed.h.beamMode = 'focus'; beamed.run(1 / 60); const bc = beamed.h.cargo.shard; beamed.run(46, idle);
  const full = lab(); full.run(1 / 60); const cap = full.h.stat('cargo'); full.h.cargo.shard = cap - full.h.cargoTotal() + full.h.cargo.shard; full.run(45.3, idle);
  const capr = lab('drift', 40);
  for (let k = 0; k <= WEAVE_MAX; k++) layWoven(capr.h, capr.gx - 3 + (k % 13), capr.gy + 2 + Math.floor(k / 13));
  const afterRetire = capr.h.cargo.shard;
  const sum85 = { rd, rs, beamed: [bc, beamed.h.cargo.shard], full: [full.h.cargoTotal(), cap], retire: [afterRetire, 40 - WEAVE_MAX - 1] };
  check('S-85 weave: a cell left 45 s gives 1 ◆ back to cargo; beamed open, cap-retired or on full cargo gives none (cargo stays at the cap); Drift = Surge',
    rd.laid === 9 && rd.back === 10 && rd.cell === T.EMPTY && JSON.stringify(rd) === JSON.stringify(rs) && bc === beamed.h.cargo.shard
    && full.h.cargoTotal() === cap && afterRetire === 40 - WEAVE_MAX - 1, JSON.stringify(sum85));

  // The 25th retires the oldest.
  const m = lab('drift', 40);
  for (let k = 0; k <= WEAVE_MAX; k++) layWoven(m.h, m.gx - 3 + (k % 13), m.gy + 2 + Math.floor(k / 13));
  check(`S-79a weave: at most ${WEAVE_MAX} live; the ${WEAVE_MAX + 1}th retires the oldest`, m.h.weave.live.length === WEAVE_MAX
    && m.at(-3, 2) === T.EMPTY && m.at(-2, 2) === T.WOVEN && m.at(-3 + (WEAVE_MAX % 13), 2 + Math.floor(WEAVE_MAX / 13)) === T.WOVEN, JSON.stringify({ live: m.h.weave.live.length }));

  // A save + load has no woven cell (the floor reads open), and no format change is needed.
  const s = lab('drift');
  s.run(0.6);
  const laid = s.h.weave.live.map(c => s.w.idx(c.x, c.y)), save = JSON.parse(JSON.stringify(s.h.toSave()));
  const back = new Game({ seed: 77, mode: 'drift', audio, save });
  check('S-79a weave: a save + load holds no woven cell (they read as open) and no Weave state', laid.length >= 2
    && laid.every(i => back.world.cells[i] === T.EMPTY) && !back.world.cells.includes(T.WOVEN) && back.weave.live.length === 0 && !('weave' in save),
    JSON.stringify({ laid: laid.length }));

  // Drift = Surge: the same hold lays the same cells for the same ◆.
  const sig = m2 => { const x = lab(m2); x.run(1.1); return JSON.stringify([x.h.weave.live.map(c => [c.x - x.gx, c.y - x.gy]), x.h.cargo.shard]); };
  const dS = sig('drift'), sS = sig('surge');
  check('S-79a weave: Drift = Surge (same cells, same ◆)', dS === sS, `${dS} / ${sS}`);

  // S-79c (D-245): huntrun --weave prints a Weave row per mode (cells laid > 0, ◆ spent = laid) and the bounds line. A short
  // run proves the report works. S-79d2 (D-262): the bounds read out of band at 32 seeds, so they stay a report (not gated).
  const out = await require('./gates.cjs').run('huntrun.mjs', ['--rings=deep', '--no-echo', '--weave', '--why', '--seeds=1', '--minutes=2']); // S-79d1: + --why
  const rows = out.split('\n').filter(l => / \+ Weave: /.test(l)), nums = rows.map(l => [/cells laid (\d+)/.exec(l), /◆ spent (\d+)/.exec(l)]);
  check('S-79c weave: huntrun --weave prints a Drift and a Surge Weave row (cells laid > 0, ◆ spent = laid) and the bounds line (S-79d2: + the ◆-refunded saving, report only, D-262)',
    rows.length === 2 && nums.every(([a, b]) => a && b && +a[1] > 0 && a[1] === b[1]) && /^weave \(deep\): saving Drift .* sealed \d+, later reached the core \d+.*; ◆ refunded \(S-79d2 report: the saving if the cells were free\) Drift \S+ %, Surge \S+ % \(report, not gated: D-262\)$/m.test(out),
    rows.map(l => l.slice(0, 90)).join(' | ') || out.slice(-200));
  // S-79d1 (D-248): --why prints a plain and a Weave contact row per mode (contacts, hull, stacked, after a seal, beam off
  // the toucher, bot time) and a haul row, from the same run.
  const why = out.split('\n').filter(l => /^deep (drift|surge) why (plain|Weave): contacts \d+, hull \d+ .*stacked .*after a seal .*beam off the toucher .*bot time .*cells mined \d+/.test(l));
  check('S-79d1 weave: huntrun --why prints plain + Weave contact rows for Drift and Surge and a haul row each',
    why.length === 4 && (out.match(/^deep (drift|surge) why haul: raw with \d+ \/ Weave \d+/gm) || []).length === 2, why.map(l => l.slice(0, 60)).join(' | ') || out.slice(-200));

  // Audit 204, B-124: 'stacked' counts OTHER hunters touching in the 2 s before or in the same frame. One hunter re-hitting
  // every 0.9 s is not a stack; two touching in one frame both are.
  {
  const { whyTrace } = await import('../tools/whytrace.mjs');
  const { GLITCH_HIT_CD_S } = await import('../src/config.js');
  const fake = hs => ({ hunters: hs, player: { integrity: 1 }, hunt: { taken: 0 }, beam: {}, stats: { mined: 0 }, destabilize() {} });
  const mk = () => ({ hunter: 'tracer', hitCd: 0, hp: 1, maxHp: 1 });
  const a = mk(), b = mk(), tr = whyTrace(), g1 = fake([a]);
  tr.setup(g1);
  for (let i = 0; i < 20; i++) { a.hitCd = Math.max(0, a.hitCd - 0.1); if (i === 2 || i === 11) a.hitCd = GLITCH_HIT_CD_S; tr.tick(g1, 0.1); }
  const tr2 = whyTrace(), g2 = fake([a, b]); a.hitCd = 0; tr2.setup(g2); tr2.tick(g2, 0.1); a.hitCd = b.hitCd = GLITCH_HIT_CD_S; tr2.tick(g2, 0.1);
  check('audit 204 B-124: whytrace "stacked" ignores a hunter\'s own re-hits and counts two hunters in one frame',
    tr.out.length === 2 && tr.out.every(c => c.before === 0) && tr2.out.length === 2 && tr2.out.every(c => c.before === 1),
    JSON.stringify([tr.out.map(c => c.before), tr2.out.map(c => c.before)]));
  }

  // Audit 204, B-125: --seed=k is one run per row, so no gate verdict (B-092), and a k outside the set is refused.
  const one = await require('./gates.cjs').run('huntrun.mjs', ['--rings=deep', '--mode=drift', '--no-echo', '--seed=2', '--minutes=1']);
  const bad = await require('./gates.cjs').run('huntrun.mjs', ['--rings=deep', '--no-echo', '--seed=9']).then(() => 'ran', () => 'refused');
  check('audit 204 B-125: huntrun --seed=k prints no gate verdict (one seed), --seed past --seeds is refused',
    /^gate: no verdict \(1 seeds < 8, B-092; --seed=2, B-125\)/m.test(one) && bad === 'refused', `${(one.match(/^gate: .*/m) || ['—'])[0]} / ${bad}`);
}

async function browserChecks(browser, url, check, errors, shot) {
  const pg = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  pg.on('pageerror', e => errors.push('weave: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.removeItem('lumencore.save.v1'); } catch {} });
  await pg.reload(); await pg.waitForTimeout(200);
  await newWorld(pg); await pg.waitForTimeout(200);
  await pg.evaluate(() => { const g = window.__lumen.game; g.player.x = g.nexus.x; g.player.y = g.nexus.y + 40; g.bank.lumen = 45; g.demo = true; });
  await pg.keyboard.press('e'); await pg.waitForTimeout(100);
  await pg.click('#matrix .tabs button[data-tab="research"]');
  await pg.click('#upgrade-list [data-id="weave"] .buy:not([disabled])');
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(100);
  await pg.keyboard.press('q'); await pg.waitForTimeout(150);
  const r = await pg.evaluate(async () => {
    const g = window.__lumen.game, { T, CELL } = await import('/src/config.js'), w = g.world;
    const gx = Math.floor(g.nexus.x / CELL) + 12, gy = Math.floor(g.nexus.y / CELL);
    for (let y = gy - 5; y <= gy + 5; y++) for (let x = gx - 5; x <= gx + 10; x++) w.cells[w.idx(x, y)] = Math.abs(y - gy) > 3 || x === gx + 6 ? T.ROCK : T.EMPTY;
    for (let y = gy - 5; y <= gy + 5; y++) for (let x = gx - 5; x <= gx + 10; x++) w.markDirty(x, y);
    Object.assign(g.player, { x: (gx + 0.5) * CELL, y: (gy + 0.5) * CELL, vx: 0, vy: 0, angle: 0 });
    g.cargo.shard = 10;
    return { mode: g.beamMode, glyph: document.getElementById('mode-glyph').textContent, name: document.getElementById('mode-name').textContent };
  });
  await pg.mouse.move(1000, 400); await pg.mouse.down(); await pg.waitForTimeout(700);
  await pg.mouse.up(); await pg.mouse.move(1000, 300); await pg.mouse.down(); await pg.waitForTimeout(300); await pg.mouse.up();
  await pg.waitForTimeout(100);
  const live = await pg.evaluate(() => window.__lumen.game.weave.live.length);
  if (shot) await pg.screenshot({ path: shot });
  check('S-79a weave: bought in the Research tab, Q → Weave, the ⟂ button shows ⊠ Weave, a hold lays woven cells in play',
    r.mode === 'weave' && r.glyph === '⊠' && r.name === 'Weave' && live >= 2, JSON.stringify({ ...r, live }));
  // S-85 (D-264): in play, the cells' time runs out: each gives its ◆ back to cargo with a Shard glint, no toast.
  const before = await pg.evaluate(() => { const g = window.__lumen.game; for (const c of g.weave.live) c.age = 44.98; return { shard: g.cargo.shard, n: g.weave.live.length, toast: document.getElementById('toast').textContent }; });
  await pg.waitForTimeout(120);
  const after = await pg.evaluate(() => { const g = window.__lumen.game; return { shard: g.cargo.shard, n: g.weave.live.length, glint: g.particles.filter(q => q.color === '#2ef2ff').length, toast: document.getElementById('toast').textContent }; });
  if (shot) await pg.screenshot({ path: shot.replace(/(\.png)?$/, '-refund.png') });
  check('S-85 weave: in play, cells that open by themselves give their ◆ back to cargo, with a Shard glint and no toast',
    after.n === 0 && after.shard === before.shard + before.n && after.glint > 0 && after.toast === before.toast, JSON.stringify({ before, after }));
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: process.argv.includes('--browser') || !!process.env.WEAVE_SHOT, shot: process.env.WEAVE_SHOT });

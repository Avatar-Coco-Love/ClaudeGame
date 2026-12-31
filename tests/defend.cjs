// S-129 Defend the Nexus (src/defend.js, defendui.js, defendview.js; D-538, D-547). smoke.cjs calls both. Node: when it can start; the waves by rank, the
// same in both modes from one seed; a piece taken, carried back the way it came, won back; a wall in the way is cut; what a pot pays and that nothing of
// the player's ever falls; every way it ends, and the wait after each, a reload too; other spawns wait; the banner; the gate. Browser: the row at 390 px
// and at 320 px Large, the start, the marks, the pips and raiders, the toast, the rank held after a reload. DEFEND_SHOT=dir writes screenshots.
const { newWorld } = require('./pinworld.cjs'), { until } = require('./waits.cjs');
const J = JSON.stringify, SEED = 4242;

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js'), { CELL, T, GLITCH_TIER, NEXUS_RADIUS, WEAVE_COST, RESEARCH, KINDS } = await import('../src/config.js'), C = await import('../src/config-2.js');
  const D = await import('../src/defend.js'), { beamFoes } = await import('../src/spitter.js'), { bossRead } = await import('../src/bossbar.js'), { fieldAt } = await import('../src/flow.js'), { upgradeSave, STEPS } = await import('../src/save.js');
  const audio = new Proxy({}, { get: () => () => {} }), STILL = { move: { x: 0, y: 0 }, aim: null, fire: false };
  /** A world with one tunnel `len` cells long out of the ring, east; the core in the ring, out of its way. */
  const make = (mode = 'drift', len = 24) => { const g = new Game({ seed: SEED, mode, audio, size: 256 }), w = g.world; g.undertow.off = g.vents.off = true; g.spawnTimer = 1e9; g.weather.force = g.rift.force = g.wander.force = 'off';
    for (let x = w.cx + 1; x <= w.cx + 5 + len; x++) if (w.get(x, w.cy) !== T.EMPTY) w.destroy(x, w.cy); g.hold = () => Object.assign(g.player, { x: g.nexus.x, y: g.nexus.y + 130, vx: 0, vy: 0 }); g.hold(); return g; };
  const go = (g, s, each = () => {}) => { for (let i = 0; i < s * 60; i++) { g.hold(); g.update(1 / 60, STILL); if (each() === false) return i / 60; } return s; };
  const killAll = g => { for (const e of g.defend.run ? g.defend.run.raiders : []) if (e.fade === undefined) e.hp = 0; }, win = (g, r) => { const ok = D.startDefend(g, r); go(g, 120, () => { killAll(g); return !!g.defend.run; }); return ok; };

  { const g = make('drift', 24), short = make('drift', 3), out = make(), wake = make(), boss = make(); out.player.x += 400; wake.wake = {}; boss.bossAwake = true; const tut = make(); tut.tutorial = {};
    const said = [g, short, out, wake, boss, tut].map(D.defendBlock), no = [D.startDefend(short, 1), D.startDefend(g, 2), D.startDefend(g, 0), D.startDefend(g, 1.5), D.startDefend(g, 1), D.startDefend(g, 1)];
    check('S-129 it starts at the Nexus with a tunnel of 14 steps, not in a Wake, by an awake boss, in the tutorial, on a rank not open yet, or twice', J(said) === '["","dig","busy","busy","busy","busy"]' && J(no) === '[false,false,false,false,true,false]', J({ said, no })); }

  { const waves = (mode, rank) => { const g = make(mode); g.god = true; g.defend.held = rank - 1; D.startDefend(g, rank); const f = D.nexusField(g), out = [], seen = new Set(), born = []; let wave = 0;
      go(g, 200, () => { const r = g.defend.run; if (!r) return false; if (r.wave !== wave) { wave = r.wave; out.push({ n: r.plan.length, at: J(r.plan), ways: r.ways.length }); } for (const e of r.raiders) { if (!seen.has(e)) { seen.add(e); born.push([g.stats.time, fieldAt(f, e.trail[0], e.trail[1]), e.maxHp, e.speed]); } } killAll(g); return true; });
      return { out, born }; };
    const bad = []; for (let r = 1; r <= 5; r++) { const a = waves('drift', r), b = waves('surge', r), t = r - 1; if (J(a.out) !== J(b.out)) bad.push(['modes', r]);
      if (J(a.out.map(o => o.n)) !== J([3 + r, 4 + r, 5 + r]) || a.out.some(o => o.ways !== 1) || a.born.length !== 12 + 3 * r) bad.push(['count', r, a.out.map(o => o.n), a.born.length]);
      if (a.born.some(([, s, hp, v]) => s < 14 || s > 22 || Math.abs(hp - (GLITCH_TIER.hp[0] + t * GLITCH_TIER.hp[1])) > 1e-9 || Math.abs(v - 0.9 * (GLITCH_TIER.speed[0] + t * GLITCH_TIER.speed[1])) > 1e-9)) bad.push(['raider', r]);
      if (Math.abs(a.born[1][0] - a.born[0][0] - 1.5) > 0.03) bad.push(['apart', a.born[1][0] - a.born[0][0]]); }
    check('S-129 three waves of 3 + r, 4 + r and 5 + r raiders, 1.5 s apart, a Glitch of tier r − 1 each at 0.9 of its speed, from 14–22 steps out; Drift and Surge the same from one seed', !bad.length, J(bad)); }

  { const g = make(); D.startDefend(g, 1); const r = g.defend.run; let e = null, took = null; go(g, 30, () => { e = e || r.raiders[0]; return !(e && e.piece); }); took = [r.pot, e.home, Math.hypot(e.x - g.nexus.x, e.y - g.nexus.y) <= C.DEFEND_GRAB + 4];
    const start = [e.trail[0], e.trail[1]], rest = r.raiders.filter(q => q !== e); rest.forEach(q => { q.hp = 0; }); go(g, 1 / 60); const before = r.pot; e.hp = 0; go(g, 1 / 60); const back = [before, r.pot, r.raiders.includes(e)];
    let f = null; go(g, 30, () => { f = f || r.raiders.find(q => q.piece); return !f; }); const s2 = [f.trail[0], f.trail[1]]; go(g, 30, () => f.fade === undefined);
    check('S-129 one that gets in takes a piece and runs; shot, the piece is back; not shot, it leaves where it came in and the piece is gone', J(took) === '[11,true,true]' && J(back) === '[11,12,false]' && Math.floor(f.x / CELL) === s2[0] && Math.floor(f.y / CELL) === s2[1] && r.out >= 1 && start.length === 2, J({ took, back, out: r.out })); }

  { const wall = async type => { const g = make(), w = g.world, x = w.cx + 9, y = w.cy, i = w.idx(x, y); w.cells[i] = type; if (type === T.SET) g.weave.set.add(i); w.breaks++;
      const can = D.defendBlock(g); D.startDefend(g, 1); let cutT = 0, stood = 0; go(g, 40, () => { const e = g.defend.run.raiders[0]; if (e && e.cut) cutT += 1 / 60; if (w.cells[i] === type) stood++; return w.cells[i] === type; }); return [can, w.get(x, y), Math.round(cutT * 10) / 10, g.cargo.shard]; };
    const a = await wall(T.WOVEN), b = await wall(T.SET);
    check('S-129 a wall across the only way in doesn\'t shut them out: 3 s to cut, woven or set, and set rock gives its ◆ back', a[0] === '' && a[1] === T.EMPTY && Math.abs(a[2] - 3) < 0.2 && a[3] === 0 && b[0] === '' && b[1] === T.EMPTY && Math.abs(b[2] - 3) < 0.2 && b[3] === WEAVE_COST, J({ a, b })); }

  { const worth = C.DEFEND_POT.map(p => p.prism * 3 + p.shard), paid = k => { const g = make(); Object.assign(g.bank, { shard: 7, prism: 5 }); D.startDefend(g, 1); g.defend.run.pot = k; D.endDefend(g, 'held'); return [g.bank.prism - 5, g.bank.shard - 7]; };
    check('S-129 the pots are worth 60, 75, 90, 105, 120 ◆; k of 12 pieces left pay k / 12 of each, rounded down, 1 ◆ at least', J(worth) === '[60,75,90,105,120]' && J([12, 6, 1].map(paid)) === '[[13,21],[6,10],[1,1]]', J([worth, [12, 6, 1].map(paid)])); }

  { const g = make(), first = win(g, 1), l1 = { ...g.defend.last }, wait = D.defendBlock(g); g.stats.time += 239; const near = D.defendBlock(g); g.stats.time += 2; const open = D.topRank(g), again = win(g, 1), l2 = { ...g.defend.last };
    check('S-129 a rank held opens the next, once; it can be held again after 4 min of play, not sooner', first && l1.why === 'held' && J(l1.pay) === '{"prism":13,"shard":21}' && l1.opened && wait === 'wait' && near === 'wait' && open === 2 && again && l2.why === 'held' && !l2.opened && g.defend.held === 1 && g.bank.prism === 26, J({ l1, l2, wait, near, open })); }

  { // Nobody at home: the pot goes, and nothing else.
    const out = ['drift', 'surge'].map(mode => { const g = make(mode); g.god = true; Object.assign(g.bank, { shard: 50, prism: 20, lumen: 3 }); Object.assign(g.cargo, { shard: 4 }); g.craft.ward = 1; g.defend.held = 4; const was = J([g.bank, g.cargo, g.craft]); let low = false; g.hold = () => Object.assign(g.player, { x: g.nexus.x, y: g.nexus.y - 300, vx: 0, vy: 0 }); // in the light, out of the ring: no deposit
      D.startDefend.call(null, g, 5); if (!g.defend.run) { Object.assign(g.player, { x: g.nexus.x, y: g.nexus.y + 60 }); D.startDefend(g, 5); } go(g, 200, () => { low = low || J([g.bank, g.cargo, g.craft]) !== was; return !!g.defend.run; }); return [g.defend.last.why, low, g.defend.held]; });
    check('S-129 (D-538) with nobody at home the pot is lost, and the bank, the cargo and the stock never move', J(out) === '[["lost",false,4],["lost",false,4]]', J(out)); }

  { const ends = { away: g => { g.hold = () => Object.assign(g.player, { x: g.nexus.x, y: g.nexus.y - g.nexusLight() - 40, vx: 0, vy: 0 }); }, death: g => { g.destabilize(); }, mode: g => { g.setMode('surge'); }, stopped: g => { g.endSeq = { t: 0 }; } }, got = {};
    for (const [k, how] of Object.entries(ends)) { const g = make(); D.startDefend(g, 1); go(g, 1); const bank = J(g.bank); how(g); const s = k === 'away' ? go(g, 20, () => !!g.defend.run) : go(g, 1 / 60) * 0; got[k] = [g.defend.last?.why, Math.round(s), J(g.bank) === bank, g.defend.held, D.defendWait(g) > 235]; }
    const g = make(); D.startDefend(g, 1); const hold = g.hold; ends.away(g); go(g, 9); g.hold = hold; go(g, 1); ends.away(g); go(g, 9);
    check('S-129 it ends unpaid after 10 s out of the Nexus\'s light, on a death, a mode switch and the ending, and the wait starts; 9 s and back is allowed', J(got) === J({ away: ['away', 10, true, 0, true], death: ['death', 0, true, 0, true], mode: ['mode', 0, true, 0, true], stopped: ['stopped', 0, true, 0, true] }) && !!g.defend.run, J(got)); }

  { const g = make(); g.stats.time = 1000; const back = s => new Game({ seed: SEED, mode: s.mode, audio, save: upgradeSave(JSON.parse(J(s))) }); g.defend.held = 2; D.startDefend(g, 1); go(g, 5); const s = JSON.parse(J(g.toSave())), m = back(s); m.hold = g.hold;
    const old = JSON.parse(J(s)); delete old.defend; old.v = STEPS.findIndex(f => String(f).includes('defend:')) + 1; const o = back(old), junk = [null, 7, [], { held: 9, at: 1e9 }, { held: -1, at: 'x' }, { held: 1.5, at: -4 }].map(defend => { const d = back({ ...JSON.parse(J(s)), defend }).defend; return [d.held, d.at === null ? null : Math.round(d.at)]; });
    check('S-129 saves: the rank held stays; one cut off by a reload is over and its wait begins; an old world has no rank and no wait; junk is harmless',
      m.defend.held === 2 && !m.defend.run && Math.round(D.defendWait(m)) === 240 && J(m.bank) === J(g.bank) && o.defend.held === 0 && o.defend.at === null && J(junk) === '[[0,null],[0,null],[0,null],[5,1005],[0,null],[0,null]]', J({ wait: D.defendWait(m), junk })); }

  { const g = make('surge'); g.god = true; g.mods.thieves = true; g.spawnTimer = 1; g.weather.force = null; const t = [g.spawnTimer, g.hunt.timer, g.hunt.pincer]; D.startDefend(g, 1); go(g, 8); const w = [g.spawnTimer, g.hunt.timer, g.hunt.pincer], b = bossRead(g); g.nexusLevels.lens = 1; g.player.x += 400; const { callBlock } = await import('../src/rift.js'), call = callBlock(g); D.endDefend(g, 'lost'); go(g, 2);
    check('S-129 other spawns wait, as in a Wake, and go on after it; the banner reads the wave and the pot, with no boss music', J(t) === J(w) && call === 'busy' && g.spawnTimer !== t[0] && b.name === 'Wave 1 of 3' && b.frac <= 1 && b.ring === null && bossRead(g) === null, J({ t, w, call, b })); }

  { const hit = mode => { const g = make(mode); D.startDefend(g, 1); go(g, 3.2); const e = g.defend.run.raiders[0]; g.hold = () => Object.assign(g.player, { x: e.x, y: e.y, vx: 0, vy: 0 }); e.hitCd = 0; g.player.invuln = 0; const h = g.player.integrity; const foes = beamFoes(g).includes(e); g.hold(); g.update(1 / 60, STILL); return [Math.round(h - g.player.integrity), foes]; }, d = hit('drift'), s = hit('surge');
    check('S-129 a raider\'s touch costs nothing in Drift and a tier 0 Glitch\'s hit in Surge; the beam, Wards and Echo find it', d[0] === 0 && s[0] >= GLITCH_TIER.dmg[0] - 1 && d[1] && s[1], J({ d, s })); }

  { const g = make(); D.startDefend(g, 1); go(g, 3.5); const e = g.defend.run.raiders[0], hp = e.hp; Object.assign(g.player, { x: e.x, y: e.y, vx: 0, vy: 0, angle: 0 }); g.update(1 / 60, { move: { x: 0, y: 0 }, aim: { x: 1, y: 0 }, fire: true }); check('S-129 a raider on the core is hit by the beam (as a hunter, B-123)', e.hp < hp, `${hp} → ${e.hp}`); }

  check('audit 449: Arc Beam\'s row names no number of jumps (Arc Jumps may say 3 or 4)', RESEARCH.find(r => r.id === 'arc').desc === 'Beam mode: hits jump to more of the same ore or creature' && NEXUS_RADIUS > C.DEFEND_GRAB && KINDS.length === 5);

  { const out = await require('./gates.cjs').run('defendrun.mjs', ['--threads=2']);
    check('S-129 gate (defendrun, 24 seeds): a new build holds rank 1 bare-handed (≥ 0.75, both modes), rank 2 only with Wards (≤ 0.5; two ≥ 0.9), a top build with four rank 5 (≥ 0.9)', /^gate .*: PASS$/m.test(out), out.split('\n').map(l => l.slice(0, 95)).join(' | ')); }
}

async function browserChecks(browser, url, check, errors, shot) {
  for (const [vw, vh, large] of [[390, 844, false], [320, 568, true]]) {
    const ctx = await browser.newContext({ viewport: { width: vw, height: vh }, hasTouch: true, isMobile: true }), pg = await ctx.newPage(), tag = `${vw}×${vh}${large ? ' Large' : ''}`; pg.on('pageerror', e => errors.push('defend: ' + e.message));
    await pg.goto(url); await pg.waitForFunction(() => window.__lumen); await newWorld(pg, true); await until(pg, () => window.__lumen.game.stats.time > 0.2);
    await pg.evaluate(large => { const g = window.__lumen.game; document.documentElement.classList.toggle('text-large', large); g.god = true; g.stats.upgrades = 1; g.stats.mined = 20; g.weather.force = g.rift.force = 'off'; g.player.x = g.nexus.x; g.player.y = g.nexus.y + 60; }, large);
    const open = async () => { await until(pg, () => !document.getElementById('matrix-btn').classList.contains('hidden')); await pg.tap('#matrix-btn'); await pg.tap('#matrix [data-tab="nexus"]'); };
    const row = () => pg.evaluate(() => { const e = document.getElementById('defend'); if (!e) return null; const b = e.querySelector('.d-go'), s = document.querySelector('#matrix .sheet'), sb = s.getBoundingClientRect(), r = [...e.querySelectorAll('button')].map(q => q.getBoundingClientRect());
      return { why: e.querySelector('.d-why').textContent, line: e.querySelector('.d-line').firstChild.textContent, off: b.disabled, ranks: [...e.querySelectorAll('.d-ranks button')].map(q => (q.disabled ? '-' : q.classList.contains('held') ? 'h' : 'o') + (q.classList.contains('on') ? '*' : '')).join(''), tap: Math.min(...r.map(q => Math.min(q.width, q.height))), inside: r.every(q => q.right <= sb.right && q.left >= sb.left) && s.scrollWidth <= s.clientWidth }; });
    await open(); const dig = await row();
    await pg.evaluate(() => { const g = window.__lumen.game, w = g.world; for (let d = 1; d <= 27; d++) for (const [x, y] of [[w.cx + d, w.cy], [w.cx, w.cy - d]]) if (w.get(x, y) !== 0) w.destroy(x, y); }); await until(pg, () => !document.querySelector('.d-go').disabled); const can = await row(); if (shot) await pg.screenshot({ path: `${shot}/defend-row-${vw}.png` });
    await pg.tap('.d-go'); await until(pg, () => window.__lumen.game.defend.run && window.__lumen.renderer.waysIn);
    const on = await pg.evaluate(() => ({ closed: document.getElementById('matrix').classList.contains('hidden'), ways: window.__lumen.renderer.waysIn.length })); await until(pg, () => !document.getElementById('boss-bar').classList.contains('hidden')); on.bar = await pg.evaluate(() => document.querySelector('#boss-bar b').textContent); on.hint = await pg.evaluate(() => document.getElementById('hint').textContent);
    if (shot) await pg.screenshot({ path: `${shot}/defend-ways-${vw}.png` });
    await until(pg, () => window.__lumen.game.defend.run.raiders.some(e => e.piece), null, 25000); if (shot) { await pg.evaluate(() => { window.__lumen.game.defend.run.pot = 8; }); await pg.waitForTimeout(120); await pg.screenshot({ path: `${shot}/defend-raid-${vw}.png` }); }
    // The last wave beaten: the toast, the wait, rank 2 open, and all of it after a reload.
    const toast = await pg.evaluate(async () => { const { endDefend } = await import('/src/defend.js'), g = window.__lumen.game; g.defend.run.pot = 9; endDefend(g, 'held'); const t0 = performance.now(); while (!/Nexus defended/.test(document.getElementById('toast').textContent) && performance.now() - t0 < 9000) await new Promise(q => setTimeout(q, 40)); return document.getElementById('toast').textContent; });
    await open(); const won = await row(); await pg.tap('.d-ranks button:nth-child(1)'); const one = await row(); await pg.tap('#matrix-close');
    if (shot) { await pg.waitForTimeout(150); await pg.screenshot({ path: `${shot}/defend-held-${vw}.png` }); }
    await pg.reload(); await pg.waitForFunction(() => window.__lumen); await pg.tap('#continue'); await until(pg, () => !window.__lumen.game.demo); const back = await pg.evaluate(() => { const d = window.__lumen.game.defend; return [d.held, d.at > 0, d.run]; });
    check(`S-129 ${tag}: the Defend row says what is missing, opens once a tunnel is long enough, and nothing spills; the later ranks wait`, dig?.off && dig.why === 'Dig a longer tunnel first.' && !can.off && can.why === '' && can.ranks === 'o*----' && can.line === 'Rank 1 of 5: up to ▲13 ◆21 ' && can.tap >= 40 && can.inside && dig.inside, J({ dig, can }));
    check(`S-129 ${tag}: a tap closes the sheet, marks the ways in and shows the wave; held, the pay is told, rank 2 is open, the wait is said; a reload keeps it`, on.closed && on.ways >= 1 && on.bar === 'Wave 1 of 3' && on.hint === 'Shoot the raiders before they reach the Nexus' && toast === 'Nexus defended: +9 ▲ +15 ◆. Rank 2 is open' && won.ranks === 'ho*---' && won.off && won.why === 'Again in 4 minutes.' && one.line === 'Rank 1 of 5, held: up to ▲13 ◆21 ' && J(back) === '[1,true,null]', J({ on, toast, won, one, back }));
    await ctx.close();
  }
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: true, shot: process.env.DEFEND_SHOT });

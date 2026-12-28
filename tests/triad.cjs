// S-103a the Triad checks (D-393, triad.js). smoke.cjs calls nodeChecks + browserChecks. Node: none on a 160 world nor while a
// boss stands; it rises within BOSS_WAKE_R after the tell; the Heart never enters a solid cell nor leaves the leash / ring
// over 600 steps on 8 seeds; a tether with one rock cell on its line is severed, an all-open one linked; a linked Node takes
// 0 (also through the beam's hp path), an unlinked one dies at 12; re-knit at 4 s only while the other two link; all three
// down bares the Heart (damage, faster steps, one Node back per 7 s); a Drift tether shoves + heats, no damage; loot once;
// the save upgrade + the down flag; a mode switch keeps the fight; the reset walks it home (B-159: even walled). S-103b Surge: the Heart steps toward the core and stops a
// cell short; a linked tether over the core hits 10 once per 1.5 s, a severed one never; an unlinked Node fires an ember at
// 3 s in sight (first shots staggered), none with rock between, none in Drift. S-103d: the bossrun --boss=triad gate. Browser: drawn live; page hidden resumes.
// Usage: node tests/triad.cjs [--browser] (TRIAD_SHOT=path.png)
const quiet = new Proxy({}, { get: () => () => {} });

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { stampBosses } = await import('../src/boss.js');
  const { makeTriad, updateTriad, triadHit, link } = await import('../src/triad.js');
  const { upgradeSave, SAVE_FORMAT } = await import('../src/save.js');
  const { CELL, T, BOSS_WAKE_R } = await import('../src/config.js');
  const C2 = await import('../src/config-2.js');
  const { TRIAD_TETHER_DMG, TRIAD_TETHER_CD_S, TRIAD_EMBER_S, TRIAD_EMBER_STAGGER } = C2;
  const { TRIAD_RISE_S, TRIAD_LEASH, TRIAD_NODE_HP, TRIAD_KNIT_S, TRIAD_KNIT_LONG_S, TRIAD_STEP_S, TRIAD_BARE_MUL, TRIAD_HEAT, TRIAD_HEART_HP, TRIAD_LOOT } = C2;
  const make = (seed = 4242, mode = 'drift', save) => { const g = new Game({ seed, mode, audio: quiet, save }); g.undertow.off = true; g.vents.off = true; g.enemies.length = 0; g.spawnTimer = 1e9; g.burrow.off = true; return g; };
  const downAll = g => { stampBosses(g, g.bosses.list.map(B => ({ ring: B.ring, down: true })), false); g.triad = makeTriad(g); return g.triad; };
  const at = (g, x, y) => { g.player.x = (x + 0.5) * CELL; g.player.y = (y + 0.5) * CELL; g.player.vx = g.player.vy = 0; };
  const run = (g, s, dt = 1 / 60) => { for (let t = 0; t < s - 1e-9; t += dt) { if (g.triad && g.triad.freeze) g.triad.ang = 0; updateTriad(g, dt); } };
  /** A live Triad in its open lair, the core 3 cells west of the centre, spin frozen (ang 0) unless asked. */
  const live = (seed = 4242, mode = 'drift') => { const g = make(seed, mode), t = downAll(g); at(g, t.cx - 3, t.cy); run(g, TRIAD_RISE_S + 0.05); t.freeze = true; return { g, t }; };

  { // where and when
    const g160 = new Game({ seed: 4242, mode: 'drift', audio: quiet, size: 160 });
    const g = make(), t = g.triad; at(g, t.cx, t.cy);
    g.bosses.list[0].down = true; run(g, 3); const oneUp = t.state;
    g.bosses.list[1].down = true; g.events.length = 0; run(g, 1 / 60); const stir = g.events.includes('triad') && /stirs/.test(t.toast);
    const s1 = t.state; run(g, TRIAD_RISE_S - 0.1); const s2 = t.state; run(g, 0.2); const s3 = t.state;
    const h = make(), u = downAll(h); at(h, u.cx + BOSS_WAKE_R + 1, u.cy); run(h, 3); const far = u.state;
    check('S-103a Triad: none on a 160 world; rests while a boss stands; the second boss down toasts "stirs"; rises within BOSS_WAKE_R after a 2 s tell; rests beyond it',
      g160.triad === null && oneUp === 'rest' && stir && s1 === 'rise' && s2 === 'rise' && s3 === 'live' && far === 'rest', JSON.stringify({ g160: g160.triad, oneUp, stir, s1, s2, s3, far }));
  }
  { // the Heart's walk: 600 steps on 8 seeds, tunnels dug from the lair, the core chasing
    const bad = []; let steps = 0;
    for (let k = 1; k <= 8; k++) {
      const g = make(k * 104729), t = downAll(g), w = g.world, rnd = (() => { let s = k * 9973; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
      for (let n = 0; n < 6; n++) { let x = t.cx, y = t.cy; for (let s = 0; s < 40; s++) { const d = Math.floor(rnd() * 4); x += [1, -1, 0, 0][d]; y += [0, 0, 1, -1][d]; if (w.get(x, y) !== T.BEDROCK && w.get(x, y) !== T.EMPTY) w.destroy(x, y); } }
      at(g, t.cx - 2, t.cy); run(g, TRIAD_RISE_S + 0.05);
      for (let s = 0; s < 600; s++) {
        if (s % 5 === 0) { const ox = Math.round((rnd() - 0.5) * 6), oy = Math.round((rnd() - 0.5) * 6); if (w.get(t.hx + ox, t.hy + oy) === T.EMPTY) at(g, t.hx + ox, t.hy + oy); }
        t.stepT = 0; run(g, 1 / 60); t.awayT = 0;
        if (w.get(t.hx, t.hy) !== T.EMPTY) bad.push(`${k}: solid at step ${s}`);
        if (Math.max(Math.abs(t.hx - t.cx), Math.abs(t.hy - t.cy)) > TRIAD_LEASH || w.ring(t.hx, t.hy) !== t.ring) bad.push(`${k}: off leash`);
      }
      steps += t.steps;
    }
    check('S-103a Triad: the Heart never enters a solid cell nor leaves the 24-cell leash / its ring over 600 steps on 8 seeds (and it moves)',
      bad.length === 0 && steps > 200, bad.slice(0, 3).join('; ') + ` steps ${steps}`);
  }
  { // Rule 1: links, shields
    const { g, t } = live(), w = g.world, N = t.nodes; t.ang = 0; t.stepT = 1e9; run(g, 1 / 60);
    const allLinked = t.links.every(Boolean) && N.every(n => !n.open);
    const mx = Math.floor((N[0].x + N[1].x) / 2 / CELL), my = Math.floor((N[0].y + N[1].y) / 2 / CELL);
    w.cells[my * w.w + mx] = T.ROCK; link(g, t);
    const cut = !t.links[0] && t.links[1] && t.links[2] && N.every(n => !n.open);
    const z = triadHit(g, N[0], 50), zHp = N[0].hp, beamPath = (N[1].hp -= 5, run(g, 1 / 60), N[1].hp === TRIAD_NODE_HP && N[1].alive);
    const qx = Math.floor((N[2].x + N[0].x) / 2 / CELL), qy = Math.floor((N[2].y + N[0].y) / 2 / CELL);
    w.cells[qy * w.w + qx] = T.ROCK; link(g, t);
    const open0 = N[0].open && !N[1].open && !N[2].open;
    const a = triadHit(g, N[0], TRIAD_NODE_HP - 0.01), aliveAt = N[0].alive; N[0].hp -= 0.02; run(g, 1 / 60);
    check('S-103a Triad rule 1: an open lair links all three; one rock cell on a tether severs it only; a linked Node takes 0 (direct and through the beam\'s hp); an unlinked one dies at 12',
      allLinked && cut && z === 0 && zHp === TRIAD_NODE_HP && beamPath && open0 && a > 0 && aliveAt && !N[0].alive, JSON.stringify({ allLinked, cut, z, beamPath, open0, a, aliveAt, dead: !N[0].alive }));
    // Rule 2: N0 down; N1–N2 linked → re-knit at 4 s; severed → never
    run(g, TRIAD_KNIT_S - 0.1); const before = N[0].alive; run(g, 0.2); const after = N[0].alive;
    N[0].open = true; triadHit(g, N[0], 99); const down2 = !N[0].alive;
    const rx = Math.floor((N[1].x + N[2].x) / 2 / CELL), ry = Math.floor((N[1].y + N[2].y) / 2 / CELL); w.cells[ry * w.w + rx] = T.ROCK;
    run(g, TRIAD_KNIT_S * 2); const severedKnit = N[0].alive;
    check('S-103a Triad rule 2: a fallen Node re-forms at 4 s (full hp) while the other two link; never while their tether is cut',
      !before && after && down2 && !severedKnit, JSON.stringify({ before, after, down2, severedKnit }));
  }
  { // Rule 3: bare Heart; and the Drift tether
    const { g, t } = live(7), N = t.nodes; t.stepT = 1e9; run(g, 1 / 60);
    const shielded = triadHit(g, t.heart, 10) === 0 && !t.foes.includes(t.heart);
    for (const n of N) { n.open = true; triadHit(g, n, 99); }
    const bareStep = t.stepT <= TRIAD_STEP_S * TRIAD_BARE_MUL + 1e-9; run(g, 1 / 60);
    const hit = triadHit(g, t.heart, 10), inFoes = t.foes.includes(t.heart);
    run(g, TRIAD_KNIT_LONG_S - 0.1); const n1 = N.filter(n => n.alive).length; run(g, 0.2); const n2 = N.filter(n => n.alive).length;
    const heartShut = triadHit(g, t.heart, 10) === 0; run(g, TRIAD_KNIT_LONG_S); const n3 = N.filter(n => n.alive).length;
    check('S-103a Triad rule 3: a shielded Heart takes 0; all three Nodes down bares it (damage lands, it steps × 0.6, it joins the beam\'s foes); Nodes return one per 7 s and shut it again',
      shielded && bareStep && hit === 10 && inFoes && n1 === 0 && n2 === 1 && heartShut && n3 === 2 && t.heart.held === TRIAD_HEART_HP - 10, JSON.stringify({ shielded, bareStep, hit, inFoes, n1, n2, heartShut, n3, hp: t.heart.held }));
  }
  {
    const { g, t } = live(99), N = t.nodes, p = g.player; t.stepT = 1e9; t.ang = 0; run(g, 1 / 60); t.ang = 0;
    const hull = p.integrity; g.heat = 0; p.x = (N[0].x + N[1].x) / 2; p.y = (N[0].y + N[1].y) / 2; p.vx = p.vy = 0;
    updateTriad(g, 1e-6); const v1 = Math.hypot(p.vx, p.vy), h1 = g.heat; updateTriad(g, 1e-6); const again = t.shoves;
    g.mode = 'surge'; updateTriad(g, 1 / 60); const kept = t.state === 'live' && N.every(n => n.alive) && t.heart.held === TRIAD_HEART_HP;
    check('S-103a Triad Drift tether: a linked tether over the core shoves it and adds 0.15 heat, once per cooldown, no damage; a mode switch keeps the fight',
      v1 > 100 && Math.abs(h1 - TRIAD_HEAT) < 1e-9 && again === 1 && p.integrity === hull && kept, JSON.stringify({ v1, h1, again, hull, now: p.integrity, kept }));
  }
  { // B-197 (audit 430): at the leash's end the best step lay outside, so it stood frozen there with its tethers whole (3 of 32 Drift fights never ended)
    const out = [];
    for (const mode of ['drift', 'surge']) for (const side of [1, -1]) {
      const { g, t } = live(4242, mode), w = g.world, y = t.cy, ex = t.cx + side * TRIAD_LEASH; g.god = true;
      for (let k = -8; k <= 4; k++) for (let j = -2; j <= 2; j++) { const x = ex + side * k; if (w.inBounds(x, y + j) && w.get(x, y + j) !== T.BEDROCK) w.cells[w.idx(x, y + j)] = T.EMPTY; }
      w.breaks++; t.hx = ex; t.hy = y; if (w.ring(ex, y) !== t.ring || w.ring(ex, y + 1) !== t.ring) continue;
      if (mode === 'surge') { w.cells[w.idx(ex - side, y)] = w.cells[w.idx(ex - side, y - 1)] = w.cells[w.idx(ex, y - 1)] = T.ROCK; w.breaks++; } // the way to the core goes round a corner on the edge (it held on the old code too)
      at(g, mode === 'surge' ? ex - side * 2 : ex - side, mode === 'surge' ? y - 1 : y); const was = t.steps; let inside = true;
      for (let s = 0; s < 6; s++) { t.stepT = 0; run(g, 1 / 60); inside = inside && Math.abs(t.hx - t.cx) <= TRIAD_LEASH && w.get(t.hx, t.hy) === T.EMPTY; }
      out.push({ mode, side, n: t.steps - was, inside });
    }
    check('B-197 Triad: at the end of its leash the Heart steps on along it (Drift away, Surge round to the core), never frozen, never past it',
      ['drift', 'surge'].every(m => out.some(o => o.mode === m)) && out.every(o => o.n > 0 && o.inside), JSON.stringify(out));
  }
  { // S-103b Surge: chase, one cell short; Drift flees (unchanged)
    const { g, t } = live(4242, 'surge'); g.god = true; at(g, t.cx - 4, t.cy); const w = g.world, core = [t.cx - 4, t.cy];
    let onCore = 0; for (let s = 0; s < 12; s++) { t.stepT = 0; run(g, 1 / 60); if (t.hx === core[0] && t.hy === core[1]) onCore++; }
    const gap = Math.max(Math.abs(t.hx - core[0]), Math.abs(t.hy - core[1])), surgeSteps = t.steps;
    const d0 = live(4242); at(d0.g, d0.t.cx - 4, d0.t.cy); for (let s = 0; s < 6; s++) { d0.t.stepT = 0; run(d0.g, 1 / 60); }
    const fled = Math.max(Math.abs(d0.t.hx - core[0]), Math.abs(d0.t.hy - core[1]));
    check('S-103b Triad Surge: the Heart steps toward the core and stops one cell short (never on its cell); in Drift it still steps away',
      w.get(core[0], core[1]) === T.EMPTY && gap === 1 && onCore === 0 && surgeSteps >= 3 && fled > 4, JSON.stringify({ gap, onCore, surgeSteps, fled }));
  }
  { // S-103b Surge tethers: a linked one over the core hits 10 once per 1.5 s; a severed one never
    const hits = cut => {
      const { g, t } = live(99, 'surge'), N = t.nodes, p = g.player, w = g.world; t.stepT = 1e9; run(g, 1 / 60);
      if (cut) { const qx = Math.floor((N[0].x * 3 + N[1].x) / 4 / CELL), qy = Math.floor((N[0].y * 3 + N[1].y) / 4 / CELL); w.cells[qy * w.w + qx] = T.ROCK; }
      const hull = p.integrity, times = []; let n = 0, kick = 0;
      for (let k = 0; k < 200; k++) { p.x = (N[0].x + N[1].x) / 2; p.y = (N[0].y + N[1].y) / 2; p.vx = p.vy = 0; p.invuln = Math.max(0, p.invuln - 1 / 60); t.ang = 0; updateTriad(g, 1 / 60); if (t.hurts > n) { n = t.hurts; times.push(k); kick = Math.hypot(p.vx, p.vy); } }
      return { hurts: t.hurts, lost: hull - p.integrity, times, linked: t.links[0], kick };
    };
    const a = hits(false), b = hits(true), gapF = a.times.length > 1 ? (a.times[1] - a.times[0]) / 60 : 0;
    check('S-103b Triad Surge tether: a linked tether over the core hits 10 + knockback once per 1.5 s; a severed one never hurts',
      a.linked && a.hurts === 3 && a.kick > 100 && a.lost === 3 * TRIAD_TETHER_DMG && Math.abs(gapF - TRIAD_TETHER_CD_S) < 0.05 && !b.linked && b.hurts === 0 && b.lost === 0, JSON.stringify({ a, b, gapF }));
  }
  { // S-103b embers: an unlinked Node fires at 3 s in sight; rock between → none; Drift → none
    const shoot = (mode, wall) => {
      const { g, t } = live(4242, mode), N = t.nodes, w = g.world; g.god = true; t.stepT = 1e9; run(g, 1 / 60);
      const stag = N.map(n => n.ember).join(',');
      for (const [a, b] of [[0, 1], [2, 0]]) { const qx = Math.floor((N[a].x + N[b].x) / 2 / CELL), qy = Math.floor((N[a].y + N[b].y) / 2 / CELL); w.cells[qy * w.w + qx] = T.ROCK; }
      if (wall) w.cells[t.cy * w.w + t.cx - 2] = T.ROCK;
      run(g, 1 / 60); const open = N.map(n => +n.open).join('');
      run(g, TRIAD_EMBER_S - 0.15); const e1 = t.embers; run(g, 0.3); const e2 = t.embers, bolts = g.bolts.length; run(g, TRIAD_EMBER_S); const e3 = t.embers;
      return { stag, open, e1, e2, e3, bolts };
    };
    const s = shoot('surge', false), r = shoot('surge', true), d = shoot('drift', false);
    check('S-103b Triad embers: an unlinked Node fires an ember every 3 s at a core in sight (first shots 1 s apart); none with rock between; none in Drift; linked Nodes never',
      s.stag === [0, 1, 2].map(k => TRIAD_EMBER_S + k * TRIAD_EMBER_STAGGER).join(',') && s.open === '100' && s.e1 === 0 && s.e2 === 1 && s.bolts === 1 && s.e3 === 2 && r.e3 === 0 && d.e3 === 0,
      JSON.stringify({ s, r, d }));
  }
  { // the reset (core away > 2 × BOSS_WAKE_R for TRIAD_RESET_S): whole again, it walks home and rests; B-159: a cell
    // walled on its way home (a woven / re-formed cell) once left it homing forever, live, weather and rifts held off
    const out = [];
    for (const [seed, wall] of [[4242, false], [4242, true], [7, true], [99, true]]) {
      const { g, t } = live(seed); t.freeze = false; run(g, 15); const off = Math.max(Math.abs(t.hx - t.cx), Math.abs(t.hy - t.cy));
      t.nodes[0].alive = false; g.player.x = (t.cx + 60) * CELL; g.player.y = t.cy * CELL; run(g, C2.TRIAD_RESET_S + 0.1);
      const healed = t.nodes.every(n => n.alive) && !!t.homing;
      if (wall && t.homing) { const H = t.homing, L = TRIAD_LEASH, d = (x, y) => H.d[(y - t.cy + L) * H.S + x - t.cx + L] ?? -1, here = d(t.hx, t.hy);
        const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([dx, dy]) => d(t.hx + dx, t.hy + dy) >= 0 && d(t.hx + dx, t.hy + dy) < here);
        if (n) g.world.cells[g.world.idx(t.hx + n[0], t.hy + n[1])] = T.ROCK; }
      let awake = false; for (let k = 0; k < 60 * 60; k++) { g.bossAwake = false; updateTriad(g, 1 / 60); awake = g.bossAwake; }
      out.push({ seed, wall, off, healed, state: t.state, home: [t.hx - t.cx, t.hy - t.cy], awake });
    }
    check('S-103a Triad reset: a core away > 2 × BOSS_WAKE_R for 20 s heals it whole, it walks home and rests (bossAwake off); B-159: a cell walled on its way home rebuilds the way (or rests), never homing forever',
      out.every(r => r.off >= 3 && r.healed && r.state === 'rest' && r.home[0] === 0 && r.home[1] === 0 && !r.awake), JSON.stringify(out));
  }
  { // down, loot once, save
    const { g, t } = live(31337); t.stepT = 1e9; run(g, 1 / 60);
    for (const n of t.nodes) { n.open = true; triadHit(g, n, 99); }
    run(g, 1 / 60); const n0 = g.pickups.length; g.events.length = 0;
    triadHit(g, t.heart, TRIAD_HEART_HP + 5); const n1 = g.pickups.length; triadHit(g, t.heart, 50); run(g, 1); const n2 = g.pickups.length;
    const want = Object.values(TRIAD_LOOT).reduce((a, b) => a + b, 0), toast = g.events.includes('triad') && /broken/.test(t.toast);
    const s = g.toSave(), back = make(31337, 'drift', JSON.parse(JSON.stringify(s)));
    const old = JSON.parse(JSON.stringify(make(5).toSave())); delete old.triad; old.v = 42;
    const up = upgradeSave(old), fresh = up && make(5, 'drift', up);
    check('S-103a Triad down: loot bursts once (shard 120, prism 40, calx 24), toast "broken"; saved triad 1 stays down after a reload; a format-42 save upgrades to triad 0 (SAVE_FORMAT)',
      n1 - n0 === want && n2 === n1 && toast && g.triadDown && s.triad === 1 && back.triadDown && back.triad.down && !!up && up.v === SAVE_FORMAT && up.triad === 0 && fresh.triadDown === false && fresh.triad.state === 'rest',
      JSON.stringify({ loot: n1 - n0, want, again: n2 - n1, toast, saved: s.triad, back: back.triadDown, up: up && [up.v, up.triad] }));
  }  { // S-103d gate (D-405): tools/bossrun.mjs --boss=triad (surgebot's `triad` route), the world as played, 32 seeds (D-521: 8 hid B-197 and the bot's open caves),
    // plus time to down median 1.5–2× the Crucible's (the plain bossrun.mjs gate of the same commit), per mode
    const [out, ref] = await Promise.all([require('./gates.cjs').run('bossrun.mjs', ['--boss=triad', '--seeds=32']), require('./gates.cjs').run('bossrun.mjs')]);
    const med = (o, boss, mode) => { const m = o.match(new RegExp(`^${boss} ${mode}: .*?min to down med ([0-9.]+)`, 'm')); return m ? Number(m[1]) : NaN; };
    const x = ['drift', 'surge'].map(m => med(out, 'triad', m) / med(ref, 'crucible', m)), line = out.split('\n').find(l => l.startsWith('gate')) || '';
    check('S-103d: the bossrun.mjs --boss=triad gate passes on 32 seeds (Surge / Drift time 0.8–1.25, Surge deaths median ≤ 1, every run down), time to down 1.5–2× the Crucible\'s in each mode',
      /PASS/.test(line) && x.every(v => v >= 1.5 && v <= 2), `× Crucible ${x.map(v => v.toFixed(2)).join(' / ')} | ` + out.trim().split('\n').map(l => l.slice(0, 70)).join(' | '));
  }
}

async function browserChecks(browser, url, check, errors, shot) {
  const { newWorld } = require('./pinworld.cjs');
  const pg = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  pg.on('pageerror', e => errors.push('triad: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.removeItem('lumencore.save.v1'); } catch {} });
  await pg.reload(); await pg.waitForTimeout(200);
  await newWorld(pg); await pg.waitForTimeout(300);
  await pg.evaluate(async () => {
    const g = window.__lumen.game, w = g.world, { T } = await import('./src/config.js'), { stampBosses } = await import('./src/boss.js'), { makeTriad } = await import('./src/triad.js');
    g.god = true; g.burrow.off = true; g.swarm.off = true; g.hunters.length = 0; g.hunt.off = true;
    stampBosses(g, g.bosses.list.map(B => ({ ring: B.ring, down: true })), false); g.triad = makeTriad(g);
    const t = g.triad;
    for (let j = -14; j <= 14; j++) for (let i = -14; i <= 14; i++) { // rock round a 1-cell tunnel east: the Heart flees into it, the rock cuts its tethers
      const x = t.cx + i, y = t.cy + j; if (w.get(x, y) === 0 || w.get(x, y) === T.EMPTY) w.cells[y * w.w + x] = j === 0 && i >= -5 && i <= 12 ? T.EMPTY : T.ROCK;
      if (j === 0 && i >= -5 && i <= 12) w.cells[y * w.w + x] = T.EMPTY; w.markDirty(x, y);
    }
    w.breaks++; w.reveal((t.cx + 0.5) * 32, (t.cy + 0.5) * 32, 14 * 32);
    g.player.x = (t.cx - 2.5) * 32; g.player.y = (t.cy + 0.5) * 32; g.player.vx = g.player.vy = 0;
  });
  await pg.waitForTimeout(9000);
  const a = await pg.evaluate(() => { const t = window.__lumen.game.triad; return { state: t.state, steps: t.steps, drawn: window.__lumen.renderer.triadDrawn, links: t.links.map(Number).join('') }; });
  if (shot) await pg.screenshot({ path: shot });
  await pg.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
  await pg.waitForTimeout(300);
  await pg.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); });
  await pg.waitForTimeout(2500);
  const b = await pg.evaluate(() => { const t = window.__lumen.game.triad; return { state: t.state, steps: t.steps }; });
  check('S-103a Triad (browser): risen and drawn, it flees into the tunnel (rock cuts a tether); page hidden mid-fight resumes the fight',
    a.state === 'live' && !!a.drawn && a.drawn.stubs >= 2 && a.steps > 0 && a.links !== '111' && b.state === 'live' && b.steps > a.steps, JSON.stringify({ a, b }));
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: process.argv.includes('--browser'), shot: process.env.TRIAD_SHOT });

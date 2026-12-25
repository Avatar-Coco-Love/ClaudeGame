// S-118a1 old works checks (work.js, road.js, D-487 / D-489). smoke.cjs calls both. Node: four halls a world, open, clear of every other
// family; a sleeping work is silent and says nothing unseen; what wakes it, once, in both modes; its missing posts stay; the
// preview's two lines; save, format 46, a grown world; death or a save on the waking frame.
// S-118a2 (D-491): an awake one powers the road joined to it, near or far from the Nexus; the pay's gate (tools/workrun.mjs).
// Browser: B in the gap wakes it, the toast, the map's mark. WORK_SHOT=prefix writes screenshots (asleep, in the gap, awake).
const { newWorld } = require('./pinworld.cjs');
const J = JSON.stringify, SEEDS = 24;
const go = (more = {}) => ({ move: { x: 0, y: 0 }, aim: null, fire: false, ...more });

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js'), { World } = await import('../src/world.js'), { T, CELL } = await import('../src/config.js');
  const { WORK, WORK_PAY, WORK_CLEAR } = await import('../src/config-2.js'), { roadGraph, roadPreview } = await import('../src/road.js');
  const { upgradeSave, STEPS } = await import('../src/save.js'), { growSave } = await import('../src/grow.js'), { packBits } = await import('../src/world.js');
  const cues = [], audio = new Proxy({}, { get: (_, k) => () => { cues.push(k); } });
  const mk = (o = {}) => { const g = new Game({ seed: 4242, mode: 'drift', audio, size: 256, ...o }); g.spawnTimer = 1e9; g.god = true; g.hunters.length = 0; g.hunt.off = true; return g; };
  const W = g => g.world.w, put = (g, i) => Object.assign(g.player, { x: (i % W(g) + 0.5) * CELL, y: (Math.floor(i / W(g)) + 0.5) * CELL, vx: 0, vy: 0 });
  const place = (g, i) => { g.craft.beacon = Math.max(1, g.craft.beacon); g.craft.last = 'beacon'; put(g, i); g.update(1 / 60, go({ place: true })); return g.placeResult; };
  const loot = g => g.pickups.reduce((o, p) => ({ ...o, [p.kind]: (o[p.kind] || 0) + (p.kept ? 1 : 0) }), {});
  const wokeN = g => g.events.filter(e => e === 'work').length;

  { const bad = [];
    for (const size of [160, 256]) for (let k = 1; k <= SEEDS; k++) {
      const g = new Game({ seed: k * 7919, mode: 'drift', audio, size }), w = g.world, N = w.w, S = g.works.sites, gel = g.gel.sites.flatMap(s => s.cells), xy = i => [i % N, Math.floor(i / N)];
      if (J(S.map(s => s.key)) !== J(['veil', 'veil', 'deep', 'deep'])) bad.push(`${size}/${k * 7919}: ${S.length}`);
      const pts = [...g.chords.sites, ...g.seeps.sites, ...g.bolides.sites, ...g.knots.sites, ...g.anomaly.sites, ...w.allVaults, ...g.spires].map(s => [s.x, s.y]).concat([...gel, ...g.seams.sites.flatMap(s => s.cells)].map(xy));
      const all = new Set();
      for (const s of S) { const fall = new Set(s.fall);
        for (const c of s.cells) { const [x, y] = xy(c); if (w.cells[c] !== (fall.has(c) ? T.ROCK : T.EMPTY) || all.has(c)) bad.push(`${k}: cell`); all.add(c); if (pts.some(p => Math.hypot(p[0] - x, p[1] - y) < WORK_CLEAR)) bad.push(`${k}: too close`); }
        if (fall.size !== WORK[s.key].fall.length * 3 || [...fall].some(c => !s.cells.includes(c)) || ![s.machine, ...s.posts, ...s.lay].every(n => w.cells[n.i] === T.EMPTY)) bad.push(`${k}: posts`); } }
    check(`S-118a1 old works: 2 Veil + 2 Deep in ${SEEDS} worlds at 160 and at 256; every hall open (a Deep one's rockfall 3 × 3), posts and machine on floor, ≥ ${WORK_CLEAR} cells from every other site`, !bad.length, bad.slice(0, 5).join('; ')); }

  // Asleep: its own links are there, dark; nothing is said, joined or told; nothing stands on its nodes.
  { const g = mk(), s = g.works.sites[0], R = roadGraph(g); cues.length = 0; for (let k = 0; k < 30; k++) g.update(1 / 60, go());
    const quiet = R.links.length >= 4 && R.links.every(l => !l.on && !l.bc) && !R.told.dim && !R.join && !g.events.includes('road') && !wokeN(g) && !cues.includes('beacon');
    const no = [];
    for (const kind of ['beacon', 'relay', 'ward', 'decoy', 'geode']) for (const n of [s.machine, ...s.posts]) { for (const q of ['beacon', 'relay', 'ward', 'decoy', 'geode']) g.craft[q] = 0; g.craft[kind] = 1; g.craft.last = kind; put(g, n.i); g.update(1 / 60, go({ place: true })); if (g.placeResult !== 'blocked' || g.craft[kind] !== 1) no.push(kind + g.placeResult); }
    check('S-118a1 asleep: its links are dark and silent (no toast, cue or "told"); a post or the machine refuses every kind placed on it', quiet && !no.length, J({ n: R.links.length, told: R.told, no })); }

  // The gap: a Veil hall takes one Beacon; its first join still says so; awake once; the Beacon may be taken back.
  const veil = mode => { const g = mk({ mode }), s = g.works.sites[0]; roadGraph(g); cues.length = 0; g.events.length = 0;
    const r = place(g, s.lay[0].i), pay = loot(g), said = [g.events.filter(e => e === 'road').length, wokeN(g), g.road.say], chime = cues.filter(c => c === 'workWake').length;
    for (let k = 0; k < 20; k++) g.update(1 / 60, go()); const n = wokeN(g), up = (put(g, s.lay[0].i), g.update(1 / 60, go({ place: true })), g.placeResult);
    for (let k = 0; k < 5; k++) g.update(1 / 60, go()); const R = roadGraph(g), whole = R.chain.get(s.machine.i) === R.chain.get(s.posts[1].i);
    place(g, s.lay[0].i + 2 * (s.dir % 2 ? W(g) : 1)); return { r, pay, said, chime, n, up, whole, beacons: g.beacons.length, again: wokeN(g), saved: g.toSave().works }; };
  const dv = veil('drift'), sv = veil('surge');
  check('S-118a1 one Beacon in a Veil gap: "Joined" is said, it wakes, chimes and pays 20 ◆ + 6 ▲ kept, once; the Beacon lifts and the lane stays whole; the same in Surge',
    dv.r === 'placed' && J(dv.pay) === J(WORK_PAY.veil) && dv.said[0] === 1 && dv.said[1] === 1 && dv.said[2] === 'Joined: fly faster along the light' && dv.chime === 1 && dv.n === 1 && dv.up === 'picked' && dv.whole && dv.again === 1 && J(dv.saved) === '[0]' && J(dv) === J(sv), J({ dv, sv }));
  { const g = mk(), s = g.works.sites[2], n0 = [], step = () => { for (let k = 0; k < 3; k++) g.update(1 / 60, go()); n0.push(wokeN(g)); };
    place(g, s.lay[0].i); step(); place(g, s.lay[1].i); step(); for (const c of s.fall.slice(0, 6)) g.world.destroy(c % W(g), Math.floor(c / W(g))); step(); for (const c of s.fall.slice(6)) g.world.destroy(c % W(g), Math.floor(c / W(g))); step();
    check('S-118a1 a Deep hall takes two Beacons and its rockfall dug: not before the last rock on the line, then 30 ◆ + 12 ▲', J(n0) === '[0,0,0,1]' && J(loot(g)) === J(WORK_PAY.deep), J({ n0, pay: loot(g) })); }

  // The preview, in the gap: seen posts are ends, unseen ones never.
  { const g = mk(), s = g.works.sites[0]; roadGraph(g); g.world.explored.fill(0); put(g, s.lay[0].i); g.craft.beacon = 1; g.craft.last = 'beacon';
    const none = roadPreview(g).length; g.world.explored[s.posts[0].i] = 1; for (const c of s.cells) if (!s.posts.some(p => p.i === c)) g.world.explored[c] = 1; const one = roadPreview(g).length;
    g.world.explored[s.posts[1].i] = 1; const two = roadPreview(g).map(l => l.open); g.craft.beacon = 0; const idle = roadPreview(g).length;
    check('S-118a1 a Beacon in hand in the gap: a bright line to each seen post, none to an unseen one; none in hand, no line', none === 0 && one === 1 && J(two) === '[true,true]' && idle === 0, J({ none, one, two, idle })); }

  // S-118a2: awake, it powers a road: its lane, and any Beacons joined to it, wherever the Nexus is. Asleep, nothing.
  const far = mode => { const g = mk({ mode }), w = g.world, s = g.works.sites[2], N = W(g), [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][s.dir], post = s.posts[1].i, at = k => post + k * (dy * N + dx), on = i => roadGraph(g).powered.has(i);
    for (let k = -30; k <= 20; k++) for (let j = -1; j <= 1; j++) { const c = at(k) + j * (dx * N + dy), x = c % N, y = Math.floor(c / N); if (w.cells[c] !== T.EMPTY) w.destroy(x, y); }
    const spd = i => { put(g, i); g.road.k = 0; const a = { x: dx, y: dy }; for (let k = 0; k < 40; k++) g.update(1 / 60, go({ move: a })); let v = 0; for (let k = 0; k < 12; k++) { g.update(1 / 60, go({ move: a })); v += Math.hypot(g.player.realizedVx, g.player.realizedVy) / 12; } return v; };
    g.events.length = 0; place(g, at(9)); place(g, at(18)); const dim = [on(at(9)), on(at(18)), g.road.say, wokeN(g)], slow = spd(at(0)), lone = roadGraph(g).links.filter(l => l.on).length;
    place(g, s.lay[0].i); place(g, s.lay[1].i); const woke = wokeN(g); g.update(1 / 60, go()); g.update(1 / 60, go());
    const R = roadGraph(g), lit = [on(s.machine.i), on(post), on(at(9)), on(at(18))], fast = spd(at(0)), lane = spd(at(-19));
    const away = R.links.filter(l => l.on && l.ends[1]).every(l => Math.hypot(l.x1 - s.machine.x, l.y1 - s.machine.y) < Math.hypot(l.x0 - s.machine.x, l.y0 - s.machine.y));
    const builds = R.builds; for (let k = 0; k < 60; k++) g.update(1 / 60, go()); const still = roadGraph(g).builds === builds;
    const h = mk({ mode, save: upgradeSave(JSON.parse(J(g.toSave()))) }), kept = roadGraph(h).powered.has(at(18)) && !h.events.includes('road');
    const c = at(4); w.retype(c % N, Math.floor(c / N), T.ROCK); const cut = [on(at(9)), on(post)]; const other = roadGraph(g).nodes.some(n => n.work && n.work !== s && on(n.i));
    return { dim, lone, woke, lit, q: fast / slow, lane: lane / slow, away, still, kept, cut, other, say: g.road.say }; };
  const fd = far('drift'), fs = far('surge');
  check('S-118a2 an awake work powers a road: two Beacons past its post are dark while it sleeps, lit once it wakes, ≥ 1.35 × faster there and in its own lane; the light runs out from the machine; a rock on the line cuts what lies past it; sleeping works stay dark; a reload keeps it, silently; the same in Surge',
    [fd, fs].every(f => !f.dim[0] && !f.dim[1] && /to the Nexus/.test(f.dim[2]) && f.dim[3] === 0 && f.lone === 0 && f.woke === 1 && f.lit.every(Boolean) && f.q >= 1.35 && f.q < 1.45 && f.lane >= 1.35 && f.away && f.still && f.kept && !f.cut[0] && f.cut[1] && !f.other && /^Joined: fly/.test(f.say)), J({ fd, fs }));

  { const out = await require('./gates.cjs').run('workrun.mjs'), line = k => out.split('\n').find(l => l.startsWith(k)) || '';
    check('S-118a2 Work gate, mid build: every work reached and woken, its pay ÷ the trip (4 ways at the rate mined before, + the Beacons) 0.8–1.4 a ring, Surge / Drift 0.9–1.1 (workrun.mjs, 12 seeds × 2 modes × 2 rings)',
      /gate: works PASS \(S-118a2, 12 seeds/.test(out) && ['mid veil', 'mid deep'].every(k => /\(0\.8–1\.4\) ok, .* woke 24\/24/.test(line(k))) && / ok$/.test(line('mid band')), ['mid veil', 'mid deep', 'mid band'].map(line).join(' | ')); }

  // The machine as drawn: after an hour on the page, waking it closes and then turns slowly, never a jump (B-185).
  { const { drawWorks } = await import('../src/work.js'), angle = (g, s, time) => { let a = null; const c = new Proxy({}, { get: (_, k) => (k === 'lineTo' ? (x, y) => { if (Math.hypot(x - s.machine.x, y - s.machine.y) < CELL * 4) (a = a || []).push([x, y]); } : () => {}), set: () => true });
      drawWorks({ game: g, time }, c, 0, 0, 1e6, 1e6); const [p, q] = a.slice(0, 2); return Math.atan2((p[1] + q[1]) / 2 - s.machine.y, (p[0] + q[0]) / 2 - s.machine.x); };
    const g = mk(), s = g.works.sites[0]; for (const o of g.works.sites) if (o !== s) o.on = false; roadGraph(g); g.world.explored[s.machine.i] = 1; const DT = 1 / 60; let time = 3600, most = 0, was, turned = 0;
    place(g, s.lay[0].i); was = angle(g, s, time);
    for (let k = 0; k < 180; k++) { g.update(DT, go()); time += DT; const a = angle(g, s, time), d = Math.abs(Math.atan2(Math.sin(a - was), Math.cos(a - was))); most = Math.max(most, d); turned += d; was = a; }
    const l = mk({ save: upgradeSave(JSON.parse(J(g.toSave()))) }), still = angle(l, l.works.sites[0], 5);
    check('B-185 a machine woken after an hour turns ≤ 0.02 rad a frame, about 1 rad in its first 3 s; loaded awake it is drawn too', s.awake && most <= 0.02 && turned > 0.7 && turned < 1.4 && Number.isFinite(still), J({ most, turned, still })); }

  // Paid once whatever the waking frame meets: a save taken before the pay; death on it; the page hidden after it.
  { const g = mk(), s = g.works.sites[1]; roadGraph(g); const makeB = i => ({ i, x: (i % W(g) + 0.5) * CELL, y: (Math.floor(i / W(g)) + 0.5) * CELL, r: 140 });
    g.beacons.push(makeB(s.lay[0].i)); roadGraph(g); const before = JSON.parse(J(g.toSave())); // joined, not yet woken
    const h = mk({ save: upgradeSave(before) }); h.update(1 / 60, go()); const a = [before.works.length, before.pickups.length, wokeN(h), h.pickups.length];
    const i = mk({ save: upgradeSave(JSON.parse(J(h.toSave()))) }); for (let k = 0; k < 5; k++) i.update(1 / 60, go()); const b = [wokeN(i), i.pickups.length, i.works.sites[1].awake];
    const d = mk({ mode: 'surge' }), q = d.works.sites[0]; roadGraph(d); d.god = false; d.craft.beacon = 1; d.craft.last = 'beacon'; put(d, q.lay[0].i); d.update(1 / 60, go({ place: true })); d.hurtPlayer(999, 0, 0); const die = d.events.includes('destabilized'); for (let k = 0; k < 10; k++) d.update(1 / 60, go());
    const n = loot(d), dead = [wokeN(d), n.shard, n.prism, d.works.sites[0].awake];
    check('S-118a1 paid once: a save between the join and the pay pays on the reload and never again; death on the waking frame leaves the pay on the floor', J(a) === '[0,0,1,26]' && J(b) === '[0,26,true]' && J(dead) === '[1,20,6,true]' && die, J({ a, b, dead, die })); }

  // Saves: an old one keeps seen ground as it was; a grown world's halls are its 160 world's, moved.
  { const g = mk(), old = JSON.parse(J(g.toSave())), s = g.works.sites[2], ex = new Uint8Array(W(g) ** 2); ex[s.cells[0]] = 1; delete old.works; delete old.workSkip; old.v = STEPS.findIndex(f => String(f).includes('workSkip')) + 1; old.explored = packBits(ex);
    const up = upgradeSave(old), o = mk({ save: up }), gen = new World(4242, o.vaultSkip, 256);
    const skipped = J(up.workSkip) === '[2]' && J(up.works) === '[]' && s.cells.every(c => c === s.cells[0] || o.world.cells[c] === gen.cells[c]) && o.works.sites.filter(q => q.id !== 2).every(q => q.on && q.posts.every(p => o.world.cells[p.i] === T.EMPTY)) && !roadGraph(o).nodes.some(n => n.work.id === 2) && J(o.toSave().workSkip) === '[2]';
    const sm = mk({ size: 160 }); place(sm, sm.works.sites[0].lay[0].i); const big = mk({ save: upgradeSave(growSave(JSON.parse(J(sm.toSave())))) }), B = big.works.sites;
    const grown = big.world.frame === 160 && B.length === 4 && B.every((q, i) => { const p = sm.works.sites[i], f = c => (Math.floor(c / 160) + 48) * 256 + c % 160 + 48; return q.x === p.x + 48 && q.y === p.y + 48 && J(q.posts.map(n => n.i)) === J(p.posts.map(n => f(n.i))) && J(q.fall) === J(p.fall.map(f)); }) && J(B.map(q => q.awake)) === '[true,false,false,false]';
    const junk = ['x', null, [9, -1, 'a', 0.5], { 0: 1 }].every(v => { const t = JSON.parse(J(g.toSave())); t.works = v; t.workSkip = v; const q = mk({ save: upgradeSave(t) }); return q.works.sites.length === 4 && q.works.sites.every(z => !z.awake && z.on); });
    check('S-118a1 saves: a format-46 save skips a hall it has seen (cells as generated), the rest open and asleep; a grown world\'s halls moved with it, awake kept; junk lists wake nothing', skipped && grown && junk, J({ skip: up.workSkip, skipped, grown, junk })); }
}

async function browserChecks(browser, url, check, errors, shot) {
  for (const [name, width, height] of [['desktop', 1280, 800], ['phone', 390, 844]]) {
    const phone = name === 'phone', pg = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1, ...(phone ? { hasTouch: true, isMobile: true } : {}) });
    pg.on('pageerror', e => errors.push('works: ' + e.message));
    await pg.goto(url); await pg.waitForTimeout(200); await pg.evaluate(() => { try { localStorage.clear(); } catch {} }); await pg.reload(); await pg.waitForTimeout(200);
    await newWorld(pg, phone); await pg.waitForTimeout(200);
    await pg.evaluate(() => { const g = window.__lumen.game; g.ringsSeen = new Set([0, 1, 2, 3, 4]); g.spawnTimer = 1e9; g.hunters.length = 0; g.hunt.off = true; g.god = true; const s = g.works.sites[0]; for (const c of s.cells) g.world.explored[c] = 1;
      window.__s = s; window.__t = []; const e = document.getElementById('toast'); new MutationObserver(() => { const t = e.textContent; if (window.__t.at(-1) !== t) window.__t.push(t); }).observe(e, { childList: true, characterData: true, subtree: true });
      Object.assign(g.player, { x: s.lay[0].x, y: s.lay[0].y, vx: 0, vy: 0 }); });
    const px = () => pg.evaluate(async () => { await new Promise(q => requestAnimationFrame(() => requestAnimationFrame(q))); const g = window.__lumen.game, R = window.__lumen.renderer, mw = R.miniWin, s = window.__s; g.scan.marks.length = 0;
      const d = R.mctx.getImageData(Math.floor((s.machine.x - mw.ox) * mw.sc) - 5, Math.floor((s.machine.y - mw.oy) * mw.sc) - 4, 11, 9).data; let sum = 0; for (let i = 0; i < d.length; i += 4) sum += d[i + 1]; return sum; });
    await pg.waitForTimeout(700); if (shot) await pg.screenshot({ path: `${shot}-asleep-${name}.png` });
    const dark = await px(); await pg.evaluate(() => { const g = window.__lumen.game; g.craft.beacon = 1; g.craft.last = 'beacon'; }); await pg.waitForTimeout(300);
    if (shot) await pg.screenshot({ path: `${shot}-gap-${name}.png` });
    await pg.keyboard.press('b'); await pg.waitForFunction(() => window.__s.awake, null, { timeout: 3000 }).catch(() => {});
    await pg.waitForTimeout(1500); if (shot) await pg.screenshot({ path: `${shot}-awake-${name}.png` });
    await pg.waitForFunction(() => window.__t.some(t => /old work/.test(t)), null, { timeout: 8000 }).catch(() => {});
    const lit = await px(), r = await pg.evaluate(() => ({ awake: window.__s.awake, t: window.__t, saved: JSON.parse(localStorage.getItem('lumencore.save.v1')).works, log: (JSON.parse(localStorage.getItem('lumencore.log.v1')) || {}).done }));
    if (shot) { await pg.evaluate(() => { const g = window.__lumen.game, s = window.__s; Object.assign(g.player, { x: s.machine.x, y: s.machine.y + 60, vx: 0, vy: 0 }); }); await pg.waitForTimeout(900); await pg.screenshot({ path: `${shot}-machine-${name}.png` }); }
    check(`S-118a1 in play on a ${name}: B in the gap wakes the work; "The old work wakes: 20 ◆ and 6 ▲" once; saved and in the Log at once; its map mark lights up`,
      r.awake && r.t.filter(t => t === 'The old work wakes: 20 ◆ and 6 ▲').length === 1 && J(r.saved) === '[0]' && r.log && r.log.work === 1 && lit > dark + 300, J({ ...r, dark, lit }));
    await pg.close();
  }
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.WORK_SHOT });

// S-104a / b the Tutorial (D-407): the arena + lessons 1–6 + the finish card. smoke.cjs calls nodeChecks + browserChecks.
// S-104b: a node bot walks lessons 5–6 on 8 seeds (buy, switch to Surge, beam the one Glitch; a death sends it again);
// browser: the finish card fits 320 Large, its New World asks first over a save (a cancel keeps the card).
// Node: on 64 seeds the bedrock ring is closed (no 8-connected path out), the 8 vein cells are crystal and reachable inside,
// nothing but chamber / rock / vein inside, the chamber intact; lessons advance on realized state, in the same order on two
// seeds; weather and rifts never start. Browser: a planted save survives a tutorial run byte for byte; lessons 1–4 walked
// by the touch sticks at 390 × 844; the title row (Settings · Guide · Tutorial) fits at 320 Large.
// S-104d2: the tutorialrun gate (tools/tutorialrun.mjs). Usage: node tests/tutorial.cjs (node + browser checks)
const { answer } = require('./pinworld.cjs');
const quiet = new Proxy({}, { get: () => () => {} });
const KEYS = { move: () => 'WASD', K: k => (k === 'matrix' ? 'E' : 'Space') };

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { makeTutorial, tutorialStep, tutorialLine } = await import('../src/tutorial.js');
  const { T, CELL } = await import('../src/config.js');
  const { TUT_R, TUT_BAND, TUT_CHAMBER, TUT_SIZE } = await import('../src/config-2.js');
  const { updateWeather } = await import('../src/weather.js');
  const { updateRift } = await import('../src/rift.js');
  const make = seed => { const g = new Game({ seed, mode: 'drift', audio: quiet, size: TUT_SIZE }); makeTutorial(g); return g; };
  { // B-186: from the ring's inner edge, all the way round, nothing of an old work outside it is seen (post, machine, map mark)
    const { workNodes } = await import('../src/work.js'), { CORE_REVEAL } = await import('../src/config.js'); let seen = 0;
    for (let seed = 1; seed <= 64; seed++) { const g = make(seed * 7919), w = g.world;
      for (let a = 0; a < 6.3; a += 0.05) w.reveal(g.nexus.x + Math.cos(a) * (TUT_R - 0.6) * CELL, g.nexus.y + Math.sin(a) * (TUT_R - 0.6) * CELL, CORE_REVEAL);
      if (workNodes(g).some(n => w.explored[n.i]) || g.works.sites.some(s => s.on && s.cells.some(c => w.explored[c]))) seen++; }
    check('B-186 no old work shows over the tutorial\'s ring, on 64 seeds', seen === 0, `${seen} seeds`); }
  const bad = [];
  for (let seed = 1; seed <= 64; seed++) {
    const g = make(seed * 7919), w = g.world, d = (x, y) => Math.hypot(x + 0.5 - w.cx, y + 0.5 - w.cy);
    const seen = new Uint8Array(w.w * w.h), q = [[Math.floor(w.cx), Math.floor(w.cy)]]; seen[q[0][1] * w.w + q[0][0]] = 1;
    let out = 0;
    while (q.length) {
      const [x, y] = q.pop();
      if (d(x, y) >= TUT_R + TUT_BAND) out++;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy, i = ny * w.w + nx;
        if (!w.inBounds(nx, ny) || seen[i] || w.cells[i] === T.BEDROCK) continue;
        seen[i] = 1; q.push([nx, ny]);
      }
    }
    const v = g.tutorial.vein, veinOk = v.length === 8 && new Set(v.map(c => c.y * w.w + c.x)).size === 8
      && v.every(c => w.get(c.x, c.y) === T.CRYSTAL && seen[c.y * w.w + c.x] && d(c.x, c.y) >= TUT_CHAMBER && d(c.x, c.y) < TUT_R);
    let inside = true, chamber = true;
    for (let y = 0; y < w.h; y++) for (let x = 0; x < w.w; x++) {
      const r = d(x, y), t = w.get(x, y);
      if (r < TUT_CHAMBER && t !== T.EMPTY) chamber = false;
      if (r < TUT_R && ![T.EMPTY, T.ROCK, T.CRYSTAL].includes(t)) inside = false;
    }
    const sites = g.anomaly.sites.every(s => s.void || d(s.x, s.y) >= TUT_R + TUT_BAND)
      && g.spires.every(s => d(s.x, s.y) > TUT_R + 4) && g.world.vaults.every(s => d(s.x, s.y) > TUT_R + 4);
    if (out || !veinOk || !inside || !chamber || !sites) bad.push({ seed: seed * 7919, out, veinOk, inside, chamber, sites });
  }
  check('S-104a arena, 64 seeds: ring closed, 8 vein cells reachable inside, no site inside, chamber intact', bad.length === 0, JSON.stringify(bad.slice(0, 3)));

  // Lessons advance on realized state only, in a fixed order, the same on two seeds; the finish fires once.
  const walk = seed => {
    const g = make(seed), lines = [], fired = [], step = () => { fired.push(tutorialStep(g)); lines.push(tutorialLine(g, false, KEYS)); };
    step(); step(); // nothing done: lesson 1 stays
    g.player.x += 3 * CELL + 1; step();
    g.stats.mined = 3; step();
    g.cargo.shard = 3; g.bank.shard = 4; step(); // 7 in all: still lesson 3
    g.bank.shard = 5; step(); // D-409: 3 carried + 5 banked passes lesson 3, not 4
    g.cargo.shard = 0; g.bank.shard = 8; step(); step();
    g.stats.upgrades = 1; step(); // lesson 6, still in Drift
    g.mode = 'surge'; step(); // natural spawns held; the lesson's own Glitch sent
    g.stats.glitches = 1; step(); step();
    return { lines, fired: fired.map(Number).join('') };
  };
  const a = walk(11), b = walk(98765);
  const want = ['1 / 6 · WASD to move', '1 / 6 · WASD to move', '2 / 6 · Aim with mouse · hold click or Space', '3 / 6 · Cyan veins drop Shards ◆: carry 8',
    '3 / 6 · Cyan veins drop Shards ◆: carry 8', '4 / 6 · Fly home to the Nexus to bank them', '5 / 6 · E at the Nexus · buy an upgrade', '5 / 6 · E at the Nexus · buy an upgrade',
    '6 / 6 · Surge: Glitches hunt · switch in the Core Matrix', '6 / 6 · Beam the Glitch', 'Done · ≡ → Quit to title to leave', 'Done · ≡ → Quit to title to leave'];
  check('S-104a/b lessons 1–6 end on realized state, in order, the same on two seeds; "complete" fires once',
    JSON.stringify(a.lines) === JSON.stringify(want) && JSON.stringify(b.lines) === JSON.stringify(want) && a.fired === '000000000010' && b.fired === a.fired, JSON.stringify(a));
  // S-104b bot: lessons 5–6 on 8 seeds through the real update: buy at the Nexus, switch to Surge, beam the one Glitch.
  {
    const res = [];
    for (let s = 1; s <= 8; s++) {
      const g = make(s * 104729); g.tutorial.step = 5; g.bank.shard = 8;
      const bought = g.buy('beam'); tutorialStep(g); const at6 = g.tutorial.step === 6;
      for (let i = 0; i < 120; i++) { g.update(1 / 60, { move: { x: 0, y: 0 }, aim: null, fire: false }); tutorialStep(g); } // 2 s of Drift
      const driftFoes = g.enemies.length; g.setMode('surge'); tutorialStep(g);
      const sent = g.enemies.length === 1 && Math.hypot(g.enemies[0].x - g.nexus.x, g.enemies[0].y - g.nexus.y) > 12 * CELL;
      let t = 0, done = false, most = 0;
      while (t < 90 && !done) {
        const p = g.player, e = g.enemies[0]; let aim = null, fire = false, move = { x: 0, y: 0 };
        if (e) { const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy); aim = { x: dx, y: dy }; fire = d < g.beamRange() * 0.95; if (!fire) move = { x: dx / d, y: dy / d }; }
        g.update(1 / 60, { move, aim, fire }); t += 1 / 60; done = tutorialStep(g); most = Math.max(most, g.enemies.length);
      }
      // a death: the core back at the Nexus, the Glitch list emptied -> the lesson sends it again
      const h = make(s * 104729 + 1); h.tutorial.step = 6; h.mode = 'surge'; tutorialStep(h); h.enemies = []; tutorialStep(h);
      res.push({ s, bought, at6, driftFoes, sent, done, t: +t.toFixed(1), most, again: h.enemies.length === 1 });
    }
    check('S-104b bot, 8 seeds: an upgrade ends lesson 5; Surge sends one Glitch from the edge (none before, never 2), beaming it ends lesson 6 < 90 s; sent again after a death',
      res.every(r => r.bought && r.at6 && r.driftFoes === 0 && r.sent && r.done && r.most === 1 && r.again), JSON.stringify(res.filter(r => !(r.bought && r.at6 && r.sent && r.done && r.most === 1 && r.again)).slice(0, 3)));
  }
  {
    // S-104d2 (D-416): the tutorialrun gate, on a spare core (gates.cjs): lessons 1–6 by a bot on 32 seeds, all finish,
    // median ≤ TUT_GATE_S, no lesson > TUT_LESSON_MAX_S. Fails with lesson 6's Glitch never sent (proved once).
    const out = await require('./gates.cjs').run('tutorialrun.mjs'), line = k => out.split('\n').find(l => l.startsWith(k)) || '';
    check('S-104d2 tutorialrun gate: 32 seeds finish lessons 1–6, median ≤ 45 s, no lesson > 30 s',
      /^gate: tutorial PASS/m.test(out), [line('finished'), line('time'), line('lesson max'), line('gate')].join(' | '));
  }
  {
    const g = make(5), lines = [tutorialLine(g, true, KEYS)]; g.player.y += 4 * CELL; tutorialStep(g); lines.push(tutorialLine(g, true, KEYS));
    check('S-104a touch lines: "Left thumb: move", then "Right thumb: aim + mine the rock"',
      lines.join('|') === '1 / 6 · Left thumb: move|2 / 6 · Right thumb: aim + mine the rock', lines.join('|'));
  }
  {
    const g = make(77), on = [];
    for (let t = 0; t < 3600; t += 5) { g.stats.time = t; updateWeather(g, 5); updateRift(g); if (g.weather.kind || g.rift.open) on.push(t); }
    const h = new Game({ seed: 77, mode: 'drift', audio: quiet, size: TUT_SIZE }), plain = [];
    for (let t = 0; t < 3600; t += 5) { h.stats.time = t; updateWeather(h, 5); updateRift(h); if (h.weather.kind || h.rift.open) plain.push(t); }
    check('S-104a no weather or rift ever starts in the tutorial (an hour; the same world without it has some)', on.length === 0 && plain.length > 0, `${on.length} / ${plain.length}`);
  }
}

async function browserChecks(browser, url, check, errors, shot) {
  const SAVE = 'lumencore.save.v1';
  // A planted save: Tutorial → mine + bank (a deposit, a page hide) → ≡ → title: the stored save is byte for byte the same.
  {
    const pg = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    pg.on('pageerror', e => errors.push('tutorial: ' + e.message));
    await pg.goto(url); await pg.evaluate(() => { try { localStorage.clear(); } catch {} }); await pg.reload(); await pg.waitForTimeout(200);
    await require('./pinworld.cjs').newWorld(pg); await pg.waitForTimeout(200);
    await pg.evaluate(() => { window.__lumen.game.bank.shard = 37; }); await require('./pinworld.cjs').quitToTitle(pg); await pg.waitForTimeout(100);
    const before = await pg.evaluate(k => localStorage.getItem(k), SAVE);
    await pg.click('#tutorial-btn'); await pg.waitForTimeout(300);
    const mid = await pg.evaluate(async () => {
      const g = window.__lumen.game; g.cargo.shard = 8; g.stats.mined = 5; g.player.x = g.nexus.x; g.player.y = g.nexus.y + 40;
      for (let i = 0; i < 240 && g.bank.shard < 8; i++) await new Promise(r => requestAnimationFrame(r));
      Object.defineProperty(document, 'hidden', { value: true, configurable: true }); dispatchEvent(new Event('visibilitychange')); dispatchEvent(new Event('pagehide'));
      delete document.hidden;
      return { tut: !!g.tutorial, size: g.world.w, mode: g.mode, bank: g.bank.shard, hint: document.getElementById('hint').textContent };
    });
    await require('./pinworld.cjs').quitToTitle(pg); await pg.waitForTimeout(100);
    const after = await pg.evaluate(k => localStorage.getItem(k), SAVE), cont = await pg.isVisible('#continue');
    check('S-104a a tutorial (160 Drift, banked, page hidden, ≡ → title) leaves the stored save byte for byte; Continue still there',
      !!before && before === after && cont && mid.tut && mid.size === 160 && mid.mode === 'drift' && mid.bank >= 8 && / \/ 6 · /.test(mid.hint), JSON.stringify({ mid, same: before === after, cont }));
    await pg.click('#continue'); await pg.waitForTimeout(200);
    const back = await pg.evaluate(() => { const g = window.__lumen.game; return { tut: !!g.tutorial, bank: g.bank.shard }; });
    check('S-104a Continue after the tutorial loads the old world unchanged', !back.tut && back.bank === 37, JSON.stringify(back));
    await pg.close();
  }
  // Lessons 1–4 walked by the sticks at 390 × 844 (touch): steer at the vein's far end, then home.
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    const ph = await ctx.newPage(); ph.on('pageerror', e => errors.push('tutorial touch: ' + e.message));
    await ph.goto(url); await ph.evaluate(() => { try { localStorage.clear(); } catch {} }); await ph.reload(); await ph.waitForTimeout(200);
    await ph.evaluate(() => { window.__rnd = Math.random; Math.random = () => 0.42; }); // the walk's arena pinned, as New World's (audit 150)
    await ph.tap('#tutorial-btn'); await ph.evaluate(() => { Math.random = window.__rnd; }); await ph.waitForTimeout(300);
    if (shot) await ph.screenshot({ path: shot });
    const cdp = await ctx.newCDPSession(ph), L = { x: 80, y: 650, id: 1 }, R = { x: 310, y: 650, id: 2 };
    const lines = [], add = s => { if (s && lines[lines.length - 1] !== s) lines.push(s); };
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [L, R] });
    // B-161 (Audit 334): bounded by game time (40 s; the walk takes ~10 s), not 300 wall-clock steps, which ran out
    // under a loaded smoke run's slow frames; the wall cap only guards against a stalled page. S-104b: the right stick
    // aims home too, so a corner of the dug tunnel never blocks the way back (1 run in 3 stuck at 40 s with cargo 12)
    for (let i = 0; i < 3000; i++) {
      const s = await ph.evaluate(() => {
        const g = window.__lumen.game, v = g.tutorial.vein, far = v[v.length - 1], home = g.cargo.shard + g.bank.shard >= 8;
        const tx = home ? g.nexus.x : (far.x + 0.5) * 32, ty = home ? g.nexus.y : (far.y + 0.5) * 32, a = Math.atan2(ty - g.player.y, tx - g.player.x);
        return { a, home, step: g.tutorial.step, hint: document.getElementById('hint').textContent, t: g.stats.time };
      });
      add(s.hint);
      if (s.step > 4 || s.t > 40) break; // lessons 5–6: the node bot above
      const m = { x: Math.cos(s.a) * 50, y: Math.sin(s.a) * 50 };
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ ...L, x: L.x + m.x, y: L.y + m.y }, { ...R, x: R.x + m.x, y: R.y + m.y }] });
      await ph.waitForTimeout(100);
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await ph.waitForTimeout(100);
    add(await ph.evaluate(() => document.getElementById('hint').textContent));
    const want = ['1 / 6 · Left thumb: move', '2 / 6 · Right thumb: aim + mine the rock', '3 / 6 · Cyan veins drop Shards ◆: carry 8', '4 / 6 · Fly home to the Nexus to bank them', '5 / 6 · Tap Core Matrix at the Nexus · buy an upgrade'];
    check('S-104a lessons 1–4 walked by the sticks at 390 × 844: each line in turn, then lesson 5',
      JSON.stringify(lines) === JSON.stringify(want), JSON.stringify({ lines, end: await ph.evaluate(() => [window.__lumen.game.tutorial.step, window.__lumen.game.stats.time, window.__lumen.game.bank.shard, window.__lumen.game.cargo.shard]) }));
    await ctx.close();
  }
  // S-104b the finish card at 320 × 568 Large, over a save: it fits; New World asks first (a cancel keeps the card), then starts.
  {
    const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });
    const ph = await ctx.newPage(); ph.on('pageerror', e => errors.push('tutorial card: ' + e.message));
    await ph.goto(url); await ph.evaluate(() => { localStorage.clear(); localStorage.setItem('lumencore.settings.v1', JSON.stringify({ largeText: true })); });
    await ph.reload(); await ph.waitForTimeout(200);
    await require('./pinworld.cjs').newWorld(ph); await ph.waitForTimeout(200); await require('./pinworld.cjs').quitToTitle(ph); await ph.waitForTimeout(100);
    await ph.click('#tutorial-btn'); await ph.waitForTimeout(300);
    const seen = await ph.evaluate(async () => {
      const g = window.__lumen.game; g.tutorial.step = 6; g.stats.glitches = 1;
      for (let i = 0; i < 60 && document.getElementById('tut-done').classList.contains('hidden'); i++) await new Promise(r => requestAnimationFrame(r));
      const t0 = g.stats.time; for (let i = 0; i < 10; i++) await new Promise(r => requestAnimationFrame(r));
      const c = document.getElementById('tut-done'), sh = c.querySelector('.sheet').getBoundingClientRect(), bs = [...c.querySelectorAll('button')];
      return { open: !c.classList.contains('hidden'), held: g.stats.time === t0, fits: sh.top >= 0 && sh.bottom <= innerHeight && sh.right <= innerWidth && sh.left >= 0,
        noScroll: c.querySelector('.sheet').scrollHeight <= c.querySelector('.sheet').clientHeight + 1, over: bs.filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.id), text: c.textContent };
    });
    if (shot) await ph.screenshot({ path: shot.replace(/\.png$/, '') + '-card.png' });
    const asked = [];
    await ph.click('#tut-done-new'); await ph.waitForTimeout(150); asked.push(await answer(ph, 'cancel'));
    const kept = await ph.evaluate(() => ({ tut: !!window.__lumen.game.tutorial, card: !document.getElementById('tut-done').classList.contains('hidden') }));
    await ph.click('#tut-done-new'); await ph.waitForTimeout(150); asked.push(await answer(ph, 'replace')); await ph.waitForTimeout(300);
    const went = await ph.evaluate(() => ({ tut: !!window.__lumen.game.tutorial, card: !document.getElementById('tut-done').classList.contains('hidden'), size: window.__lumen.game.world.w }));
    check('S-104b finish card at 320 Large: shown as lesson 6 ends, the world held, fits with no scroll; New World asks first over a save (cancel keeps the card), then starts a world',
      seen.open && seen.held && seen.fits && seen.noScroll && !seen.over.length && /Switch any time at the Nexus/.test(seen.text) && asked.filter(Boolean).length === 2 && kept.tut && kept.card && !went.tut && !went.card,
      JSON.stringify({ seen, asked, kept, went }));
    await ctx.close();
  }
  // S-104d1 (B-163): lesson 6 in Drift, the Matrix open at 320 × 568 Large and 360 × 640: the Surge switch scrolled into the
  // sheet and the viewport, it alone pulsing; the tap clears it; a normal world never pulses.
  for (const [w, h, large] of [[320, 568, true], [360, 640, false]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    const ph = await ctx.newPage(); ph.on('pageerror', e => errors.push(`tutorial d1 ${w}: ` + e.message));
    await ph.goto(url); await ph.evaluate(lg => { localStorage.clear(); localStorage.setItem('lumencore.settings.v1', JSON.stringify({ largeText: lg, tutorialAsked: true })); }, large);
    await ph.reload(); await ph.waitForTimeout(200);
    const frames = n => ph.evaluate(async k => { for (let i = 0; i < k; i++) await new Promise(r => requestAnimationFrame(r)); }, n);
    const read = () => ph.evaluate(() => {
      const sheet = document.querySelector('#matrix .sheet').getBoundingClientRect(), b = document.querySelector('#matrix .mode-toggle button[data-mode="surge"]').getBoundingClientRect();
      return { open: !document.getElementById('matrix').classList.contains('hidden'), inSheet: b.top >= sheet.top - 1 && b.bottom <= sheet.bottom + 1, inView: b.top >= 0 && b.bottom <= innerHeight,
        pulse: [...document.querySelectorAll('.tut-pulse')].map(e => e.dataset.mode || e.id), mode: window.__lumen.game.mode, step: window.__lumen.game.tutorial && window.__lumen.game.tutorial.step };
    });
    await require('./pinworld.cjs').newWorld(ph); await ph.waitForTimeout(200);
    await ph.evaluate(() => document.getElementById('matrix-btn').click()); await frames(3);
    const normal = await read(); await ph.evaluate(() => document.getElementById('matrix-close').click());
    await require('./pinworld.cjs').quitToTitle(ph); await ph.waitForTimeout(100); await ph.click('#tutorial-btn'); await ph.waitForTimeout(300);
    const nexus = await ph.evaluate(() => { const g = window.__lumen.game; g.tutorial.step = 6; return g.inNexus(); });
    await ph.evaluate(() => document.getElementById('matrix-btn').click()); await frames(3);
    const at6 = await read();
    if (shot && w === 320) await ph.screenshot({ path: shot.replace(/\.png$/, '') + '-d1.png' });
    await ph.click('#matrix .mode-toggle button[data-mode="surge"]'); await frames(3);
    const after = await read();
    check(`S-104d1 lesson 6 at ${w} × ${h}${large ? ' Large' : ''}: the open Matrix shows the Surge switch inside the sheet and the screen, it alone pulsing; the tap turns Surge on and clears it; a normal world never pulses`,
      nexus && at6.open && at6.inSheet && at6.inView && JSON.stringify(at6.pulse) === '["surge"]' && after.mode === 'surge' && !after.pulse.length && normal.open && !normal.step && !normal.pulse.length,
      JSON.stringify({ nexus, normal, at6, after }));
    await ctx.close();
  }
  // The title row at 320 × 568, Large text: three buttons, none overflowing or wrapping.
  {
    const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });
    const ph = await ctx.newPage(); ph.on('pageerror', e => errors.push('tutorial 320: ' + e.message));
    await ph.goto(url); await ph.evaluate(() => { localStorage.clear(); localStorage.setItem('lumencore.settings.v1', JSON.stringify({ largeText: true })); });
    await ph.reload(); await ph.waitForTimeout(200);
    const r = await ph.evaluate(() => {
      const row = document.querySelector('.title-row'), bs = [...row.querySelectorAll('button')];
      return { n: bs.length, large: document.documentElement.classList.contains('text-large'), over: bs.filter(b => b.scrollWidth > b.clientWidth + 1 || b.getClientRects().length > 1 || b.getBoundingClientRect().height > 70).map(b => b.id),
        row: row.scrollWidth <= row.clientWidth + 1, inView: bs.every(b => b.getBoundingClientRect().right <= innerWidth), oneLine: new Set(bs.map(b => Math.round(b.getBoundingClientRect().top))).size === 1 };
    });
    check('S-104a 320 Large title row: Settings · Guide · Tutorial on one line, none overflowing', r.n === 3 && r.large && !r.over.length && r.row && r.inView && r.oneLine, JSON.stringify(r));
    await ctx.close();
  }
  await require('./tutoffer.cjs').browserChecks(browser, url, check, errors, shot); // S-104c the first-run offer
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.TUTORIAL_SHOT });

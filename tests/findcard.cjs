// S-123 (D-531) the first-find card (src/findcard.js, src/finds.js, src/hail.js; its gap and holds: hail.cjs). smoke.cjs calls both. Node:
// both texts for all 19 kinds, the approved ones word for word; told is kept over a reload and an old Log counts as told; nothing spent
// is told; the weather's by mode; the site ships the picture sheet. Browser: the world stands still under it in both modes and goes on
// after; no accident closes it; Esc and the phone's back close it alone; its event's toast is left out only while it says it; every text
// at six sizes, normal and Large; the sheet against the game's art now. FIND_SHOT=dir writes screenshots.
const fs = require('fs'), path = require('path');
const { newWorld, closeFind } = require('./pinworld.cjs'), { until } = require('./waits.cjs');
const J = JSON.stringify, KEY = 'lumencore.log.v1', quiet = new Proxy({}, { get: () => () => {} });

async function nodeChecks(check) {
  const { FINDS, findText, TILES, SHEET } = await import('../src/finds.js'), { WORDS, auroraLine } = await import('../src/words.js'), { LOG, FOES, LogBook, cleanLog } = await import('../src/log.js');
  const { Hail, inLight, held } = await import('../src/hail.js'), { Game } = await import('../src/game.js'), { CELL, T } = await import('../src/config.js'), { makeTutorial } = await import('../src/tutorial.js');

  const all = LOG.flatMap(r => ['drift', 'surge'].flatMap(m => [0, 7].map(left => ({ id: r.id, ...findText(r.id, m, left) })))), whole = id => `${FINDS[id].is} ${FINDS[id].act}`;
  check('S-123 all 19 kinds have what it is and what to do, whole sentences, in both modes', J(Object.keys(FINDS).sort()) === J(LOG.map(r => r.id).sort()) && all.every(t => /^[A-Z].{6,}[.!]$/.test(t.is) && /^[A-Z].{6,}\.$/.test(t.act) && !/undefined|NaN|\[object/.test(t.is + t.act)), J(all.filter(t => /undefined|NaN/.test(t.is + t.act))));
  check('S-123 the approved words stand word for word; the weather\'s and a Rift\'s say the seconds left', ['seep', 'work', 'wander'].every(id => whole(id) === WORDS[id]) && FINDS.knot.act === WORDS.knot && FINDS.spire.act === WORDS.spire && whole('weather') === auroraLine()
    && J(findText('weather', 'drift', 12)) === J({ is: 'Green sky: lucky time!', act: 'For 12 seconds, ore you mine may give 1 extra.' }) && findText('weather', 'surge', 9).act.startsWith('For 9 seconds more Glitches') && findText('rift', 'drift', 1).act.includes('You have 1 second.') && findText('rift').act.includes('You have 45 seconds.'), J([findText('weather', 'drift', 12), findText('rift')]));

  { const { lockPhase, lockMul, tideFlow } = await import('../src/lock.js'), C = await import('../src/config.js'), g = new Game({ seed: 4242, mode: 'drift', audio: quiet, size: 256 }), tide = findText('lock', 'drift', 0, 'tide').act, flare = findText('lock', 'drift', 0, 'flare').act;
    const L = g.locks.tides[0], [fx, fy] = tideFlow(g, L), cell = [L.x + 3, L.y], from = side => lockMul(g, ...cell, C.T.VAULT, [-side * fx, -side * fy]); // from the side the arrows point to, the beam runs against them
    const F = g.locks.sites[0]; let open = 0; for (let t = 0; t < C.VENT_PERIOD_S; t += 0.01) open += lockPhase(F, t).soft ? 0.01 : 0; // the flare comes as it opens (updateLocks)
    check('D-539 a locked vault\'s words are its own ring\'s: the current and its arrows, or the flares and their seconds; true to lock.js; the approved starts and cuts stand', from(1) === 1 && from(-1) === 0 && Math.abs(open - C.LOCK_SOFT_S) < 0.05 && flare.includes(`${C.LOCK_SOFT_S} seconds`) && /current pushes you/.test(tide) && /green arrows/.test(tide) && !/flare|Kiln/i.test(tide) && /Flares are/.test(flare) && !/current|Shoal/i.test(flare)
      && FINDS.triad.is === 'A boss in three parts, called Nodes, with a Heart.' && ['glitch', 'spitter'].every(id => { const t = findText(id, 'drift'); return t.is === 'It lives only in Surge.' && !/there are none/.test(t.act); }), J({ tide, flare, open, against: from(1), along: from(-1) })); }
  const shown = [], store = m => ({ getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) });
  const mk = (mode = 'drift', size = 256) => { const g = new Game({ seed: 4242, mode, audio: quiet, size }); g.stats.upgrades = 1; g.enemies.length = 0; return g; };
  const sit = m => { const s = { cards: [] }; s.hail = new Hail({ say() {}, told: () => s.book.write(), show: (id, mode, left, done, lock) => { s.cards.push(lock ? [id, mode, left, lock] : [id, mode, left]); shown.push(id); done(); } });
    s.book = new LogBook({ readSave: () => null, load: null, storage: store(m), news: (a, b) => s.hail.hear(a, b) }); s.run = (g, t = 1) => { for (let k = 0; k < t * 20; k++) { s.book.tick(g, 0.05); s.hail.step(g, 0.05, s.book.log); } }; return s; };
  const go = (g, s) => { g.world.explored[s.y * g.world.w + s.x] = 1; Object.assign(g.player, { x: (s.x + 0.5) * CELL, y: (s.y + 0.5) * CELL }); }, first = f => f.sites.find(s => s.on), home = g => Object.assign(g.player, { x: g.nexus.x, y: g.nexus.y });
  const fresh = () => new Map([[KEY, '{"met":{},"done":{},"told":{}}']]);

  { const m = fresh(), a = sit(m), g = mk(), c = first(g.chords); a.run(g); g.wake = {}; go(g, c); a.run(g); g.wake = null; home(g); a.run(g, 2); const kept = JSON.parse(m.get(KEY)), quietly = a.cards.length;
    const b = sit(m), h = mk(); b.run(h); const away = b.cards.length; go(h, c); b.run(h); const told = JSON.parse(m.get(KEY)).told, one = J(b.cards); const d = sit(m); d.run(h, 3);
    check('S-123 a Chord met in a Wake and left: no card; after a reload the next meeting tells it, once ever', kept.met.chord === 1 && !kept.told.chord && quietly === 0 && away === 0 && one === '[["chord","drift",0]]' && told.chord === 1 && d.cards.length === 0, J({ kept, quietly, away, one, told, again: d.cards })); }

  { const old = new Map([[KEY, '{"met":{"chord":1,"spire":1},"done":{"knot":2}}']]), a = sit(old), g = mk(), c = first(g.chords); a.run(g); go(g, c); a.run(g, 3); const k = first(g.knots); go(g, k); a.run(g, 3);
    check('S-123 a Log stored before the cards: what it had met or done counts as told; a kind new to it gets its card', J(cleanLog({ met: { chord: 1, spire: 1 }, done: { knot: 2 } }).told) === '{"chord":1,"knot":1,"spire":1}' && !a.cards.some(q => ['chord', 'knot'].includes(q[0])) && (go(g, first(g.seams)), a.run(g, 70), a.cards.some(q => q[0] === 'seam')), J(a.cards)); }

  { const a = sit(fresh()), t = new Game({ seed: 4242, mode: 'drift', audio: quiet, size: 160 }); makeTutorial(t); t.stats.upgrades = 1; a.book.log.met.weather = 1; t.weather.kind = 'aurora'; a.run(t); const tut = a.cards.length; const g = mk(); g.stats.upgrades = 0; go(g, first(g.chords)); a.run(g); const open = a.cards.length;
    const w = {}; for (const mode of ['drift', 'surge']) { const s = sit(fresh()), q = mk(mode); s.run(q); q.weather.kind = mode === 'surge' ? 'storm' : 'aurora'; q.stats.time = q.weather.start + 10; q.events.push('weather-start'); s.run(q); w[mode] = s.cards; w[mode + 'Pulse'] = !!s.hail.pulse; }
    check('S-123 none in the tutorial or before the first upgrade; the weather\'s follows the mode, with its seconds left and no ring', tut + open === 0 && J(w.drift) === '[["weather","drift",30]]' && J(w.surge) === '[["weather","surge",30]]' && !w.driftPulse && !w.surgePulse, J({ tut, open, w })); }

  { const g = mk(), L = [...g.locks.sites, ...g.locks.tides], v = g.world.vaults.find(q => !L.some(l => l.x === q.x && l.y === q.y)), s = g.spires[0], B = ring => g.bosses.list.find(b => b.ring === ring), out = {};
    const both = (id, site, spend) => { go(g, site); const live = !!inLight(g, id); spend(); out[id] = [live, !!inLight(g, id)]; };
    both('vault', v, () => { g.world.cells[g.world.idx(v.x, v.y)] = T.EMPTY; }); both('lock', L[0], () => { g.world.cells[g.world.idx(L[0].x, L[0].y)] = T.EMPTY; }); s.seen = true; both('spire', s, () => { s.lit = true; });
    both('gyre', B(3), () => { B(3).down = true; }); both('crucible', B(4), () => { B(4).down = true; }); for (const [id, fam, k] of [['chord', 'chords', 'state'], ['knot', 'knots', 'state'], ['seep', 'seeps', 'woke']]) { const q = first(g[fam]); both(id, q, () => { q[k] = k === 'state' ? 1 : true; g[fam].sites.forEach(z => { if (z !== q && Math.hypot(z.x - q.x, z.y - q.y) < 14) z.on = false; }); }); }
    const an = g.anomaly.sites.findIndex(q => !q.void); both('anomaly', g.anomaly.sites[an], () => { g.anomaly.taken[an] = 1e9; });
    check('S-123 a live one in the light has a card, a spent one never: an opened vault, a lit Spire, a boss that is down, a sleeping Anomaly …', Object.keys(out).length === 9 && Object.values(out).every(q => q[0] && !q[1]), J(out)); }

  { const out = {}; for (const [kind, fam] of [['tide', 'tides'], ['flare', 'sites']]) { const m = fresh(), a = sit(m), g = mk(); a.run(g); go(g, g.locks[fam][0]); a.run(g, 80); out[kind] = [a.cards.filter(q => q[0] === 'lock'), JSON.parse(m.get(KEY)).locks]; }
    check('D-539 the card and the Log know which lock was met; a Log stored before it has met both', J(out) === '{"tide":[[["lock","drift",0,"tide"]],{"tide":2}],"flare":[[["lock","drift",0,"flare"]],{"flare":2}]}' && J(cleanLog({ met: { lock: 1 } }).locks) === '{"tide":2,"flare":2}' && J(cleanLog({ met: { lock: 1 }, told: {}, locks: { flare: 1 } }).locks) === '{"flare":1}', J(out)); }
  { const m = fresh(), a = sit(m), g = mk(), T = g.locks.tides[0], F = g.locks.sites[0], cards = s => J(s.cards.filter(q => q[0] === 'lock').map(q => q[3])); a.run(g); go(g, T); a.run(g, 30); go(g, F); a.run(g, 1); const dot = a.book.untold, wait = cards(a); // the gap: met, not told yet
    home(g); a.run(g, 70); const b = sit(m), h = mk(); b.run(h); go(h, F); b.run(h, 3); go(h, T); b.run(h, 70); go(h, F); b.run(h, 70); const kept = JSON.parse(m.get(KEY)).locks;
    const n = fresh(), c = sit(n), k = mk(); c.run(k); go(k, T); c.run(k, 3); go(k, F); c.run(k, 1); const first2 = c.book.tellAll(), left = c.book.untold; go(k, F); c.run(k, 80);
    const was = cleanLog({ met: { lock: 1 }, told: { lock: 1 }, locks: { tide: 1 } }), older = cleanLog({ met: { lock: 1 }, told: { lock: 1 } });
    check('B-212 each ring\'s locked vault has a card of its own, once, also over a reload; the Log opened first marks the row New and tells it instead; a Log told before today owes none for what it met', dot && wait === '["tide"]' && cards(b) === '["flare"]' && J(kept) === '{"tide":2,"flare":2}'
      && J(first2) === '["lock"]' && !left && cards(c) === '["tide"]' && J(was.locks) === '{"tide":2}' && J(older.locks) === '{"tide":2,"flare":2}', J({ dot, wait, b: b.cards, kept, first2, left, c: c.cards, was: was.locks, older: older.locks })); }
  { const { updateTriad } = await import('../src/triad.js'), { updateAnti } = await import('../src/anti.js'), out = {};
    for (const [id, up, key] of [['triad', updateTriad, 'triad'], ['anti', updateAnti, 'anti']]) { const a = sit(fresh()), g = mk('surge'); g.bosses.list.forEach(b => { b.down = true; }); a.run(g); const q = g[key]; Object.assign(g.player, { x: (q.cx + 4.5) * CELL, y: (q.cy + 0.5) * CELL }); g.world.explored[g.world.idx(q.cx + 4, q.cy)] = 1;
      for (let k = 0; k < 400 && q.state !== 'live'; k++) up(g, 0.05); up(g, 0.05); a.run(g); const body = id === 'triad' ? q.heart : q, p = a.hail.pulse; out[id] = [J(a.cards.map(z => z[0])), !!p && p.x === body.x && p.y === body.y, held(g, 'chord')]; home(g); out[id].push(!!inLight(g, id)); }
    check('S-123 the Triad and the Antipode, awake: their own pieces hold no card of theirs back (another kind\'s they do), the ring at the body; none from afar', J(out.triad) === '["[\\"triad\\"]",true,true,false]' && J(out.anti) === '["[\\"anti\\"]",true,true,false]', J(out)); }

  const yml = fs.readFileSync(path.join(__dirname, '../.github/workflows/pages.yml'), 'utf8'), kb = fs.statSync(path.join(__dirname, '..', SHEET)).size / 1024;
  check('S-123 the picture sheet: a tile for each kind but the weather and for each creature (S-125), ≤ 80 KB, in the deploy', J([...TILES, 'weather'].sort()) === J([...LOG, ...FOES].map(r => r.id).sort()) && kb > 10 && kb <= 80 && /cp -r [^\n]*\bicons\b[^\n]*_site/.test(yml), `${TILES.length} tiles, ${kb.toFixed(0)} KB`);
}

/** In play beside a Chord, nothing else about: the card opens within a second. */
const beside = pg => pg.evaluate(async () => { const g = window.__lumen.game, w = g.world, { clearToasts } = await import('/src/toast.js'), c = g.chords.sites.find(s => s.on), y = c.y + 3;
  g.god = true; g.stats.mined = 50; g.ringsSeen = new Set([0, 1, 2, 3, 4]); g.burrow.off = g.swarm.off = g.hunt.off = true; g.hunters.length = g.enemies.length = 0; g.spawnTimer = 1e9; g.weather.force = 'off';
  for (let dx = -1; dx <= 1; dx++) for (let dy = 0; dy <= 1; dy++) if (!c.cells.includes(w.idx(c.x + dx, y + dy))) w.retype(c.x + dx, y + dy, 0);
  Object.assign(g.player, { x: (c.x + 0.5) * 32, y: (y + 1) * 32, vx: 0, vy: 0 }); g.stats.upgrades = 1; clearToasts(); });
const isUp = pg => pg.evaluate(() => !document.getElementById('find').classList.contains('hidden'));
const cardUp = (pg, ms = 9000) => until(pg, () => !document.getElementById('find').classList.contains('hidden'), null, ms);

async function browserChecks(browser, url, check, errors, shot) {
  const { CARD_ARM_S } = await import('../src/config-2.js');
  for (const mode of ['drift', 'surge']) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } }), pg = await ctx.newPage(); pg.on('pageerror', e => errors.push('findcard: ' + e.message));
    await pg.goto(url); await pg.waitForFunction(() => window.__lumen); await pg.click(`.mode-card[data-mode="${mode}"]`); await newWorld(pg); await until(pg, () => window.__lumen.game.stats.time > 0.2);
    // The weather's own card, in place of its toast (S-123); then the Chord's, a minute of play later (the gap is wound on).
    const words = await pg.evaluate(() => { const t = document.getElementById('toast'), seen = window.__toasts = []; new MutationObserver(() => seen.push(t.textContent)).observe(t, { childList: true, characterData: true, subtree: true });
      window.__lumen.game.stats.upgrades = 1; window.__lumen.game.weather.force = 'on'; return seen.length; }); await cardUp(pg);
    const sky = await pg.evaluate(() => ({ is: document.getElementById('find-is').textContent, id: document.getElementById('find').dataset.find, toasts: window.__toasts.slice() })); await closeFind(pg);
    const again = await pg.evaluate(async () => { const g = window.__lumen.game, end = performance.now() + 4000; g.weather.kind = null; while (performance.now() < end && !/Green sky|Static storm/.test(document.getElementById('toast').textContent)) await new Promise(q => setTimeout(q, 40)); return document.getElementById('toast').textContent; });
    check(`S-123 ${mode}: the weather's first start is its card and no toast; its next start its toast again`, words === 0 && sky.id === 'weather' && sky.is === (mode === 'surge' ? 'A static storm.' : 'Green sky: lucky time!') && !sky.toasts.some(t => /Green sky|Static storm/.test(t)) && /Green sky|Static storm/.test(again), J({ sky, again }));

    await beside(pg); await pg.evaluate(() => { const g = window.__lumen.game, L = window.__lumen, p = g.player; L.renderer.hail.gap = 0; if (g.mode === 'surge') g.enemies.push({ x: p.x + 20 * 32, y: p.y, vx: 0, vy: 0, r: 8, hp: 9, maxHp: 9, t: 0, phase: 0 }); });
    await pg.keyboard.down('Space'); const met = await cardUp(pg), t0 = Date.now();
    const state = () => pg.evaluate(() => { const g = window.__lumen.game; return JSON.stringify([g.stats.time, g.player.x, g.player.y, g.weather.start, g.enemies.map(e => [e.x, e.y]), g.pickups.map(q => [q.x, q.y]), g.stats.mined, [...g.world.damage].reduce((a, b) => a + b, 0), g.beam.charge]); });
    await pg.evaluate(() => { const g = window.__lumen.game, p = g.player; g.spawnPickup(p.x + 40, p.y, 'shard'); }); // the Attractor would draw it in at once
    const a = await state(), early = []; await pg.click('#find-ok'); await pg.keyboard.press('Escape'); await pg.keyboard.press('Enter'); await pg.evaluate(() => history.back()); early.push(Date.now() - t0 < CARD_ARM_S * 1000 ? 'in time' : 'late', await isUp(pg));
    await pg.waitForTimeout(CARD_ARM_S * 1000 + 150); for (let k = 0; k < 4; k++) await pg.keyboard.down('Space'); const heldKey = await isUp(pg); await pg.keyboard.up('Space'); const letGo = await isUp(pg); await pg.mouse.click(30, 300); await pg.keyboard.press('KeyM'); await pg.keyboard.press('KeyE'); const outside = await isUp(pg), b = await state();
    if (shot) await pg.screenshot({ path: `${shot}/find-${mode}.png` });
    const vis = () => pg.evaluate(() => ['find', 'pause', 'title', 'mapview', 'matrix'].filter(id => !document.getElementById(id).classList.contains('hidden'))); await pg.keyboard.press('Escape'); const after = await vis(), ring = await pg.evaluate(() => !!window.__lumen.renderer.hail.pulse); await pg.waitForTimeout(500); const c = await state(), still = await vis();
    check(`S-123 ${mode}: under the card the clock, the core, the weather, foes, pickups and the rock under the beam stand still; closed, they go on`, met && a === b && JSON.parse(c)[0] > JSON.parse(a)[0] + 0.2 && J(JSON.parse(c)[5]) !== J(JSON.parse(a)[5]) && JSON.parse(a)[5].length === 1, J({ met, a, b, c }));
    check(`S-123 ${mode}: a click, a key or the phone's back in its first 0.6 s, a key held since before or let go, a tap outside, M and E do nothing; then Esc closes it and nothing else, and the ring starts`,
      early.join() === 'in time,true' && heldKey && letGo && outside && !after.length && !still.length && ring, J({ early, heldKey, letGo, outside, after, still, ring }));

    // Again for the phone's back, a fresh Space and Enter; and never over the Matrix.
    const how = {}; for (const [k, act] of [['back', () => pg.evaluate(() => history.back())], ['space', () => pg.keyboard.press('Space')], ['enter', () => pg.keyboard.press('Enter')], ['button', () => pg.click('#find-ok')]]) {
      await pg.evaluate(() => { const L = window.__lumen; L.findCard.show('knot', 'drift', 0, () => { window.__closed = (window.__closed || 0) + 1; }); }); await pg.waitForTimeout(CARD_ARM_S * 1000 + 80); await act(); await pg.waitForTimeout(120); how[k] = [await vis(), await pg.evaluate(() => window.__closed)]; }
    check(`S-123 ${mode}: the phone's back, Space, Enter and Got it each close it, once, and stay in play`, J(Object.values(how)) === '[[[],1],[[],2],[[],3],[[],4]]', J(how));
    // B-210: a key still held as the card goes is no new press: Esc opened the pause menu, Enter the Core Matrix; F6 and Ctrl + minus stay the browser's.
    const kept = {}; await pg.evaluate(() => { const g = window.__lumen.game; Object.assign(g.player, { x: g.nexus.x, y: g.nexus.y, vx: 0, vy: 0 }); });
    for (const k of ['Escape', 'Enter']) { await pg.evaluate(() => { window.__lumen.findCard.show('knot', 'drift', 0, () => {}); const p = Event.prototype.preventDefault; window.__no = []; Event.prototype.preventDefault = function () { if (this.type === 'keydown') window.__no.push(this.code); return p.call(this); }; window.__un = () => { Event.prototype.preventDefault = p; }; }); await pg.waitForTimeout(CARD_ARM_S * 1000 + 80);
      await pg.keyboard.press('F6'); await pg.keyboard.press('Control+Minus'); const own = await pg.evaluate(() => { window.__un(); return window.__no.join(); }), o = []; for (let n = 0; n < 4; n++) { await pg.keyboard.down(k); await pg.waitForTimeout(70); o.push((await vis()).join()); } await pg.keyboard.up(k); kept[k] = [own, o.join('|')]; if ((await vis()).length) { await pg.keyboard.press(k); await pg.waitForTimeout(80); } }
    check(`B-210 ${mode}: Esc or Enter held on after it closes the card opens nothing; the browser's own keys are left alone`, J(Object.values(kept)) === '[["","|||"],["","|||"]]', J(kept));
    await pg.evaluate(() => { const g = window.__lumen.game, s = g.works.sites.find(q => q.on), p = g.player, i = g.world.idx(Math.floor(g.nexus.x / 32) + 3, Math.floor(g.nexus.y / 32)); g.enemies.length = 0; window.__lumen.renderer.hail.gap = 0; p.x = g.nexus.x; p.y = g.nexus.y; s.cells = [i]; g.world.explored[i] = 1; }); // an old work's floor brought into the Nexus's light
    await pg.evaluate(() => { window.__lumen.game.stats.upgrades = 0; }); await pg.waitForTimeout(100); await pg.evaluate(() => { window.__lumen.input.pressed.add('matrix'); }); await until(pg, () => !document.getElementById('matrix').classList.contains('hidden')); await pg.evaluate(() => { window.__lumen.game.stats.upgrades = 1; });
    await pg.waitForTimeout(1200); const over = await vis(); await pg.keyboard.press('Escape'); const later = await cardUp(pg, 4000), id = await pg.evaluate(() => document.getElementById('find').dataset.find); await closeFind(pg);
    check(`S-123 ${mode}: an old work met with the Core Matrix open: its card comes once that is closed`, J(over) === '["matrix"]' && later && id === 'work', J({ over, later, id }));
    await ctx.close();
  }

  // Every text at every size: whole, on top, Got it a thumb's size; the picture there.
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), pg = await ctx.newPage(), bad = [], tall = []; pg.on('pageerror', e => errors.push('findcard: ' + e.message));
  await pg.goto(url); await pg.waitForFunction(() => window.__lumen); const asked = () => pg.evaluate(() => performance.getEntriesByType('resource').filter(e => /finds\.webp/.test(e.name)).length), before = await asked(); await newWorld(pg, true); await until(pg, () => window.__lumen.game.stats.time > 0.2); await pg.waitForTimeout(300); const once = await asked();
  for (const [w, h] of [[320, 568], [360, 640], [390, 844], [568, 320], [844, 390], [1280, 800]]) for (const large of [false, true]) { await pg.setViewportSize({ width: w, height: h });
    const r = await pg.evaluate(async large => { const { LOG } = await import('/src/log.js'), { TILES } = await import('/src/finds.js'), { findText } = await import('/src/finds.js'), F = window.__lumen.findCard, $ = id => document.getElementById(id), out = [];
      document.documentElement.classList.toggle('text-large', large); const wait = () => new Promise(q => requestAnimationFrame(() => requestAnimationFrame(q))); await wait();
      for (const [id, mode] of [...LOG.map(r => [r.id, 'drift']), ['weather', 'surge']]) { F.show(id, mode, 0, () => {}); const S = document.querySelector('#find .sheet'), b = S.getBoundingClientRect(), o = $('find-ok').getBoundingClientRect(), t = findText(id, mode), no = [];
        if (S.scrollHeight > S.clientHeight + 1 || S.scrollWidth > S.clientWidth + 1) no.push(`scrolls ${S.scrollHeight}>${S.clientHeight}`); if (b.top < 0 || b.left < 0 || b.right > innerWidth + 0.5 || b.bottom > innerHeight + 0.5) no.push('off screen');
        if (o.height < 44 || o.width < 44 || document.elementFromPoint(o.left + o.width / 2, o.top + o.height / 2) !== $('find-ok')) no.push('Got it'); if ($('find-is').textContent !== t.is || $('find-act').textContent !== t.act) no.push('text');
        if (TILES.includes(id) ? !/finds\.webp/.test($('find-pic').style.backgroundImage) || $('find-pic').textContent : $('find-pic').textContent !== '≋') no.push('picture'); out.push([id, Math.round(b.height), Math.round(b.top), no.join()]); }
      return out; }, large);
    for (const [id, , , no] of r) if (no) bad.push(`${w}×${h}${large ? 'L' : ''} ${id}: ${no}`); tall.push(Math.max(...r.map(q => q[1]))); if (w === 390 && !large && r.some(q => q[2] < 844 / 2 + 12)) bad.push('390: over the core');
    if (shot) for (const id of ['spire', 'gel']) { await pg.evaluate(id => window.__lumen.findCard.show(id, 'drift', 0, () => {}), id); await pg.waitForTimeout(80); await pg.screenshot({ path: `${shot}/find-${w}${large ? 'L' : ''}-${id}.png` }); } }
  check('S-123 every card at 320 × 568, 360 × 640, 390 × 844, 568 × 320, 844 × 390, 1280 × 800, normal and Large: whole without a scroll, Got it ≥ 44 px and on top, its picture; at 390 × 844 clear of the core', !bad.length, bad.slice(0, 8).join(' | ') || `tallest ${tall.join()}`);
  check('S-123 the picture sheet is asked for once, as a world starts', before === 0 && once === 1, J([before, once])); await ctx.close();

  const { bad: off, spans } = await require('../tools/finds.cjs').compare(browser, url), flat = Object.keys(spans).filter(id => spans[id] < 80);
  check('S-123 the sheet shows the game\'s art as it is now (else: node tools/finds.cjs), no tile blank', !off.length && !flat.length && Object.keys(spans).length === 25, J({ off, flat, spans }));
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.FIND_SHOT });

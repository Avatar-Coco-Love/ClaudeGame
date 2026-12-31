// Build 436: F-4 three save slots (src/slots.js) and F-5 the game's own question (src/askbox.js), D-530.
// Node: a save of any older format is slot 1 where it lies (looking writes nothing, so closing half way loses nothing; twice = once);
// a world is written to the slot it was started in only; full or blocked storage leaves what was there; a damaged slot hides no other;
// src/ has no confirm() left and one file that names the save keys. Browser: an old save goes on in slot 1; New World, New Cycle by a
// World code, autosave, page hide, Delete and a second tab each touch one slot; the question by keyboard and touch; layouts.
// smoke.cjs calls nodeChecks + browserChecks. Usage: node tests/slots.cjs   (SLOTS_SHOT=dir writes screenshots)
const fs = require('fs'), path = require('path');
const { newWorld, answer } = require('./pinworld.cjs');
const quiet = new Proxy({}, { get: () => () => {} }), J = JSON.stringify, KEYS = ['lumencore.save.v1', 'lumencore.save.slot2', 'lumencore.save.slot3'];

function fakeStorage(start = {}) {
  const m = new Map(Object.entries(start)); let writes = 0;
  return { m, full: false, blocked: false, get writes() { return writes; },
    getItem(k) { if (this.blocked) throw new Error('SecurityError'); return m.has(k) ? m.get(k) : null; },
    setItem(k, v) { if (this.blocked || this.full) throw new Error('QuotaExceededError'); writes++; m.set(k, String(v)); },
    removeItem(k) { if (this.blocked) throw new Error('SecurityError'); writes++; m.delete(k); } };
}

async function nodeChecks(check) {
  const src = path.join(__dirname, '../src'), all = fs.readdirSync(src).filter(f => f.endsWith('.js')).map(f => [f, fs.readFileSync(path.join(src, f), 'utf8').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '')]);
  const popups = all.filter(([, s]) => /(^|[^.\w])(confirm|alert|prompt)\(/.test(s)).map(f => f[0]), doors = all.filter(([, s]) => /lumencore\.save/.test(s)).map(f => f[0]);
  check('F-5 no browser pop-up is left in src/, and only slots.js names a save key', !popups.length && J(doors) === '["slots.js"]', J({ popups, doors }));

  const { Game } = await import('../src/game.js'), { upgradeSave, SAVE_FORMAT } = await import('../src/save.js');
  const { Slots, SLOT_KEYS, playedWhen, playedFor, slotLines } = await import('../src/slots.js');
  const g = new Game({ seed: 9, mode: 'surge', audio: quiet, size: 160 }); g.bank.shard = 321; g.upgrades.beam = 2; g.stats.time = 4000;
  const s = JSON.parse(J(g.toSave())), without = (o, ...ks) => Object.fromEntries(Object.entries(o).filter(([k]) => !ks.includes(k)));
  const olds = { today: { ...s, v: 49 }, // the format just before `playedAt` (F-4)
    first: { seed: s.seed, mode: s.mode, explored: s.explored, broken: s.broken, bank: s.bank, cargo: s.cargo, upgrades: s.upgrades, player: s.player, stats: s.stats } };
  const out = {};
  for (const [name, old] of Object.entries(olds)) {
    const raw = J(old), st = fakeStorage({ [KEYS[0]]: raw }), a = new Slots(() => st); a.read(); a.look(1); new Slots(() => st).read();
    const kept = st.m.get(KEYS[0]) === raw && st.writes === 0, up = a.read(), once = J(up), twice = J(upgradeSave(JSON.parse(once)));
    const b = new Game({ seed: up.seed, mode: up.mode, save: up, audio: quiet }); a.playing = a.selected; const wrote = a.write(b.toSave()), n = JSON.parse(st.m.get(KEYS[0]));
    out[name] = { at: a.selected, kept, same: once === twice, none: up.playedAt, wrote, v: n.v === SAVE_FORMAT, dated: n.playedAt > 1e12, bank: n.bank.shard, beam: n.upgrades.beam, time: n.stats.time, mode: n.mode, map: n.explored === s.explored && n.broken === s.broken, keys: st.m.size };
  }
  check('F-4 a save of today\'s format and of the first one is slot 1 where it lies: looked at twice nothing is written, upgraded twice = once, and played on it keeps bank, upgrades, time, mode and map',
    J(SLOT_KEYS) === J(KEYS) && Object.values(out).every(o => o.at === 0 && o.kept && o.same && o.none === null && o.wrote && o.v && o.dated && o.bank === 321 && o.beam === 2 && o.time === 4000 && o.mode === 'surge' && o.map && o.keys === 1), J(out));

  const st = fakeStorage({ [KEYS[0]]: J({ ...s, playedAt: 5 }), [KEYS[1]]: '{"v":', [KEYS[2]]: J({ ...without(s), playedAt: 9 }) }), a = new Slots(() => st), start = a.selected;
  a.playing = 0; a.selected = 2; const before = [...st.m.values()]; a.write({ ...s, bank: { ...s.bank, shard: 7 } }); const after = [...st.m.values()];
  a.playing = null; const w = st.writes; a.write(s); const idle = st.writes === w;
  check('F-4 the title opens on the slot played last; a world is saved in the slot it was started in, not the one picked since, and not at all while none runs',
    start === 2 && JSON.parse(after[0]).bank.shard === 7 && after[1] === before[1] && after[2] === before[2] && idle, J({ start, idle }));
  const lines = [0, 1, 2].map(n => slotLines(a.look(n))[0]), bad = { exists: a.exists(1), read: a.read(1) }, future = new Slots(() => fakeStorage({ [KEYS[0]]: J({ ...s, v: 999 }), [KEYS[1]]: J(s) }));
  check('F-4 a damaged or newer slot says so, is never opened, and hides no other slot', J(lines) === J(['Surge', "Can't be read", 'Surge']) && bad.exists && bad.read === null && future.selected === 1 && future.read(0) === null && future.exists(0) && !!future.read(1), J({ lines, bad }));

  a.playing = 0; st.full = true; const held = [...st.m.values()], refused = a.write(s) === false && J([...st.m.values()]) === J(held);
  const shut = fakeStorage(); shut.blocked = true; const c = new Slots(() => shut); c.playing = 0;
  const gone = new Slots(() => { throw new Error('SecurityError'); }); // the browser refuses even the word localStorage
  check('F-4 full storage refuses the write and keeps the old save; blocked storage throws nowhere', refused && c.write(s) === false && !c.any() && c.read() === null && !gone.any() && gone.selected === 0, J({ refused }));

  const now = new Date(2026, 5, 10, 1, 0).getTime(), h = 36e5;
  const when = [0, null, now + h, now - 0.5 * h, now - 2 * h, now - 50 * h].map(t => playedWhen(t, now));
  check('F-4 last played goes by the calendar day; an old save says "unknown"', J(when) === J(['unknown', 'unknown', 'today', 'today', 'yesterday', '3 days ago']) && /2026/.test(playedWhen(now - 24 * 9 * h, now))
    && J([undefined, 59, 60, 4000, 15120].map(playedFor)) === J(['under 1 min', 'under 1 min', '1 min', '1 h 6 min', '4 h 12 min']), J(when));
}

const SIZES = [[320, 568, false], [320, 568, true], [390, 844, false], [568, 320, false], [568, 320, true], [1280, 800, false]];

async function browserChecks(browser, url, check, errors, shot) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } }), open = async (c = ctx) => { const p = await c.newPage(); p.on('pageerror', e => errors.push('slots: ' + e.message)); p.on('dialog', d => { errors.push('slots: a browser pop-up'); d.dismiss(); }); await p.goto(url); await p.waitForTimeout(250); return p; };
  const pg = await open();
  const raws = (p = pg) => p.evaluate(K => K.map(k => localStorage.getItem(k)), KEYS), moved = (a, b) => a.map((r, i) => r !== b[i] ? i + 1 : 0).filter(Boolean);
  const hide = (p = pg) => p.evaluate(() => dispatchEvent(new Event('pagehide')));
  const look = (p = pg) => p.evaluate(() => { const $ = id => document.getElementById(id), vis = id => !$(id).classList.contains('hidden'); return { row: vis('slots'), cards: [...document.querySelectorAll('.slot')].map(b => [...b.children].map(e => e.textContent).join('|')),
    on: [...document.querySelectorAll('.slot')].findIndex(b => b.getAttribute('aria-checked') === 'true') + 1, cont: vis('continue') ? $('continue').querySelector('small').textContent : '', note: vis('world-note') ? $('world-note').textContent : '', del: vis('slot-delete') ? $('slot-delete').textContent : '',
    ask: vis('askbox') ? [...$('askbox-btns').children].map(b => b.dataset.pick + (b === document.activeElement ? '*' : '')).join() : '', title: vis('title'), mode: window.__lumen.game.mode }; });
  const title = async (p = pg) => { await p.evaluate(() => document.getElementById('menu-btn').click()); await p.waitForTimeout(100); };
  const slot = (n, p = pg) => p.click(`.slot[data-slot="${n}"]`);

  // An old save, planted as today's players have it.
  const fresh = await look();
  await pg.evaluate(async K => { const { Game } = await import('/src/game.js'), g = new Game({ seed: 4242, mode: 'drift', size: 256, audio: new Proxy({}, { get: () => () => {} }) });
    g.bank.shard = 77; g.stats.time = 15120; localStorage.setItem(K, JSON.stringify({ ...g.toSave(), v: 49 })); }, KEYS[0]);
  const old = (await raws())[0]; await pg.reload(); await pg.waitForTimeout(250); await hide();
  const t1 = await look(), untouched = (await raws())[0] === old;
  await pg.click('#continue'); await pg.waitForTimeout(150); const on = await pg.evaluate(() => window.__lumen.game.bank.shard); await title(); const t1b = await look();
  check('F-4 a new player sees no slots; an old save stands in slot 1 (mode, Spires, time, "unknown"), the title writes nothing, and Continue goes on with it',
    !fresh.row && t1.row && t1.cards[0] === 'Slot 1|Drift|Spires 0/5|4 h 12 min|Last: unknown' && t1.cards[1] === 'Slot 2|Empty' && t1.on === 1 && untouched && on === 77 && /Last: today$/.test(t1b.cards[0]) && /^Your Drift world · 77/.test(t1b.cont), J({ fresh: fresh.row, t1, untouched, on, t1b }));

  // A Surge world in slot 2: no question, and slot 1 is not written by its autosaves.
  let r0 = await raws(); await slot(2); const e2 = await look(); await pg.click('.mode-card[data-mode="surge"]'); const q0 = await newWorld(pg); await pg.waitForTimeout(150); await pg.evaluate(() => { window.__lumen.game.bank.shard = 5; }); await hide();
  let r1 = await raws(); const s2 = { q0, moved: moved(r0, r1), mode: JSON.parse(r1[1]).mode, shard: JSON.parse(r1[1]).bank.shard };
  await title(); r0 = await raws(); await slot(1); await hide(); const back1 = await look(); r1 = await raws();
  check('F-4 an empty slot takes a New World with no question; its saves touch that slot only; picking another slot and hiding the page writes nothing',
    e2.on === 2 && !e2.cont && !e2.del && !s2.q0 && J(s2.moved) === '[2]' && s2.mode === 'surge' && s2.shard === 5 && !moved(r0, r1).length && /Drift/.test(back1.cont) && back1.mode === 'surge', J({ e2, s2, m: moved(r0, r1), back1 }));

  // New World on a full slot, by keyboard: held Enter answers nothing, Tab stays inside, Esc cancels and gives the focus back.
  await pg.focus('#new-world'); await pg.keyboard.down('Enter'); await pg.waitForTimeout(60); await pg.keyboard.down('Enter'); await pg.keyboard.up('Enter'); const k1 = await look(); // any-seed: cancelled
  const tabs = []; for (const k of ['Tab', 'Tab', 'Tab', 'Shift+Tab']) { await pg.keyboard.press(k); tabs.push(await pg.evaluate(() => document.activeElement.dataset.pick)); }
  if (shot) await pg.screenshot({ path: `${shot}/ask-1280.png` });
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(60); const k2 = await look(), foc = await pg.evaluate(() => document.activeElement.id);
  await pg.click('#new-world'); await pg.mouse.click(5, 5); await pg.waitForTimeout(60); const k3 = await look(); // any-seed: a tap outside cancels
  await pg.evaluate(() => document.getElementById('new-world').click()); await pg.waitForTimeout(30); await pg.goBack().catch(() => {}); await pg.waitForTimeout(100); const k4 = await look(); // any-seed: the phone's back cancels
  check('F-5 the question: the harmless answer first and focused, a held Enter answers nothing, Tab stays inside, Esc, a tap outside and back cancel, the focus returns, no save changed',
    k1.ask === 'free*,replace,cancel' && J(tabs) === J(['replace', 'cancel', 'free', 'cancel']) && !k2.ask && k2.title && foc === 'new-world' && !k3.ask && k3.title && !k4.ask && k4.title && !moved(r1, await raws()).length, J({ k1: k1.ask, tabs, foc, k3: k3.ask, k4: [k4.ask, k4.title] })); // any-seed: cancelled
  const q1 = await newWorld(pg, false, 0.3, 'free'); await pg.waitForTimeout(150); await hide(); let r2 = await raws(); const m3 = moved(r1, r2); await title(); const t3 = await look();
  const q2 = await newWorld(pg, false, 0.6, 'cancel'), full = await pg.evaluate(() => { document.getElementById('new-world').click(); const o = [...document.querySelectorAll('#askbox-btns button')]; const t = o.map(b => b.dataset.pick + (b === document.activeElement ? '*' : '')).join(); o[0].click(); return t; }); // any-seed: cancelled
  const q3 = await newWorld(pg, false, 0.6); await pg.waitForTimeout(150); const r3 = await raws(); await title();
  check('F-4 with an empty slot New World offers it and keeps the old world; with none, Cancel is focused and Replace takes the picked slot only',
    /empty slot 3/.test(q1) && J(m3) === '[3]' && t3.on === 3 && /every slot is full/.test(q2) && full === 'cancel*,replace' && !!q3 && J(moved(r2, r3)) === '[3]' && JSON.parse(r3[2]).seed !== JSON.parse(r2[2]).seed, J({ q1, m3, on: t3.on, q2, full, m: moved(r2, r3) }));

  // New Cycle by a World code on an ended world in slot 2.
  await pg.evaluate(K => { const s = JSON.parse(localStorage.getItem(K)); s.ended = true; s.endedAt = 60; localStorage.setItem(K, JSON.stringify(s)); }, KEYS[1]);
  await slot(2); await pg.waitForTimeout(50); r0 = await raws(); const code = await pg.evaluate(async () => (await import('/src/worldcode.js')).encode(123456, null));
  await pg.click('#new-cycle'); await pg.click('#lean-code-open'); await pg.fill('#lean-code-in', code); await pg.click('#lean-code-go'); await pg.waitForTimeout(200); await hide(); r1 = await raws(); const nc = JSON.parse(r1[1]); await title();
  check('F-4 a New Cycle by a World code goes on in its own slot, mode kept, the others untouched', J(moved(r0, r1)) === '[2]' && nc.cycle === 1 && nc.seed === 123456 && nc.mode === 'surge', J({ m: moved(r0, r1), c: nc.cycle, s: nc.seed, mode: nc.mode }));

  // B-215 (audit 449): settings changed in one tab stand in the other, and its next change keeps them; a key too; a wipe is never taken.
  { const c2 = await browser.newContext({ viewport: { width: 1280, height: 800 } }), a = await open(c2), b = await open(c2), set = (p, k) => p.evaluate(k => document.querySelector(`[data-setting="${k}"]`).click(), k), kept = () => a.evaluate(() => JSON.parse(localStorage.getItem('lumencore.settings.v1')));
    await set(b, 'shake'); await b.evaluate(async () => { const { saveSettings } = await import('/src/settings.js'), s = window.__lumen.settings; s.keys.scan = 'KeyP'; s.told.push(3); saveSettings(s); }); await a.waitForTimeout(200);
    const live = await a.evaluate(() => { const s = window.__lumen.settings; return [document.querySelector('[data-setting="shake"]').textContent, window.__lumen.input.bindings.scan, document.getElementById('scan-btn').title, s.told.join()]; });
    await set(a, 'hudAlways'); const k = await kept(), wipe = await a.evaluate(async () => { const { takeSettings } = await import('/src/settings.js'); return ['', null, '{'].map(newValue => takeSettings(window.__lumen.settings, { key: 'lumencore.settings.v1', newValue })).join(); });
    check('B-215 a setting, a key and a told note changed in one tab show in the other, and its next change keeps them; a wipe or junk is not taken',
      J(live) === J(['Off', 'KeyP', 'Scanner ping (P)', '3']) && k.shake === false && k.hudAlways === true && k.keys.scan === 'KeyP' && k.told.includes(3) && wipe === 'false,false,false', J({ live, shake: k.shake, hud: k.hudAlways, scan: k.keys.scan, wipe }));
    await c2.close(); }

  // Two tabs: each plays its slot; a delete in one shows on the other's title.
  const tab = await open(); await slot(1, tab); await tab.click('#continue'); await tab.waitForTimeout(100); await slot(2); await pg.click('#continue'); await pg.waitForTimeout(100);
  await tab.evaluate(() => { window.__lumen.game.bank.shard = 111; }); await pg.evaluate(() => { window.__lumen.game.bank.shard = 222; }); await hide(tab); await hide(); await title(tab); await title();
  const two = (await raws()).map(r => JSON.parse(r).bank.shard);
  await slot(3, tab); await tab.click('#slot-delete'); const dq = await look(tab); await answer(tab, 'cancel'); const still = (await raws())[2] !== null; r0 = await raws(); await tab.click('#slot-delete'); await answer(tab, 'delete'); await pg.waitForTimeout(150); r1 = await raws();
  await hide(tab); const other = await look(), own = await look(tab), r4 = await raws();
  check('F-4 two tabs on two slots save apart; Delete asks (Cancel focused), empties its slot only, stays empty after the page hides, and the other tab\'s title follows',
    two[0] === 111 && two[1] === 222 && dq.ask === 'cancel*,delete' && still && J(moved(r0, r1)) === '[3]' && r1[2] === null && r4[2] === null && other.cards[2] === 'Slot 3|Empty' && own.cards[2] === 'Slot 3|Empty' && !own.del, J({ two, dq: dq.ask, still, m: moved(r0, r1), o: other.cards, w: own.cards }));
  await slot(2, tab); await tab.evaluate(() => document.getElementById('slot-delete').click()); await slot(2); await pg.click('#continue'); await pg.waitForTimeout(100); await pg.evaluate(() => { window.__lumen.game.bank.shard = 333; }); await hide(); // tab asks, pg saves
  await answer(tab, 'delete'); const again = await look(tab), kept = JSON.parse((await raws())[1]).bank.shard; await answer(tab, 'cancel'); await tab.close(); await title();
  check('F-4 a slot saved by another tab while the question stood is asked about again, not deleted', again.ask === 'cancel*,delete' && kept === 333, J({ ask: again.ask, kept }));

  // B-209 (D-534): one slot in two tabs. The tab that starts it last has it; the other stops, and neither its page hide nor its autosave writes.
  { await slot(2); await pg.click('#continue'); await pg.waitForTimeout(100); await hide(); await pg.evaluate(() => document.getElementById('matrix-btn').click()); // with a sheet open: closing it saves too
    const deaf = await ctx.newPage(); await deaf.addInitScript(() => addEventListener('storage', e => e.stopImmediatePropagation())); await deaf.goto(url); await deaf.waitForTimeout(250); // a page the browser froze: it hears of nothing
    await slot(2, deaf); await deaf.click('#continue'); await deaf.waitForTimeout(200); const first = await look();
    await deaf.evaluate(() => { window.__lumen.game.bank.shard = 444; }); await hide(deaf); await hide(); const mine = JSON.parse((await raws())[1]).bank.shard;
    await pg.click('#continue'); await pg.waitForTimeout(150); const went = await pg.evaluate(() => window.__lumen.game.bank.shard);
    await pg.evaluate(() => { window.__lumen.game.bank.shard = 555; }); await hide(); await hide(deaf); const late = JSON.parse((await raws())[1]).bank.shard, second = await look(deaf); await pg.evaluate(() => { window.__lumen.game.bank.shard = 556; }); await hide(); await deaf.evaluate(() => document.querySelector('.slot[data-slot="2"]').click()); const third = await look(deaf); await deaf.close(); await title();
    check('B-209 the same world in two tabs: the one started last keeps it, the other goes to its title and says so, and its page hide saves nothing over it',
      first.title && /another tab/.test(first.note) && mine === 444 && went === 444 && late === 555 && second.title && /another tab/.test(second.note) && /another tab/.test(third.note) && /556/.test(third.cont), J({ first: [first.title, first.note], mine, went, late, second: [second.title, second.note], third: [third.note, third.cont] })); }

  // A damaged slot, and storage that is full.
  await pg.evaluate(K => localStorage.setItem(K, '{"v":49,"seed'), KEYS[2]); await pg.reload(); await pg.waitForTimeout(250); const d1 = await look(); await slot(3); const d2 = await look();
  if (shot) await pg.screenshot({ path: `${shot}/title-1280.png` });
  r0 = await raws(); await slot(1); await pg.click('#continue'); await pg.waitForTimeout(100); await hide(); await title(); r1 = await raws();
  check('F-4 a damaged slot: said on its card and under it, no Continue there, Delete offered; the others play on and never touch it',
    d1.on === 2 && d1.cards[2] === "Slot 3|Can't be read" && !!d1.cont && d2.on === 3 && !d2.cont && /can't read/.test(d2.note) && d2.del === 'Delete slot 3' && J(moved(r0, r1)) === '[1]', J({ d1, d2, m: moved(r0, r1) }));
  r0 = await raws(); await pg.evaluate(() => { window.__set = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
  await newWorld(pg, false, 0.7); await pg.waitForTimeout(150); const f = await pg.evaluate(() => ({ toast: document.getElementById('toast').textContent, play: document.getElementById('title').classList.contains('hidden') })); await hide(); r1 = await raws();
  await pg.evaluate(() => { Storage.prototype.setItem = window.__set; }); await hide(); const r5 = await raws();
  check('F-4 storage full: Replace starts a world, says it isn\'t being saved, and the old save is still there; it saves once there is room', f.play && /isn't being saved/.test(f.toast) && !moved(r0, r1).length && J(moved(r1, r5)) === '[1]', J({ f, a: moved(r0, r1), b: moved(r1, r5) }));
  await ctx.close();

  const bctx = await browser.newContext(); await bctx.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('blocked', 'SecurityError'); } }));
  const bp = await open(bctx); await newWorld(bp); await bp.waitForTimeout(150); const b = await bp.evaluate(() => !!window.__lumen && !window.__lumen.game.demo && document.getElementById('title').classList.contains('hidden')).catch(e => e.message);
  check('F-4 a browser that blocks storage still opens the game and plays', b === true, String(b)); await bctx.close();

  // Layouts: three filled cards (the longest words) and each question, touch.
  const bad = [];
  for (const [w, h, large] of SIZES) {
    const touch = w < 1000, c = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, deviceScaleFactor: 2 }), p = await open(c);
    await p.evaluate(async ([K, large]) => { const { Game } = await import('/src/game.js'); localStorage.clear(); localStorage.setItem('lumencore.settings.v1', JSON.stringify({ largeText: large }));
      ['surge', 'drift', 'surge'].forEach((mode, i) => { const g = new Game({ seed: 50 + i, mode, size: i ? 256 : 160, audio: new Proxy({}, { get: () => () => {} }) }); g.cycle = i * 6; g.stats.time = 450000 * i + 2500; g.ended = i === 1; localStorage.setItem(K[i], JSON.stringify({ ...g.toSave(), playedAt: [null, Date.now(), Date.now() - 3 * 864e5][i] })); }); }, [KEYS, large]);
    await p.reload(); await p.waitForTimeout(250); const tap = s => touch ? p.tap(s) : p.click(s);
    const over = async (what, sel) => { const v = await p.evaluate(([what, sel, touch]) => { const o = []; if (document.documentElement.scrollWidth > innerWidth) o.push('page');
      for (const e of document.querySelectorAll(sel)) { if (!e.offsetParent && getComputedStyle(e).position !== 'fixed') continue; const r = e.getBoundingClientRect(); if (r.left < 0 || r.right > innerWidth + .5 || e.scrollWidth > e.clientWidth + 1) o.push(what + ':' + (e.id || e.className)); if (touch && e.tagName === 'BUTTON' && r.height < 43.5) o.push(what + ' low ' + (e.id || e.className)); }
      const a = document.getElementById('askbox'); if (!a.classList.contains('hidden')) { const r = a.querySelector('.sheet').getBoundingClientRect(), s = a.querySelector('.sheet'); if (r.top < 0 || r.bottom > innerHeight || s.scrollHeight > s.clientHeight + 1) o.push(what + ' scrolls'); } return o; }, [what, sel, touch]); if (v.length) bad.push([w, h, large, ...v]); };
    await over('title', '.slot, .slot *, #slot-delete, .new-head');
    if (shot) await p.screenshot({ path: `${shot}/title-${w}x${h}${large ? '-large' : ''}.png` });
    await tap('.slot[data-slot="1"]');
    for (const [id, name] of [['new-world', 'new'], ['slot-delete', 'delete'], ['grow-world', 'grow'], ['data-delete', 'wipe']]) { // any-seed: cancelled
      if (id === 'data-delete') await tap('#settings-btn');
      await tap('#' + id); await p.waitForTimeout(60); await over(name, '#askbox-btns button, #askbox-text'); // any-seed: cancelled below
      const seen = await look(p); if (!seen.ask.startsWith('cancel*')) bad.push([w, h, large, name, 'focus', seen.ask]);
      if (shot) await p.screenshot({ path: `${shot}/ask-${name}-${w}x${h}${large ? '-large' : ''}.png` });
      await tap('#askbox [data-pick="cancel"]'); await p.waitForTimeout(60); if ((await look(p)).ask) bad.push([w, h, large, name, 'open']);
    }
    await c.close();
  }
  check('F-4 / F-5 slots and every question at phone sizes, Large and desktop: nothing cut or spilling, touch targets ≥ 44 px, no scroll in a question, Cancel focused and it closes', !bad.length, J(bad));
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.SLOTS_SHOT });

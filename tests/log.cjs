// S-115a the Log checks (D-478, src/log.js, src/logui.js). smoke.cjs calls nodeChecks + browserChecks. Node: 19 rows; a fresh
// player all "?"; each kind counted from its own pay (a Chord resolved, one fallen silent not; a Knot freed, not shattered …);
// events once a frame; a reload and a New World count nothing twice; the one fill from an old save; junk loads empty; the
// tutorial and the demo world write nothing. Browser: the three doors, focus and Esc back to each, a downed Crucible in an
// old save, a real Chord met in play, New World keeps both, sizes. LOG_SHOT=dir writes screenshots.
const { newWorld } = require('./pinworld.cjs');
const J = JSON.stringify, KEY = 'lumencore.log.v1', SAVE = 'lumencore.save.v1';
const OWN = new Set(['weather', 'wander', 'seep', 'knot', 'work', 'spire']); // D-528: rows in the owner's approved words, longer than D-480's two lines

async function nodeChecks(check) {
  const { LOG, LogBook, scanLog, cleanLog, logCounts, logState } = await import('../src/log.js');
  const { Game } = await import('../src/game.js'), { CELL, T } = await import('../src/config.js'), { makeTutorial } = await import('../src/tutorial.js');
  const { upgradeSave } = await import('../src/save.js');
  const audio = new Proxy({}, { get: () => () => {} }), mk = (o = {}) => new Game({ seed: 4242, mode: 'drift', audio, size: 256, ...o }), empty = () => ({ met: {}, done: {}, told: {} });
  check('S-115a Log: 19 kinds, each with a glyph, a colour, a name, a ring and a rule of ≤ 90 characters (the owner\'s approved words, D-528: ≤ 180)',
    LOG.length === 19 && new Set(LOG.map(r => r.id)).size === 19 && LOG.every(r => r.glyph && r.hue && r.name && r.ring && r.line.length > 20 && r.line.length <= (OWN.has(r.id) ? 180 : 90) && !/undefined|NaN/.test(r.line + r.hue)
      && (r.count || r.on)), LOG.filter(r => r.line.length > (OWN.has(r.id) ? 180 : 90)).map(r => r.id + r.line.length).join());

  // Met: near + explored only. A site explored far away (the Nexus's light, a Chart) is not met.
  const put = (g, x, y) => { g.player.x = (x + 0.5) * CELL; g.player.y = (y + 0.5) * CELL; };
  const see = (g, x, y) => { g.world.explored[y * g.world.w + x] = 1; };
  { const g = mk(), log = empty(); scanLog(log, g); const c = g.chords.sites.find(s => s.on), k = g.knots.sites.find(s => s.on);
    const a = J(log); see(g, c.x, c.y); scanLog(log, g); const far = logState(log, 'chord');
    put(g, c.x, c.y); scanLog(log, g); const near = logState(log, 'chord'), knot = logState(log, 'knot');
    put(g, k.x, k.y); scanLog(log, g); const dark = logState(log, 'knot');
    check('S-115a met: a Chord explored in the core\'s light, not one far off, nor a Knot unexplored; a fresh world has met nothing',
      a === J(empty()) && far === '?' && near === 'met' && knot === '?' && dark === '?', J({ a, far, near, knot, dark })); }

  // Done: from each family's own state, once; the bad end never counts.
  { const g = mk(), log = empty(); scanLog(log, g);
    const [c1, c2] = g.chords.sites.filter(s => s.on), [k1, k2] = g.knots.sites.filter(s => s.on), [s1, s2] = g.seams.sites.filter(s => s.on);
    c2.state = 2; k2.state = 2; s2.state = 2; scanLog(log, g); const bad = J(log);
    c1.state = 1; k1.state = 1; s1.state = 1; scanLog(log, g); scanLog(log, g); const ok = J(log.done);
    check('S-115a done: resolved, freed, cut clean count ×1; silent, shattered, snapped don\'t', bad === J(empty()) && ok === J({ chord: 1, knot: 1, seam: 1 }), bad + ok); }
  { const g = mk(), log = empty(); scanLog(log, g);
    g.seeps.sites.find(s => s.on).woke = true; Object.assign(g.bolides.sites.find(s => s.on), { state: 1, on: false }); g.tempers.sites.find(s => s.on).paid = true;
    g.spires[0].seen = g.spires[0].lit = true; g.stats.rifts = 2; g.works.sites[0].awake = true; g.gel.ripples.find(Boolean).tags = 1; g.triad.down = true; g.anti.down = true; g.bosses.list.forEach(B => { B.down = true; });
    const L = g.locks.sites[0], v = g.world.vaults.find(q => ![...g.locks.sites, ...g.locks.tides].some(l => l.x === q.x && l.y === q.y));
    for (const s of [L, v]) g.world.cells[s.y * g.world.w + s.x] = T.EMPTY;
    scanLog(log, g, { events: ['anomaly', 'weather-end'] }); scanLog(log, g); const n = logCounts(log);
    check('S-115a done: every other kind from its own pay (Rift ×2), a Flare Lock apart from a plain vault',
      n.done === 15 && log.done.work === 1 && log.done.rift === 2 && log.done.lock === 1 && log.done.vault === 1 && log.done.anomaly === 1 && !log.done.chord, J(log)); }

  // The book: storage, reload, New World, fill, junk, tutorial, demo.
  const store = (init = {}) => { const m = new Map(Object.entries(init)); return { m, getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
  const book = (storage, save = null, blocked) => new LogBook({ storage, blocked, readSave: () => save, load: s => new Game({ seed: s.seed, mode: s.mode, save: s, audio }) });
  { const st = store(), g = mk(), b = book(st); b.tick(g, 0); g.chords.sites.find(s => s.on).state = 1; g.events = ['chord', 'anomaly'];
    b.tick(g, 0.001); b.look(g); g.events = []; const one = J(b.log.done);
    const g2 = new Game({ seed: 4242, mode: 'drift', audio, save: upgradeSave(JSON.parse(J(g.toSave()))) }), b2 = book(st); b2.tick(g2, 1); const reload = J(b2.log.done);
    const b3 = book(st); b3.tick(mk({ seed: 7 }), 1); const fresh = J(b3.log.done);
    check('S-115a a Chord struck counts ×1 (a persist in the same frame adds nothing); a reload and a New World keep it and add nothing',
      one === J({ anomaly: 1, chord: 1 }) && reload === one && fresh === one, J({ one, reload, fresh })); }
  { const g = mk({ mode: 'surge' }); g.bosses.list.find(B => B.ring === 4).down = true; g.stats.kinds = 5; const c = g.chords.sites.filter(s => s.on)[2]; see(g, c.x, c.y);
    const save = upgradeSave(JSON.parse(J(g.toSave()))), st = store(), b = book(st, save); b.fill(); const a = J(b.log), again = book(st, save); again.fill();
    check('S-115a an existing save fills the Log once: the Crucible done, 2 Anomaly kinds, a Chord met wherever it was explored',
      b.log.done.crucible === 1 && b.log.done.anomaly === 2 && logState(b.log, 'chord') === 'met' && logState(b.log, 'gyre') === '?' && J(again.log) === a, a); }
  { const junk = ['nope', '[]', '7', '{"met":3,"done":"x"}', '{"met":{"zz":1,"chord":"1"},"done":{"knot":-2,"seam":1.5,"__proto__":{"gel":4}}}'].map(v => J(book(store({ [KEY]: v })).log));
    check('S-115a a junk key loads empty', junk.every(v => v === J(empty())) && J(cleanLog({ done: { knot: 2 } })) === J({ met: { knot: 1 }, done: { knot: 2 }, told: { knot: 1 } }), junk.join()); }
  { const st = store({ [KEY]: J({ met: {}, done: {}, told: {} }) }), a = book(st), b = book(st); Object.assign(a.log, { met: { chord: 1, knot: 1 }, done: { knot: 3 }, told: { chord: 1 } }); a.write(); Object.assign(b.log, { met: { seam: 1, knot: 1 }, done: { knot: 1, seam: 2 }, told: { seam: 1 } }); b.write();
    check('B-211 two tabs keep one Log: what each met, told and did stands, the higher count of the two', J(JSON.parse(st.m.get(KEY))) === J({ met: { seam: 1, knot: 1, chord: 1 }, done: { knot: 3, seam: 2 }, told: { seam: 1, chord: 1 } }) && b.log.told.chord === 1, st.m.get(KEY)); }
  { const st = store(), b = book(st), t = mk({ size: 160 }); makeTutorial(t); t.events = ['anomaly']; b.tick(t, 1); const d = mk(); d.demo = true; d.events = ['anomaly']; b.tick(d, 1);
    const w = book(st, null, () => true); w.tick(mk(), 1);
    check('S-115a the tutorial and the demo world write nothing, nor does a wipe in progress', st.m.size === 0, J([...st.m])); }
}

const read = pg => pg.evaluate(() => { const v = id => !document.getElementById(id).classList.contains('hidden'), row = {};
  for (const li of document.querySelectorAll('#log-body li')) row[li.dataset.log] = li.textContent;
  return { open: v('log'), guide: v('guide'), pause: v('pause'), matrix: v('matrix'), head: document.getElementById('log-head').textContent, row, n: Object.keys(row).length,
    focus: document.activeElement && (document.activeElement.id || document.activeElement.dataset.open) }; });

async function browserChecks(browser, url, check, errors, shot) {
  const pg = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  pg.on('pageerror', e => errors.push('log: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  if (!(await pg.$('#log'))) { check('S-115a a Log sheet', false, 'no #log'); await pg.close(); return; }
  await pg.click('#guide-btn'); await pg.click('#guide [data-open="log"]'); await pg.waitForTimeout(80);
  const a = await read(pg); await pg.keyboard.press('Escape'); await pg.waitForTimeout(80); const a2 = await read(pg);
  check('S-115a a fresh player, from the title\'s Guide: 19 rows of "?" with their ring, no name or rule; Esc goes back to the Guide\'s button',
    a.open && a.n === 19 && a.head === 'Met 0 · Done 0 of 19' && Object.values(a.row).every(t => /\?Not met yet · /.test(t)) && !/Chord/.test(J(a.row)) && a.focus === 'log-close'
      && !a2.open && a2.guide && a2.focus === 'log', J({ a, a2 }));
  await pg.keyboard.press('Escape'); await newWorld(pg); await pg.waitForTimeout(300);
  // A real Chord in play: explored beside the core → met; every cell broken in time → done; its own events, no planted state.
  const c = await pg.evaluate(async () => { const { CELL } = await import('/src/config.js'), g = window.__lumen.game, w = g.world, s = g.chords.sites.find(q => q.on), row = () => JSON.parse(localStorage.getItem('lumencore.log.v1') || '{}');
    const wait = ms => new Promise(r => setTimeout(r, ms)), x = s.x, y = s.y + 3;
    w.cells[y * w.w + x] = 0; g.player.x = (x + 0.5) * CELL; g.player.y = (y + 0.5) * CELL; await wait(900); const met = row();
    for (const i of s.cells) { const cx = i % w.w, cy = Math.floor(i / w.w); w.hit ? w.hit(cx, cy, 1e6, 0, 0) : 0; } await wait(900);
    return { met: met.met && met.met.chord, before: met.done && met.done.chord, state: s.state, done: row().done.chord }; });
  check('S-115a in play: a Chord explored turns met, struck in time done ×1, stored at once', c.met === 1 && !c.before && c.state === 1 && c.done === 1, J(c));
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(80); await pg.click('#pause-log'); await pg.waitForTimeout(80);
  const p = await read(pg); if (shot) await pg.screenshot({ path: shot + '/log-desktop.png' });
  await pg.click('#log-close'); await pg.waitForTimeout(80); const p2 = await read(pg); await pg.click('#pause-resume');
  check('S-115a from the pause menu: the Chord row says its name, rule and "✓ 1"; ✕ goes back to the pause menu',
    p.open && p.pause && /ChordVeil and Deep✓ 1Break all its cells within 4 s/.test(p.row.chord) && !p2.open && p2.pause && p2.focus === 'pause-log', J({ p, p2 }));
  await pg.evaluate(() => { const g = window.__lumen.game; g.player.x = g.nexus.x; g.player.y = g.nexus.y + 30; }); await pg.waitForTimeout(150);
  await pg.keyboard.press('e'); await pg.waitForTimeout(80); await pg.click('#matrix .tabs [data-tab="nexus"]'); await pg.click('#feats [data-open="log"]'); await pg.waitForTimeout(80);
  const m = await read(pg); await pg.keyboard.press('Escape'); await pg.waitForTimeout(80); const m2 = await read(pg);
  check('S-115a from the Nexus tab\'s Feats heading, and back to it', m.open && m.matrix && !m2.open && m2.matrix, J({ m: m.open, m2 }));
  await pg.keyboard.press('Escape'); await pg.click('#menu-btn'); await newWorld(pg); await pg.waitForTimeout(300);
  const nw = await pg.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
  check('S-115a New World keeps met and done', nw.met.chord === 1 && nw.done.chord === 1, J(nw));

  // An old save with no Log yet: opened from the title, and before a New World replaces it.
  const old = async () => { await pg.evaluate(async ([S, K]) => { const L = window.__lumen; dispatchEvent(new Event('pagehide')); L.game.demo = true;
      const { Game } = await import('/src/game.js'), g = new Game({ seed: 4242, mode: 'surge', audio: new Proxy({}, { get: () => () => {} }), size: 256 });
      g.bosses.list.find(B => B.ring === 4).down = true; localStorage.setItem(S, JSON.stringify(g.toSave())); localStorage.removeItem(K); }, [SAVE, KEY]);
    await pg.reload(); await pg.waitForTimeout(300); };
  await old(); await pg.click('#guide-btn'); await pg.click('#guide [data-open="log"]'); await pg.waitForTimeout(80); const o = await read(pg);
  await old(); await newWorld(pg); await pg.waitForTimeout(200); const o2 = await pg.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
  await old(); await pg.click('#continue'); await pg.waitForTimeout(200); const o3 = await pg.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
  check('S-115a an old save with a downed Crucible: done on the title, on Continue, and not lost to a New World',
    /The CrucibleKiln✓ 1/.test(o.row.crucible) && o2.done.crucible === 1 && o3.done.crucible === 1, J({ o: o.head, o2, o3 }));
  await pg.close();

  // Every rule shown, phones: no overflow; a rule takes ≤ 2 lines at 390 px, ≤ 3 at 320, ≤ 4 at 320 Large, 2 in landscape (D-480); the owner's approved words (D-528) up to `own`.
  const bad = [];
  for (const [w, h, large, max, own] of [[390, 844, false, 2, 4], [320, 568, false, 3, 5], [320, 568, true, 4, 7], [844, 390, false, 2, 3]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }), q = await ctx.newPage();
    q.on('pageerror', e => errors.push('log phone: ' + e.message)); await q.goto(url);
    await q.evaluate(async ([K, large]) => { const { LOG } = await import('/src/log.js'); localStorage.setItem(K, JSON.stringify({ met: Object.fromEntries(LOG.map(r => [r.id, 1])), done: { spire: 5, anomaly: 128, triad: 1 } }));
      localStorage.setItem('lumencore.settings.v1', JSON.stringify({ largeText: large })); }, [KEY, large]);
    await q.reload(); await q.waitForTimeout(200); await q.tap('#guide-btn'); await q.tap('#guide [data-open="log"]'); await q.waitForTimeout(150);
    const r = await q.evaluate(own => { const S = document.querySelector('#log .sheet'), sm = [...S.querySelectorAll('small')], n = e => { const R = document.createRange(); R.selectNodeContents(e); return new Set([...R.getClientRects()].map(b => Math.round(b.top / 4))).size; }, mine = e => own.includes(e.closest('li')?.dataset.log), c = document.getElementById('log-close').getBoundingClientRect();
      return { x: S.scrollWidth - S.clientWidth, lines: Math.max(...sm.filter(e => !mine(e)).map(n)), own: Math.max(...sm.filter(mine).map(n)), px: Math.min(...sm.map(e => parseFloat(getComputedStyle(e).fontSize))), close: Math.min(c.width, c.height) }; }, [...OWN]);
    if (shot) await q.screenshot({ path: `${shot}/log-${w}${large ? 'L' : ''}.png` });
    if (r.x > 1 || !(r.lines >= 1 && r.lines <= max && r.own >= 1 && r.own <= own) || r.px < 12 || r.close < 44) bad.push(`${w}×${h}${large ? 'L' : ''} ${J(r)}`);
    await q.tap('#log-close'); await q.tap('#guide-close'); await newWorld(q, true); await q.waitForTimeout(250); await q.keyboard.press('Escape'); await q.waitForTimeout(100);
    const row = await q.evaluate(() => [...document.querySelectorAll('#pause .title-row button')].map(b => { const R = document.createRange(); R.selectNodeContents(b); const t = R.getBoundingClientRect(), o = b.getBoundingClientRect(); return [b.id, Math.round(Math.min(t.left - o.left, o.right - t.right))]; }));
    if (row.length !== 3 || row.some(b => b[1] < 4)) bad.push(`${w}×${h}${large ? 'L' : ''} pause ${J(row)}`);
    await ctx.close();
  }
  check('S-115a the Log on phones, every rule showing: no sideways scroll, short rules, text ≥ 12 px, ✕ ≥ 44 px; the pause menu\'s three words inside their buttons', !bad.length, bad.join(' | '));
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: true, shot: process.env.LOG_SHOT });

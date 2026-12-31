// S-115a the Log checks (D-478, src/log.js, src/logui.js). smoke.cjs calls nodeChecks + browserChecks. Node: 19 rows; a fresh
// player all "?"; each kind counted from its own pay (a Chord resolved, one fallen silent not; a Knot freed, not shattered …);
// events once a frame; a reload and a New World count nothing twice; the one fill from an old save; junk loads empty; the
// tutorial and the demo world write nothing. Browser: ▤ and L in play, the dot and "New" (S-124); the three other doors, focus and Esc back to each, a downed Crucible in an
// old save, a real Chord met in play, New World keeps both, sizes. LOG_SHOT=dir writes screenshots.
const { newWorld, closeFind } = require('./pinworld.cjs'), { until } = require('./waits.cjs');
const J = JSON.stringify, KEY = 'lumencore.log.v1', SAVE = 'lumencore.save.v1';

async function nodeChecks(check) {
  const { LOG, LogBook, scanLog, cleanLog, logCounts, logState } = await import('../src/log.js');
  const { Game } = await import('../src/game.js'), { CELL, T } = await import('../src/config.js'), { makeTutorial } = await import('../src/tutorial.js');
  const { upgradeSave } = await import('../src/save.js');
  const audio = new Proxy({}, { get: () => () => {} }), mk = (o = {}) => new Game({ seed: 4242, mode: 'drift', audio, size: 256, ...o }), empty = () => ({ met: {}, done: {}, told: {}, foes: {}, locks: {} });
  const { findText, CREATURES, TILES } = await import('../src/finds.js'), { FOES } = await import('../src/log.js'), long = [...LOG, ...FOES].flatMap(r => ['drift', 'surge'].map(m => { const t = findText(r.id, m); return [r.id, `${t.is} ${t.act}`.split(/\s+/).length]; })).filter(q => q[1] > 45);
  check('S-115a Log: 19 kinds, each with a glyph, a colour, a name and a ring; S-124: its words are its card\'s alone, ≤ 45 an entry (D-535, in place of D-480\'s 90 characters)',
    LOG.length === 19 && new Set(LOG.map(r => r.id)).size === 19 && LOG.every(r => r.glyph && r.hue && r.name && r.ring && r.line === undefined && r.hail === undefined && !/undefined|NaN/.test(r.hue) && (r.count || r.on)) && !long.length, J(long));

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
    check('S-115a a junk key loads empty', junk.every(v => v === J(empty())) && J(cleanLog({ done: { knot: 2 } })) === J({ met: { knot: 1 }, done: { knot: 2 }, told: { knot: 1 }, foes: {}, locks: {} }), junk.join()); }
  { const st = store({ [KEY]: J({ met: {}, done: {}, told: {} }) }), a = book(st), b = book(st); Object.assign(a.log, { met: { chord: 1, knot: 1 }, done: { knot: 3 }, told: { chord: 1 }, foes: { feint: 2, glitch: 1 } }); a.write(); Object.assign(b.log, { met: { seam: 1, knot: 1 }, done: { knot: 1, seam: 2 }, told: { seam: 1 }, foes: { feint: 1, motes: 1 } }); b.write();
    check('B-211 two tabs keep one Log: what each met, told and did stands, the higher count of the two', J(JSON.parse(st.m.get(KEY))) === J({ met: { seam: 1, knot: 1, chord: 1 }, done: { knot: 3, seam: 2 }, told: { seam: 1, chord: 1 }, foes: { feint: 2, motes: 1, glitch: 1 }, locks: {} }) && b.log.told.chord === 1, st.m.get(KEY)); }
  { const st = store({ [KEY]: J({ met: { knot: 1, chord: 1, seam: 1 }, done: {}, told: { chord: 1 } }) }), b = book(st), was = b.untold, ids = b.tellAll(), again = b.tellAll(), empty0 = book(store());
    check('S-124 reading the Log tells every met kind, once, and stores it; the dot is for a met one not told', was && J(ids) === '["knot","seam"]' && !b.untold && !again.length && J(JSON.parse(st.m.get(KEY)).told) === '{"chord":1,"knot":1,"seam":1}' && !empty0.untold && !empty0.tellAll().length && empty0.storage.m.size === 0, J([ids, again, st.m.get(KEY)])); }

  // S-125 the creatures: each met alone, alive and in the light; never by the fill; nothing of the finds' moves.
  { const { makeGlitch } = await import('../src/glitch.js'), { makeSpitter } = await import('../src/spitter.js'), { makeTracer } = await import('../src/hunter.js'), { spawnSwarm } = await import('../src/mote.js'), out = {}, rock = {};
    const at = { glitch: (g, x, y) => g.enemies.push(makeGlitch(x, y, 1, 0)), spitter: (g, x, y) => g.enemies.push(makeSpitter(makeGlitch(x, y, 2, 0))), motes: (g, x, y) => spawnSwarm(g, x, y),
      burrower: (g, x, y) => { g.burrow.b = { burrower: true, cx: Math.floor(x / CELL), cy: Math.floor(y / CELL), x, y, r: 11, state: 'up', t: 1, hp: 6, maxHp: 6 }; } };
    for (const [id, kind] of [['tracer', 'tracer'], ['feint', 'feint'], ['pincer', 'flank']]) at[id] = (g, x, y) => g.hunters.push(makeTracer(g, Math.floor(x / CELL), Math.floor(y / CELL), kind));
    const list = g => [...g.enemies, ...g.hunters, ...g.swarm.motes, ...(g.burrow.b ? [g.burrow.b] : [])];
    for (const { id } of FOES) { const look = (how, dx = 3) => { const g = mk({ mode: 'surge' }), log = empty(); g.enemies.length = 0; put(g, 128, 90); for (let i = 124; i < 146; i++) for (let j = 87; j < 94; j++) see(g, i, j); at[id](g, (128.5 + dx) * CELL, 90.5 * CELL); how(g, log); const r = scanLog(log, g); return [Object.keys(log.foes).join(), r.changed, J([log.met, log.done, r.met, r.done])]; };
      const none = '[{},{},[],[]]', [on, ch, rest] = look(() => {}), far = look(() => {}, 12)[0], dark = look(g => g.world.explored.fill(0))[0], dead = look(g => list(g).forEach(e => { e.hp = 0; }))[0], gone = look(g => list(g).forEach(e => { e.fade = 0.3; }))[0];
      out[id] = on === id && ch && rest === none && !far && !dark && !dead && !gone; if (!out[id]) out[id] = [on, ch, rest, far, dark, dead, gone]; }
    { const g = mk(), log = empty(); put(g, 128, 90); see(g, 130, 90); at.burrower(g, 130.5 * CELL, 90.5 * CELL); g.burrow.b.state = 'dig'; g.world.cells[g.world.idx(130, 90)] = T.ROCK; scanLog(log, g); rock.under = J(log.foes); g.world.cells[g.world.idx(130, 90)] = T.EMPTY; scanLog(log, g); rock.open = J(log.foes); }
    check('S-125 each of the seven, alive in the core\'s light, is met; far off, in the dark, dead or fading it isn\'t; no find is met by it and none counted; a Burrower only where it shows', Object.keys(out).length === 7 && Object.values(out).every(v => v === true) && rock.under === '{}' && rock.open === '{"burrower":1}', J({ out, rock }));
    const g = mk({ mode: 'surge' }); g.enemies.length = 0; put(g, 128, 90); see(g, 131, 90); at.glitch(g, 131.5 * CELL, 90.5 * CELL); const st = store({ [KEY]: J({ met: { chord: 1 }, done: {}, told: { chord: 1 } }) }), b = book(st), old = J(b.log.foes), quiet = b.untold, news = []; b.news = (...a) => news.push(a); b.tick(g, 1); const dot = b.untold, stored = JSON.parse(st.m.get(KEY)).foes, ids = b.tellAll(), after = [b.untold, JSON.parse(st.m.get(KEY)).foes.glitch, J(book(st).log.foes)]; b.tick(g, 1);
    const f = book(store(), upgradeSave(JSON.parse(J(g.toSave())))); f.fill(); const junk = J(cleanLog({ foes: { glitch: 3, motes: true, zz: 1, feint: 2 } }).foes), n = logCounts(b.log);
    check('S-125 an old Log has met none, nor does the fill; one met: stored, a dot, no first-find news; read: the dot is gone for good; junk is dropped; "of 19" unmoved',
      old === '{}' && !quiet && dot && J(stored) === '{"glitch":1}' && J(ids) === '["glitch"]' && J(after) === '[false,2,"{\\"glitch\\":2}"]' && b.log.foes.glitch === 2 && !news.length && J(f.log.foes) === '{}' && junk === '{"feint":2}' && J(n) === '{"met":1,"done":0,"of":19}', J({ old, quiet, dot, stored, ids, after, news, junk, n })); }
  { const all = FOES.flatMap(r => ['drift', 'surge'].map(m => ({ id: r.id, m, ...findText(r.id, m) }))), odd = all.filter(t => !/^[A-Z].{6,}\.$/.test(t.is) || !/^[A-Z].{6,}\.$/.test(t.act) || /undefined|NaN|\[object/.test(t.is + t.act)), hurt = all.filter(t => /\bhurts|hits you hard/.test(t.is) && t.m === 'drift');
    check('S-125 the creatures\' words: whole sentences, one set a mode; in Drift none is said to hurt there; a picture for each', FOES.length === 7 && J(Object.keys(CREATURES).sort()) === J(FOES.map(r => r.id).sort()) && !odd.length && !hurt.length && FOES.every(r => J(findText(r.id, 'drift')) !== J(findText(r.id, 'surge')) && TILES.includes(r.id) && r.glyph && r.name && r.ring && !/undefined|NaN/.test(r.hue)), J({ odd, hurt })); }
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
    p.open && p.pause && /^Chord(New)?✓ 1Veil and DeepMarked cells that belong together\.Dig your way to all of them first\. Once you break one, you have 4 seconds/.test(p.row.chord) && !p2.open && p2.pause && p2.focus === 'pause-log', J({ p, p2 }));
  await pg.evaluate(() => { const g = window.__lumen.game; g.player.x = g.nexus.x; g.player.y = g.nexus.y + 30; }); await pg.waitForTimeout(150);
  await pg.keyboard.press('e'); await pg.waitForTimeout(80); await pg.click('#matrix .tabs [data-tab="nexus"]'); await pg.click('#feats [data-open="log"]'); await pg.waitForTimeout(80);
  const m = await read(pg); await pg.keyboard.press('Escape'); await pg.waitForTimeout(80); const m2 = await read(pg);
  check('S-115a from the Nexus tab\'s Feats heading, and back to it', m.open && m.matrix && !m2.open && m2.matrix, J({ m: m.open, m2 }));
  await pg.keyboard.press('Escape'); await require('./pinworld.cjs').quitToTitle(pg); await newWorld(pg); await pg.waitForTimeout(300);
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
    /The CrucibleNew✓ 1Kiln|The Crucible✓ 1Kiln/.test(o.row.crucible) && o2.done.crucible === 1 && o3.done.crucible === 1, J({ o: o.head, o2, o3 }));
  await pg.close();

  await playChecks(browser, url, check, errors, shot);

  // Every entry shown (the creatures' too, S-125), phones: no overflow, no row over 240 px (D-535; the words themselves: ≤ 45, above).
  const bad = [], seen = [];
  for (const [w, h, large] of [[390, 844, false], [320, 568, false], [320, 568, true], [844, 390, false], [844, 390, true]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }), q = await ctx.newPage();
    q.on('pageerror', e => errors.push('log phone: ' + e.message)); await q.goto(url);
    await q.evaluate(async ([K, large]) => { const { LOG, FOES } = await import('/src/log.js'); localStorage.setItem(K, JSON.stringify({ foes: Object.fromEntries(FOES.map(r => [r.id, 1])), met: Object.fromEntries(LOG.map(r => [r.id, 1])), done: { spire: 5, anomaly: 128, triad: 1 } }));
      localStorage.setItem('lumencore.settings.v1', JSON.stringify({ largeText: large })); }, [KEY, large]);
    await q.reload(); await q.waitForTimeout(200); await q.tap('#guide-btn'); await q.tap('#guide [data-open="log"]'); await q.waitForTimeout(150);
    await until(q, () => [...document.querySelectorAll('.log-pic')].filter(e => /finds\.webp/.test(e.style.backgroundImage)).length === 25);
    const r = await q.evaluate(() => { const S = document.querySelector('#log .sheet'), li = [...S.querySelectorAll('.log-row')], box = e => e.getBoundingClientRect(), c = box(document.getElementById('log-close')), W = box(S);
      return { x: S.scrollWidth - S.clientWidth, rows: [Math.min(...li.map(e => box(e).height)), Math.max(...li.map(e => box(e).height))].map(Math.round), out: li.filter(e => [...e.querySelectorAll('*')].some(q => box(q).right > W.right - 8 || box(q).left < W.left)).map(e => e.dataset.log),
        pics: li.filter(e => { const p = e.querySelector('.log-pic'); return box(p).width === 72 && box(p).height === 72 && (/finds\.webp/.test(p.style.backgroundImage) ? !p.textContent : p.textContent === '≋'); }).length, under: li.filter(e => box(e.querySelector('.log-act')).top < box(e.querySelector('.log-pic')).bottom).map(e => e.dataset.log),
        px: Math.min(...[...S.querySelectorAll('small, p')].map(e => parseFloat(getComputedStyle(e).fontSize))), close: Math.min(c.width, c.height) }; });
    if (shot) await q.screenshot({ path: `${shot}/log-${w}${large ? 'L' : ''}.png` });
    seen.push(`${w}${large ? 'L' : ''} ${r.rows.join('–')}`); if (r.x > 1 || r.rows[1] > 240 || r.out.length || r.pics !== 26 || r.under.length || r.px < 12 || r.close < 44) bad.push(`${w}×${h}${large ? 'L' : ''} ${J(r)}`);
    await q.tap('#log-close'); await q.tap('#guide-close'); await newWorld(q, true); await q.waitForTimeout(250); await q.keyboard.press('Escape'); await q.waitForTimeout(100);
    const row = await q.evaluate(() => [...document.querySelectorAll('#pause .title-row button')].map(b => { const R = document.createRange(); R.selectNodeContents(b); const t = R.getBoundingClientRect(), o = b.getBoundingClientRect(); return [b.id, Math.round(Math.min(t.left - o.left, o.right - t.right))]; }));
    if (row.length !== 3 || row.some(b => b[1] < 4)) bad.push(`${w}×${h}${large ? 'L' : ''} pause ${J(row)}`);
    await ctx.close();
  }
  check('S-115a the Log on phones, every entry showing: no sideways scroll, no row over 240 px, its picture at 72 px with what to do under it (S-124), text ≥ 12 px, ✕ ≥ 44 px; the pause menu\'s three words inside their buttons', !bad.length, bad.join(' | ') || seen.join());
}

/** S-124 (D-535): ▤ and L in play, both modes; the way back; the dot; a stored L. */
async function playChecks(browser, url, check, errors, shot) {
  const vis = pg => pg.evaluate(() => ['log', 'pause', 'title', 'mapview', 'matrix', 'find'].filter(id => !document.getElementById(id).classList.contains('hidden')).join());
  const time = pg => pg.evaluate(() => window.__lumen.game.stats.time), shut = pg => until(pg, () => document.getElementById('log').classList.contains('hidden')), up = pg => until(pg, () => !document.getElementById('log').classList.contains('hidden'));
  for (const mode of ['drift', 'surge']) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), pg = await ctx.newPage(); pg.on('pageerror', e => errors.push('log play: ' + e.message));
    await pg.goto(url); await pg.waitForFunction(() => window.__lumen); if (!(await pg.$('#log-btn'))) { check('S-124 a Log button', false, 'no #log-btn'); await ctx.close(); return; }
    await pg.tap(`.mode-card[data-mode="${mode}"]`); await newWorld(pg, true); await until(pg, () => window.__lumen.game.stats.time > 0.3);
    await pg.evaluate(() => { window.__lumen.game.weather.force = 'off'; window.__lumen.game.god = true; window.__lumen.game.enemies.length = 0; window.__lumen.game.spawnTimer = 1e9; }); // a Glitch met would light the dot (S-125)
    const out = {}, held = async () => { const a = await time(pg); await pg.waitForTimeout(250); return (await time(pg)) === a; }, dot = () => pg.evaluate(() => [document.getElementById('log-btn').classList.contains('new'), document.getElementById('log-btn').getAttribute('aria-label')].join());
    await pg.tap('#log-btn'); await up(pg); out.tap = [await vis(pg), await held()]; await pg.tap('#log-close'); await shut(pg); await pg.waitForTimeout(200); out.tapped = [await vis(pg), await held()];
    await pg.keyboard.press('l'); await up(pg); await pg.keyboard.press('e'); await pg.keyboard.press('m'); await pg.waitForTimeout(100); out.key = [await vis(pg), await held()]; await pg.keyboard.press('l'); await shut(pg); out.again = [await vis(pg)];
    await pg.keyboard.press('l'); await up(pg); await pg.keyboard.press('Escape'); await shut(pg); await pg.waitForTimeout(150); out.esc = [await vis(pg), await held(), await pg.evaluate(() => document.activeElement === document.body)];
    await pg.keyboard.press('l'); await up(pg); await pg.evaluate(() => history.back()); await shut(pg); await pg.waitForTimeout(150); out.back = [await vis(pg), await held()];
    await pg.keyboard.press('Escape'); await until(pg, () => !document.getElementById('pause').classList.contains('hidden')); await pg.keyboard.press('l'); await pg.waitForTimeout(100); out.paused = [await vis(pg)]; await pg.tap('#pause-log'); await up(pg); await pg.keyboard.press('Escape'); await shut(pg); await pg.waitForTimeout(100); out.fromPause = [await vis(pg)]; await pg.keyboard.press('Escape'); await pg.waitForTimeout(150);
    check(`S-124 ${mode}: ▤ and L open the Log over play with the world still; ✕, L, Esc and the phone's back go back to play, not to the pause menu; from the pause menu, back to it`,
      J(out) === J({ tap: ['log', true], tapped: ['', false], key: ['log', true], again: [''], esc: ['', false, true], back: ['', false], paused: ['pause'], fromPause: ['pause'] }), J(out));

    // A Chord met before the first upgrade: its card waits, ▤ has a dot, its row says "New"; read once, all of that is gone, the card too.
    const d0 = await dot(); await pg.evaluate(() => { const L = window.__lumen, g = L.game, w = g.world, c = g.chords.sites.find(s => s.on); w.retype(c.x, c.y + 3, 0); Object.assign(g.player, { x: (c.x + 0.5) * 32, y: (c.y + 3.5) * 32, vx: 0, vy: 0 }); });
    await until(pg, () => document.getElementById('log-btn').classList.contains('new')); const d1 = await dot(); if (shot) await pg.screenshot({ path: `${shot}/log-dot-${mode}.png` });
    await pg.setViewportSize({ width: 320, height: 568 }); await pg.waitForTimeout(100);
    await pg.tap('#log-btn'); await up(pg); await until(pg, () => /finds\.webp/.test(document.querySelector('[data-log="chord"] .log-pic').style.backgroundImage));
    const row = await pg.evaluate(() => { const q = document.querySelector('[data-log="chord"]'), b = q.getBoundingClientRect(), h = document.querySelector('#log header').getBoundingClientRect(); return { text: q.textContent, first: [...document.querySelectorAll('.log-new')].map(e => e.closest('li').dataset.log), gap: Math.round(b.top - h.bottom), told: JSON.parse(localStorage.getItem('lumencore.log.v1')).told.chord }; });
    if (shot) await pg.screenshot({ path: `${shot}/log-new-${mode}.png` });
    await pg.setViewportSize({ width: 390, height: 844 });
    await pg.tap('#log-close'); await shut(pg); await until(pg, () => !document.getElementById('log-btn').classList.contains('new')); const d2 = await dot(); await pg.evaluate(() => { window.__lumen.game.enemies.length = 0; window.__lumen.game.stats.upgrades = 1; }); await pg.waitForTimeout(1200); const card = await pg.evaluate(() => (document.getElementById('find').classList.contains('hidden') ? '' : document.getElementById('find').dataset.find)); await closeFind(pg);
    await pg.keyboard.press('l'); await up(pg); const later = await pg.evaluate(() => document.querySelector('[data-log="chord"]').textContent); await pg.keyboard.press('l'); await shut(pg);
    check(`S-124 ${mode}: a card that had to wait leaves a dot on ▤ and "New" on its row, first in sight; the Log read, the dot, the mark and the card are gone`, d0 === 'false,Log' && d1 === 'true,Log, something new' && d2 === d0 && row.first.includes('chord') && /^ChordNewVeil and Deep/.test(row.text) && row.told === 1 && (row.first[0] !== 'chord' || (row.gap >= 0 && row.gap < 12)) && card !== 'chord' && /^ChordVeil/.test(later), J({ d0, d1, d2, row, card, later }));

    // S-125: a Glitch comes into the light: no card, the dot, its row "New" and in sight under Creatures; its words follow a switch.
    if (mode === 'surge') {
      await pg.evaluate(async () => { const { makeGlitch } = await import('/src/glitch.js'), g = window.__lumen.game, p = g.player; p.x = g.nexus.x; p.y = g.nexus.y - 40; window.__lumen.renderer.hail.gap = 0; g.enemies.push(Object.assign(makeGlitch(p.x + 170, p.y, 0, 0), { speed: 0 })); });
      await until(pg, () => document.getElementById('log-btn').classList.contains('new')); const quiet = await pg.evaluate(() => document.getElementById('find').classList.contains('hidden')), st0 = await pg.evaluate(k => JSON.parse(localStorage.getItem(k)).foes, KEY);
      const text = () => pg.evaluate(() => { const q = document.querySelector('#log-foes [data-log="glitch"]'), b = q.getBoundingClientRect(), S = document.querySelector('#log .sheet').getBoundingClientRect(); return { t: q.textContent, sees: b.top >= S.top && b.bottom <= S.bottom + 1, head: document.getElementById('log-head').textContent, unmet: document.querySelectorAll('#log-foes .unmet').length }; });
      await pg.tap('#log-btn'); await up(pg); await until(pg, () => /finds\.webp/.test(document.querySelector('[data-log="glitch"] .log-pic').style.backgroundImage)); const s1 = await text(); if (shot) await pg.screenshot({ path: `${shot}/log-foes.png` }); await pg.tap('#log-close'); await shut(pg);
      await pg.evaluate(() => window.__lumen.game.setMode('drift')); await until(pg, () => !document.getElementById('log-btn').classList.contains('new')); await pg.tap('#log-btn'); await up(pg); const s2 = await text(); await pg.tap('#log-close'); await shut(pg); await pg.evaluate(() => window.__lumen.game.setMode('surge')); await pg.evaluate(() => { window.__lumen.game.spawnTimer = 1e9; });
      check('S-125 a Glitch met in play: no card, a dot, its row "New" and in sight with its Surge words; after a switch the Drift ones; the finds\' counts unmoved', quiet && J(st0) === '{"glitch":1}' && /^GlitchNewEvery ring, in SurgeIt hunts you and hurts when it touches you\./.test(s1.t) && s1.sees && s1.unmet === 6 && /^GlitchEvery ring, in SurgeIt lives only in Surge\.In Surge it hunts you/.test(s2.t) && s2.head === s1.head && / of 19$/.test(s1.head), J({ quiet, st0, s1, s2 }));
    }

    // The weather's words are the world's mode's, also on the title.
    const sky = () => pg.evaluate(() => document.querySelector('[data-log="weather"] .log-is')?.textContent), want = mode === 'surge' ? 'A static storm.' : 'Green sky: lucky time!';
    await pg.evaluate(() => { const L = JSON.parse(localStorage.getItem('lumencore.log.v1')); L.met.weather = L.told.weather = 1; localStorage.setItem('lumencore.log.v1', JSON.stringify(L)); });
    await pg.reload(); await pg.waitForFunction(() => window.__lumen); await pg.keyboard.press('l'); await pg.waitForTimeout(100); const none = await vis(pg); await pg.tap('#guide-btn'); await pg.tap('#guide [data-open="log"]'); await up(pg); const t = await sky(); await pg.keyboard.press('l'); await shut(pg); const guide = await pg.evaluate(() => !document.getElementById('guide').classList.contains('hidden'));
    await pg.tap('#guide-close'); await pg.tap('#continue'); await until(pg, () => document.getElementById('title').classList.contains('hidden')); await closeFind(pg); await pg.waitForTimeout(100); await pg.tap('#log-btn'); await up(pg); const inPlay = await sky();
    check(`S-124 ${mode}: the weather's row speaks for this world's mode, on the title and in play; L does nothing on the title, but closes a Log open there`, none === 'title' && t === want && inPlay === want && guide, J({ none, t, inPlay, guide }));
    await ctx.close();
  }
  // A stored choice on L survives, and the button names the Log's own key.
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } }), pg = await ctx.newPage(); pg.on('pageerror', e => errors.push('log key: ' + e.message)); await pg.goto(url); await pg.waitForFunction(() => window.__lumen);
  await pg.evaluate(async () => { const { defaultKeys } = await import('/src/keys.js'), k = { ...defaultKeys(), map: 'KeyL' }; delete k.log; localStorage.setItem('lumencore.settings.v1', JSON.stringify({ keysV: 2, keys: k })); }); await pg.reload(); await pg.waitForFunction(() => window.__lumen);
  await newWorld(pg); await until(pg, () => window.__lumen.game.stats.time > 0.3); const k = await pg.evaluate(() => [window.__lumen.settings.keys.log, document.getElementById('log-btn').title]);
  await pg.keyboard.press('l'); await pg.waitForTimeout(150); const a = await vis(pg); await pg.keyboard.press('l'); await pg.waitForTimeout(150); await pg.keyboard.press(k[0]); await pg.waitForTimeout(150); const b = await vis(pg);
  check('S-124 a map kept on L still opens on L; the Log opens on its spare key, which ▤\'s title names', a === 'mapview' && b === 'log' && k[0] !== 'KeyL' && k[1] === `Log (${k[0].slice(3)})`, J({ k, a, b })); await ctx.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: true, shot: process.env.LOG_SHOT });

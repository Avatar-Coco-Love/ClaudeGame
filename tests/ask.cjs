// S-116b the Nexus asks (src/ask.js, src/askui.js, D-494 / D-499). smoke.cjs calls both. Node: nothing seen → nothing asked; the pick's order
// (kinds the Log has not done, then nearest), "Another" through all of it; each family spent pays once, less in the Veil; spoiled → dropped,
// unpaid, the next asked; asked ⇒ its mark is on the map; save round trip, junk, a site already spent, format 47, Grow; both modes alike.
// Browser: the line at 390 px and 320 px Large with no row lost, Another, the hint for 8 s of showing, the pay toast and one pay across a
// reload on the paying frame. ASK_SHOT=dir writes screenshots.
const { newWorld } = require('./pinworld.cjs'), { until } = require('./waits.cjs');
const J = JSON.stringify, SEED = 4242;

async function nodeChecks(check) {
  const { ASKS, askAt, loadAsk } = await import('../src/ask.js'), { askList, askNext, askHint, drawAskMark } = await import('../src/askui.js'), { Game } = await import('../src/game.js');
  const { ASK_PAY } = await import('../src/config-2.js'), { upgradeSave, STEPS, SAVE_FORMAT } = await import('../src/save.js'), { growSave } = await import('../src/grow.js'), { frameOffset } = await import('../src/world.js');
  const { LOG } = await import('../src/log.js'), { T, CELL } = await import('../src/config.js'), { makeTutorial } = await import('../src/tutorial.js'), hud = await import('../src/hud.js');
  const audio = new Proxy({}, { get: () => () => {} }), STILL = { move: { x: 0, y: 0 }, aim: null, fire: false };
  const mk = (o = {}) => { const g = new Game({ seed: SEED, mode: 'drift', audio, size: 256, ...o }); g.burrow.off = g.swarm.off = g.hunt.off = true; return g; };
  const see = g => { g.world.explored.fill(1); g.bolides.sites.forEach(s => { s.seen = true; }); }, dist = (g, s) => Math.hypot(askAt(s).x - g.nexus.x, askAt(s).y - g.nexus.y), site = (g, a) => ASKS[a.fam].list(g)[a.i];
  const spend = { chord: s => { s.state = 1; }, seep: s => { s.woke = true; }, bolide: s => { s.state = 1; s.on = false; }, knot: s => { s.state = 1; }, seam: s => { s.state = 1; },
    vault: (s, g) => { g.world.destroy(s.x, s.y); }, temper: s => { s.paid = true; }, work: s => { s.awake = true; } };

  { const g = mk(), none = askNext(g), t = mk({ size: 160 }); makeTutorial(t); see(t); const tut = askNext(t);
    check('S-116b nothing seen: the Nexus asks nothing; nothing in the tutorial', none === null && tut === null && askHint(g) === '', J({ none, tut })); }

  { const g = mk(); see(g); const L = askList(g), fams = new Set(L.map(e => e.fam)), near = L.every((e, k) => !k || L[k - 1].d <= e.d), first = askNext(g), again = askNext(g);
    const log = { met: {}, done: { chord: 3, seep: 1 } }, M = askList(g, log), cut = M.findIndex(e => e.old), order = M.slice(0, cut).every(e => !log.done[e.fam]) && M.slice(cut).every(e => log.done[e.fam]) && M.length === L.length;
    const seq = [J([first.fam, first.i])]; for (let k = 1; k <= L.length; k++) { const a = askNext(g, null, true); seq.push(J([a.fam, a.i])); }
    check('S-116b all eight families can be asked for, nearest to the Nexus first; kinds the Log has done come last', fams.size === 8 && near && order && first === again && first.fam === L[0].fam && first.i === L[0].i, J([...fams]));
    check('S-116b "Another" steps through every site once, never the same twice in a row, and round again', new Set(seq.slice(0, -1)).size === L.length && seq.at(-1) === seq[0] && seq.every((s, k) => !k || s !== seq[k - 1]), seq.length);
    const locks = [...g.locks.sites, ...g.locks.tides]; check('S-116b a locked vault is never asked for', locks.length > 0 && !L.some(e => e.fam === 'vault' && locks.some(l => l.x === site(g, e).x && l.y === site(g, e).y))); }

  { const bad = [], pays = new Set(); for (const mode of ['drift', 'surge']) for (const fam of Object.keys(ASKS)) for (const e of [askList((() => { const g = mk({ mode }); see(g); return g; })()).filter(q => q.fam === fam)].flatMap(l => [l[0], l.at(-1)])) {
      const g = mk({ mode }); see(g); loadAsk(g, e); g.enemies.length = 0; const s = site(g, e), p = g.bank.prism, want = s.key === 'veil' ? ASK_PAY.veil : ASK_PAY.beyond; pays.add(want); g.update(1 / 60, STILL); if (!g.ask || g.bank.prism !== p) bad.push(`${mode} ${fam} early`);
      spend[fam](s, g); g.events.length = 0; g.update(1 / 60, STILL); const got = g.bank.prism - p, ev = g.events.includes('ask'); g.update(1 / 60, STILL); if (got !== want || !ev || g.ask || g.bank.prism - p !== want) bad.push(`${mode} ${fam} ${s.key} ${got}`); }
    check('S-116b each family\'s asked site, spent well, pays once into the bank: 2 ▲ in the Veil, 4 ▲ beyond, the same in Drift and Surge', !bad.length && pays.size === 2, bad.join(', ')); }

  { const out = {}; for (const [fam, key] of [['chord', 'chords'], ['knot', 'knots'], ['seam', 'seams']]) { const g = mk(); see(g); const e = askList(g).find(q => q.fam === fam); loadAsk(g, e); const p = g.bank.prism; g[key].sites[e.i].state = 2; g.update(1 / 60, STILL); const gone = g.ask === null && g.bank.prism === p && !g.events.includes('ask'), next = askNext(g); out[fam] = gone && next && !(next.fam === fam && next.i === e.i); }
    check('S-116b spoiled (a silent Chord, a shattered Knot, a snapped Seam): dropped, unpaid; the next is asked', Object.values(out).every(Boolean), J(out)); }

  { const g = mk(), i = g.knots.sites.findIndex(s => s.on), s = g.knots.sites[i], w = g.world; loadAsk(g, { fam: 'knot', i }); const calls = []; const m = new Proxy({}, { get: (_, k) => (k === 'arc' ? (...a) => calls.push(a) : () => {}), set: () => true });
    drawAskMark(m, g, 1); const at = calls.length === 2 && calls.every(c => c[0] === (s.x + 0.5) * CELL && c[1] === (s.y + 0.5) * CELL); g.ask = null; drawAskMark(m, g, 1); const none = calls.length === 2;
    const miss = []; for (const fam of ['chord', 'seep', 'bolide', 'knot', 'seam', 'temper']) { // one site seen by a single cell at a time: asked ⇔ hud.js notes its mark
      for (const mine of [0, 1, 2, 3]) { const h = mk(), q = ASKS[fam].list(h).filter(x => x.on)[0]; h.world.explored[(q.y + mine) * w.w + q.x] = 1; const kinds = new Map(), r = { game: h, mini: null, miniCtx: null, miniDirty: false, time: 0 };
        hud.drawMinimap(r, { width: 256, height: 256 }, m, kinds, { x: w.w * 16, y: w.w * 16, cells: 256 }); const asked = askList(h).some(e => e.fam === fam); if (asked !== kinds.has(fam)) miss.push(`${fam} +${mine}: asked ${asked}`); } }
    check('S-116b its mark on the map gets a ring, none without an ask; a site is asked for exactly when its mark is drawn', at && none && !miss.length, miss.join(', ')); }

  { const g = mk(); see(g); const a = askNext(g), s = g.toSave(), back = mk({ save: JSON.parse(J(s)) }), same = J(back.toSave().ask) === J({ fam: a.fam, i: a.i }) && askHint(back) === '' && askHint(g) !== '';
    const bad = [{}, 7, { fam: 'x', i: 0 }, { fam: 'constructor', i: 0 }, { fam: 'knot', i: 99 }, { fam: 'knot', i: '0' }, { fam: 'knot', i: -1 }].map(v => mk({ save: { ...JSON.parse(J(s)), ask: v } }).ask);
    const k = askList(g).find(e => e.fam === 'knot'), sp = JSON.parse(J(s)); sp.ask = { fam: 'knot', i: k.i }; sp.knots[k.i] = 1; const gone = mk({ save: sp }), p = gone.bank.prism; gone.update(1 / 60, STILL);
    const old = JSON.parse(J(s)); delete old.ask; old.v = STEPS.findIndex(f => /ask: null/.test(String(f))) + 1; const up = upgradeSave(old);
    check('S-116b saved and loaded as it was (not said again); junk loads as none; a site already spent: none, unpaid; a save from before loads with none', same && bad.every(v => v === null) && gone.ask === null && gone.bank.prism === p && up.v === SAVE_FORMAT && up.ask === null && mk({ save: up }).ask === null, J({ same, bad, gone: gone.ask, v: up && up.v }));
    check('S-116b a new world starts with no ask', mk({ cycle: 2 }).ask === null && mk().toSave().ask === null); }

  { const g = mk({ size: 160 }); see(g); const O = frameOffset(256, 160), s0 = g.toSave(), off = [], L = askList(g); for (const e of L) { const h = mk({ save: growSave({ ...JSON.parse(J(s0)), ask: { fam: e.fam, i: e.i } }) }), a = h.ask && site(h, h.ask), b = site(g, e); if (!a || a.x !== b.x + O || a.y !== b.y + O) off.push(e.fam + e.i); }
    check('S-116b Grow keeps the ask on its own site, every family of a 160 world', L.length > 10 && !off.length, off.join(', ')); }

  { const g = mk(), k = g.knots.sites.find(s => s.on), w = []; for (const [dx, dy] of [[0, -9], [9, 0], [0, 9], [-9, 0], [9, -9]]) { k.x = Math.floor(g.nexus.x / CELL) + dx; k.y = Math.floor(g.nexus.y / CELL) + dy; g.world.cells[k.y * g.world.w + k.x] = T.KNOT; loadAsk(g, { fam: 'knot', i: g.knots.sites.indexOf(k) }); g.ask.say = 1; w.push(askHint(g).split(' ').at(-1)); }
    check('S-116b the bearing is read from the Nexus, north up', w.join() === 'N,E,S,W,NE' && LOG.length === 18, w.join()); }
}

async function browserChecks(browser, url, check, errors, shot) {
  for (const [vw, vh, large] of [[390, 844, false], [320, 568, true], [1280, 800, false]]) {
    const touch = vw < 500, ctx = await browser.newContext({ viewport: { width: vw, height: vh }, hasTouch: touch, isMobile: touch }), pg = await ctx.newPage(), tag = `${vw}×${vh}${large ? ' Large' : ''}`;
    pg.on('pageerror', e => errors.push('ask: ' + e.message));
    await pg.goto(url); await pg.waitForFunction(() => window.__lumen); await newWorld(pg, touch); await until(pg, () => window.__lumen.game.stats.time > 0.2);
    // The Nexus tab before anything is seen, then with every site seen: one line more, and which rows' buttons still show.
    const r = await pg.evaluate(async large => { const L = window.__lumen, g = L.game; document.documentElement.classList.toggle('text-large', large); g.god = true; g.stats.upgrades = 1; g.stats.mined = 20; g.spires.forEach(s => { s.seen = false; });
      g.ringsSeen = new Set([0, 1, 2, 3, 4]); g.burrow.off = g.swarm.off = g.hunt.off = true; g.hunters.length = 0; g.player.x = g.nexus.x; g.player.y = g.nexus.y + 40; await new Promise(q => setTimeout(q, 100));
      document.getElementById('matrix-btn').click(); document.querySelector('#matrix [data-tab="nexus"]').click(); const before = !!document.getElementById('ask'), sh = document.querySelector('#matrix .sheet');
      const shown = () => { const b = sh.getBoundingClientRect(); return [...document.querySelectorAll('#upgrade-list .upgrade .u-name')].filter(e => e.getBoundingClientRect().bottom <= Math.min(b.bottom, innerHeight)).length; }, n0 = shown();
      g.world.explored.fill(1); document.querySelector('#matrix [data-tab="nexus"]').click(); const widest = [];
      const lines = () => { const e = document.querySelector('#ask .ask-line'); return Math.round(e.clientHeight / parseFloat(getComputedStyle(e).lineHeight)); }; const seen = new Set(); let max = 0, over = 0, text = '';
      for (let k = 0; k < 40; k++) { const now = document.querySelector('#ask .ask-line'); max = Math.max(max, lines()); if (now.textContent.length > text.length) text = now.textContent; over = Math.max(over, document.getElementById('ask').getBoundingClientRect().right - sh.getBoundingClientRect().right, sh.scrollWidth - sh.clientWidth);
        seen.add(g.ask.fam + g.ask.i); document.querySelector('#ask button').click(); if (document.activeElement !== document.querySelector('#ask button')) widest.push('focus'); }
      return { before, n0, n1: shown(), rows: document.querySelectorAll('#upgrade-list .upgrade').length, lines: max, over, asked: seen.size, focus: widest.length, tap: document.querySelector('#ask button').getBoundingClientRect().height, text }; }, large);
    check(`S-116b ${tag}: no line before a site is seen; then one of ≤ ${large ? 4 : 2} lines, inside the sheet${large ? '' : ', no row pushed off it'}; "Another" changes it and keeps the focus`,
      !r.before && r.lines >= 1 && r.lines <= (large ? 4 : 2) && r.over <= 0 && r.asked > 8 && !r.focus && r.tap >= (touch ? 44 : 32) && (large || r.n1 === r.rows) && /^The Nexus asks: . .+, \d+ cells (N|S|E|W|NE|NW|SE|SW)\. Pays [24] ▲ more\.$/.test(r.text), J(r));
    if (shot) await pg.screenshot({ path: `${shot}/ask-${vw}.png` });
    if (large) { await ctx.close(); continue; }
    // Out of the ring: the hint says it, 8 s of showing, then the goal line is back; none after a reload.
    await pg.evaluate(() => { const g = window.__lumen.game, i = g.knots.sites.findIndex(s => s.on); g.ask.fam = 'knot'; g.ask.i = i; document.getElementById('matrix-close').click(); const p = g.player, C = 32; for (let y = 6; y < 12; y++) for (let x = -2; x <= 2; x++) g.world.destroy(Math.floor(g.nexus.x / C) + x, Math.floor(g.nexus.y / C) + y); p.x = g.nexus.x; p.y = g.nexus.y + 9 * C; p.vx = p.vy = 0; g.bank.prism = 1; g.bank.shard = 0; window.__t0 = g.stats.time; });
    const said = await until(pg, () => /^The Nexus asks: ✸ Knot, \d+ cells /.test(document.getElementById('hint').textContent), null, 4000), fits = await pg.evaluate(() => { const h = document.getElementById('hint'); return h.scrollWidth <= h.clientWidth && !h.classList.contains('hidden'); });
    if (shot) { await pg.screenshot({ path: `${shot}/ask-hint-${vw}.png` }); }
    const back = await until(pg, () => /^Relight five/.test(document.getElementById('hint').textContent), null, 20000), secs = await pg.evaluate(() => window.__lumen.game.stats.time - window.__t0);
    check(`S-116b ${tag}: past the ring the hint slot says the new ask, then after 8 s the goal line is back`, said && fits && back && secs > 7.5 && secs < 10, J({ said, fits, back, secs }));
    if (shot) { await pg.evaluate(() => window.__lumen.mapView.show()); await pg.waitForTimeout(200); await pg.screenshot({ path: `${shot}/ask-map-${vw}.png` }); await pg.evaluate(() => window.__lumen.mapView.close()); }
    if (vw !== 1280) { await ctx.close(); continue; }
    // In play: the asked Chord struck. Its own toast, then the Nexus's; what is stored has both, and a reload pays nothing more.
    const p = await pg.evaluate(async () => { const g = window.__lumen.game, w = g.world, i = g.chords.sites.findIndex(s => s.on && s.key === 'veil'), c = g.chords.sites[i], t = document.getElementById('toast'), out = [], { clearToasts } = await import('/src/toast.js'); clearToasts();
      Object.assign(g.ask, { fam: 'chord', i }); const p0 = g.bank.prism, ob = new MutationObserver(() => { if (t.textContent && out.at(-1) !== t.textContent) out.push(t.textContent); }); ob.observe(t, { childList: true, characterData: true, subtree: true });
      for (const k of c.cells) w.hit(k % w.w, Math.floor(k / w.w), 1e6, 0, 0);
      const end = performance.now() + 9000; let first = null; while (performance.now() < end && !out.some(s => /^The Nexus is pleased/.test(s))) { if (!first && !g.ask) first = JSON.parse(localStorage.getItem('lumencore.save.v1')); await new Promise(q => setTimeout(q, 16)); } ob.disconnect();
      return { out, gain: g.bank.prism - p0, p0, saved: first && { ask: first.ask, prism: first.bank.prism, chord: first.chords[i] } }; });
    await pg.reload(); await pg.waitForFunction(() => window.__lumen); await pg.click('#continue'); await until(pg, () => !window.__lumen.game.demo && window.__lumen.game.stats.time > 0.1);
    const l = await pg.evaluate(() => ({ prism: window.__lumen.game.bank.prism, ask: window.__lumen.game.ask })), a = p.out.findIndex(s => /Chord/.test(s)), b = p.out.indexOf('The Nexus is pleased: 2 ▲');
    check('S-116b the asked Chord struck in play: its own pay toast, then "The Nexus is pleased: 2 ▲"; saved with its state in one write, paid once across a reload', a >= 0 && b > a && p.gain === 2 && p.saved && p.saved.ask === null && p.saved.prism === p.p0 + 2 && p.saved.chord === 1 && l.prism === p.p0 + 2 && l.ask === null, J({ p, l }));
    await ctx.close();
  }
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.ASK_SHOT });

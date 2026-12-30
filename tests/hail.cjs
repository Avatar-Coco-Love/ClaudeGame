// S-115b the first meeting (src/hail.js, D-493; its card: S-123, D-531, findcard.cjs). smoke.cjs calls both. Node, the real LogBook + Hail
// over a 256 world: a Chord and a Knot met in the same second → two cards ≥ 60 s apart, a second Chord none; held by a Glitch, a Wake, the opening, a toast that is
// up; held until out of the light → at the next meeting; nothing in the tutorial, at the fill or for kinds already met; a site lost
// meanwhile is not spoken of; first done once, counted. Browser: the card, then the pulse and the pay toast's order in play, every first-done toast's
// lines at five sizes, reduced motion. HAIL_SHOT=dir writes screenshots.
const { newWorld, findCard } = require('./pinworld.cjs'), { until } = require('./waits.cjs');
const J = JSON.stringify, KEY = 'lumencore.log.v1';

async function nodeChecks(check) {
  const { LOG, LogBook } = await import('../src/log.js'), { Hail, held } = await import('../src/hail.js'), { Game } = await import('../src/game.js');
  const { CELL } = await import('../src/config.js'), { HAIL_GAP_S } = await import('../src/config-2.js'), { makeTutorial } = await import('../src/tutorial.js');
  const audio = new Proxy({}, { get: () => () => {} });
  const ROW = new Map(LOG.map(r => [r.id, r]));

  /** A world with its Log, its Hail and a clock; `tick(s)` plays s seconds of Log + Hail (the world itself stands still). */
  const play = ({ mode = 'drift', log = '{"met":{},"done":{}}', busy } = {}) => {
    const g = new Game({ seed: 4242, mode, audio, size: 256 }), m = new Map(log ? [[KEY, log]] : []), said = []; let t = 0;
    g.stats.upgrades = 1; g.enemies.length = 0;
    const hail = new Hail({ say: s => said.push({ s, t }), show: (id, mode, left, done) => { said.push({ s: `${ROW.get(id).glyph} ${ROW.get(id).name}`, t }); done(); }, busy: busy || (() => false) });
    const book = new LogBook({ readSave: () => null, load: null, storage: { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }, news: (a, b) => hail.hear(a, b) });
    const W = { g, hail, book, said, see: s => { for (const i of s.cells || [s.y * g.world.w + s.x]) g.world.explored[i] = 1; g.world.explored[s.y * g.world.w + s.x] = 1; },
      go: s => Object.assign(g.player, { x: (s.x + 0.5) * CELL, y: (s.y + 0.5) * CELL }), away: () => Object.assign(g.player, { x: g.nexus.x, y: g.nexus.y }),
      tick(s, w = g) { for (let k = 0; k < Math.round(s * 20); k++) { t += 0.05; book.tick(w, 0.05); hail.step(w, 0.05, book.log); } return said.length; }, of: re => said.filter(q => re.test(q.s)).length };
    W.tick(0.1); return W; };
  const site = (g, fam, n = 0) => g[fam].sites.filter(s => s.on)[n];

  { const W = play(), { g } = W, c = site(g, 'chords'), k = site(g, 'knots'), c2 = site(g, 'chords', 1);
    k.x = c.x + 1; k.y = c.y; W.see(c); W.see(k); W.go(c); W.tick(80); const two = W.said.map(q => q.s.slice(0, 2).trim()), gap = W.said[1].t - W.said[0].t, p = W.hail.pulse;
    W.see(c2); W.go(c2); W.tick(70); const g2 = new Game({ seed: 4242, mode: 'drift', audio, size: 256 }); g2.stats.upgrades = 1; const q = site(g2, 'chords'); g2.world.explored[q.y * g2.world.w + q.x] = 1; Object.assign(g2.player, { x: (q.x + 0.5) * CELL, y: (q.y + 0.5) * CELL }); W.tick(5, g2);
    check('S-115b a Chord and a Knot met in the same second: two cards ≥ 60 s apart, no ring left standing; a second Chord, or one in a New World: none', two.sort().join() === ['∴', '✸'].sort().join() && HAIL_GAP_S === 60 && gap >= HAIL_GAP_S - 0.06 && gap < HAIL_GAP_S + 1 && !p && W.said.length === 2, J({ said: W.said, gap })); }

  { const W = play({ mode: 'surge' }), { g } = W, c = site(g, 'chords'), foe = { x: 0, y: 0, r: 8, hp: 9, maxHp: 9 };
    W.see(c); W.go(c); foe.x = g.player.x + 5 * CELL; foe.y = g.player.y; g.enemies.push(foe); W.tick(15); const near = W.said.length, met = W.book.log.met.chord; W.away(); g.enemies.length = 0; W.tick(5); const left = W.said.length;
    W.go(c); foe.x = g.player.x + 9 * CELL; g.enemies.push(foe); W.tick(1);
    check('S-115b met while a Glitch is 5 cells off and then left: the Log has it, nothing is said; said at the next meeting (a Glitch 9 cells off holds nothing), the ring at the site',
      near === 0 && met === 1 && left === 0 && W.said.length === 1 && W.hail.pulse && W.hail.pulse.x === (c.x + 0.5) * CELL && W.hail.pulse.y === (c.y + 0.5) * CELL, J({ near, met, left, said: W.said })); }

  { const W = play(), { g } = W, c = site(g, 'chords'); W.see(c); W.go(c); g.stats.upgrades = 0; W.tick(3); const open = W.said.length; g.stats.upgrades = 1; g.wake = {}; W.tick(3); const wake = W.said.length; g.wake = null;
    g.bossPin = { name: 'x', ring: 3 }; W.tick(3); const boss = W.said.length, lair = held(g, 'gyre'); g.bossPin = null; W.tick(1);
    let up = true; const B = play({ busy: () => up }), b = site(B.g, 'chords'); B.see(b); B.go(b); B.tick(3); const over = B.said.length; up = false; B.tick(1);
    check('S-115b nothing before the first upgrade, in a Wake, at another kind\'s boss or over a toast that is up; then it is said', open + wake + boss + over === 0 && !lair && W.said.length === 1 && B.said.length === 1, J({ open, wake, boss, lair, over })); }

  { const W = play({ mode: 'surge' }), { g } = W, B = g.bosses.list.find(b => b.ring === 3); W.see(B); W.go({ x: B.x + 5, y: B.y }); W.tick(1); const said = W.of(/^✺ The Gyre/); B.down = true; g.bossDown = B.name; W.tick(1);
    check('S-115b the Gyre\'s own words are said in its reach, awake; down: "Log: The Gyre done (1 / 19)"', said === 1 && W.said.at(-1).s === 'Log: The Gyre done (1 / 19)', J(W.said)); }

  { const lost = {}; for (const [fam, id] of [['chords', 'chord'], ['knots', 'knot'], ['seams', 'seam']]) { const W = play(), s = site(W.g, fam); W.see(s); W.go(s); W.g.stats.upgrades = 0; W.tick(1); s.state = 2; W.g.stats.upgrades = 1; W.tick(2); lost[id] = [W.book.log.met[id], W.of(/^[∴✸⌐]/)]; }
    check('S-115b a Chord fallen silent, a Knot shattered, a Seam snapped while the words waited: nothing is said of it', Object.values(lost).every(v => v[0] === 1 && v[1] === 0), J(lost)); }

  { const W = play({ mode: 'surge' }), { g } = W, s = site(g, 'bolides'), i = g.bolides.sites.indexOf(s), foe = { x: 0, y: 0, r: 8, hp: 9, maxHp: 9 }, far = { x: s.x + 20, y: s.y };
    W.see(s); W.see(far); W.go(s); Object.assign(foe, { x: g.player.x + CELL, y: g.player.y }); g.enemies.push(foe); W.tick(1); g.enemies.length = 0; g.bolides.latched = i; W.tick(2); const tow = W.said.length;
    s.b.x += 20 * CELL; g.bolides.latched = -1; W.tick(2); const pocket = W.said.length; W.go(far); W.tick(1); const p = W.hail.pulse;
    check('B-188 a Bolide whose words waited while it was towed off: silent in tow and at the empty pocket; said, with the ring, where it lies', W.book.log.met.bolide === 1 && tow === 0 && pocket === 0 && W.said.length === 1 && !!p && p.x === (far.x + 0.5) * CELL && p.y === (far.y + 0.5) * CELL, J({ tow, pocket, said: W.said, p: p && [p.x / CELL, p.y / CELL] })); }

  { const W = play(), { g } = W, [k1, k2] = [0, 1].map(n => site(g, 'knots', n)), c = site(g, 'chords'), s = site(g, 'seams'); k1.state = 1; W.tick(1); k2.state = 1; W.tick(1); const once = W.said.map(q => q.s); c.state = 1; s.state = 1; W.tick(1);
    check('S-115b first done says "Log: Knot done (1 / 19)", the second Knot nothing; two kinds done at once count up', J(once) === J(['Log: Knot done (1 / 19)']) && W.said.slice(1).map(q => q.s).join('|') === 'Log: Chord done (2 / 19)|Log: Seam done (3 / 19)', J(W.said)); }

  { const T = play(); const t = new Game({ seed: 4242, mode: 'drift', audio, size: 160 }); makeTutorial(t); t.stats.upgrades = 1; T.hail.hear(['chord'], ['knot']); T.tick(3, t); const tut = T.said.length;
    const F = play({ log: null }), c = site(F.g, 'chords'); // a player with no Log yet: the first look is the fill
    const f = play({ log: null }); f.said.length = 0; const book = new LogBook({ readSave: () => null, load: null, storage: { getItem: () => null, setItem() {} }, news: (a, b) => f.hail.hear(a, b) });
    f.see(c); f.go(c); site(f.g, 'knots').state = 1; book.tick(f.g, 1); const fill = book.log.met.chord === 1 && book.log.done.knot === 1 && book.log.told.chord === 1 && book.log.told.knot === 1 && f.hail.done.length === 0; f.said.length = 0; f.hail.step(f.g, 1, book.log); const quiet = f.said.length === 0;
    const M = play({ log: J({ met: Object.fromEntries(LOG.map(r => [r.id, 1])), done: {} }) }); for (const fam of ['chords', 'knots', 'seams', 'works', 'seeps']) { const q = site(M.g, fam); M.see(q); M.go(q); M.tick(2); }
    check('S-115b nothing is said in the tutorial, by the one fill of an old save, or for kinds already met', tut === 0 && fill && quiet && M.said.length === 0, J({ tut, fill, M: M.said })); }
}

async function browserChecks(browser, url, check, errors, shot) {
  for (const [vw, vh, touch] of [[1280, 800, false], [390, 844, true]]) {
    const ctx = await browser.newContext({ viewport: { width: vw, height: vh }, hasTouch: touch, isMobile: touch }), pg = await ctx.newPage();
    pg.on('pageerror', e => errors.push('hail: ' + e.message));
    await pg.goto(url); await pg.waitForFunction(() => window.__lumen); await newWorld(pg, touch); await until(pg, () => window.__lumen.game.stats.time > 0.2);
    await pg.evaluate(async () => { const L = window.__lumen, g = L.game, w = g.world, { clearToasts } = await import('/src/toast.js'), c = g.chords.sites.find(s => s.on), y = c.y + 3;
      g.god = true; g.stats.upgrades = 1; g.stats.mined = 5; g.ringsSeen = new Set([0, 1, 2, 3, 4]); g.burrow.off = g.swarm.off = g.hunt.off = true; g.hunters.length = 0;
      for (let dx = -1; dx <= 1; dx++) for (let dy = 0; dy <= 1; dy++) if (!c.cells.includes(w.idx(c.x + dx, y + dy))) w.retype(c.x + dx, y + dy, 0);
      Object.assign(g.player, { x: (c.x + 0.5) * 32, y: (y + 1) * 32, vx: 0, vy: 0 }); window.__c = c; clearToasts(); });
    await until(pg, () => !document.getElementById('find').classList.contains('hidden'), null, 8000);
    const up = await pg.evaluate(() => ({ name: document.getElementById('find-name').textContent, pulse: !!window.__lumen.renderer.hail.pulse, toast: document.getElementById('toast').textContent })), said = (await findCard(pg, 'chord')) === 'chord' && up.name === 'Chord' && !up.pulse && !/Chord/.test(up.toast);
    await until(pg, () => { const p = window.__lumen.renderer.hail.pulse; return p && p.t > 0.9; });
    if (shot) await pg.screenshot({ path: `${shot}/hail-${vw}.png` });
    const r = await pg.evaluate(() => { const R = window.__lumen.renderer, p = R.hail.pulse, c = window.__c, m = document.getElementById('hint').textContent; return { at: p && [p.x - (c.x + 0.5) * 32, p.y - (c.y + 0.5) * 32], hint: m }; });
    check(`S-115b ${vw}×${vh}: a Chord met in play: its card and no toast, the ring at its centre once it closes, and nothing of it in the hint slot`, said && J(r.at) === '[0,0]' && !/Chord/.test(r.hint), J({ said, up, r }));
    if (vw === 1280) { // struck in time: the site's pay first, then the Log
      const seq = await pg.evaluate(async () => { const g = window.__lumen.game, w = g.world, t = document.getElementById('toast'), out = [], { clearToasts } = await import('/src/toast.js'); clearToasts();
        const ob = new MutationObserver(() => { if (t.textContent && out.at(-1) !== t.textContent) out.push(t.textContent); }); ob.observe(t, { childList: true, characterData: true, subtree: true });
        for (const i of window.__c.cells) w.hit(i % w.w, Math.floor(i / w.w), 1e6, 0, 0);
        const end = performance.now() + 9000; while (performance.now() < end && !out.some(s => /^Log/.test(s))) await new Promise(q => setTimeout(q, 50)); ob.disconnect(); return out; });
      const a = seq.findIndex(s => /Chord/.test(s) && !/^Log/.test(s)), b = seq.indexOf('Log: Chord done (1 / 19)');
      check('S-115b struck: the Chord\'s pay toast, then "Log: Chord done (1 / 19)"', a >= 0 && b > a, J(seq)); }
    // The pulse's own pixels, and reduced motion: a still ring.
    const px = await pg.evaluate(async () => { const { drawHail } = await import('/src/hail.js'), L = window.__lumen, c = document.createElement('canvas'); c.width = c.height = 200; const k = c.getContext('2d', { willReadFrequently: true }), g = { motionOn: () => window.__m };
      const wide = t => { k.clearRect(0, 0, 200, 200); drawHail({ game: g, hail: { pulse: { x: 100, y: 100, hue: '#fff', t, g } } }, k); const d = k.getImageData(100, 100, 100, 1).data; let m = 0; for (let i = 0; i < 100; i++) if (d[i * 4 + 3] > 40) m = i; return m; };
      window.__m = true; const move = [wide(0.4), wide(0.8), wide(1.2)]; window.__m = false; return { move, still: [wide(0.4), wide(1.2), wide(2)] }; });
    check(`S-115b ${vw}×${vh}: the ring runs out from the site; reduced motion: it stands still`, px.move[0] > 10 && px.move[1] > px.move[0] + 10 && px.move[2] > px.move[1] + 10 && px.still[0] > 30 && Math.max(...px.still) - Math.min(...px.still) <= 1, J(px));
    await ctx.close();
  }
  // Every text in the real toast box: one line at 390 px, ≤ 2 at Large.
  const pg = await browser.newPage(); await pg.goto(url); await pg.waitForFunction(() => window.__lumen); await newWorld(pg);
  const lines = await pg.evaluate(async () => (await import('/src/log.js')).LOG.map(r => `Log: ${r.name} done (19 / 19)`));
  const bad = [];
  for (const [w, h, large, max] of [[390, 844, false, 1], [390, 844, true, 2], [320, 568, true, 2], [568, 320, true, 2], [1280, 800, false, 1]]) {
    await pg.setViewportSize({ width: w, height: h });
    const r = await pg.evaluate(([texts, large]) => { document.documentElement.classList.toggle('text-large', large); const t = document.getElementById('toast'), was = t.textContent; t.classList.add('show');
      const out = texts.map(s => { t.textContent = s; const R = document.createRange(); R.selectNodeContents(t); return [s, new Set([...R.getClientRects()].map(b => Math.round(b.top / 4))).size, Math.round(R.getBoundingClientRect().right - innerWidth)]; }); t.textContent = was; return out; }, [lines, large]);
    for (const [s, n, over] of r) if (n < 1 || n > max || over > 0) bad.push(`${w}${large ? 'L' : ''} ${n} ${s}`);
  }
  check('S-115b every first-done toast: one line at 390 px, ≤ 2 at Large on 320 × 568, 390 and 568 × 320', !bad.length, bad.join(' | '));
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.HAIL_SHOT });

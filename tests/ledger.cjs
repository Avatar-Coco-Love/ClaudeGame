// S-101a the Ledger (M30, D-377): a finished cycle records its leaning; the ending card names it. smoke.cjs calls
// nodeChecks and browserChecks. Node: a finish records `lean` (null in a plain world); leanBest over a hand-made ledger
// (two Knotted, one Plain, junk); a format-40 save with an ended Welling world upgrades to `lean: 'welling'` on its own
// cycle and null elsewhere; junk lean / time cleaned. Browser: the ending card of a Knotted world's second Knotted finish
// shows "Leaning Knotted" and "Best Knotted" at 320×568 Large text with no scroll; a plain world shows neither. Shot: ledger-ending.
const quiet = new Proxy({}, { get: () => () => {} });
const J = JSON.stringify;

async function nodeChecks(check) {
  const { Game, cleanRecords } = await import('../src/game.js'), { upgradeSave, SAVE_FORMAT } = await import('../src/save.js');
  const { leanBest, ledgerRows } = await import('../src/ledger.js'), { recordCycle } = await import('../src/ending.js');
  // A finish records its leaning.
  {
    const g = new Game({ seed: 4242, mode: 'drift', audio: quiet, size: 160, lean: 'knotted' }), p = new Game({ seed: 4242, mode: 'drift', audio: quiet, size: 160 });
    for (const x of [g, p]) { x.cycle = 2; x.endedAt = 500; recordCycle(x); }
    check('S-101a ledger: a finish records its leaning (knotted world → lean "knotted", plain world → null)',
      g.records.cycles[2].lean === 'knotted' && p.records.cycles[2].lean === null && g.records.cycles[2].time === 500, J([g.records, p.records]));
  }
  // leanBest over a hand-made ledger; cleaning.
  {
    const raw = { best: 300, cycles: { 0: { time: 400, drift: 5, surge: 0, lean: null }, 1: { time: 700, lean: 'knotted' }, 2: { time: 650, lean: 'knotted' },
      3: { time: 'soon', lean: 'knotted' }, 4: { time: -5, lean: 'heavy' }, 5: { time: 300, lean: 'toString' }, 6: 'junk', 7: { lean: 'welling' }, 8: [1] } };
    const r = cleanRecords(raw), keys = Object.keys(r.cycles).join(',');
    const ok = leanBest(r, 'knotted') === 650 && leanBest(r, null) === 300 && leanBest(r, 'welling') === null && leanBest({}, null) === null && leanBest(null, 'knotted') === null
      && keys === '0,1,2,5' && r.cycles[5].lean === null && r.cycles[0].drift === 5 && leanBest(raw, 'knotted') === 650;
    check('S-101a ledger: leanBest = the least time per leaning (Knotted 650 of 700 / 650; Plain 300 with a junk lean read as Plain; none → null); junk time / entries dropped, junk lean → null',
      ok, J({ r, k: leanBest(r, 'knotted'), p: leanBest(r, null) }));
    const row = (k, v) => `[${k}=${v}]`, one = { lean: 'knotted', records: { cycles: { 1: { time: 700, lean: 'knotted' } } } };
    const rows = [ledgerRows(one, row), ledgerRows({ lean: 'knotted', records: r }, row), ledgerRows({ lean: null, records: r }, row)];
    check('S-101a ledger: card rows: a first Knotted finish shows "Leaning" only, a second adds "Best Knotted" (its best); Plain none',
      rows[0] === '[Leaning=Knotted]' && rows[1] === '[Leaning=Knotted][Best Knotted=10m 50s]' && rows[2] === '', J(rows));
  }
  {
    const { ledgerList } = await import('../src/ledgerui.js');
    const l = ledgerList({ cycles: { 0: { time: 500, drift: 5, surge: 0 }, 2: { time: 610, drift: 'x', surge: 3, lean: 'heavy' }, 1: { time: 'x' }, a: { time: 9 } } });
    check('S-101c ledger: the Cycles sheet\'s list: newest first, junk time / keys dropped, junk counts → 0, no lean → null; no records → []',
      J(l) === J([{ cycle: 2, lean: 'heavy', time: 610, drift: 0, surge: 3 }, { cycle: 0, lean: null, time: 500, drift: 5, surge: 0 }]) && ledgerList(null).length === 0 && ledgerList({ cycles: 'x' }).length === 0, J(l));
  }
  // The save upgrade 40 -> 41.
  {
    const g = new Game({ seed: 4242, mode: 'drift', audio: quiet, size: 160, lean: 'welling' }), s = JSON.parse(J(g.toSave()));
    s.v = 40; s.cycle = 2; s.ended = true; s.endedAt = 600; // pin-ok: a format-40 save
    s.records = { best: 500, cycles: { 0: { time: 500, drift: 5, surge: 0 }, 1: { time: 800, drift: 3, surge: 2 }, 2: { time: 600, drift: 4, surge: 1 } } };
    const up = upgradeSave(JSON.parse(J(s))), h = new Game({ seed: 4242, mode: 'drift', audio: quiet, save: upgradeSave(JSON.parse(J(s))) });
    const open = upgradeSave({ ...JSON.parse(J(s)), ended: false }), plain = upgradeSave({ ...JSON.parse(J(s)), lean: null }), junk = upgradeSave({ ...JSON.parse(J(s)), records: 'x' });
    const c = up.records.cycles;
    check('S-101a ledger: a format-40 save with an ended Welling world upgrades to lean "welling" on its own cycle, null elsewhere (not ended / plain: all null; junk records load)',
      up.v === SAVE_FORMAT && c[2].lean === 'welling' && c[0].lean === null && c[1].lean === null && c[1].surge === 2 && h.records.cycles[2].lean === 'welling' && leanBest(h.records, 'welling') === 600
      && Object.values(open.records.cycles).every(e => e.lean === null) && Object.values(plain.records.cycles).every(e => e.lean === null) && !!junk,
      J({ c, open: open.records.cycles, h: h.records.cycles }));
  }
}

async function browserChecks(browser, url, check, errors, shots) {
  const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('ledger: ' + e.message));
  await page.goto(url); await page.waitForTimeout(200);
  const read = async (lean, shot) => {
    await page.evaluate(async lean => {
      dispatchEvent(new Event('pagehide')); if (window.__lumen && window.__lumen.game) window.__lumen.game.demo = true; // the live game never saves over the planted one
      const { Game } = await import('/src/game.js'), au = new Proxy({}, { get: () => () => {} });
      const s = new Game({ seed: 99, mode: 'drift', audio: au, lean }).toSave();
      s.cycle = 3; s.records = { best: 500, cycles: { 0: { time: 500, drift: 5, surge: 0, lean: null }, 1: { time: 900, drift: 3, surge: 2, lean: 'knotted' }, 2: { time: 700, drift: 2, surge: 3, lean: null } } };
      s.settings = undefined; localStorage.setItem('lumencore.save.v1', JSON.stringify(s));
      const st = JSON.parse(localStorage.getItem('lumencore.settings.v1') || '{}'); st.largeText = true; localStorage.setItem('lumencore.settings.v1', JSON.stringify(st));
    }, lean);
    await page.reload(); await page.waitForTimeout(300);
    await page.tap('#continue'); await page.waitForTimeout(500);
    await page.evaluate(() => { const g = window.__lumen.game; g.stats.time = 800; window.__lumen.dev.relightAll(); });
    await page.waitForTimeout(300);
    await page.evaluate(() => { const g = window.__lumen.game; if (g.endSeq) g.endSeq.t = 1e9; });
    await page.waitForTimeout(400);
    await page.touchscreen.tap(160, 284); await page.waitForTimeout(400);
    if (shot && shots) await page.screenshot({ path: `${shots}/ledger-ending-320x568.png` });
    return page.evaluate(() => { const sh = document.querySelector('#ending .sheet'), c = sh.getBoundingClientRect();
      return { open: !document.getElementById('ending').classList.contains('hidden'), text: document.getElementById('ending-stats').textContent,
        large: getComputedStyle(document.documentElement).getPropertyValue('--ts').trim(), t: c.top, b: c.bottom, scroll: sh.scrollHeight - sh.clientHeight,
        rec: window.__lumen.game.records.cycles[3] }; });
  };
  const k = await read('knotted', true), p = await read(null, false);
  check('S-101a ledger: a Knotted world\'s second Knotted finish: the ending card shows "Leaning Knotted" and "Best Knotted 13m 20s", records lean "knotted", fits 320×568 Large text (no scroll)',
    k.open && /LeaningKnotted/.test(k.text) && /Best Knotted13m 20s/.test(k.text) && k.rec && k.rec.lean === 'knotted' && k.t >= 0 && k.b <= 568 && k.scroll <= 0 && k.large === '1.2', J(k));
  check('S-101a ledger: a plain world\'s ending card has no Leaning row; its finish records lean null',
    p.open && !/Leaning/.test(p.text) && p.rec && p.rec.lean === null, J(p));
  // S-101b (D-381): the chooser's small lines read the Ledger. One Knotted finish (15m 00s), Plain best 8m 20s.
  const chooser = async (w, h, shot) => {
    await page.setViewportSize({ width: w, height: h });
    await page.evaluate(async () => {
      const { Game } = await import('/src/game.js'), au = new Proxy({}, { get: () => () => {} });
      const s = new Game({ seed: 99, mode: 'drift', audio: au }).toSave(); s.ended = true; s.endedAt = 300; s.cycle = 3;
      s.records = { best: 500, cycles: { 0: { time: 500, drift: 5, surge: 0, lean: null }, 1: { time: 900, drift: 3, surge: 2, lean: 'knotted' }, 2: { time: 700, drift: 2, surge: 3, lean: null } } };
      s.settings = undefined; localStorage.setItem('lumencore.save.v1', JSON.stringify(s));
    });
    await page.reload(); await page.waitForTimeout(300);
    await page.evaluate(async () => { // the next seed is drawn so its offer holds Knotted
      const { leanOffer } = await import('/src/lean.js'); let seed = 1; while (!leanOffer(seed).includes('knotted')) seed++;
      Math.random = () => seed / 2 ** 31;
    });
    await page.click('#new-cycle'); await page.waitForTimeout(200);
    if (shot && shots) await page.screenshot({ path: `${shots}/ledger-chooser-${w}x${h}.png` });
    const r = await page.evaluate(() => { const se = document.scrollingElement;
      return { btns: [...document.querySelectorAll('#lean-btns button')].map(b => { const q = b.getBoundingClientRect();
        return { key: b.dataset.lean, sub: (b.querySelector('small') || {}).textContent, h: q.height, on: q.top >= 0 && q.bottom <= innerHeight && q.right <= innerWidth }; }),
        scroll: se.scrollWidth > innerWidth || se.scrollHeight > innerHeight, large: getComputedStyle(document.documentElement).getPropertyValue('--ts').trim() }; });
    await page.keyboard.press('Escape'); await page.waitForTimeout(150);
    return r;
  };
  const c1 = await chooser(320, 568, false), c2 = await chooser(390, 844, true), sub = (c, k) => (c.btns.find(b => b.key === k) || {}).sub;
  const other = (c1.btns.find(b => b.key !== 'knotted' && b.key !== 'plain') || {}).key;
  check('S-101b ledger: the chooser reads the Ledger: Knotted "Best 15m 00s", the other leaning "Not finished yet", Plain "Best 8m 20s"; three buttons fit 320×568 Large (≥ 44 px, on screen, no scroll)',
    c1.btns.length === 3 && sub(c1, 'knotted') === 'Best 15m 00s' && other && sub(c1, other) === 'Not finished yet' && sub(c1, 'plain') === 'Best 8m 20s'
      && c1.btns.every(b => b.h >= 44 && b.on) && !c1.scroll && c1.large === '1.2' && c2.btns.length === 3 && sub(c2, 'knotted') === 'Best 15m 00s', J({ c1, c2 }));
  // S-101c (D-382): the Cycles sheet. A 30-cycle ledger (cycles 0…29, every fifth Knotted, one junk) opens from the title's line.
  const sheet = async (w, h, cycles, shot) => {
    await page.setViewportSize({ width: w, height: h });
    await page.evaluate(async n => {
      const { Game } = await import('/src/game.js'), au = new Proxy({}, { get: () => () => {} });
      const s = new Game({ seed: 99, mode: 'drift', audio: au }).toSave(); s.cycle = n; s.records = { best: 400, cycles: {} };
      for (let i = 0; i < n; i++) s.records.cycles[i] = { time: 400 + i * 7, drift: i % 6, surge: 5 - (i % 6), lean: i % 5 === 1 ? 'knotted' : null };
      if (n) s.records.cycles[n + 5] = { time: 'junk' };
      s.settings = undefined; localStorage.setItem('lumencore.save.v1', JSON.stringify(s));
    }, cycles);
    await page.reload(); await page.waitForTimeout(300);
    const line = await page.evaluate(() => { const b = document.getElementById('cycle-line'); return { tag: b.tagName, shown: !b.classList.contains('hidden') && b.offsetParent !== null, text: b.textContent }; });
    if (!line.shown) return { line };
    await page.tap('#cycle-line'); await page.waitForTimeout(200);
    const r = await page.evaluate(() => { const p = document.getElementById('cycles'), sh = p.querySelector('.sheet'), q = sh.getBoundingClientRect(), se = document.scrollingElement;
      const x = document.getElementById('cycles-close').getBoundingClientRect();
      return { open: !p.classList.contains('hidden'), rows: [...document.querySelectorAll('#cycles-body .cy-row')].map(li => [Number(li.dataset.cycle), li.textContent]),
        glyphs: document.querySelectorAll('#cycles-body .cy-row canvas').length, inner: sh.scrollHeight > sh.clientHeight, t: q.top, b: q.bottom, r: q.right,
        page: se.scrollHeight > innerHeight || se.scrollWidth > innerWidth, close: x.top >= 0 && x.right <= innerWidth && x.width >= 44,
        wide: [...document.querySelectorAll('#cycles-body .cy-row')].every(li => li.scrollWidth <= li.clientWidth + 1),
        large: getComputedStyle(document.documentElement).getPropertyValue('--ts').trim() }; });
    if (shot && shots) await page.screenshot({ path: `${shots}/ledger-cycles-${w}x${h}.png` });
    await page.keyboard.press('Escape'); await page.waitForTimeout(150);
    r.closed = await page.evaluate(() => document.getElementById('cycles').classList.contains('hidden'));
    return { line, ...r };
  };
  const s1 = await sheet(320, 568, 30, false), s2 = await sheet(390, 844, 30, true), s0 = await sheet(320, 568, 0, false);
  const rowOk = s => s.rows && s.rows.length === 30 && s.rows.every(([n], i) => n === 29 - i) && s.rows[0][1] === 'Cycle 29Plain10m 03sDrift 5 · Surge 0'
    && s.rows[28][1] === 'Cycle 1Knotted6m 47sDrift 1 · Surge 4' && s.glyphs === 6;
  check('S-101c ledger: the title\'s cycle line is a button opening "Cycles": 30 rows newest first (Cycle n, leaning glyph + name or Plain, time, Drift n · Surge n), junk dropped; the list scrolls inside the sheet, not the page; fits 320×568 Large; Esc closes',
    s1.line.tag === 'BUTTON' && s1.open && rowOk(s1) && s1.inner && !s1.page && s1.t >= 0 && s1.b <= 568 && s1.r <= 320 && s1.close && s1.wide && s1.large === '1.2' && s1.closed
      && s2.open && rowOk(s2) && s2.closed, J({ s1, s2: { ...s2, rows: s2.rows && s2.rows.length } }));
  check('S-101c ledger: at cycle 0 the cycle line is not shown (no button to open the sheet)', !s0.line.shown && s0.open === undefined, J(s0));
  // Audit 319 (B-157): a cycle ≥ 1 save with no valid finish (junk times) opens an empty sheet: its note is an <li>, not a <p> in the <ol>.
  await page.evaluate(async () => {
    const { Game } = await import('/src/game.js'), au = new Proxy({}, { get: () => () => {} });
    const s = new Game({ seed: 99, mode: 'drift', audio: au }).toSave(); s.cycle = 2; s.records = { best: 400, cycles: { 0: { time: 'junk' }, 1: null } };
    s.settings = undefined; localStorage.setItem('lumencore.save.v1', JSON.stringify(s));
  });
  await page.reload(); await page.waitForTimeout(300); await page.tap('#cycle-line'); await page.waitForTimeout(200);
  const se = await page.evaluate(() => { const b = document.getElementById('cycles-body');
    return { kids: [...b.children].map(c => c.tagName + '.' + c.className), text: b.textContent, open: !document.getElementById('cycles').classList.contains('hidden') }; });
  await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  check('B-157 ledger: an empty Cycles sheet (cycle 2, only junk finishes) says "No cycle finished yet." as the list\'s one <li>, no <p> inside the <ol>',
    se.open && se.kids.length === 1 && se.kids[0] === 'LI.cy-none' && se.text === 'No cycle finished yet.', J(se));
  // S-101d (D-383): the title line names this leaning's own best (Plain best 8m 20s; a Heavy world with no / one Heavy finish).
  const title = async (lean, cycles, shot) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.evaluate(async ([lean, cycles]) => {
      const { Game } = await import('/src/game.js'), au = new Proxy({}, { get: () => () => {} });
      const s = new Game({ seed: 99, mode: 'drift', audio: au, lean }).toSave(); s.cycle = 3; s.records = { best: 500, cycles };
      s.settings = undefined; localStorage.setItem('lumencore.save.v1', JSON.stringify(s));
    }, [lean, cycles]);
    await page.reload(); await page.waitForTimeout(300);
    if (shot && shots) await page.screenshot({ path: `${shots}/ledger-title-320x568.png` });
    return page.evaluate(() => { const b = document.getElementById('cycle-line'), r = document.createRange(); r.selectNodeContents(b);
      return { text: b.textContent, lines: new Set([...r.getClientRects()].filter(q => q.width > 1).map(q => Math.round(q.bottom))).size,
        large: getComputedStyle(document.documentElement).getPropertyValue('--ts').trim(), w: b.scrollWidth <= innerWidth }; });
  };
  const plain = { 0: { time: 500, lean: null }, 1: { time: 900, lean: 'knotted' } }, heavy = { ...plain, 2: { time: 760, lean: 'heavy' } };
  const t1 = await title('heavy', plain, true), t2 = await title('heavy', heavy, false), t3 = await title(null, heavy, false);
  check('S-101d ledger: the title line names this leaning\'s best: a Heavy world with only a Plain best 8m 20s reads "first Heavy run" (no 8m 20s); a Heavy finish 12m 40s reads it; Plain keeps the overall best; ≤ 2 lines at 320×568 Large',
    t1.text === 'Cycle 3 · Heavy · first Heavy run' && t2.text === 'Cycle 3 · Heavy · best 12m 40s' && t3.text === 'Cycle 3 · best 8m 20s to light every Spire'
      && [t1, t2, t3].every(t => t.lines <= 2 && t.w) && t1.large === '1.2', J({ t1, t2, t3 }));
  await ctx.close();
}

module.exports = { nodeChecks, browserChecks };
// Audit 319 (D-386): run alone, node and browser checks both (it ran node checks only).
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.SPIRE_SHOT });

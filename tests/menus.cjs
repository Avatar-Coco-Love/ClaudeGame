// S-114a (D-473, players' feedback): the menus and the map. smoke.cjs calls browserChecks. Esc in play opens the pause menu
// with the world held; Settings opens over it and closes back to it; E and M do nothing under it; Resume runs on; Quit saves
// and shows the title. The big map fills a large screen, leaves the legend its columns, and marks the core with a gold arrow
// far larger than the old 2.5 px dot, on the minimap too. Grid lines are all equally bright at any camera position. Old
// settings swap M / N once. Fails on v1.35.336. S-132 (D-548):
// ≡ opens that menu, by tap and click, in both modes and the tutorial. Usage: node tests/menus.cjs (SHOTS=dir for screenshots)
const { newWorld } = require('./pinworld.cjs');

async function browserChecks(browser, url, check, errors, shots) {
  const pg = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  pg.on('pageerror', e => errors.push('menus: ' + e.message));
  await pg.goto(url); await pg.waitForFunction(() => window.__lumen);
  await pg.evaluate(() => { localStorage.clear(); localStorage.setItem('lumencore.settings.v1', JSON.stringify({ keys: { mute: 'KeyM', map: 'KeyN' } })); });
  await pg.reload(); await pg.waitForFunction(() => window.__lumen);
  await newWorld(pg); await pg.waitForTimeout(300);
  const vis = () => pg.evaluate(() => { const v = id => !document.getElementById(id).classList.contains('hidden');
    return { pause: v('pause'), settings: v('settings'), title: v('title'), matrix: v('matrix'), map: v('mapview'), t: window.__lumen.game.stats.time }; });
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(150); const a = await vis();
  await pg.keyboard.press('e'); await pg.keyboard.press('m'); await pg.waitForTimeout(250); const b = await vis();
  if (shots) await pg.screenshot({ path: shots + '/pause.png' });
  await pg.click('#pause-settings'); await pg.waitForTimeout(80); const c = await vis();
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(80); const d = await vis();
  await pg.click('#pause-resume'); await pg.waitForTimeout(250); const e = await vis();
  check('S-114a pause: Esc opens it with the world held, E and M do nothing, Settings closes back to it, Resume plays on',
    a.pause && !a.title && b.pause && !b.matrix && !b.map && b.t === a.t && c.settings && d.pause && !d.settings && !e.pause && !e.title && e.t > d.t, JSON.stringify({ a, b, c, d, e }));

  await pg.evaluate(() => { const g = window.__lumen.game; g.player.x += 320; });
  await pg.waitForTimeout(100); await pg.keyboard.press('m'); await pg.waitForTimeout(150);
  const gold = id => pg.evaluate(id => { const k = document.getElementById(id), p = k.getContext('2d').getImageData(0, 0, k.width, k.height).data; let n = 0;
    for (let i = 0; i < p.length; i += 4) if (p[i] > 240 && p[i + 1] > 200 && p[i + 1] < 220 && p[i + 2] < 75) n++; return n; }, id);
  const m = { ...(await pg.evaluate(() => { const r = document.getElementById('bigmap').getBoundingClientRect(); return { side: r.width, right: innerWidth - r.right }; })), big: await gold('bigmap'), mini: await gold('minimap') };
  if (shots) await pg.screenshot({ path: shots + '/map.png' });
  check('S-114a map: old settings open it on M; ≥ 1000 px on a 1080p screen with room for the legend; the core a gold arrow (map ≥ 120 px, minimap ≥ 24 px of gold)',
    (await vis()).map && m.side >= 1000 && m.right >= 140 && m.big >= 120 && m.mini >= 24, JSON.stringify(m));
  await pg.keyboard.press('m');

  // Grid: draw it alone at 40 sub-pixel camera spots; every lit pixel has one brightness (the old strokes gave two or more).
  const grid = await pg.evaluate(() => { const r = window.__lumen.renderer, k = r.canvas, x = r.ctx, seen = new Set();
    for (let i = 0; i < 40; i++) {
      const cx = 1000 + i * 0.137, cy = 1000 + i * 0.211, s = r.zoom, vw = r.w / s, vh = r.h / s, ck = r.chunkK;
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.fillStyle = '#000'; x.fillRect(0, 0, k.width, k.height);
      x.save(); x.scale(r.dpr, r.dpr); x.translate(r.w / 2, r.h / 2); x.scale(s, s); x.translate(-cx, -cy);
      r.drawGrid(x, cx - vw / 2, cy - vh / 2, vw, vh, r.w / 2 * r.dpr - cx * ck, r.h / 2 * r.dpr - cy * ck); x.restore();
      const row = x.getImageData(0, 5, k.width, 1).data; for (let j = 0; j < row.length; j += 4) if (row[j + 2]) seen.add(row[j + 2]);
    }
    return [...seen]; });
  check('S-114a grid: every line the same brightness at 40 sub-pixel camera spots', grid.length === 1, JSON.stringify(grid));

  await pg.keyboard.press('Escape'); await pg.waitForTimeout(100); await pg.click('#pause-title'); await pg.waitForTimeout(150);
  const q = await vis(), saved = await pg.evaluate(() => ({ s: !!localStorage.getItem('lumencore.save.v1') || window.__lumen.game.demo, k: window.__lumen.settings.keysV }));
  check('S-114a pause: Quit to title saves and shows the title', q.title && !q.pause && saved.s && saved.k === 2, JSON.stringify({ q, saved }));
  // B-181 (audit 399): iOS starts sound only on a finger's way up or the click, never its way down.
  const wakes = await pg.evaluate(() => { const a = window.__lumen.audio, real = a.ctx, out = {}; let n = 0;
    for (const s of ['suspended', 'interrupted']) for (const ev of ['pointerup', 'click']) { a.ctx = { state: s, resume() { n++; } }; n = 0; document.body.dispatchEvent(new Event(ev, { bubbles: true })); out[s + ' ' + ev] = n; }
    a.ctx = real; return out; });
  check('B-181 title sound: a finger lifting and the click each wake audio, suspended or interrupted', Object.values(wakes).every(n => n > 0), JSON.stringify(wakes));
  await pg.evaluate(() => localStorage.clear()); await pg.close();
  await menuButton(browser, url, check, errors, shots);
}

/** S-132 (D-548): ≡ in play is the pause menu. Fails on v1.40.391 (≡ went to the title). */
async function menuButton(browser, url, check, errors, shots) {
  const J = JSON.stringify, KEY = 'lumencore.save.v1';
  for (const [how, mode, w, h] of [['tap', 'surge', 390, 844], ['tap', 'drift', 320, 568], ['tap', 'drift', 568, 320], ['click', 'drift', 1280, 800]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: how === 'tap', isMobile: how === 'tap' }), pg = await ctx.newPage(), at = `${w}×${h} ${mode}`;
    pg.on('pageerror', e => errors.push('menu button: ' + e.message));
    const see = () => pg.evaluate(K => { const v = id => !document.getElementById(id).classList.contains('hidden'), g = window.__lumen.game, sh = document.querySelector('#pause .sheet');
      return { pause: v('pause'), title: v('title'), sub: ['settings', 'guide', 'log'].filter(v).join(), t: g.stats.time, said: v('pause-saved'), bank: (JSON.parse(localStorage.getItem(K) || '{}').bank || {}).shard, noScroll: sh.scrollHeight <= sh.clientHeight + 1 }; }, KEY);
    const goBack = async () => { await pg.evaluate(() => history.back()); await pg.waitForTimeout(150); }, press = async sel => { await pg[how](sel); await pg.waitForTimeout(150); };
    await pg.goto(url); await pg.waitForFunction(() => window.__lumen); await pg[how](`.mode-card[data-mode="${mode}"]`); await newWorld(pg, how === 'tap'); await pg.waitForTimeout(300);
    await pg.evaluate(() => { window.__lumen.game.bank.shard = 37; });
    await press('#menu-btn'); const a = await see(); await pg.waitForTimeout(250); const b = await see();
    if (shots) await pg.screenshot({ path: `${shots}/menu-${w}.png` });
    check(`S-132 ≡ (${how}, ${at}) opens the pause menu, no scroll: the world stands still, and is saved before Quit`, a.pause && !a.title && b.t === a.t && a.bank === 37 && a.said && a.noScroll, J({ a, b }));
    const over = {}; for (const id of ['settings', 'guide', 'log']) { await press('#pause-' + id); const o = await see(); await press(`#${id}-close`); const c = await see(); over[id] = o.sub === id && c.pause && !c.sub; }
    await press('#pause-resume'); await pg.waitForTimeout(150); const r = await see();
    check(`S-132 (${at}) Settings, Guide and Log close back to it; Resume goes on`, over.settings && over.guide && over.log && !r.pause && !r.title && r.t > b.t, J({ over, r }));
    const p = await pg.evaluate(() => { const q = document.getElementById('menu-btn').getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; });
    const hit = () => (how === 'tap' ? pg.touchscreen.tap(...p) : pg.mouse.click(...p)); await hit(); await hit(); await pg.waitForTimeout(200); const two = await see(), ids = await pg.evaluate(async () => (await import('./src/back.js')).back.ids().join());
    await pg.waitForTimeout(400); await (how === 'tap' ? pg.touchscreen.tap(8, h - 8) : pg.mouse.click(8, h - 8)); await pg.waitForTimeout(150); const out = await see();
    check(`S-132 (${at}) ≡ twice quickly opens one and leaves it open; a tap outside closes it`, two.pause && !two.title && ids === 'play,pause' && !out.pause && !out.title, J({ two, ids, out }));
    await press('#menu-btn'); await goBack(); const m = await see(); await goBack(); const q = await see();
    check(`S-132 (${at}) the phone's back closes the menu, then goes to the title`, !m.pause && !m.title && q.title && !q.pause, J({ m, q }));
    await press('#continue'); await pg.evaluate(() => { window.__lumen.game.bank.shard = 41; }); await press('#menu-btn'); await press('#pause-title'); const z = await see();
    check(`S-132 (${at}) Quit to title: the title, the save written`, z.title && !z.pause && z.bank === 41, J(z));
    if (w === 390) { // the tutorial saves nothing and does not say so; a save that fails is not called saved; another tab's world is left alone
      await press('#tutorial-btn'); const keep = await pg.evaluate(K => localStorage.getItem(K), KEY); await pg.evaluate(() => { window.__lumen.game.bank.shard = 5; }); await press('#menu-btn'); const t = await see(), same = keep === await pg.evaluate(K => localStorage.getItem(K), KEY); await press('#pause-title');
      check('S-132 ≡ in the tutorial: the menu, nothing saved, nothing said of it; Quit leaves', t.pause && !t.said && same && (await see()).title, J({ t, same }));
      await press('#continue'); await pg.evaluate(K => { const o = JSON.parse(localStorage.getItem(K)); o.bank.shard = 99; localStorage.setItem(K, JSON.stringify(o)); }, KEY); await press('#menu-btn'); const x = await see();
      check('S-132 the slot written by another tab meanwhile: ≡ leads to the title, no menu over it, that world untouched', x.title && !x.pause && x.bank === 99, J(x));
      await press('#continue'); await pg.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('full'); }; }); await press('#menu-btn'); const f = await see();
      check('S-132 a save that fails: the menu opens and does not say "Your world is saved"', f.pause && !f.said, J(f));
    }
    await ctx.close();
  }
}

module.exports = { browserChecks };

if (require.main === module) require('./serve.cjs').runStandalone({ browserChecks, shot: process.env.SHOTS });

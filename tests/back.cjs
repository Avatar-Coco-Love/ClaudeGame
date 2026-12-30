// S-96c2 Android back checks (D-339; src/back.js). smoke.cjs calls browserChecks. history.back() stands in for the
// phone's back: each layer closes in order (Keys view → Settings → title; History / Feedback → Settings; Guide's
// Feedback → Guide; big map, Core panel → play); back in play with nothing open does what ≡ does (save, title); on the
// title with nothing open no entry of ours is left, so back is not caught; Esc closes the same stack in the same order;
// 50 open / ✕ close cycles leave history.length unchanged. B-147 (D-343): a reload with 1 or 2 layers open, then one
// back leaves the page, also after a back and a reopen (the old page's entries are gone back over on load). B-148
// (D-345): that go stays in the reloaded document: exactly one document loads (an init-script count in sessionStorage).
const { newWorld } = require('./pinworld.cjs');

const st = pg => pg.evaluate(async () => {
  const { back } = await import('./src/back.js');
  const vis = id => !document.getElementById(id).classList.contains('hidden');
  return { ids: back.ids().join(','), settings: vis('settings'), keys: vis('keys-view'), history: vis('history'), feedback: vis('feedback'),
    guide: vis('guide'), title: vis('title'), map: vis('mapview'), panel: vis('matrix'), len: history.length, lumen: !!(history.state && history.state.lumen) };
});
const goBack = async pg => { await pg.evaluate(() => history.back()); await pg.waitForTimeout(150); };

async function browserChecks(browser, url, check, errors) {
  const pg = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  pg.on('pageerror', e => errors.push('back: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(300);
  const len0 = (await st(pg)).len;

  // Settings → Keys view: back to Settings, then to the title.
  await pg.click('#settings-btn'); await pg.waitForTimeout(60);
  await pg.click('#keys-open'); await pg.waitForTimeout(60);
  const a0 = await st(pg);
  await goBack(pg); const a1 = await st(pg);
  await goBack(pg); const a2 = await st(pg);
  check('S-96c2 back: Keys view → Settings → title, one entry each',
    a0.ids === 'settings,keys' && a0.keys && a1.ids === 'settings' && a1.settings && !a1.keys && a2.ids === '' && !a2.settings && a2.title,
    JSON.stringify({ a0, a1, a2 }));

  // History and Feedback close to Settings; the Guide's Feedback closes to the Guide.
  await pg.click('#settings-btn'); await pg.waitForTimeout(60);
  await pg.click('#history-open'); await pg.waitForTimeout(60);
  await goBack(pg); const h = await st(pg);
  await pg.click('#feedback-open'); await pg.waitForTimeout(60);
  await goBack(pg); const f = await st(pg);
  await goBack(pg);
  await pg.click('#guide-btn'); await pg.waitForTimeout(60);
  await pg.click('#guide [data-open="feedback"]'); await pg.waitForTimeout(60);
  const g0 = await st(pg);
  await goBack(pg); const g1 = await st(pg);
  await goBack(pg); const g2 = await st(pg);
  check('S-96c2 back: History → Settings, Feedback → Settings, Guide Feedback → Guide → title',
    !h.history && h.settings && !f.feedback && f.settings && g0.ids === 'guide,feedback' && !g1.feedback && g1.guide && !g2.guide && g2.ids === '' && g2.title,
    JSON.stringify({ h, f, g0, g1, g2 }));

  // Esc walks the same stack: Keys view first, then Settings.
  await pg.click('#settings-btn'); await pg.waitForTimeout(60);
  await pg.click('#keys-open'); await pg.waitForTimeout(60);
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(150); const e1 = await st(pg);
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(150); const e2 = await st(pg);
  check('S-96c2 Esc: same order as back (Keys view → Settings → title)', e1.settings && !e1.keys && e1.ids === 'settings' && !e2.settings && e2.ids === '', JSON.stringify({ e1, e2 }));

  // 50 open / ✕ close cycles: history never grows. On the title with nothing open, no entry of ours is current.
  await pg.click('#settings-btn'); await pg.click('#settings-close'); await pg.waitForTimeout(150);
  const lenA = (await st(pg)).len;
  for (let i = 0; i < 50; i++) { await pg.click('#settings-btn'); await pg.click('#settings-close'); }
  await pg.waitForTimeout(200);
  const t = await st(pg);
  check('S-96c2 back: 50 open / ✕ close cycles leave history.length unchanged; the title leaves back to the page',
    t.len === lenA && lenA <= len0 + 1 && t.ids === '' && !t.lumen && t.title, JSON.stringify({ len0, lenA, t }));

  // Play: the map and the Core panel close on back; then back saves and goes to the title (≡).
  await newWorld(pg); await pg.waitForTimeout(500);
  await pg.evaluate(() => { window.__lumen.game.demo = false; });
  await pg.keyboard.press('m'); await pg.waitForTimeout(120);
  const m0 = await st(pg);
  await goBack(pg); const m1 = await st(pg);
  await pg.keyboard.press('e'); await pg.waitForTimeout(120);
  const p0 = await st(pg);
  await goBack(pg); const p1 = await st(pg);
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(120); const pm = await st(pg); // S-114a: Esc in play opens the pause menu, a second Esc closes it
  await pg.click('#pause-settings'); await pg.waitForTimeout(80); for (let k = 0; k < 4; k++) { await pg.keyboard.down('Escape'); await pg.waitForTimeout(60); } await pg.keyboard.up('Escape'); const one = await st(pg);
  check('B-210 a held Esc closes one layer: Settings over the pause menu goes, the menu stays', !one.settings && one.ids === 'play,pause', JSON.stringify(one));
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(120); const p2 = await st(pg);
  await pg.evaluate(() => { window.__lumen.game.bank.shard = 41; }); await goBack(pg); const q = await st(pg);
  const saved = await pg.evaluate(() => JSON.parse(localStorage.getItem('lumencore.save.v1')).bank.shard === 41);
  check('S-96c2 back in play: map → play, Core panel → play, Esc opens and closes the pause menu, then back = ≡ (saved, title)',
    m0.map && m0.ids === 'play,map' && !m1.map && !m1.title && p0.panel && p0.ids === 'play,panel' && !p1.panel && !p1.title && p1.ids === 'play'
      && pm.ids === 'play,pause' && !p2.title && p2.ids === 'play' && q.title && q.ids === '' && saved,
    JSON.stringify({ m0, m1, p0, p1, pm, p2, q, saved }));
  await pg.close();

  const reloadLeaves = async open => {
    const r = await browser.newPage({ viewport: { width: 1024, height: 768 } });
    r.on('pageerror', e => errors.push('back reload: ' + e.message));
    await r.addInitScript(() => { if (location.protocol === 'http:') sessionStorage.setItem('docs148', +(sessionStorage.getItem('docs148') || 0) + 1); }); // once a page
    await r.goto('about:blank'); await r.goto(url); await r.waitForTimeout(300);
    for (const sel of open) { if (sel === 'back') await goBack(r); else { await r.click(sel); await r.waitForTimeout(80); } }
    await r.evaluate(() => sessionStorage.setItem('docs148', '0'));
    await r.reload(); // B-148 (D-345): the go(-d) on load stays in the reloaded document (measured), so one document only
    let s0 = null;
    for (let i = 0; i < 20 && !s0; i++) { await r.waitForTimeout(250); s0 = await st(r).catch(() => null); }
    await r.waitForTimeout(300); s0 = await st(r).catch(() => ({ left: r.url() })); // the old code could leave here
    if (s0.title !== undefined) s0.docs = await r.evaluate(() => +sessionStorage.getItem('docs148'));
    await r.evaluate(() => history.back()).catch(() => {}); await r.waitForTimeout(500); // leaving destroys the context
    const out = { s0, after: r.url() };
    await r.close(); return out;
  };
  const r1 = await reloadLeaves(['#settings-btn']);
  const r2 = await reloadLeaves(['#guide-btn', '#guide [data-open="feedback"]']);
  const r3 = await reloadLeaves(['#settings-btn', 'back', '#settings-btn']); // a phone back between: depth stays true
  check('B-147 / B-148 back: reload with 1 or 2 layers open (or after a back and a reopen): one document, then one back leaves the page',
    [r1, r2, r3].every(r => r.after === 'about:blank' && r.s0.title && r.s0.ids === '' && !r.s0.lumen && r.s0.docs === 1), JSON.stringify({ r1, r2, r3 }));
}

module.exports = { browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ browserChecks });

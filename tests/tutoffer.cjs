// S-104c (D-412) the tutorial's first-run offer: shown once on a clean profile's first New World, never with a save or
// after either answer; Skip lands in the chosen mode; Tutorial starts the arena; a title Tutorial run counts as asked.
const { answer } = require('./pinworld.cjs');
// Run inside tutorial.cjs's browser checks (smoke), or alone: node tests/tutoffer.cjs
const SAVE = 'lumencore.save.v1', SET = 'lumencore.settings.v1';
const state = pg => pg.evaluate(([SAVE, SET]) => {
  const g = window.__lumen.game, o = document.getElementById('tut-offer'), sh = o.querySelector('.sheet').getBoundingClientRect();
  return { offer: !o.classList.contains('hidden'), world: !!g && !g.demo, tut: !!(g && g.tutorial), mode: g && g.mode,
    asked: (JSON.parse(localStorage.getItem(SET) || '{}')).tutorialAsked === true, save: !!localStorage.getItem(SAVE),
    fits: sh.top >= 0 && sh.bottom <= innerHeight && sh.left >= 0 && sh.right <= innerWidth,
    over: [...o.querySelectorAll('button')].filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.id), text: o.textContent.replace(/\s+/g, ' ').trim() };
}, [SAVE, SET]);
const fresh = async (pg, url, settings) => {
  await pg.goto(url); await pg.evaluate(s => { localStorage.clear(); if (s) localStorage.setItem('lumencore.settings.v1', JSON.stringify(s)); }, settings);
  await pg.reload(); await pg.waitForTimeout(200);
};

async function browserChecks(browser, url, check, errors, shot) {
  // 320 × 568 Large, touch: offer → Skip (Surge chosen) → the world; ≡, save gone, New World again: no offer.
  {
    const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    const ph = await ctx.newPage(); ph.on('pageerror', e => errors.push('tutoffer 320: ' + e.message));
    await fresh(ph, url, { largeText: true });
    await ph.tap('.mode-card[data-mode="surge"]');
    await ph.tap('#new-world'); await ph.waitForTimeout(150); // any-seed: only the offer and the mode are read
    const a = await state(ph);
    if (shot) await ph.screenshot({ path: shot.replace(/\.png$/, '') + '-offer.png' });
    await ph.tap('#tut-offer-skip'); await ph.waitForTimeout(250);
    const b = await state(ph);
    await require('./pinworld.cjs').quitToTitle(ph); await ph.waitForTimeout(100);
    await ph.evaluate(k => { localStorage.removeItem(k); window.__lumen.game.old = true; }, SAVE); // no reload: pagehide would save
    await ph.tap('#new-world'); await ph.waitForTimeout(250); // any-seed: no offer the second time
    const c = { ...(await state(ph)), fresh: await ph.evaluate(() => !window.__lumen.game.old) };
    check('S-104c 320 Large: the first New World (no save) shows "New here?" Tutorial / Skip, fitting, no world yet; Skip starts the chosen Surge world and stores tutorialAsked',
      a.offer && !a.world && !a.asked && a.fits && !a.over.length && /New here\?/.test(a.text) && !b.offer && b.world && !b.tut && b.mode === 'surge' && b.asked,
      JSON.stringify({ a, b }));
    check('S-104c asked once: after Skip, a later New World with no save starts at once', !c.offer && c.world && c.fresh && !c.tut, JSON.stringify(c));
    await ctx.close();
  }
  // Tutorial from the offer; a save means no offer (the confirm instead); a title Tutorial run counts as asked.
  {
    const pg = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    pg.on('pageerror', e => errors.push('tutoffer: ' + e.message));
    await fresh(pg, url);
    await pg.click('#new-world'); await pg.waitForTimeout(100); // any-seed: the arena draws its own seed
    await pg.click('#tut-offer-go'); await pg.waitForTimeout(250);
    const t = await state(pg);
    check('S-104c Tutorial on the offer starts the arena (no save written) and stores tutorialAsked', !t.offer && t.tut && t.asked && !t.save, JSON.stringify(t));
    await fresh(pg, url);
    await pg.evaluate(k => localStorage.setItem(k, JSON.stringify(window.__lumen.game.toSave())), SAVE); // a planted save
    await pg.reload(); await pg.waitForTimeout(200);
    await pg.click('#new-world'); await pg.waitForTimeout(150); const asked = [await answer(pg, 'cancel')].filter(Boolean); // any-seed: cancelled
    const s = await state(pg);
    await fresh(pg, url);
    await pg.click('#tutorial-btn'); await pg.waitForTimeout(250); await require('./pinworld.cjs').quitToTitle(pg); await pg.waitForTimeout(100);
    await pg.click('#new-world'); await pg.waitForTimeout(250); // any-seed: no offer after a title tutorial
    const r = await state(pg);
    check('S-104c never with a save (the replace confirm instead), nor after a run from the title\'s Tutorial button',
      !s.offer && asked.length === 1 && !s.world && !r.offer && r.world && !r.tut && r.asked, JSON.stringify({ s, asked, r }));
    await pg.close();
  }
}

module.exports = { browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ browserChecks, shot: process.env.TUTOFFER_SHOT });

// S-100b Leanings read (M29, D-372). Browser: at 320×568 with Large text the chooser's three buttons fit (on screen, each
// ≥ 44 px, no scroll) and the two leanings carry their family's map glyph; a pick shows the start toast "Cycle 1 · Knotted:
// twice the knots" once (a reload + Continue does not show it again); the map legend's header line "Leaning: …" shows
// only in a leaning world and, with every kind listed at 320 Large, stays on screen, clear of the map / close line /
// kinds, the kinds within D-367's 6 lines; the Nexus tab's top line names it; the Guide's Leanings card is dim at cycle 0
// and lit from cycle 1. Shot (SPIRE_SHOT): leanview-chooser-390x844.
const J = JSON.stringify;

async function browserChecks(browser, url, check, errors, shots) {
  const { LEANINGS, LEAN_BLURB } = await import('../src/config-2.js');
  let pg = await browser.newPage({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });
  pg.on('pageerror', e => errors.push('leanview: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  // A plain cycle-0 world first: no legend head, no Nexus line, the Guide card dim.
  await require('./spire.cjs').pinnedNewWorld(pg); await pg.waitForTimeout(300);
  const plain = await pg.evaluate(async () => {
    const L = window.__lumen; L.mapView.show(); const head = document.querySelectorAll('.lg-head').length; L.mapView.close();
    const { guideState, renderGuide } = await import('/src/guide.js'), box = document.createElement('div');
    renderGuide(box, guideState(L.game), k => k, true);
    const hall = box.querySelector('[data-card="hall"]'); // S-105d1: the Hallmark row under Leanings, dim as its card
    return { head, card: box.querySelector('[data-card="lean"]').className, line: box.querySelector('[data-card="lean"] small').textContent,
      hall: hall && hall.className, hallLine: hall && hall.querySelector('small').textContent, after: !!hall && hall.previousElementSibling === box.querySelector('[data-card="lean"]') };
  });
  await pg.keyboard.press('KeyE'); await pg.waitForTimeout(150);
  await pg.click('#matrix .tabs button[data-tab="nexus"]'); await pg.waitForTimeout(150);
  const plainNexus = await pg.evaluate(() => document.querySelectorAll('#upgrade-list .lean-line').length);
  check('S-100b leanview: a plain cycle-0 world shows no legend head and no Nexus line; the Guide\'s Leanings card is dim ("Unlocks later"), and so is the Hallmark row right under it (S-105d1)',
    plain.head === 0 && plainNexus === 0 && /locked/.test(plain.card) && plain.line === 'Unlocks later: a New Cycle' && /locked/.test(plain.hall) && plain.hallLine === 'Unlocks later: a New Cycle' && plain.after, J({ plain, plainNexus }));

  // An ended cycle-0 save on the title (a fresh page: the plain world's pagehide would save over it): the chooser at 320 Large.
  await pg.close(); pg = await browser.newPage({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });
  pg.on('pageerror', e => errors.push('leanview: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(async () => {
    const { Game } = await import('/src/game.js'), au = new Proxy({}, { get: () => () => {} });
    const s = new Game({ seed: 99, mode: 'drift', audio: au }).toSave(); s.ended = true; s.endedAt = 300;
    localStorage.setItem('lumencore.save.v1', JSON.stringify(s));
  });
  await pg.reload(); await pg.waitForTimeout(300);
  await pg.evaluate(() => document.documentElement.classList.add('text-large'));
  await pg.click('#new-cycle'); await pg.waitForTimeout(200);
  const card = await pg.evaluate(() => {
    const se = document.scrollingElement;
    return { btns: [...document.querySelectorAll('#lean-btns button')].map(b => { const r = b.getBoundingClientRect();
      return { key: b.dataset.lean, h: r.height, on: r.top >= 0 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, glyph: b.querySelectorAll('canvas.lean-glyph').length }; }),
      scroll: se.scrollWidth > innerWidth || se.scrollHeight > innerHeight };
  });
  check('S-100b leanview: the chooser\'s three buttons fit 320×568 Large (on screen, each ≥ 44 px, no scroll); each leaning shows its family\'s map glyph, Plain none',
    card.btns.length === 3 && card.btns.every(b => b.h >= 44 && b.on) && !card.scroll && card.btns[0].glyph === 1 && card.btns[1].glyph === 1 && card.btns[2].glyph === 0, J(card));
  const pick = card.btns[0] && card.btns[0].key, Lp = LEANINGS[pick] || { name: '?', family: 'knot' };
  await pg.click(`#lean-btns [data-lean="${pick}"]`); await pg.waitForTimeout(300);
  const want = `Cycle 1 · ${Lp.name}: ${LEAN_BLURB[Lp.family]}`;
  const after = await pg.evaluate(() => { const t = document.getElementById('toast'); return { text: t.textContent, show: t.classList.contains('show') }; });
  // The legend: real kinds, then every kind at 320 Large.
  const leg = await pg.evaluate(async () => {
    const { allKinds } = await import('/src/maplegend.js'), L = window.__lumen;
    L.mapView.show(); const real = (document.querySelector('.lg-head') || {}).textContent;
    L.mapView.buildLegend(allKinds());
    const h = document.querySelector('.lg-head').getBoundingClientRect(), m = document.getElementById('bigmap').getBoundingClientRect();
    const close = document.querySelector('#mapview small').getBoundingClientRect(), es = [...document.querySelectorAll('.maplegend .lg')].map(e => e.getBoundingClientRect());
    const hit = (p, q) => p.left < q.right && p.right > q.left && p.top < q.bottom && p.bottom > q.top, se = document.scrollingElement;
    const r = { real, heads: document.querySelectorAll('.lg-head').length, on: h.top >= 0 && h.bottom <= innerHeight && h.left >= 0 && h.right <= innerWidth,
      clear: !hit(h, m) && !hit(h, close) && es.every(e => !hit(h, e)), kindsOn: es.every(e => e.bottom <= innerHeight && !hit(e, close)),
      lines: new Set(es.map(e => Math.round(e.top))).size, scroll: se.scrollWidth > innerWidth || se.scrollHeight > innerHeight };
    L.mapView.close(); return r;
  });
  await pg.keyboard.press('KeyE'); await pg.waitForTimeout(150);
  await pg.click('#matrix .tabs button[data-tab="nexus"]'); await pg.waitForTimeout(150);
  const nx = await pg.evaluate(() => { const l = document.getElementById('upgrade-list'); return { first: l.firstElementChild && l.firstElementChild.className, text: (l.querySelector('.lean-line') || {}).textContent }; });
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(100);
  // Guide lit from cycle 1; Continue after a reload does not toast the leaning again.
  const lit = await pg.evaluate(async () => {
    const { guideState, renderGuide } = await import('/src/guide.js'), box = document.createElement('div');
    renderGuide(box, guideState(window.__lumen.game), k => k, true); const h = box.querySelector('[data-card="hall"]');
    return box.querySelector('[data-card="lean"]').className + (h && !/locked/.test(h.className) ? ' | ' + h.querySelector('small').textContent : ' | hall dim');
  });
  await pg.evaluate(() => dispatchEvent(new Event('pagehide')));
  await pg.reload(); await pg.waitForTimeout(300);
  await pg.click('#continue'); await pg.waitForTimeout(400);
  const again = await pg.evaluate(() => document.getElementById('toast').textContent);
  check('S-100b leanview: a pick toasts "Cycle 1 · <Name>: twice the …" once (Continue after a reload does not); the legend head reads "Leaning: <Name> · Hallmark 0 / n" (S-105a) and with every kind at 320 Large stays on screen, clear of the map, close line and kinds (kinds ≤ 6 lines, D-367, no scroll); the Nexus tab opens on its line; the Guide card lit at cycle 1, the Hallmark row too ("Every one of the leaning\'s sites …", S-105d1)',
    after.text === want && after.show && !again.includes(Lp.name) && new RegExp(`^Leaning: ${Lp.name} · Hallmark 0 / \\d+$`).test(leg.real) && leg.heads === 1 && leg.on && leg.clear && leg.kindsOn && leg.lines <= 6 && !leg.scroll
    && nx.first === 'lean-line' && nx.text === `This world leans ${Lp.name}: ${LEAN_BLURB[Lp.family]}` && !/locked/.test(lit) && lit.includes(" | Every one of the leaning's sites, spent well."), J({ want, after, again, leg, nx, lit }));
  if (shots) {
    const p2 = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await p2.goto(url); await p2.waitForTimeout(200);
    await p2.evaluate(async () => {
      const { Game } = await import('/src/game.js'), au = new Proxy({}, { get: () => () => {} });
      const s = new Game({ seed: 99, mode: 'drift', audio: au }).toSave(); s.ended = true; s.endedAt = 300;
      localStorage.setItem('lumencore.save.v1', JSON.stringify(s));
    });
    await p2.reload(); await p2.waitForTimeout(300); await p2.click('#new-cycle'); await p2.waitForTimeout(200);
    await p2.screenshot({ path: `${shots}/leanview-chooser-390x844.png` }); await p2.close();
  }
  await pg.close();
}

module.exports = { browserChecks };
if (require.main === module) require("./serve.cjs").runStandalone({ browserChecks, browser: true, shot: process.env.SPIRE_SHOT });

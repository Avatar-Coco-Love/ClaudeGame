// S-105a the Hallmark's rule (M34, D-419). smoke.cjs calls nodeChecks and browserChecks.
// Node: per leaning a seeded world (160 and 256, both modes): every site of the family spent well → done = of, not lost,
// and it stays so through a save round trip (format 43, no new state); one spent badly → lost, still lost after the round
// trip; Plain → null; skipped sites do not count; a seep counts once woken (a real wake: a neighbour opened); hallNote
// toasts made once and lost once (a reload of a done world toasts nothing). Browser: a Welling world's legend head at
// 320×568 Large reads "Leaning: Welling · Hallmark 0 / n" on ≤ 2 lines, on screen, no overflow; the made toast shows once.
const J = JSON.stringify;
const quiet = new Proxy({}, { get: () => () => {} });

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js'), { upgradeSave } = await import('../src/save.js');
  const { LEANINGS, HALL_FAMS } = await import('../src/config-2.js'), { LEAN_KEYS } = await import('../src/lean.js');
  const { hallmark, hallText, hallNote } = await import('../src/hallmark.js'), { updateSeeps } = await import('../src/seep.js');
  const make = (seed, size, lean, mode = 'drift', save) => new Game({ seed, mode, audio: quiet, size, lean, save });
  const reload = g => { const s = upgradeSave(JSON.parse(J(g.toSave()))); return make(g.world.seed, g.world.w, s.lean, g.mode, s); };
  // Spend site i well (a seep: a real wake, one neighbour opened) or badly (the lost state, as knot / chord / seam spend it).
  const spend = (g, fam, i, well = true) => {
    const [key, good, bad] = HALL_FAMS[fam], s = g[key].sites[i];
    if (fam === 'seep') { g.world.destroy(s.x + 1, s.y); updateSeeps(g, 0.05); return; }
    s.state = well ? good : bad; if (fam === 'bolide') s.on = false;
  };
  const bad = [], seen = {};
  for (const lean of LEAN_KEYS) for (const size of [160, 256]) for (const mode of ['drift', 'surge']) {
    const fam = LEANINGS[lean].family, g = make(size * 31 + 5, size, lean, mode), h0 = hallmark(g), n = g[HALL_FAMS[fam][0]].sites.length;
    const tag = `${lean}/${size}/${mode}`;
    if (!h0 || h0.fam !== fam || h0.done !== 0 || h0.of !== n || h0.lost || hallText(g) !== `Hallmark 0 / ${n}`) bad.push(`${tag} fresh ${J(h0)}`);
    hallNote(g); // the first look notes 'open'
    for (let i = 0; i < n; i++) spend(g, fam, i);
    g.events.push('x');
    const made = hallNote(g), again = hallNote(g), h1 = hallmark(g), r = reload(g), h2 = hallmark(r), rNote = hallNote(r);
    if (!(h1.done === n && h1.of === n && !h1.lost && hallText(g) === 'Hallmarked ✓')) bad.push(`${tag} made ${J(h1)}`);
    if (J(h2) !== J(h1) || rNote !== '' || hallNote(r) !== '') bad.push(`${tag} made reload ${J({ h2, rNote })}`);
    if (!made.startsWith('Hallmark: every ') || again !== '') bad.push(`${tag} made toast ${J({ made, again })}`);
    seen[tag] = n;
    if (HALL_FAMS[fam][2] === null) continue;
    // Lost: one spent badly, the rest left live; then the rest spent well: still lost, and so after a reload.
    const q = make(size * 31 + 5, size, lean, mode); hallNote(q);
    spend(q, fam, 0, false); q.events.push('x');
    const lostNote = hallNote(q), lostAgain = (q.events.push('y'), hallNote(q));
    for (let i = 1; i < n; i++) spend(q, fam, i);
    const ql = hallmark(q), rl = reload(q), hl = hallmark(rl);
    if (!lostNote.startsWith('Hallmark lost: a ') || lostAgain !== '' || hallNote(q) !== '') bad.push(`${tag} lost toast ${J({ lostNote, lostAgain })}`);
    if (!(ql.lost === 1 && ql.done === n - 1 && hallText(q) === 'Hallmark lost' && J(hl) === J(ql) && hallText(rl) === 'Hallmark lost' && hallNote(rl) === '')) bad.push(`${tag} lost ${J({ ql, hl })}`);
  }
  check('S-105a hallmark: per leaning (160 / 256, Drift / Surge) every site spent well → "Hallmarked ✓" (done = of, not lost), kept through a save round trip; one spent badly → "Hallmark lost", kept after the rest are spent well and through a reload; each toasts once, a reload none',
    bad.length === 0, J({ bad: bad.slice(0, 6), seen }));
  // Plain → null; a skipped site does not count; a seep left asleep is not done.
  const p = make(77, 160, null), k = make(77, 160, 'knotted'), n = k.knots.sites.length;
  k.knotSkip = [0]; const hk = hallmark(k);
  const w = make(77, 160, 'welling'), hw = hallmark(w);
  check('S-105a hallmark: a Plain world has none (null, legend text "", hallNote ""); a site in the skip list does not count; a fresh Welling world\'s seeps are all asleep (0 done)',
    hallmark(p) === null && hallText(p) === '' && hallNote(p) === '' && hk.of === n - 1 && hw.done === 0 && hw.of === w.seeps.sites.length && hw.of > 0, J({ hk, hw, n }));

  // B-165 (audit 344): a seep woken, then its spring sealed (a Weave holds it as WOVEN, never saved) empties its flood; the
  // save holds [] and the reload read it as never woken (done 1 → 0). It wakes again on the next update, so it counts.
  const { T } = await import('../src/config.js'), v = make(77, 160, 'welling'), sv = v.seeps.sites.find(x => x.on);
  spend(v, 'seep', v.seeps.sites.indexOf(sv)); v.world.cells[sv.spring] = T.WOVEN; updateSeeps(v, 0.05);
  const hv = hallmark(v), hr = hallmark(reload(v));
  check('S-105a hallmark: a woken seep whose spring a Weave sealed (flood emptied, saved []) still counts woken after a reload (B-165)',
    sv.woke && sv.flood.length === 0 && hv.done === 1 && hr.done === 1, J({ hv, hr, flood: sv.flood.length }));
}

async function browserChecks(browser, url, check, errors) {
  const pg = await browser.newPage({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });
  pg.on('pageerror', e => errors.push('hallmark: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(async () => {
    const { Game } = await import('/src/game.js'), au = new Proxy({}, { get: () => () => {} });
    const s = new Game({ seed: 4242, mode: 'drift', audio: au, size: 160, lean: 'welling' }).toSave(); s.cycle = 1;
    localStorage.setItem('lumencore.save.v1', JSON.stringify(s));
  });
  await pg.reload(); await pg.waitForTimeout(300);
  await pg.evaluate(() => document.documentElement.classList.add('text-large'));
  await pg.click('#continue'); await pg.waitForTimeout(400);
  const leg = await pg.evaluate(async () => {
    const { allKinds } = await import('/src/maplegend.js'), L = window.__lumen;
    L.mapView.show(); L.mapView.buildLegend(allKinds());
    const e = document.querySelector('.lg-head'), h = e.getBoundingClientRect(), lh = parseFloat(getComputedStyle(e).lineHeight) || 20, se = document.scrollingElement;
    const r = { text: e.textContent, n: L.game.seeps.sites.length, lines: Math.round(h.height / lh), on: h.top >= 0 && h.bottom <= innerHeight && h.left >= 0 && h.right <= innerWidth,
      over: e.scrollWidth > e.clientWidth + 1, scroll: se.scrollWidth > innerWidth };
    L.mapView.close(); return r;
  });
  check('S-105a hallmark: a Welling world\'s legend head at 320×568 Large reads "Leaning: Welling · Hallmark 0 / n" on ≤ 2 lines, on screen, no overflow',
    leg.text === `Leaning: Welling · Hallmark 0 / ${leg.n}` && leg.lines <= 2 && leg.on && !leg.over && !leg.scroll, J(leg));
  // Every seep woken by hand, then a frame with an event: one toast; more events: no second.
  const toasts = await pg.evaluate(async () => {
    const t = document.getElementById('toast'), seen = [];
    new MutationObserver(() => { if (/Hallmark/.test(t.textContent)) seen.push(t.textContent); }).observe(t, { childList: true, characterData: true, subtree: true });
    const g = window.__lumen.game; g.seeps.sites.forEach(s => { s.woke = true; });
    for (let i = 0; i < 4; i++) { g.notify('seep-woke'); await new Promise(r => setTimeout(r, 120)); }
    return [...new Set(seen)].length === 1 && seen.length >= 1 ? seen[0] : J(seen);
  });
  check('S-105a hallmark: every seep woken toasts "Hallmark: every seep woken" once (later events toast nothing)', toasts === 'Hallmark: every seep woken', toasts);
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: true });

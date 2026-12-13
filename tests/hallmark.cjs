// S-105a the Hallmark's rule (M34, D-419). smoke.cjs calls nodeChecks and browserChecks.
// Node: per leaning a seeded world (160 and 256, both modes): every site of the family spent well → done = of, not lost,
// and it stays so through a save round trip (format 43, no new state); one spent badly → lost, still lost after the round
// trip; Plain → null; skipped sites do not count; a seep counts once woken (a real wake: a neighbour opened); hallNote
// toasts made once and lost once (a reload of a done world toasts nothing). Browser: a Welling world's legend head at
// 320×568 Large reads "Leaning: Welling · Hallmark 0 / n" on ≤ 2 lines, on screen, no overflow; the made toast shows once.
// S-105c (save 44): a hallmarked finish records `hall: true` (else none), kept through a reload; a format-43 save keeps its
// records; junk `hall` cleaned. S-105d1: a short hallrun tour spends a Heavy and a Welling world. S-105d2: the hallrun verdict and gate. Browser at 320×568 Large: the Cycles sheet's row reads "✓ Hallmark", the chooser's card a ✓.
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

  // S-105c the Ledger keeps it: a hallmarked finish records `hall: true`; an open or Plain one records none.
  const { recordCycle } = await import('../src/ending.js'), { cleanCycles, leanHalled } = await import('../src/ledger.js');
  const { SAVE_FORMAT } = await import('../src/save.js'), { ledgerList } = await import('../src/ledgerui.js');
  const fin = (g, c) => { g.cycle = c; g.endedAt = 600 + c; g.ended = true; recordCycle(g); return g.records.cycles[c]; };
  const hk2 = make(91, 160, 'knotted'); for (let i = 0; i < hk2.knots.sites.length; i++) spend(hk2, 'knot', i);
  const ek = fin(hk2, 2), eo = fin(make(91, 160, 'knotted'), 2), ep = fin(make(91, 160, null), 2), rk = reload(hk2).records.cycles[2];
  check('S-105c hallmark: a hallmarked Knotted finish records hall: true and keeps it through a save round trip; an open Knotted or a Plain finish records no hall',
    ek.hall === true && rk && rk.hall === true && rk.lean === 'knotted' && !('hall' in eo) && !('hall' in ep) && leanHalled(hk2.records, 'knotted') && !leanHalled(hk2.records, 'heavy'), J({ ek, rk, eo, ep }));
  const os = make(91, 160, 'knotted').toSave(); os.v = 43; os.cycle = 2; // pin-ok: a format-43 save
  os.records = { best: 500, cycles: { 0: { time: 500, drift: 5, surge: 0, lean: null }, 1: { time: 700, drift: 2, surge: 3, lean: 'knotted' } } };
  const ou = upgradeSave(JSON.parse(J(os))), og = make(91, 160, 'knotted', 'drift', upgradeSave(JSON.parse(J(os))));
  const cc = cleanCycles({ 0: { time: 1, hall: 'yes' }, 1: { time: 2, hall: false }, 2: { time: 3, lean: 'heavy', hall: true }, 3: { time: 4, lean: null, hall: true } });
  check('S-105c hallmark: a format-43 save upgrades to SAVE_FORMAT keeping its records (no hall); cleanCycles keeps hall only when true; Plain is never hallmarked; the sheet list carries hall',
    ou.v === SAVE_FORMAT && J(og.records.cycles) === J(os.records.cycles) && !('hall' in cc[0]) && !('hall' in cc[1]) && cc[2].hall === true
      && !leanHalled({ cycles: cc }, null) && leanHalled({ cycles: cc }, 'heavy') && J(ledgerList({ cycles: cc }).map(r => !!r.hall)) === J([true, true, false, false]), J({ og: og.records, cc }));
  // S-105d1 (D-424): the hallrun tour, short. Each family's own gate step with `tour` spends every site of a seed-1 world
  // (160) in 10 min, and the tour's clock of the last spend is inside the run.
  const { hallRun } = await import('../tools/hallrun.mjs');
  const tours = ['heavy', 'welling'].map(l => hallRun(l, 1, 'drift', 10));
  check('S-105d1 hallrun: the tour spends every site of a Heavy and a Welling world (seed 1, 160, Drift, ≤ 10 min) through bolidrun / seeprun\'s own step; last spend timed',
    tours.every(r => r.all && r.of > 0 && r.done + r.lost === r.of && r.last > 0 && r.last <= 10), J(tours));
  // S-105d2 (D-426): the verdict (fails on d1's code: no hallVerdict), then the gate itself on a spare core (gates.cjs).
  const { hallVerdict } = await import('../tools/hallrun.mjs'), row = (k, last, lost = 0) => ({ done: 8 - lost, lost, of: 8, all: true, last: last + (k % 3) / 10 });
  const rs = (fd, fs) => ({ drift: [...Array(16)].map((_, k) => fd(k)), surge: [...Array(16)].map((_, k) => fs(k)) });
  const vOk = hallVerdict(rs(k => row(k, 5), k => row(k, 5.2))), vSlow = hallVerdict(rs(k => row(k, 5), k => row(k, 7))),
    vLong = hallVerdict(rs(k => row(k, 45), k => row(k, 45))), vBad = hallVerdict(rs(k => row(k, 5, 1), k => row(k, 5, 1))),
    vReach = hallVerdict(rs(k => ({ ...row(k, 5), all: k > 1 }), k => row(k, 5)));
  check('S-105d2 hallrun verdict: passes a fair pair; fails Surge ÷ Drift off 0.9–1.1, a median last spend > HALL_GATE_MIN, a bad share > 10 %, < 15 / 16 worlds every site spent',
    vOk.ok && !vSlow.ok && !vLong.ok && !vBad.ok && !vReach.ok, J([vOk.why, vSlow.why, vLong.why, vBad.why, vReach.why]));
  const out = await require('./gates.cjs').run('hallrun.mjs'), gl = out.split('\n').filter(l => l.startsWith('gate: hall'));
  check('S-105d2 Hallmark gate: each leaning\'s family spent on ≥ 15 / 16 worlds, bad ≤ 10 %, median last spend ≤ 40 min, Surge ÷ Drift meets 0.9–1.1 (hallrun.mjs, 16 seeds × 2 modes, 160 / 256)',
    gl.length === 6 && gl.every(l => / PASS/.test(l)), gl.join(' | '));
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
  // S-105c: an ended save with a hallmarked Knotted cycle 1: the Cycles sheet's row and the chooser's Knotted card (320×568 Large).
  const plant = hall => pg.evaluate(async hall => {
    dispatchEvent(new Event('pagehide')); if (window.__lumen && window.__lumen.game) window.__lumen.game.demo = true;
    const { Game } = await import('/src/game.js'), au = new Proxy({}, { get: () => () => {} });
    const s = new Game({ seed: 99, mode: 'drift', audio: au }).toSave(); s.ended = true; s.endedAt = 300; s.cycle = 3;
    s.records = { best: 500, cycles: { 0: { time: 500, drift: 5, surge: 0, lean: null }, 1: { time: 900, drift: 3, surge: 2, lean: 'knotted', ...(hall ? { hall: true } : {}) },
      2: { time: 700, drift: 2, surge: 3, lean: null } } };
    s.settings = undefined; localStorage.setItem('lumencore.save.v1', JSON.stringify(s));
    const st = JSON.parse(localStorage.getItem('lumencore.settings.v1') || '{}'); st.largeText = true; localStorage.setItem('lumencore.settings.v1', JSON.stringify(st));
  }, hall);
  const view = async (hall, shot) => {
    await plant(hall); await pg.reload(); await pg.waitForTimeout(300);
    await pg.tap('#cycle-line'); await pg.waitForTimeout(200);
    const sheet = await pg.evaluate(() => [...document.querySelectorAll('#cycles-body .cy-row')].map(li => ({ c: Number(li.dataset.cycle), t: li.textContent, wide: li.scrollWidth <= li.clientWidth + 1 })));
    if (shot) await pg.screenshot({ path: `${shot}/hall-cycles-320x568.png` });
    await pg.keyboard.press('Escape'); await pg.waitForTimeout(150);
    await pg.evaluate(async () => { const { leanOffer } = await import('/src/lean.js'); let seed = 1; while (!leanOffer(seed).includes('knotted')) seed++; Math.random = () => seed / 2 ** 31; });
    await pg.click('#new-cycle'); await pg.waitForTimeout(200);
    if (shot) await pg.screenshot({ path: `${shot}/hall-chooser-320x568.png` });
    const card = await pg.evaluate(() => [...document.querySelectorAll('#lean-btns button')].map(b => { const q = b.getBoundingClientRect();
      return { key: b.dataset.lean, t: b.textContent, mark: b.querySelectorAll('.lean-hall').length, h: Math.round(q.height), on: q.top >= 0 && q.bottom <= innerHeight && q.right <= innerWidth }; }));
    await pg.keyboard.press('Escape'); await pg.waitForTimeout(150);
    return { sheet, card, large: await pg.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--ts').trim()) };
  };
  const v1 = await view(true, process.env.SPIRE_SHOT), v0 = await view(false, null), kc = v => v.card.find(b => b.key === 'knotted') || {};
  check('S-105c hallmark: at 320×568 Large the Cycles sheet\'s hallmarked row reads "✓ Hallmark" (others not, no overflow); the chooser\'s Knotted card shows a ✓ after its name, its height unchanged (≥ 44 px, on screen); without the record, none',
    v1.large === '1.2' && v1.sheet.length === 3 && v1.sheet.every(r => r.wide && (r.c === 1) === r.t.includes('✓ Hallmark')) && kc(v1).mark === 1 && /^Knotted ✓ — /.test(kc(v1).t)
      && kc(v1).h === kc(v0).h && kc(v1).h >= 44 && v1.card.every(b => b.on && (b.key === 'knotted') === (b.mark === 1)) && kc(v0).mark === 0 && !v0.sheet.some(r => r.t.includes('Hallmark')), J({ v1, v0 }));
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: true });

// S-100a Leanings (M29, D-371): the pick, the counts, the save. smoke.cjs calls nodeChecks and browserChecks.
// Node: each leaning places ≥ 15/16 of its doubled family (64 seeds × 160 / 256) and ≥ 97 % of every other family's plain
// count; plain worlds are byte-identical to the worlds before leanings (sites + cells, 20 seeds: PLAIN, the D-369 dump);
// the offer is two distinct seeded keys; no lean by default (cycle 0, New World); Drift = Surge sites; a save keeps `lean`
// and its sites; a format-39 save and an unknown key load plain; a knotted world's ninth knot frees and saves like the
// first; a grown knotted world keeps its leaning. Browser: the title's New Cycle opens the chooser (two offered leanings +
// Plain, ≥ 44 px tall); a pick starts that seed's world leaning that way and the title names it. Shot (SPIRE_SHOT): lean-chooser.
// S-102d: Grained (seams × 2): the offer each 38–42 % over 4 000 seeds, ≥ 5 seams a ring, its save, its chooser card.
// S-100c (end of the browser checks, gateChecks): the leanrun gate, then new Game per leaning ≤ plain + 15 % once the gates are idle.
const { createHash } = require('crypto');
const quiet = new Proxy({}, { get: () => () => {} });
const J = JSON.stringify;
// sha1 of the sites + cells of 20 plain worlds (seed s·7919 + 13, odd s at 160, even at 256), taken on v1.22.248's code.
const PLAIN = '7e4487bf4f06dfe4d35074a26afab1d840089017';

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js'), { upgradeSave, SAVE_FORMAT } = await import('../src/save.js');
  const { LEANINGS } = await import('../src/config-2.js'), { leanOffer, LEAN_KEYS, validLean } = await import('../src/lean.js');
  const { growSave } = await import('../src/grow.js'), { T } = await import('../src/config.js'), { FREED } = await import('../src/knot.js');
  const make = (seed, size, lean, mode = 'drift') => new Game({ seed, mode, audio: quiet, size, lean });
  const FAM = { knot: 'knots', chord: 'chords', seep: 'seeps', bolide: 'bolides', seam: 'seams' }; // S-102d: + seams
  const count = g => Object.fromEntries(Object.entries(FAM).map(([f, k]) => [f, g[k].sites.length]));

  // Counts: 64 seeds × 160 / 256, plain and each leaning.
  {
    const bad = [], seen = {}, grain = []; // grain: a Grained world's seams a ring (S-102d)
    for (const size of [160, 256]) {
      const tot = { plain: {} };
      for (let s = 1; s <= 64; s++) for (const lean of [null, ...LEAN_KEYS]) {
        const g = make(s * 104729 + 7, size, lean), c = count(g), t = tot[lean || 'plain'] = tot[lean || 'plain'] || {};
        for (const f in c) t[f] = (t[f] || 0) + c[f];
        if (lean === 'grained') for (const ring of [1, 2]) grain.push(g.seams.sites.filter(q => q.ring === ring).length);
      }
      for (const lean of LEAN_KEYS) {
        const fam = LEANINGS[lean].family, t = tot[lean];
        for (const f in t) {
          const r = f === fam ? t[f] / (2 * tot.plain[f]) : t[f] / tot.plain[f];
          seen[`${lean}/${size}/${f}`] = +r.toFixed(3);
          if (r < (f === fam ? 15 / 16 : 0.97)) bad.push(`${lean} ${size} ${f} ${r.toFixed(3)}`);
        }
      }
    }
    check('S-100a lean: each leaning places ≥ 15/16 of its doubled family and ≥ 97 % of every other family (64 seeds × 160 / 256)', !bad.length, bad.join('; ') || J(seen).slice(0, 200));
    // S-102d (D-417): sites are a ceiling, so a crowded 160 / 256 Veil may hold 3–4 (3 of 256 rings measured); the Grained
    // ring holds ≥ 5 in ≥ 95 % of rings and ≥ 5.5 on average (plain: 3 a ring).
    const five = grain.filter(n => n >= 5).length / grain.length, mean = grain.reduce((a, b) => a + b, 0) / grain.length;
    check('S-102d lean: a Grained world holds ≥ 5 seams a ring in ≥ 95 % of rings, ≥ 5.5 a ring on average (64 seeds × 160 / 256, Veil + Deep)',
      grain.length === 256 && five >= 0.95 && mean >= 5.5, J({ n: grain.length, five: +five.toFixed(3), mean: +mean.toFixed(3) }));
  }
  // Plain: byte-identical to the worlds before leanings.
  {
    const h = createHash('sha1'), xy = a => a.map(q => [q.x, q.y]), { clearSeams } = await import('../src/seam.js'), { clearWorks } = await import('../src/work.js');
    for (let s = 1; s <= 20; s++) {
      const g = make(s * 7919 + 13, s % 2 ? 160 : 256, null);
      clearWorks(g); clearSeams(g); // S-118a1: halls likewise; S-102a (D-387): seam cells back to generated (a new stamp, drawn after every site here); the rest as before
      h.update(J([xy(g.chords.sites), xy(g.seeps.sites), xy(g.bolides.sites), xy(g.knots.sites)])); h.update(Buffer.from(g.world.cells.buffer));
    }
    const d = h.digest('hex');
    check('S-100a lean: plain (null) worlds are byte-identical to the worlds before leanings (sites + cells, 20 seeds)', d === PLAIN, d);
  }
  // The offer, the default, modes, the save.
  {
    const offers = Array.from({ length: 64 }, (_, i) => leanOffer(i * 31 + 1)), keys = new Set(offers.flat());
    const share = {}; for (let i = 0; i < 4000; i++) for (const k of leanOffer(i * 31 + 1)) share[k] = (share[k] || 0) + 1 / 4000;
    const fair = LEAN_KEYS.length === 5 && LEAN_KEYS.every(k => share[k] >= 0.38 && share[k] <= 0.42); // S-102d: two of five, each ~40 %
    const offerOk = offers.every(o => o.length === 2 && o[0] !== o[1] && o.every(k => LEAN_KEYS.includes(k))) && J(leanOffer(32)) === J(offers[1]) && keys.size === LEAN_KEYS.length;
    const plainDefault = new Game({ seed: 5, mode: 'drift', audio: quiet }).lean === null;
    const d = make(4242, 256, 'welling'), su = make(4242, 256, 'welling', 'surge');
    const modes = J(count(d)) === J(count(su)) && J(d.seeps.sites.map(q => [q.x, q.y])) === J(su.seeps.sites.map(q => [q.x, q.y]));
    const sv = JSON.parse(J(d.toSave())), back = new Game({ seed: 4242, mode: 'drift', audio: quiet, save: upgradeSave(JSON.parse(J(sv))) });
    const round = sv.v === SAVE_FORMAT && sv.lean === 'welling' && back.lean === 'welling' && J(back.seeps.sites.map(q => [q.x, q.y])) === J(d.seeps.sites.map(q => [q.x, q.y]));
    const old = JSON.parse(J(make(4242, 256, null).toSave())); old.v = 39; delete old.lean; // pin-ok: a format-39 save
    const up = upgradeSave(old), og = new Game({ seed: 4242, mode: 'drift', audio: quiet, save: up });
    const junk = new Game({ seed: 4242, mode: 'drift', audio: quiet, save: { ...JSON.parse(J(sv)), lean: 'heavy-ish' } });
    check('S-100a lean: the offer is two distinct seeded keys (all five met over 64 seeds, each 38–42 % over 4 000); no lean by default (cycle 0 / New World); Drift = Surge sites; a save keeps lean + sites; format 39 and an unknown key load plain',
      offerOk && fair && plainDefault && modes && round && up.lean === null && og.lean === null && og.seeps.sites.length === 6 && junk.lean === null && junk.seeps.sites.length === 6 && validLean('toString') === null,
      J({ offerOk, share, plainDefault, modes, round, up: up.lean, og: og.lean, junk: junk.lean }));
  }
  // S-102d: a Grained world's lean and seams save and load; a format-42 save (before the Triad) keeps its lean and seams.
  {
    const xy = g => J(g.seams.sites.map(q => [q.x, q.y, q.ring]));
    const g = make(4242, 256, 'grained'), sv = JSON.parse(J(g.toSave())), back = new Game({ seed: 4242, mode: 'drift', audio: quiet, save: upgradeSave(JSON.parse(J(sv))) });
    const k = make(4242, 256, 'knotted'), old = JSON.parse(J(k.toSave())); old.v = 42; delete old.triad; // pin-ok: a format-42 save
    const og = new Game({ seed: 4242, mode: 'drift', audio: quiet, save: upgradeSave(old) });
    check('S-102d lean: a Grained world (≥ 10 seams) keeps lean + seams through a save; a format-42 Knotted save loads with its lean, knots and seams unchanged',
      g.seams.sites.length >= 10 && sv.lean === 'grained' && back.lean === 'grained' && xy(back) === xy(g)
      && og.lean === 'knotted' && xy(og) === xy(k) && J(og.knots.sites.map(q => [q.x, q.y])) === J(k.knots.sites.map(q => [q.x, q.y])),
      J({ n: g.seams.sites.length, lean: [sv.lean, back.lean, og.lean] }));
  }
  // A knotted world's ninth knot frees and saves like the first; its skip list takes indices past the plain count.
  {
    const g = make(4242, 256, 'knotted'); g.god = true; g.hunters.length = 0; g.hunt.off = true;
    const s = g.knots.sites[8], n0 = g.pickups.length;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if ((i || j) && g.world.get(s.x + i, s.y + j) !== T.EMPTY) g.world.destroy(s.x + i, s.y + j);
    const sv = JSON.parse(J(g.toSave())), h = new Game({ seed: 4242, mode: 'drift', audio: quiet, save: upgradeSave(JSON.parse(J(sv))) });
    const skipped = new Game({ seed: 4242, mode: 'drift', audio: quiet, save: { ...JSON.parse(J(sv)), knotSkip: [12, 16, 99] } });
    check('S-100a lean: a knotted world\'s ninth knot frees (pays) and its state saves and loads; knotSkip keeps 12 (< the world\'s 16), drops 16 / 99',
      g.knots.sites.length >= 13 && g.knots.max === 16 && s.state === FREED && g.pickups.length > n0 && sv.knots[8] === FREED && h.knots.sites[8].state === FREED && J(skipped.knotSkip) === '[12]' && !skipped.knots.sites[12].on,
      J({ n: g.knots.sites.length, max: g.knots.max, st: s.state, k8: sv.knots[8], h8: h.knots.sites[8].state, skip: skipped.knotSkip }));
  }
  // A grown knotted world keeps its leaning; its inner knots are the 160 world's (same leaning), shifted.
  {
    const small = make(77, 160, 'knotted'), grown = growSave(JSON.parse(J(small.toSave())));
    const g = new Game({ seed: 77, mode: 'drift', audio: quiet, save: grown }), O = (g.world.w - 160) / 2;
    const same = J(g.knots.sites.map(q => [q.x - O, q.y - O])) === J(small.knots.sites.map(q => [q.x, q.y]));
    check('S-100a lean: a grown knotted world keeps its leaning and its frame\'s knots (shifted)', g.lean === 'knotted' && g.knots.sites.length === small.knots.sites.length && small.knots.sites.length >= 15 && same,
      J({ lean: g.lean, n: [g.knots.sites.length, small.knots.sites.length], same }));
  }
  // S-100c: the leanrun verdict reads a gate's own line and its Surge / Drift interval (fails on S-100b's code: no tool).
  {
    const { readGate, leanOk } = await import('../tools/leanrun.mjs');
    const out = 'mid band: Surge / Drift steeped worth/min 0.912 [90 % interval 0.82–1.02, 97.2 % …]\ngate: seep PASS (S-91c …)';
    const r = readGate(out, 'seep'), off = readGate(out.replace('0.82–1.02', '0.70–0.88'), 'seep'), lost = readGate(out.replace('PASS', 'FAIL'), 'seep');
    check('S-100c leanrun: a leaning passes on its gate\'s PASS with a Surge / Drift interval meeting 0.9–1.1; an interval below it or the gate\'s FAIL fails',
      r.pass === 'PASS' && r.q === 0.912 && r.lo === 0.82 && r.hi === 1.02 && leanOk(r) && !leanOk(off) && !leanOk(lost) && !leanOk(readGate('', 'seep')), J({ r, off, lost }));
  }
}

/** S-100c (D-376): the leanrun gate (each doubled family's own gate in leaning worlds, 32 seeds × 160 / 256), then `new Game`
 *  at 256 per leaning ≤ plain + 15 %, timed here once the prestarted gates have exited (D-320: time the game, not the bots). */
async function gateChecks(check) {
  const gates = require('./gates.cjs'), out = await require('./gates.cjs').run('leanrun.mjs', ['--no-time']);
  const lines = out.split('\n').filter(l => /^\w+ \(|^gate:/.test(l));
  check('S-100c Lean gate: each leaning\'s doubled family passes its own gate (knotrun d1 / chordrun / seeprun / bolidrun / seamrun, 32 seeds × 20 min, 160 / 256) with Surge / Drift meeting 0.9–1.1 (90 % interval) (leanrun.mjs)',
    /^gate: lean PASS/m.test(out), lines.join(' | '));
  await gates.idle();
  const { buildRatio } = await import('../tools/leanrun.mjs'), { LEANINGS } = await import('../src/config-2.js');
  const t = {}; for (const k of Object.keys(LEANINGS)) t[k] = await buildRatio(k);
  check('S-100c Lean gate: new Game at 256 in each leaning world ≤ plain + 15 % (fastest of 5 interleaved builds a seed, 12 seeds)',
    Object.values(t).every(v => v <= 1.15), Object.entries(t).map(([k, v]) => `${k} ${v.toFixed(3)}×`).join(', '));
}

async function browserChecks(browser, url, check, errors, shots) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.on('pageerror', e => errors.push('lean: ' + e.message));
  await page.goto(url); await page.waitForTimeout(200);
  // An ended plain cycle-0 world on the title: New Cycle opens the chooser.
  await page.evaluate(async () => {
    const { Game } = await import('/src/game.js'), au = new Proxy({}, { get: () => () => {} });
    const s = new Game({ seed: 99, mode: 'drift', audio: au }).toSave(); s.ended = true; s.endedAt = 300;
    localStorage.setItem('lumencore.save.v1', JSON.stringify(s));
  });
  await page.reload(); await page.waitForTimeout(300);
  await page.click('#new-cycle'); await page.waitForTimeout(200);
  if (shots) await page.screenshot({ path: `${shots}/lean-chooser-390x844.png` });
  const card = await page.evaluate(() => ({ open: !document.getElementById('lean').classList.contains('hidden'), top: window.__lumen && document.activeElement && document.activeElement.dataset.lean,
    btns: [...document.querySelectorAll('#lean-btns button')].map(b => ({ key: b.dataset.lean, h: b.getBoundingClientRect().height, text: b.textContent })),
    lead: document.getElementById('lean-lead').textContent }));
  const pick = card.btns[0] && card.btns[0].key;
  await page.click(`#lean-btns [data-lean="${pick}"]`); await page.waitForTimeout(500);
  const g = await page.evaluate(async () => {
    const L = window.__lumen.game, { leanOffer } = await import('/src/lean.js');
    return { lean: L.lean, cycle: L.cycle, offer: leanOffer(L.world.seed), closed: document.getElementById('lean').classList.contains('hidden') };
  });
  await page.evaluate(() => dispatchEvent(new Event('pagehide')));
  await page.reload(); await page.waitForTimeout(300);
  const line = await page.evaluate(() => document.getElementById('cycle-line').textContent);
  const { LEANINGS } = await import('../src/config-2.js'), name = LEANINGS[pick] ? LEANINGS[pick].name : '?';
  check('S-100a lean: the title\'s New Cycle opens the chooser (the old text, two offered leanings + Plain, each ≥ 44 px); a pick starts that seed\'s world leaning that way (cycle 1); the title names it',
    card.open && card.btns.length === 3 && card.btns[2].key === 'plain' && card.btns.every(b => b.h >= 44) && /^Begin cycle 1\?/.test(card.lead) && card.top === pick
    && g.lean === pick && g.cycle === 1 && J(g.offer) === J(card.btns.slice(0, 2).map(b => b.key)) && g.closed && line.startsWith(`Cycle 1 · ${name}`), J({ card, g, line }));
  await page.close();
  await grainedCard(browser, url, check, errors, shots);
  await gateChecks(check);
}

/** S-102d: the chooser's Grained card at 320×568 Large (a seed that offers it; Math.random picks the New Cycle seed). */
async function grainedCard(browser, url, check, errors, shots) {
  const { leanOffer } = await import('../src/lean.js');
  let seed = 1; while (!leanOffer(seed).includes('grained')) seed++;
  const pg = await browser.newPage({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });
  pg.on('pageerror', e => errors.push('lean grained: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(async () => {
    const { Game } = await import('/src/game.js'), au = new Proxy({}, { get: () => () => {} });
    const s = new Game({ seed: 99, mode: 'drift', audio: au }).toSave(); s.ended = true; s.endedAt = 300;
    localStorage.setItem('lumencore.save.v1', JSON.stringify(s));
  });
  await pg.reload(); await pg.waitForTimeout(300);
  await pg.evaluate(sd => { document.documentElement.classList.add('text-large'); Math.random = () => sd / 2 ** 31; }, seed);
  await pg.click('#new-cycle'); await pg.waitForTimeout(200);
  if (shots) await pg.screenshot({ path: `${shots}/lean-grained-320x568.png` });
  const card = await pg.evaluate(() => {
    const se = document.scrollingElement, b = document.querySelector('#lean-btns [data-lean="grained"]'), r = b && b.getBoundingClientRect();
    return b && { text: b.textContent, h: r.height, on: r.top >= 0 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight,
      wide: b.scrollWidth > b.clientWidth + 1, glyph: b.querySelectorAll('canvas.lean-glyph').length, scroll: se.scrollWidth > innerWidth || se.scrollHeight > innerHeight };
  });
  check('S-102d lean: the chooser\'s Grained card at 320×568 Large ("Grained — twice the seams", the seam glyph) fits: on screen, ≥ 44 px, no overflow or scroll',
    !!card && /Grained — twice the seams/.test(card.text) && card.h >= 44 && card.on && !card.wide && card.glyph === 1 && !card.scroll, J({ seed, card }));
  await pg.close();
}

module.exports = { nodeChecks, browserChecks, gateChecks, grainedCard };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks: c => nodeChecks(c).then(() => (process.argv.includes('--gate') ? gateChecks(c) : null)), browserChecks, browser: !process.argv.includes('--gate') }); // audit 330 (D-403): alone, it runs what smoke runs

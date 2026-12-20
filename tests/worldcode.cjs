// S-108a the World code (M37, D-446 / D-448): a New Cycle's seed + leaning as "XXXX-XXXX". smoke.cjs calls nodeChecks and
// browserChecks. Node: round trip on 1000 seeds × 6 leans; every one-character change → null; case / spaces / dash / I L O
// read; bad length, character, lean → null; a finished New Cycle records its seed (cycle 0, a 160 or grown world: none);
// cleanCycles keeps only a codable seed; a format-45 save (no seeds) upgrades and loads. Browser: a cycle-3 finish's
// ending card shows "World code XXXX-XXXX", the code a button that copies it (fits 320×568 Large, no scroll); the Cycles
// sheet shows the code on a row with a seed, none on cycle 0. Shot: worldcode-ending.
// S-108b (codeStart): the New Cycle card's "Have a world code?" field at 320×568 Large, by touch: a bad code says so and
// never starts; Esc closes the field, not the card; a typed code (lower case, no dash) shows "Cycle n from …" and Begin
// starts that seed and lean (cells equal a direct new Game), mode kept, the finish records that seed; the Guide row. Shot: worldcode-field.
// S-109a (worldBest): worldRuns on 0 / 1 / 3 runs (another leaning, no seed, cycle 0 never match; a tie keeps the earlier
// cycle); a planted 3rd run of one code finishes → the Ending's "This world" row (fits 320×568 Large, no scroll), the
// Cycles sheet marks exactly those 3 rows "run k of 3" and the best "· best"; a first run shows no row. Shot: worldcode-best.
const { titleUp, inGame, until, settle } = require('./waits.cjs'); // Build 391 (session 378 debt, D-468): waits on state, not fixed sleeps
const quiet = new Proxy({}, { get: () => () => {} });
const J = JSON.stringify;
const ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

async function nodeChecks(check) {
  const { encode, decode, codeRow } = await import('../src/worldcode.js'), { LEAN_KEYS } = await import('../src/lean.js');
  const { Game, cleanRecords } = await import('../src/game.js'), { recordCycle } = await import('../src/ending.js');
  const { upgradeSave, SAVE_FORMAT } = await import('../src/save.js');
  let r = Math.imul(0x9e3779b1, 7) >>> 0;
  const rand = () => { r = Math.imul(r ^ (r >>> 15), 0x2c1b3c6d) + 0x6d2b79f5 >>> 0; return r / 2 ** 32; };
  let trips = 0, bad = [], flips = 0, missed = [];
  for (let k = 0; k < 1000; k++) {
    const seed = [0, 2 ** 31 - 1, 1337][k] ?? Math.floor(rand() * 2 ** 31);
    for (const lean of [null, ...LEAN_KEYS]) {
      const c = encode(seed, lean), d = decode(c);
      if (/^[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(c) && d && d.seed === seed && d.lean === lean) trips++; else if (bad.length < 3) bad.push([seed, lean, c, d]);
      const s = c.replace('-', '');
      for (let i = 0; i < 8; i++) for (const ch of ABC) if (ch !== s[i]) { flips++; if (decode(s.slice(0, i) + ch + s.slice(i + 1)) && missed.length < 3) missed.push(s.slice(0, i) + ch + s.slice(i + 1)); }
    }
  }
  check('S-108a world code: encode → decode round trip on 1000 seeds × 6 leans (incl. 0 and 2^31 − 1), always XXXX-XXXX', trips === 6000, J({ trips, bad }));
  check('S-108a world code: every one-character change of a code reads as null (1000 seeds × 6 leans × 248 changes)', missed.length === 0 && flips === 1488000, J({ flips, missed }));
  const c = encode(1337, 'knotted'), loose = ' ' + c.toLowerCase().replace(/0/g, 'o').replace(/1/g, 'l').replace('-', ' ') + ' ';
  const forged = (() => // lean field 6 with a right check is still null
    { const data = 5 * 8 + 6; let sum = 7 * (data % 16), t = Math.floor(data / 16); for (let i = 5; i >= 0; i--) { sum += (i + 1) * (t % 32); t = Math.floor(t / 32); }
    let x = data * 64 + sum % 61, o = ''; for (let i = 0; i < 8; i++) { o = ABC[x % 32] + o; x = Math.floor(x / 32); } return o; })();
  const reads = [decode(loose), decode(c.slice(0, 8)), decode(c + 'X'), decode(c.replace(/.$/, 'U')), decode(forged), decode(null), encode(-1, null), encode(2 ** 31, null), encode(1.5, null), encode(7, 'toString') === encode(7, null)];
  check('S-108a world code: case, spaces, the dash, I / L / O read; short, long, a U, lean 6, null text → null; a seed outside 0…2^31 − 1 has no code; a junk lean codes Plain',
    reads[0] && reads[0].seed === 1337 && reads[0].lean === 'knotted' && reads.slice(1, 9).every(x => x === null) && reads[9] === true, J({ c, loose, reads }));
  // A finish records its seed only in a New Cycle's fresh 256 world.
  {
    const at = (cycle, size, lean) => { const g = new Game({ seed: 4242, mode: 'drift', audio: quiet, size, lean }); g.cycle = cycle; g.endedAt = 500; recordCycle(g); return g.records.cycles[cycle]; };
    const a = at(2, undefined, 'heavy'), z = at(0, undefined, null), o = at(2, 160, null);
    const shown = codeRow(a);
    check('S-108a world code: a cycle-2 finish in a fresh 256 world records its seed; cycle 0 and a 160 world record none; the card row is the code as a copy button',
      a.seed === 4242 && a.lean === 'heavy' && !('seed' in z) && !('seed' in o) && shown.includes(encode(4242, 'heavy')) && shown.includes('code-copy') && codeRow(z) === '' && codeRow(undefined) === '',
      J({ a, z, o, shown }));
  }
  {
    const cl = cleanRecords({ best: 1, cycles: { 1: { time: 5, seed: 77 }, 2: { time: 6, seed: -1 }, 3: { time: 7, seed: 'x' }, 4: { time: 8, seed: 2 ** 31 } } }).cycles;
    check('S-108a world code: cleanCycles keeps an integer seed 0…2^31 − 1, drops junk', cl[1].seed === 77 && ['2', '3', '4'].every(k => cl[k] && !('seed' in cl[k])), J(cl));
  }
  {
    const s = JSON.parse(J(new Game({ seed: 9, mode: 'drift', audio: quiet, size: 160 }).toSave()));
    s.v = 45; s.cycle = 2; s.records = { best: 400, cycles: { 1: { time: 400, drift: 3, surge: 1, lean: 'heavy', hall: true } } }; // pin-ok: a format-45 save
    const up = upgradeSave(JSON.parse(J(s))); let err = '';
    try { new Game({ seed: 9, mode: 'drift', audio: quiet, save: up }); } catch (e) { err = e.message; }
    check('S-108a world code: a format-45 save upgrades to SAVE_FORMAT unchanged (its rows keep no seed) and loads', up && up.v === SAVE_FORMAT && J(up.records.cycles) === J(s.records.cycles) && !err, J({ up: up && up.records, err }));
  }
  await bestNode(check);
}

async function bestNode(check) {
  const { worldRuns, worldRow, codeRow } = await import('../src/worldcode.js');
  const cy = { 0: { time: 100, lean: 'heavy' }, 1: { time: 900, lean: 'heavy', seed: 5 }, 2: { time: 600, lean: 'knotted', seed: 5 }, 3: { time: 700, lean: 'heavy', seed: 5 },
    4: { time: 700, lean: 'heavy', seed: 5 }, 5: { time: 650, lean: 'heavy', seed: 6 }, 6: { time: 400, lean: 'heavy' } };
  const none = worldRuns(cy, 9, 'heavy'), one = worldRuns(cy, 6, 'heavy'), three = worldRuns(cy, 5, 'heavy'), other = worldRuns(cy, 5, 'knotted'), bad = worldRuns(undefined, 5, 'heavy');
  check('S-109a this world: worldRuns counts 0 / 1 / 3 runs of a seed + leaning (another leaning, no seed, cycle 0 never match), best the shortest, a tie keeps the earlier cycle',
    none.runs === 0 && none.best === null && one.runs === 1 && one.bestCycle === 5 && three.runs === 3 && J(three.list) === '[1,3,4]' && three.best === 700 && three.bestCycle === 3
    && other.runs === 1 && other.bestCycle === 2 && bad.runs === 0, J({ none, one, three, other, bad }));
  const r4 = worldRow(cy, 4), r3 = worldRow(cy, 3), r5 = worldRow(cy, 5), r1 = worldRow(cy, 1);
  check('S-109a this world: the Ending row reads "run 3 · best 11m 40s" (a tie is not a new best), "run 2 · new best"; a first run and cycle 0 have none; codeRow adds it after the code',
    /This world.*run 3 · best 11m 40s/.test(r4) && /run 2 · new best/.test(r3) && /run 1 · best 11m 40s/.test(r1) && r5 === '' && worldRow(cy, 0) === '' && worldRow(cy, 6) === ''
    && codeRow(cy[4], cy, 4).endsWith(r4) && codeRow(cy[5], cy, 5) === codeRow(cy[5]), J({ r4, r3, r5, r1 }));
}

/** S-109a: a code's 3rd run finishes: the Ending's "This world" row and the Cycles sheet's run markers. */
async function worldBest(browser, url, check, errors, shots) {
  const { encode } = await import('../src/worldcode.js'), X = 31337, Y = 2024, code = encode(X, 'welling');
  const pg = await browser.newPage({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });
  pg.on('pageerror', e => errors.push('worldcode best: ' + e.message));
  await pg.goto(url); await titleUp(pg);
  await pg.evaluate(async ([X, Y]) => {
    dispatchEvent(new Event('pagehide')); if (window.__lumen && window.__lumen.game) window.__lumen.game.demo = true;
    const { Game } = await import('/src/game.js'), au = new Proxy({}, { get: () => () => {} });
    const s = new Game({ seed: X, mode: 'drift', audio: au, lean: 'welling' }).toSave(); s.cycle = 4;
    s.records = { best: 600, cycles: { 0: { time: 999, drift: 5, surge: 0, lean: null }, 1: { time: 900, drift: 3, surge: 2, lean: 'welling', seed: X },
      2: { time: 600, drift: 2, surge: 3, lean: 'knotted', seed: Y }, 3: { time: 700, drift: 2, surge: 3, lean: 'welling', hall: true, seed: X } } };
    s.settings = undefined; localStorage.setItem('lumencore.save.v1', JSON.stringify(s));
    localStorage.setItem('lumencore.settings.v1', JSON.stringify({ largeText: true, tutorialAsked: true }));
  }, [X, Y]);
  await pg.reload(); await titleUp(pg);
  await pg.tap('#continue'); await inGame(pg);
  await pg.evaluate(() => { window.__lumen.game.stats.time = 800; window.__lumen.dev.relightAll(); });
  await until(pg, () => !!window.__lumen.game.endSeq);
  await pg.evaluate(() => { const g = window.__lumen.game; if (g.endSeq) g.endSeq.t = 1e9; });
  await until(pg, () => !document.getElementById('ending').classList.contains('hidden'));
  await pg.touchscreen.tap(160, 284); await settle(pg);
  if (shots) await pg.screenshot({ path: `${shots}/worldcode-best-320x568.png` });
  const card = await pg.evaluate(() => { const sh = document.querySelector('#ending .sheet'), c = sh.getBoundingClientRect(), w = document.querySelector('#ending-stats .end-world');
    const q = w && w.getBoundingClientRect();
    return { open: !document.getElementById('ending').classList.contains('hidden'), world: w && w.textContent, t: c.top, b: c.bottom, scroll: sh.scrollHeight - sh.clientHeight,
      row: q && { l: q.left, r: q.right, h: q.height }, rec: window.__lumen.game.records.cycles[4] }; });
  check('S-109a this world: a code\'s 3rd run (800 s, best 700 s) shows "This world · run 3 · best 11m 40s" on the Ending, one line, fitting 320×568 Large (no scroll)',
    card.open && card.rec && card.rec.seed === X && card.world === 'This worldrun 3 · best 11m 40s' && card.row && card.row.l >= 0 && card.row.r <= 320 && card.row.h < 40
    && card.t >= 0 && card.b <= 568 && card.scroll <= 0, J(card));
  await pg.evaluate(() => { dispatchEvent(new Event('pagehide')); }); await pg.reload(); await titleUp(pg);
  await pg.tap('#cycle-line'); await until(pg, () => !document.getElementById('cycles').classList.contains('hidden')); await settle(pg);
  const rows = await pg.evaluate(() => Object.fromEntries([...document.querySelectorAll('#cycles-body .cy-row')].map(li => [li.dataset.cycle, (li.querySelector('.cy-code') || {}).textContent || null])));
  const c2 = encode(Y, 'knotted');
  check('S-109a this world: the Cycles sheet marks exactly that code\'s 3 rows "run k of 3", its best "· best"; another code and cycle 0 unmarked',
    rows[1] === `World code ${code} · run 1 of 3` && rows[3] === `World code ${code} · run 2 of 3 · best` && rows[4] === `World code ${code} · run 3 of 3`
    && rows[2] === `World code ${c2}` && rows[0] === null, J({ rows, code }));
  await pg.close();
}

async function browserChecks(browser, url, check, errors, shots) {
  const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('worldcode: ' + e.message));
  await page.goto(url); await titleUp(page);
  await page.evaluate(async () => {
    dispatchEvent(new Event('pagehide')); if (window.__lumen && window.__lumen.game) window.__lumen.game.demo = true;
    const { Game } = await import('/src/game.js'), au = new Proxy({}, { get: () => () => {} });
    const s = new Game({ seed: 123456789, mode: 'surge', audio: au, lean: 'resonant' }).toSave();
    s.cycle = 3; s.records = { best: 500, cycles: { 0: { time: 500, drift: 5, surge: 0, lean: null }, 1: { time: 900, drift: 3, surge: 2, lean: 'knotted', seed: 2024 },
      2: { time: 700, drift: 2, surge: 3, lean: 'resonant', hall: true, seed: 77 } } };
    s.settings = undefined; localStorage.setItem('lumencore.save.v1', JSON.stringify(s));
    localStorage.setItem('lumencore.settings.v1', JSON.stringify({ largeText: true, tutorialAsked: true }));
  });
  await page.reload(); await titleUp(page);
  const want = await page.evaluate(async () => { const { encode } = await import('/src/worldcode.js'); return [encode(123456789, 'resonant'), encode(2024, 'knotted'), encode(77, 'resonant')]; });
  await page.tap('#continue'); await inGame(page);
  await page.evaluate(() => { window.__lumen.game.stats.time = 800; window.__lumen.dev.relightAll(); });
  await until(page, () => !!window.__lumen.game.endSeq);
  await page.evaluate(() => { const g = window.__lumen.game; if (g.endSeq) g.endSeq.t = 1e9; });
  await until(page, () => !document.getElementById('ending').classList.contains('hidden'));
  await page.touchscreen.tap(160, 284); await settle(page);
  if (shots) await page.screenshot({ path: `${shots}/worldcode-ending-320x568.png` });
  const card = await page.evaluate(() => { const sh = document.querySelector('#ending .sheet'), c = sh.getBoundingClientRect(), b = document.querySelector('#ending-stats .code-copy');
    const q = b && b.getBoundingClientRect();
    return { open: !document.getElementById('ending').classList.contains('hidden'), text: document.getElementById('ending-stats').textContent, t: c.top, bt: c.bottom,
      scroll: sh.scrollHeight - sh.clientHeight, btn: q && { h: q.height, l: q.left, r: q.right }, rec: window.__lumen.game.records.cycles[3],
      wide: (() => { const t = b, was = t.textContent; t.textContent = 'WWWW-WWWW'; const r = Math.max(b.getBoundingClientRect().right, 320 + sh.scrollHeight - sh.clientHeight, 320 + b.scrollWidth - b.clientWidth); t.textContent = was; return r; })() }; }); // the widest code still fits
  check('S-108a world code: a cycle-3 Resonant finish records its seed; the ending card shows "World code" with the code as a copy button ≥ 44 px on screen (also for WWWW-WWWW), at 320×568 Large (no scroll)',
    card.open && card.rec && card.rec.seed === 123456789 && card.text.includes('World code' + want[0]) && card.wide <= 320 && card.btn && card.btn.h >= 44 && card.btn.l >= 0 && card.btn.r <= 320
    && card.t >= 0 && card.bt <= 568 && card.scroll <= 0, J({ card, want }));
  await page.tap('#ending-stats .code-copy'); await page.waitForTimeout(300);
  const copied = await page.evaluate(async () => { let clip = null; try { clip = await navigator.clipboard.readText(); } catch (e) { clip = 'err ' + e.message; }
    return { clip, sel: String(getSelection()), label: document.querySelector('#ending-stats .code-label').textContent, at: location.origin + location.pathname }; });
  check('S-108a / S-110b world code: tapping the code copies "Lumen Core world <code> <address>?w=<code>" (label "Copied") or selects the code',
    (copied.clip === `Lumen Core world ${want[0]} ${copied.at}?w=${want[0]}` && copied.label === 'Copied') || copied.sel === want[0], J({ copied, want }));
  if (copied.label === 'Copied') { // B-172: a second tap 1 s on keeps "Copied" its full 1.5 s (the first tap's timer doesn't cut it)
    await page.waitForTimeout(700); await page.tap('#ending-stats .code-copy'); await page.waitForTimeout(900);
    const again = await page.evaluate(() => document.querySelector('#ending-stats .code-label').textContent);
    await page.waitForTimeout(900); const after = await page.evaluate(() => document.querySelector('#ending-stats .code-label').textContent);
    check('B-172 world code: a second tap restarts "Copied" (still shown 0.9 s after it, 1.9 s after the first), then "World code"', again === 'Copied' && after === 'World code', J({ again, after }));
  }
  // The Cycles sheet: the title's cycle line.
  await page.evaluate(() => { dispatchEvent(new Event('pagehide')); }); await page.reload(); await titleUp(page);
  await page.tap('#cycle-line'); await until(page, () => !document.getElementById('cycles').classList.contains('hidden')); await settle(page);
  const rows = await page.evaluate(() => [...document.querySelectorAll('#cycles-body .cy-row')].map(li => ({ n: li.dataset.cycle, code: (li.querySelector('.cy-code') || {}).textContent || null })));
  const by = n => (rows.find(x => x.n === String(n)) || {}).code;
  check('S-108a world code: the Cycles sheet shows each row\'s code (cycles 1–3), none on cycle 0',
    by(3) === 'World code ' + want[0] && by(1) === 'World code ' + want[1] && by(2) === 'World code ' + want[2] && by(0) === null, J({ rows, want }));
  await ctx.close();
  await codeStart(browser, url, check, errors, shots);
  await playAgain(browser, url, check, errors, shots);
  await worldBest(browser, url, check, errors, shots);
}

/** S-108b: begin a New Cycle from a typed World code. */
async function codeStart(browser, url, check, errors, shots) {
  const { encode } = await import('../src/worldcode.js'), SEED = 987654321, LEAN = 'welling', code = encode(SEED, LEAN);
  const pg = await browser.newPage({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });
  pg.on('pageerror', e => errors.push('worldcode field: ' + e.message));
  await pg.goto(url); await titleUp(pg);
  await pg.evaluate(async () => {
    dispatchEvent(new Event('pagehide')); if (window.__lumen && window.__lumen.game) window.__lumen.game.demo = true;
    const { Game } = await import('/src/game.js'), au = new Proxy({}, { get: () => () => {} });
    const s = new Game({ seed: 4242, mode: 'surge', audio: au }).toSave(); s.ended = true; s.endedAt = 300; s.cycle = 2;
    localStorage.setItem('lumencore.save.v1', JSON.stringify(s)); localStorage.setItem('lumencore.settings.v1', JSON.stringify({ largeText: true, tutorialAsked: true }));
  });
  await pg.reload(); await titleUp(pg);
  await pg.tap('#new-cycle'); await pg.waitForTimeout(200);
  const st = () => pg.evaluate(() => ({ card: !document.getElementById('lean').classList.contains('hidden'), field: !document.getElementById('lean-code').classList.contains('hidden'),
    msg: document.getElementById('lean-code-msg').textContent, bad: document.getElementById('lean-code-msg').classList.contains('bad'), focus: document.activeElement && document.activeElement.id,
    title: !document.getElementById('title').classList.contains('hidden'), seed: window.__lumen.game ? window.__lumen.game.world.seed : null }));
  await pg.tap('#lean-code-open'); await pg.waitForTimeout(150);
  const opened = await st();
  const bad = code.slice(0, 8) + (code[8] === '0' ? '1' : '0'); // one character changed
  await pg.fill('#lean-code-in', bad); await pg.tap('#lean-code-go'); await pg.waitForTimeout(300);
  const refused = await st();
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(200);
  const esc = await st();
  await pg.tap('#lean-code-open'); await pg.waitForTimeout(150);
  await pg.type('#lean-code-in', code.replace('-', '').toLowerCase()); await pg.waitForTimeout(150);
  const fits = await pg.evaluate(() => { const sh = document.querySelector('#lean .sheet'), r = sh.getBoundingClientRect(), q = id => document.getElementById(id).getBoundingClientRect();
    return { t: r.top, b: r.bottom, l: r.left, rt: r.right, scroll: sh.scrollHeight - sh.clientHeight, go: q('lean-code-go').height, inp: q('lean-code-in').height, goR: q('lean-code-go').right }; });
  const good = await st();
  if (shots) await pg.screenshot({ path: `${shots}/worldcode-field-320x568.png` });
  await pg.tap('#lean-code-go'); await pg.waitForTimeout(600);
  const g = await pg.evaluate(async ([SEED, LEAN]) => {
    const L = window.__lumen.game, { Game } = await import('/src/game.js'), au = new Proxy({}, { get: () => () => {} });
    const d = new Game({ seed: SEED, mode: 'drift', audio: au, lean: LEAN });
    const same = L.world.cells.length === d.world.cells.length && L.world.cells.every((c, i) => c === d.world.cells[i]);
    L.stats.time = 800; window.__lumen.dev.relightAll();
    return { seed: L.world.seed, lean: L.lean, cycle: L.cycle, mode: L.mode, same, card: !document.getElementById('lean').classList.contains('hidden') };
  }, [SEED, LEAN]);
  await pg.waitForTimeout(300);
  const rec = await pg.evaluate(() => { const g = window.__lumen.game; if (g.endSeq) g.endSeq.t = 1e9; return null; });
  await pg.waitForTimeout(400);
  const row = await pg.evaluate(() => window.__lumen.game.records.cycles && window.__lumen.game.records.cycles[3]);
  const guide = await pg.evaluate(async () => { const { guideState, renderGuide } = await import('/src/guide.js'), box = document.createElement('div');
    renderGuide(box, guideState(window.__lumen.game), k => k, true); const c = box.querySelector('[data-card="wcode"]');
    return c && { cls: c.className, text: c.textContent, after: c.previousElementSibling === box.querySelector('[data-card="hall"]') }; });
  check('S-108b world code: the Guide\'s World code row sits under the Hallmark row, lit in cycle 3, and names the code\'s use',
    guide && !/locked/.test(guide.cls) && guide.after && /starts that world again, for you or a friend/.test(guide.text), J({ guide }));
  check('S-108b world code: the New Cycle card\'s "Have a world code?" opens a focused field; a one-character typo says "That code doesn\'t read" and never starts; Esc closes the field, not the card',
    opened.card && opened.field && opened.focus === 'lean-code-in' && refused.card && refused.field && refused.bad && /doesn.t read/.test(refused.msg) && refused.title
    && esc.card && !esc.field && esc.focus === 'lean-code-open', J({ opened, refused, esc }));
  check('S-108b world code: a typed code (lower case, no dash) reads "Cycle 3 from <code>: Welling"; Begin starts that seed and leaning (cells equal a direct new Game), Surge kept, cycle 3; field ≥ 44 px, card fits 320×568 Large',
    good.msg === `Cycle 3 from ${code}: Welling` && !good.bad && g.seed === SEED && g.lean === LEAN && g.same && g.cycle === 3 && g.mode === 'surge' && !g.card
    && fits.go >= 44 && fits.inp >= 44 && fits.t >= 0 && fits.b <= 568 && fits.l >= 0 && fits.rt <= 320 && fits.goR <= 320 && fits.scroll <= 0, J({ good, g, fits, code }));
  check('S-108b world code: a cycle begun from a code records that seed on its Ledger row (the code a friend compares)', row && row.seed === SEED && row.lean === LEAN, J({ row }));
  await pg.close();
}

/** S-109b: the Cycles sheet's code copies; "Play again" only when New Cycle is offered; it fills the New Cycle card's field. */
async function playAgain(browser, url, check, errors, shots) {
  const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errors.push('worldcode again: ' + e.message));
  await pg.goto(url); await titleUp(pg);
  const put = ended => pg.evaluate(async ended => {
    dispatchEvent(new Event('pagehide')); if (window.__lumen && window.__lumen.game) window.__lumen.game.demo = true;
    const { Game } = await import('/src/game.js'), au = new Proxy({}, { get: () => () => {} });
    const s = new Game({ seed: 4242, mode: 'surge', audio: au }).toSave(); s.cycle = 3; if (ended) { s.ended = true; s.endedAt = 300; }
    s.records = { best: 500, cycles: { 0: { time: 500, drift: 5, surge: 0, lean: null }, 1: { time: 900, drift: 3, surge: 2, lean: 'welling', seed: 987654321 },
      2: { time: 700, drift: 2, surge: 3, lean: null, seed: 77 }, 3: { time: 650, drift: 2, surge: 3, lean: null, seed: 77 } } };
    localStorage.setItem('lumencore.save.v1', JSON.stringify(s)); localStorage.setItem('lumencore.settings.v1', JSON.stringify({ largeText: true, tutorialAsked: true }));
  }, ended);
  const { encode } = await import('../src/worldcode.js'), code = encode(987654321, 'welling');
  await put(false); await pg.reload(); await titleUp(pg);
  await pg.tap('#cycle-line'); await until(pg, () => !document.getElementById('cycles').classList.contains('hidden')); await settle(pg);
  const mid = await pg.evaluate(() => ({ again: document.querySelectorAll('#cycles-body .cy-again').length, copies: document.querySelectorAll('#cycles-body .code-copy').length,
    newCycle: !document.getElementById('new-cycle').classList.contains('hidden') }));
  await pg.tap('#cycles-body li[data-cycle="1"] .code-copy'); await pg.waitForTimeout(300);
  const copied = await pg.evaluate(async () => { let clip = null; try { clip = await navigator.clipboard.readText(); } catch (e) { clip = 'err ' + e.message; }
    return { clip, sel: String(getSelection()), label: document.querySelector('#cycles-body li[data-cycle="1"] .code-label').textContent, open: !document.getElementById('cycles').classList.contains('hidden'),
      at: location.origin + location.pathname }; });
  const share = `Lumen Core world ${code} ${copied.at}?w=${code}`;
  check('S-109b / S-110b play again: mid-cycle the Cycles sheet has no "Play again" (New Cycle hidden); tapping a row\'s code copies the share text (label "Copied") or selects the code, the sheet stays open',
    mid.again === 0 && mid.copies === 3 && !mid.newCycle && copied.open && ((copied.clip === share && copied.label === 'Copied') || copied.sel === code), J({ mid, copied, code }));
  if (copied.label === 'Copied') { // B-174 (audit 384): a second row's tap must not strand the first row's "Copied" (one timer per label)
    await pg.tap('#cycles-body li[data-cycle="2"] .code-copy'); await pg.waitForTimeout(1700);
    const labels = await pg.evaluate(() => [1, 2].map(n => document.querySelector(`#cycles-body li[data-cycle="${n}"] .code-label`).textContent));
    check('B-174 world code: tapping a second row\'s code 0.3 s on, both labels read "World code" again 1.7 s later', labels.every(t => t === 'World code'), J({ labels }));
  }
  if (copied.clip === share) { // S-110b: the copied address opens as S-110a (mid-cycle: the world waits on the title)
    await pg.goto(share.split(' ').pop()); await pg.waitForTimeout(400);
    const land = await pg.evaluate(() => ({ line: document.getElementById('link-line').textContent, search: location.search }));
    check('S-110b share link: opening the copied address lands as S-110a: "World <code> waits: finish this world …", `w` dropped', land.line.includes(`World ${code} waits: finish this world`) && land.search === '', J({ land }));
  }
  await put(true); await pg.reload(); await titleUp(pg);
  await pg.tap('#cycle-line'); await until(pg, () => !document.getElementById('cycles').classList.contains('hidden')); await settle(pg);
  const btn = await pg.evaluate(() => { const b = document.querySelector('#cycles-body li[data-cycle="1"] .cy-again'), r = b && b.getBoundingClientRect(), sh = document.querySelector('#cycles .sheet').getBoundingClientRect();
    const at = n => !!document.querySelector(`#cycles-body li[data-cycle="${n}"] .cy-again`);
    return { n: document.querySelectorAll('#cycles-body .cy-again').length, on: [1, 2, 3].map(at), best: document.querySelector('#cycles-body li[data-cycle="3"] .cy-code').textContent.includes('· best'), h: r && r.height, l: r && r.left, rt: r && r.right, sl: sh.left, sr: sh.right }; });
  if (shots) await pg.screenshot({ path: `${shots}/worldcode-again-320x568.png` });
  const st = () => pg.evaluate(() => ({ sheet: !document.getElementById('cycles').classList.contains('hidden'), card: !document.getElementById('lean').classList.contains('hidden'),
    field: !document.getElementById('lean-code').classList.contains('hidden'), btns: !document.getElementById('lean-btns').classList.contains('hidden'), val: document.getElementById('lean-code-in').value,
    msg: document.getElementById('lean-code-msg').textContent, focus: document.activeElement && document.activeElement.id }));
  await pg.tap('#cycles-body li[data-cycle="1"] .cy-again'); await pg.waitForTimeout(250);
  const filled = await st();
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(200);
  const esc = await st();
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(200);
  check('S-109b / S-110b play again: on an ended save one "Play again" per world, on its best run (cycle 1 played once; 77 on cycle 3, "· best", not cycle 2), ≥ 44 px, inside the sheet; it closes the sheet and opens New Cycle with the field filled, "Cycle 4 from <code>: Welling", Begin focused; Esc returns to the leaning buttons, not the sheet',
    btn.n === 2 && J(btn.on) === J([true, false, true]) && btn.best && btn.h >= 44 && btn.l >= btn.sl && btn.rt <= btn.sr && !filled.sheet && filled.card && filled.field && !filled.btns && filled.val === code && filled.msg === `Cycle 4 from ${code}: Welling`
    && filled.focus === 'lean-code-go' && esc.card && !esc.field && esc.btns && !esc.sheet, J({ btn, filled, esc }));
  await pg.tap('#cycle-line'); await until(pg, () => !document.getElementById('cycles').classList.contains('hidden')); await settle(pg);
  await pg.tap('#cycles-body li[data-cycle="1"] .cy-again'); await pg.waitForTimeout(250);
  await pg.tap('#lean-code-go'); await pg.waitForTimeout(600);
  const g = await pg.evaluate(async () => {
    const L = window.__lumen.game, { Game } = await import('/src/game.js'), au = new Proxy({}, { get: () => () => {} }), d = new Game({ seed: 987654321, mode: 'drift', audio: au, lean: 'welling' });
    return { seed: L.world.seed, lean: L.lean, cycle: L.cycle, mode: L.mode, same: L.world.cells.length === d.world.cells.length && L.world.cells.every((c, i) => c === d.world.cells[i]),
      card: !document.getElementById('lean').classList.contains('hidden') };
  });
  check('S-109b play again: one tap on Begin starts that world (seed, Welling, cells equal a direct new Game), cycle 4, Surge kept', g.seed === 987654321 && g.lean === 'welling' && g.same && g.cycle === 4 && g.mode === 'surge' && !g.card, J({ g }));
  await ctx.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.SPIRE_SHOT });

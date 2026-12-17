// S-108a the World code (M37, D-446 / D-448): a New Cycle's seed + leaning as "XXXX-XXXX". smoke.cjs calls nodeChecks and
// browserChecks. Node: round trip on 1000 seeds × 6 leans; every one-character change → null; case / spaces / dash / I L O
// read; bad length, character, lean → null; a finished New Cycle records its seed (cycle 0, a 160 or grown world: none);
// cleanCycles keeps only a codable seed; a format-45 save (no seeds) upgrades and loads. Browser: a cycle-3 finish's
// ending card shows "World code XXXX-XXXX", the code a button that copies it (fits 320×568 Large, no scroll); the Cycles
// sheet shows the code on a row with a seed, none on cycle 0. Shot: worldcode-ending.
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
}

async function browserChecks(browser, url, check, errors, shots) {
  const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('worldcode: ' + e.message));
  await page.goto(url); await page.waitForTimeout(200);
  await page.evaluate(async () => {
    dispatchEvent(new Event('pagehide')); if (window.__lumen && window.__lumen.game) window.__lumen.game.demo = true;
    const { Game } = await import('/src/game.js'), au = new Proxy({}, { get: () => () => {} });
    const s = new Game({ seed: 123456789, mode: 'surge', audio: au, lean: 'resonant' }).toSave();
    s.cycle = 3; s.records = { best: 500, cycles: { 0: { time: 500, drift: 5, surge: 0, lean: null }, 1: { time: 900, drift: 3, surge: 2, lean: 'knotted', seed: 2024 },
      2: { time: 700, drift: 2, surge: 3, lean: 'resonant', hall: true, seed: 77 } } };
    s.settings = undefined; localStorage.setItem('lumencore.save.v1', JSON.stringify(s));
    localStorage.setItem('lumencore.settings.v1', JSON.stringify({ largeText: true, tutorialAsked: true }));
  });
  await page.reload(); await page.waitForTimeout(300);
  const want = await page.evaluate(async () => { const { encode } = await import('/src/worldcode.js'); return [encode(123456789, 'resonant'), encode(2024, 'knotted'), encode(77, 'resonant')]; });
  await page.tap('#continue'); await page.waitForTimeout(500);
  await page.evaluate(() => { window.__lumen.game.stats.time = 800; window.__lumen.dev.relightAll(); });
  await page.waitForTimeout(300);
  await page.evaluate(() => { const g = window.__lumen.game; if (g.endSeq) g.endSeq.t = 1e9; });
  await page.waitForTimeout(400);
  await page.touchscreen.tap(160, 284); await page.waitForTimeout(400);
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
    return { clip, sel: String(getSelection()), label: document.querySelector('#ending-stats .code-label').textContent }; });
  check('S-108a world code: tapping the code copies it (label "Copied") or selects it', (copied.clip === want[0] && copied.label === 'Copied') || copied.sel === want[0], J({ copied, want }));
  // The Cycles sheet: the title's cycle line.
  await page.evaluate(() => { dispatchEvent(new Event('pagehide')); }); await page.reload(); await page.waitForTimeout(300);
  await page.tap('#cycle-line'); await page.waitForTimeout(250);
  const rows = await page.evaluate(() => [...document.querySelectorAll('#cycles-body .cy-row')].map(li => ({ n: li.dataset.cycle, code: (li.querySelector('.cy-code') || {}).textContent || null })));
  const by = n => (rows.find(x => x.n === String(n)) || {}).code;
  check('S-108a world code: the Cycles sheet shows each row\'s code (cycles 1–3), none on cycle 0',
    by(3) === 'World code ' + want[0] && by(1) === 'World code ' + want[1] && by(2) === 'World code ' + want[2] && by(0) === null, J({ rows, want }));
  await ctx.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.SPIRE_SHOT });

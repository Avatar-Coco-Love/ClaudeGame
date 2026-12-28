// Build 386 (B-176, D-463): the hint slot's lines at portrait-phone widths. Above 380 px the hint was one line cut with "…",
// so at 390 px (the common phone) the goal line lost "relight them" and Surge's ▲ line lost "Glitches drop them too". Every
// hint string (the plain literals in main.js hint() and tutorial.js, plus the built lines) is set in the slot at 360–480 px,
// normal and Large text, touch: never ellipsized, at most 2 lines, and inside the Nexus the slot stays below Core Matrix.
// Fails on v1.34.326 (390 px: goal line cut). Audit 389 (B-177): all lines at 320 × 568 Large too; fails on v1.34.329
// (Surge's ▲ wall line took 3 lines and reached Core Matrix). smoke.cjs calls browserChecks. Usage: node tests/hintwrap.cjs   (HINTWRAP_SHOT=path.png)
const fs = require('fs');
const path = require('path');
const { newWorld } = require('./pinworld.cjs');
const J = JSON.stringify;
const SRC = path.resolve(__dirname, '../src');
const WIDTHS = [[360, 780], [390, 844], [412, 915], [430, 932], [480, 854]];

/** Plain-string literals of at least 25 characters in `src` between two markers (hint() / the lesson table). */
function literals(file, from, to) {
  const s = fs.readFileSync(path.join(SRC, file), 'utf8'), a = s.indexOf(from), b = s.indexOf(to, a);
  return [...s.slice(a, b).matchAll(/'([^'\n]{25,})'|"([^"\n]{25,})"/g)].map(m => m[1] || m[2]).filter(t => !/^[#.]/.test(t));
}

async function lines() {
  const { prismHint } = await import('../src/config.js');
  const { spireTipLine, goalText } = await import('../src/spirehint.js');
  const { FULL_LINE, HAUL_LINE, haulCraftLine } = await import('../src/haul.js'); // S-119a
  const { lumenText, researchLine, researchHomeLine } = await import('../src/lumenline.js'), far = { player: { x: 199 * 32, y: 0 }, nexus: { x: 0, y: 0 } }; // S-119b
  const { BEAM_NOTE } = await import('../src/beamnote.js'), { LOG } = await import('../src/log.js'), { nexusLine } = await import('../src/lumenline.js'); // Audit 430: the lines that live outside hint() too
  const far2 = [...Object.values(BEAM_NOTE).filter(Boolean), ...LOG.map(r => `The Nexus asks: ${r.glyph} ${r.name}, 107 cells NW`), nexusLine({ stats: { upgrades: 0, mined: 50 }, bank: { shard: 99 } }),
    'Geode: next ◆ in 40 s, by itself (⬢↑: pick up)', 'Geode: full. Mine the ◆ round it and it grows more (⬢↑: pick up)', 'Geode: no plain rock beside it to grow in (⬢↑: pick up)'];
  const main = literals('main.js', 'function hint()', '\n}\n');
  const tut = literals('tutorial.js', 'const LESSONS', 'export').map(t => '5 / 6 · ' + t);
  return [...new Set([...main, ...tut, ...far2, goalText(far), lumenText(far), ...[true, false].flatMap(t => [researchLine(t, 'E'), researchHomeLine(t, 'E')]), FULL_LINE, HAUL_LINE, haulCraftLine(true), haulCraftLine(false, 'E'), prismHint('drift'), prismHint('surge'), spireTipLine(),
    'This Spire needs 80 ▲ (79 fed): bring Prisms', 'Feeding the Spire: 79 / 80 ▲'])];
}

async function browserChecks(browser, url, check, errors, shot) {
  const all = await lines(), bad = [];
  check('hintwrap: the sweep has the long lines (goal line, Surge ▲ line, tutorial)', all.length >= 40 && all.some(t => t.startsWith('Knot: carve')) && all.some(t => t.endsWith('(you: 199)')), all.length);
  for (const large of [false, true]) for (const [w, h] of large ? [[320, 568], ...WIDTHS] : WIDTHS) { // S-112a: 320 × 568 Large too; Audit 389 (B-177): every line there
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    const pg = await ctx.newPage();
    pg.on('pageerror', e => errors.push('hintwrap: ' + e.message));
    await pg.goto(url); await pg.evaluate(l => localStorage.setItem('lumencore.settings.v1', JSON.stringify({ largeText: l, tutorialAsked: true })), large);
    await pg.reload(); await pg.waitForTimeout(200);
    await newWorld(pg, true); await pg.waitForTimeout(400);
    await pg.evaluate(() => { const g = window.__lumen.game; g.god = true; g.stats.mined = 50; g.player.x = g.nexus.x; g.player.y = g.nexus.y; });
    await pg.waitForTimeout(300);
    const out = await pg.evaluate(all => {
      const el = document.getElementById('hint'), mb = document.getElementById('matrix-btn'), res = [];
      for (const t of all) { // one synchronous pass: no frame runs updateHud in between
        el.textContent = t; el.classList.remove('hidden');
        const cs = getComputedStyle(el), lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2;
        const r = document.createRange(); r.selectNodeContents(el);
        const n = Math.round(r.getBoundingClientRect().height / lh), cut = el.scrollWidth > el.clientWidth + 1;
        const over = !mb.classList.contains('hidden') && el.getBoundingClientRect().top < mb.getBoundingClientRect().bottom - 0.5;
        if (cut || n > 2 || over) res.push({ t: t.slice(0, 30), cut, n, over });
      }
      return res;
    }, all);
    for (const o of out) bad.push({ w, large, ...o });
    if (shot && w === 390 && !large) { await pg.evaluate(t => { document.getElementById('hint').textContent = t; }, all.find(t => t.endsWith('(you: 199)'))); await pg.screenshot({ path: shot }); }
    await ctx.close();
  }
  check('B-176 / S-112a hint slot at 360–480 px (normal + Large, touch) and 320 × 568 Large (B-177): no line cut by "…", ≤ 2 lines, clear of Core Matrix', bad.length === 0, J(bad.slice(0, 8)));
}

module.exports = { browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ browserChecks, shot: process.env.HINTWRAP_SHOT });

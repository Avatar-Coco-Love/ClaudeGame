// Audit 150 (D-188): random New World seeds broke tests twice (B-101 Spire tests, B-103 `lens.cjs` rift site), so a
// rule broken twice gets a check. Every test clicks New World through `newWorld`, which pins the seed (B-012 / D-100's
// way: Math.random is fixed for the click only, so visual randomness stays free). A raw `#new-world` click needs a pin on
// that line or the 3 above (`Math.random = `), or an `any-seed:` note saying why the world does not matter.
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PIN_R = 0.42; // seed (0.42 * 2 ** 31) | 0: the Spire tests' world (`spire.cjs` foundChecks prove its gaps)

// S-104c: a clean profile's first New World shows the tutorial offer; Skip starts the world (call it while still pinned).
const skipOffer = page => page.evaluate(() => { const o = document.getElementById('tut-offer');
  if (o && !o.classList.contains('hidden')) document.getElementById('tut-offer-skip').click(); });

/** F-5: answers the game's own question if it is open: `pick` is a button's id ('cancel', 'replace', …). Returns its text, or ''. */
const answer = (page, pick) => page.evaluate(pick => { const o = document.getElementById('askbox');
  if (!o || o.classList.contains('hidden')) return '';
  const t = document.getElementById('askbox-title').textContent + ' ' + document.getElementById('askbox-text').textContent; o.querySelector(`[data-pick="${pick}"]`).click(); return t; }, pick);

/** S-123: closes the first-find card if one is open, as a player does (its first 0.6 s take no answer). Returns its kind, or ''. The world stands under it. */
const closeFind = page => page.evaluate(async () => { const o = document.getElementById('find');
  if (!o || o.classList.contains('hidden')) return '';
  const id = o.dataset.find; for (let t = performance.now(); !o.classList.contains('hidden') && performance.now() - t < 5000;) { document.getElementById('find-ok').click(); await new Promise(q => setTimeout(q, 30)); } return id; });
/** The same, waiting up to `ms` for kind `id`'s card. */
const findCard = (page, id, ms = 8000) => page.waitForFunction(id => { const o = document.getElementById('find'); return o && !o.classList.contains('hidden') && o.dataset.find === id; }, id, { timeout: ms }).then(() => closeFind(page), () => '');

/** A New World in the title's slot; one already there is replaced (`pick` answers otherwise). Returns the question asked, or ''. */
async function newWorld(page, tap = false, r = PIN_R, pick = 'replace') {
  await page.evaluate(r => { window.__rnd = Math.random; Math.random = () => r; }, r);
  try { await (tap ? page.tap('#new-world') : page.click('#new-world')); await skipOffer(page); return await answer(page, pick); }
  finally { await page.evaluate(() => { Math.random = window.__rnd; }); }
}

/** S-132: play → the title, as a player does: ≡, then Quit to title. */
async function quitToTitle(page) {
  await page.evaluate(() => document.getElementById('menu-btn').click());
  await page.waitForFunction(() => !document.getElementById('pause').classList.contains('hidden'), null, { timeout: 5000 });
  await page.evaluate(() => document.getElementById('pause-title').click());
  await page.waitForFunction(() => !document.getElementById('title').classList.contains('hidden'), null, { timeout: 5000 });
}

/** Raw New World clicks in tests/ and tools/ with no pin nearby and no `any-seed:` note. */
function unpinned(dirs = ['tests', 'tools']) {
  const hits = [];
  for (const d of dirs) for (const f of fs.readdirSync(path.join(ROOT, d)).filter(f => /\.(c|m)?js$/.test(f))) {
    const lines = fs.readFileSync(path.join(ROOT, d, f), 'utf8').split('\n');
    lines.forEach((l, i) => {
      if (!/['"]#?new-world['"]/.test(l) || l.includes('any-seed:')) return;
      if (lines.slice(Math.max(0, i - 3), i + 1).some(p => /Math\.random = /.test(p))) return;
      hits.push(`${d}/${f}:${i + 1}`);
    });
  }
  return hits;
}

function run() {
  const hits = unpinned();
  return [{ name: 'audit 150: every New World click in tests / tools pins its seed (B-101, B-103)', ok: hits.length === 0,
    detail: hits.slice(0, 12).join(', ') + (hits.length > 12 ? ` … ${hits.length} in all` : '') }];
}

module.exports = { answer, closeFind, findCard, run, unpinned, newWorld, quitToTitle, skipOffer, PIN_R };
if (require.main === module) {
  const res = run();
  for (const r of res) console.log(`${r.ok ? 'PASS' : 'FAIL'} ${r.name}${r.ok ? '' : ': ' + r.detail}`);
  process.exit(res.every(r => r.ok) ? 0 : 1);
}

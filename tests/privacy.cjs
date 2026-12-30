// S-96c Privacy checks (D-338; privacy.html, src/privacy.js). smoke.cjs calls nodeChecks + browserChecks. Grows in S-96e.
// Node: privacy.html exists, has no script, names every `lumencore.*` key src/ writes, and pages.yml publishes it;
// wipeAll removes only `lumencore.*` keys and `lumen-*` caches. Browser: Settings → About has a Privacy link to
// privacy.html in a new tab, and the page loads; Delete all game data (after its confirm) leaves no save, no draft and
// default settings, and the title offers no Continue; cancelling the confirm keeps everything; the About controls are
// ≥ 44 px and inside the sheet at 320×568 touch. PRIVACY_SHOT=file writes a 320×568 screenshot of the About row.
const fs = require('fs');
const path = require('path');
const { devices } = require('playwright');
const { newWorld, answer } = require('./pinworld.cjs');
const ROOT = path.resolve(__dirname, '..');

async function nodeChecks(check) {
  const html = fs.readFileSync(path.join(ROOT, 'privacy.html'), 'utf8');
  const keys = new Set();
  for (const f of fs.readdirSync(path.join(ROOT, 'src')).filter(f => f.endsWith('.js')))
    for (const m of fs.readFileSync(path.join(ROOT, 'src', f), 'utf8').matchAll(/'(lumencore\.[A-Za-z0-9_.]+)'/g)) keys.add(m[1]);
  const missing = [...keys].filter(k => !html.includes(k));
  check('S-96c privacy.html names every lumencore.* key src/ writes, and has no script',
    keys.size >= 4 && missing.length === 0 && !/<script/i.test(html), JSON.stringify({ keys: [...keys], missing }));
  check('S-96c privacy.html says: no ads, no accounts, GitHub issues are public, how to delete, children, contact, a date',
    /no ads/i.test(html) && /no accounts/i.test(html) && /issues are public/i.test(html) && /Delete all game data/.test(html) &&
    /Children/.test(html) && /Contact/.test(html) && /datetime="\d{4}-\d{2}-\d{2}"/.test(html));
  const yml = fs.readFileSync(path.join(ROOT, '.github/workflows/pages.yml'), 'utf8');
  check('S-96c pages.yml copies privacy.html into the site', /cp -r[^\n]*\bprivacy\.html\b/.test(yml));

  const { wipeAll } = await import('../src/privacy.js');
  const m = new Map([['lumencore.save.v1', '{}'], ['lumencore.settings.v1', '{}'], ['lumencore.feedbackDraft', '{}'], ['other.app', '1']]);
  const storage = { get length() { return m.size; }, key: i => [...m.keys()][i] ?? null, removeItem: k => m.delete(k) };
  const cs = new Set(['lumen-1.21.215', 'lumen-dev', 'someone-else']);
  const cacheApi = { keys: async () => [...cs], delete: async k => cs.delete(k) };
  const gone = await wipeAll(storage, cacheApi);
  check('S-96c wipeAll removes every lumencore.* key and lumen-* cache, nothing else',
    gone.length === 3 && [...m.keys()].join() === 'other.app' && [...cs].join() === 'someone-else', JSON.stringify({ left: [...m.keys()], cs: [...cs] }));
}

const keysNow = pg => pg.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('lumencore.')).sort());

async function browserChecks(browser, url, check, errors, shot) {
  const pg = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  pg.on('pageerror', e => errors.push('privacy: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(300);
  await pg.click('#settings-btn'); await pg.waitForTimeout(100);
  const link = await pg.evaluate(() => { const a = document.getElementById('privacy-open'); return a && { href: a.getAttribute('href'), target: a.target, rel: a.rel, shown: !!a.offsetParent }; });
  check('S-96c Settings → About: a Privacy link to privacy.html in a new tab', link && link.href === 'privacy.html' && link.target === '_blank' && /noopener/.test(link.rel) && link.shown, JSON.stringify(link));
  const pp = await browser.newPage();
  const res = await pp.goto(new URL('privacy.html', url).href);
  const h1 = await pp.textContent('h1').catch(() => '');
  check('S-96c privacy.html is served and titled', res && res.status() === 200 && /Privacy/.test(h1), String(res && res.status()));
  await pp.close();

  // A world, a non-default setting and a feedback draft; then Delete all game data.
  await pg.click('#settings-close'); await newWorld(pg); await pg.waitForTimeout(600);
  await pg.evaluate(() => {
    dispatchEvent(new Event('pagehide'));
    const s = JSON.parse(localStorage.getItem('lumencore.settings.v1') || '{}'); s.largeText = true;
    localStorage.setItem('lumencore.settings.v1', JSON.stringify(s));
    localStorage.setItem('lumencore.feedbackDraft', JSON.stringify({ kind: 'Idea', text: 'keep me?' }));
  });
  await pg.reload(); await pg.waitForTimeout(300);
  const before = await keysNow(pg), cont = await pg.evaluate(() => !document.getElementById('continue').classList.contains('hidden'));
  check('S-96c set-up: a save, settings and a draft are stored, the title offers Continue',
    before.includes('lumencore.save.v1') && before.includes('lumencore.feedbackDraft') && cont, JSON.stringify(before));
  await pg.click('#settings-btn'); await pg.waitForTimeout(100);
  await pg.click('#data-delete'); await answer(pg, 'cancel'); await pg.waitForTimeout(200);
  check('S-96c cancelling the confirm keeps everything', JSON.stringify(await keysNow(pg)) === JSON.stringify(before));
  await pg.evaluate(() => { for (const n of [2, 3]) localStorage.setItem('lumencore.save.slot' + n, localStorage.getItem('lumencore.save.v1')); }); // F-4: every slot goes
  await pg.click('#data-delete'); let ask = '';
  await Promise.all([pg.waitForEvent('load', { timeout: 5000 }).catch(() => {}), answer(pg, 'delete').then(t => { ask = t; })]);
  await pg.waitForTimeout(400);
  const after = await pg.evaluate(() => ({ keys: Object.keys(localStorage).filter(k => k.startsWith('lumencore.')),
    large: document.documentElement.classList.contains('text-large'), cont: !document.getElementById('continue').classList.contains('hidden') }));
  check('S-96c Delete all game data: the confirm names world, settings and drafts; after the reload no save in any slot, no draft, default settings, no Continue',
    /worlds in all three slots, your settings, the Log and drafts/.test(ask) && !after.keys.some(k => k.startsWith('lumencore.save')) && !after.keys.includes('lumencore.feedbackDraft') && !after.large && !after.cont,
    JSON.stringify({ ask, ...after }));
  await pg.close();

  // 320×568 touch: Version history, Feedback, Privacy and Delete all ≥ 44 px and inside the sheet.
  const { userAgent, isMobile, hasTouch } = devices['iPhone SE'];
  for (const [w, h] of [[320, 568], [568, 320]]) {
    const ctx = await browser.newContext({ isMobile, hasTouch, userAgent, deviceScaleFactor: 2, viewport: { width: w, height: h } });
    const tp = await ctx.newPage();
    tp.on('pageerror', e => errors.push('privacy touch: ' + e.message));
    await tp.goto(url); await tp.waitForTimeout(300);
    await tp.tap('#settings-btn'); await tp.waitForTimeout(150);
    const about = await tp.evaluate(() => {
      const sh = document.querySelector('#settings .sheet'), r = sh.getBoundingClientRect();
      return [...document.querySelectorAll('.about-btns > *, #data-delete')].map(b => { b.scrollIntoView({ block: 'nearest' }); const q = b.getBoundingClientRect();
        return { id: b.id, h: Math.round(q.height), inside: q.left >= r.left - .5 && q.right <= r.right + .5 && q.top >= r.top - .5 && q.bottom <= r.bottom + .5 }; });
    });
    check(`S-96c About at ${w}×${h} touch: four controls ≥ 44 px and inside the sheet`, about.length === 4 && about.every(b => b.h >= 44 && b.inside), JSON.stringify(about));
    if (shot && w === 320) await tp.screenshot({ path: shot });
    await ctx.close();
  }
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.PRIVACY_SHOT });

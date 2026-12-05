// S-96a Version History checks (D-326, history.js / historyparts.js). smoke.cjs calls nodeChecks + browserChecks.
// Node: parseChangelog(05) has every entry, top = VERSION, no empty entry; HISTORY_PARTS = docs/archive's changelog
// parts newest first, each parses; every minor in 05 has a milestone name; settings keep a valid seenVersion only.
// Browser: Settings → About → Version history shows VERSION first; with seenVersion older the newer entries carry
// "New" and closing sets it to VERSION; a first run sets it silently; "Older versions" adds entries; ✕ / Esc close
// (Settings stays open); offline with nothing cached says so; at 320×568 touch every Settings row is reachable and the
// buttons are ≥ 44 px. HISTORY_SHOT=file writes a 320×568 screenshot.
const fs = require('fs');
const path = require('path');
const { devices } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const SETTINGS = 'lumencore.settings.v1';

async function nodeChecks(check) {
  const { parseChangelog, cmpVersion, minorOf } = await import('../src/history.js');
  const { HISTORY_PARTS, MINOR_NAMES } = await import('../src/historyparts.js');
  const { VERSION } = await import('../src/config.js');
  const text = fs.readFileSync(path.join(ROOT, 'docs/05-Changelog.md'), 'utf8');
  const es = parseChangelog(text), heads = (text.match(/^## v/gm) || []).length;
  check('S-96a parseChangelog(05): one entry per "## v", top = VERSION, every entry has lines, no ** or backticks',
    es.length === heads && es[0] && es[0].version === VERSION && es.every(e => e.lines.length && e.lines.every(l => l && !/\*\*|`/.test(l))),
    JSON.stringify({ n: es.length, heads, top: es[0] && es[0].version }));
  check('S-96a parseChangelog: a wrapped bullet joins with a space; newest first',
    es[0].lines.every(l => !l.includes('\n')) && es.every((e, i) => i === 0 || cmpVersion(es[i - 1].version, e.version) > 0));
  const files = fs.readdirSync(path.join(ROOT, 'docs/archive')).filter(f => /^changelog-.*\.md$/.test(f));
  const first = f => /^changelog-v(\d+\.\d+\.\d+)/.exec(f)[1];
  const want = files.slice().sort((a, b) => cmpVersion(first(b), first(a)));
  check('S-96a HISTORY_PARTS = the docs/archive/changelog-*.md files, newest first', JSON.stringify(HISTORY_PARTS) === JSON.stringify(want),
    JSON.stringify({ missing: want.filter(f => !HISTORY_PARTS.includes(f)), extra: HISTORY_PARTS.filter(f => !want.includes(f)) }));
  const bad = HISTORY_PARTS.filter(f => !parseChangelog(fs.readFileSync(path.join(ROOT, 'docs/archive', f), 'utf8')).length);
  check('S-96a every archived part parses to entries', bad.length === 0, bad.join());
  // Build 276: nothing lost between 05 and the parts: from v1.0.0 on, the patch counts PRs (D-105), so 05 + every part
  // read newest first has each patch once, no gap; each part's name is its own oldest-newest range.
  const all = [...es]; let named = [];
  for (const f of HISTORY_PARTS) {
    const pe = parseChangelog(fs.readFileSync(path.join(ROOT, 'docs/archive', f), 'utf8')); all.push(...pe);
    if (pe.length && f !== `changelog-v${pe[pe.length - 1].version}-v${pe[0].version}.md`) named.push(f);
  }
  const post = all.filter(e => !e.version.startsWith('0.')).map(e => +e.version.split('.')[2]);
  const gaps = post.filter((p, i) => i && post[i - 1] !== p + 1);
  check('S-96a 05 + archived parts list every version from v1.0.0 once, no gap; each part is named for its range',
    gaps.length === 0 && post[post.length - 1] === 0 && named.length === 0, JSON.stringify({ gaps: gaps.slice(0, 5), named }));
  const unnamed = [...new Set(es.map(e => minorOf(e.version)))].filter(m => !MINOR_NAMES[m]);
  check('S-96a every minor in 05 has a milestone name (historyparts.js)', unnamed.length === 0, unnamed.join());
  // Audit 304 (B-154, D-368): v1.22 was named for M27 while M28 shipped it (D-357: a minor follows ship order). Each
  // minor in 05 names a milestone whose roadmap heading (docs/04-Roadmap*.md) is marked ✅.
  const rmHeads = fs.readdirSync(path.join(ROOT, 'docs')).filter(f => /^04-Roadmap/.test(f))
    .flatMap(f => fs.readFileSync(path.join(ROOT, 'docs', f), 'utf8').split('\n').filter(l => l.startsWith('## ')));
  const unshipped = [...new Set(es.map(e => minorOf(e.version)))].filter(m => MINOR_NAMES[m]).filter(m => {
    const n = MINOR_NAMES[m].split(' ')[0];
    return !rmHeads.some(l => l.includes('✅') && new RegExp(`(^## |✅ )${n}\\b`).test(l));
  });
  check('S-96a each minor in 05 is named for a milestone the roadmap marks ✅ (D-357 ship order)', unshipped.length === 0,
    unshipped.map(m => m + ' ' + MINOR_NAMES[m]).join());
  check('S-96a pages.yml copies the changelog and its archive into the site',
    /cp docs\/05-Changelog\.md _site\/docs\//.test(fs.readFileSync(path.join(ROOT, '.github/workflows/pages.yml'), 'utf8'))
      && /cp docs\/archive\/changelog-\*\.md _site\/docs\/archive\//.test(fs.readFileSync(path.join(ROOT, '.github/workflows/pages.yml'), 'utf8')));
}

const read = pg => pg.evaluate(() => {
  const h = document.getElementById('history'), es = [...h.querySelectorAll('.h-entry')];
  return { open: !h.classList.contains('hidden'), settingsOpen: !document.getElementById('settings').classList.contains('hidden'),
    now: document.getElementById('history-now').textContent, n: es.length, first: es[0] && es[0].dataset.version,
    fresh: es.filter(e => e.classList.contains('new')).map(e => e.dataset.version), tags: h.querySelectorAll('.h-new').length,
    minor: (h.querySelector('h3') || {}).textContent, more: !document.getElementById('history-more').classList.contains('hidden'),
    note: document.getElementById('history-note').textContent, focus: document.activeElement && document.activeElement.id,
    seen: JSON.parse(localStorage.getItem('lumencore.settings.v1') || '{}').seenVersion };
});

async function browserChecks(browser, url, check, errors, shot) {
  const { VERSION } = await import('../src/config.js');
  const pg = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  pg.on('pageerror', e => errors.push('history: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.clear(); } catch {} });
  await pg.reload(); await pg.waitForTimeout(200);
  const first = await pg.evaluate(() => JSON.parse(localStorage.getItem('lumencore.settings.v1') || '{}').seenVersion);
  check('S-96a a first run sets seenVersion to VERSION silently', first === VERSION, String(first));
  await pg.click('#settings-btn'); await pg.waitForTimeout(100);
  const about = await pg.evaluate(() => { const b = document.getElementById('history-open'); return { btn: !!b && !!b.offsetParent, v: (document.getElementById('about-version') || {}).textContent }; });
  check('S-96a Settings has an About row: VERSION and a Version history button', about.btn && about.v === 'v' + VERSION, JSON.stringify(about));
  if (!about.btn) { await pg.close(); return; }
  await pg.click('#history-open'); await pg.waitForSelector('#history .h-entry', { timeout: 3000 }).catch(() => {});
  const a = await read(pg);
  check('S-96a Version history: "You\'re on v{VERSION}", VERSION first under its milestone, nothing New for a first run, focus on ✕',
    a.open && a.now === "You're on v" + VERSION && a.first === VERSION && a.fresh.length === 0 && a.tags === 0 && /^v\d+\.\d+ · M\d+ .+ done$/.test(a.minor) && a.focus === 'history-close', JSON.stringify(a));
  const n0 = a.n;
  await pg.click('#history-more'); await pg.waitForTimeout(800);
  const b = await read(pg);
  // S-98b (D-351): one tap adds ≥ 20 entries (a part holds 5–10: the old code added one part); a second continues, no repeats
  await pg.click('#history-more'); await pg.waitForTimeout(800);
  const b2 = await read(pg), vs = await pg.evaluate(() => [...document.querySelectorAll('#history .h-entry')].map(e => e.dataset.version));
  check('S-96a / S-98b "Older versions" adds ≥ 20 entries a tap (or reaches the last part); a second tap continues, no version twice',
    (b.n - n0 >= 20 || !b.more) && (b2.n - b.n >= 20 || !b2.more) && b2.n > b.n && new Set(vs).size === vs.length, JSON.stringify({ n0, n: b.n, n2: b2.n, more: b2.more, dup: vs.length - new Set(vs).size }));
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(100);
  const c = await read(pg);
  check('S-96a Esc closes Version history only (Settings stays), focus returns to its button', !c.open && c.settingsOpen && c.focus === 'history-open', JSON.stringify(c));
  // An older seenVersion: the entries above it are New until the panel closes.
  const es = await pg.evaluate(async () => (await import('./src/history.js')).parseChangelog(await (await fetch('docs/05-Changelog.md')).text()).map(e => e.version));
  const older = es[3];
  await pg.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify({ seenVersion: v })), [SETTINGS, older]);
  await pg.reload(); await pg.waitForTimeout(200);
  await pg.click('#settings-btn'); await pg.waitForTimeout(100);
  await pg.click('#history-open'); await pg.waitForSelector('#history .h-entry', { timeout: 3000 }).catch(() => {});
  const d = await read(pg);
  check('S-96a seenVersion older: the entries newer than it carry "New" (cyan bar + tag), the rest do not',
    d.fresh.join() === es.slice(0, 3).join() && d.tags === 3 && d.seen === older, JSON.stringify(d));
  await pg.click('#history-close'); await pg.waitForTimeout(100);
  const e = await read(pg);
  check('S-96a ✕ closes and sets seenVersion to VERSION', !e.open && e.settingsOpen && e.seen === VERSION, JSON.stringify(e));
  await pg.close();
  // Offline, nothing cached (no service worker): one line, no crash.
  const oc = await browser.newContext({ serviceWorkers: 'block' }), op = await oc.newPage();
  op.on('pageerror', e => errors.push('history offline: ' + e.message));
  await op.route('**/docs/**', r => r.abort());
  await op.goto(url); await op.waitForTimeout(200);
  await op.click('#settings-btn'); await op.waitForTimeout(100);
  await op.click('#history-open'); await op.waitForTimeout(300);
  const f = await read(op);
  check('S-96a offline with nothing cached: "Version history needs a connection once."', f.open && f.n === 0 && f.note === 'Version history needs a connection once.', JSON.stringify(f));
  await oc.close();

  // B-146: a fetch still in flight when the panel closes and reopens must not land in the new fill (slow connection).
  const sc = await browser.newContext({ serviceWorkers: 'block' }), sp = await sc.newPage();
  sp.on('pageerror', e => errors.push('history slow: ' + e.message));
  let slowMain = false;
  await sp.route('**/docs/**', async r => { const arch = /archive/.test(r.request().url()); if (arch || slowMain) await new Promise(f => setTimeout(f, 700)); r.continue(); });
  await sp.goto(url); await sp.waitForTimeout(200);
  await sp.click('#settings-btn'); await sp.waitForTimeout(100);
  await sp.click('#history-open'); await sp.waitForSelector('#history .h-entry', { timeout: 3000 }).catch(() => {});
  const n1 = (await read(sp)).n;
  await sp.click('#history-more'); await sp.waitForTimeout(50);            // an older part starts loading (700 ms)
  await sp.keyboard.press('Escape'); await sp.waitForTimeout(50);
  await sp.click('#history-open'); await sp.waitForTimeout(1200);           // reopened: a fresh fill; the old part lands meanwhile
  const s1 = await read(sp);
  slowMain = true;                                                           // close and reopen while the main file is still loading
  await sp.keyboard.press('Escape'); await sp.waitForTimeout(50);
  await sp.click('#history-open'); await sp.waitForTimeout(50);
  await sp.keyboard.press('Escape'); await sp.waitForTimeout(50);
  await sp.click('#history-open'); await sp.waitForTimeout(1800);
  const s2 = await read(sp);
  check('B-146 Version history: a part or fill still loading when the panel reopens is dropped (no stray or doubled entries)',
    s1.n === n1 && s1.first === VERSION && s1.more && s2.n === n1 && s2.first === VERSION, JSON.stringify({ n1, s1: [s1.n, s1.first, s1.more], s2: [s2.n, s2.first] }));
  await sc.close();

  // 320×568 touch: every Settings row reachable by scrolling, About's button ≥ 44 px, the panel's ✕ ≥ 44 px.
  const { userAgent, isMobile, hasTouch } = devices['iPhone SE'];
  const ctx = await browser.newContext({ isMobile, hasTouch, userAgent, deviceScaleFactor: 2, viewport: { width: 320, height: 568 } });
  const tp = await ctx.newPage();
  tp.on('pageerror', e => errors.push('history touch: ' + e.message));
  await tp.goto(url); await tp.waitForTimeout(300);
  await tp.tap('#settings-btn'); await tp.waitForTimeout(150);
  const reach = await tp.evaluate(() => {
    const sh = document.querySelector('#settings .sheet'), rows = [...sh.querySelectorAll(':scope > .set-row')].filter(e => e.getClientRects().length);
    const bad = rows.filter(r => { r.scrollIntoView({ block: 'nearest' }); const a = r.getBoundingClientRect(), s = sh.getBoundingClientRect(); return a.top < s.top - 0.5 || a.bottom > s.bottom + 0.5; });
    const btn = document.getElementById('history-open').getBoundingClientRect();
    return { rows: rows.length, about: rows.some(r => r.id === 'about-row'), bad: bad.map(r => r.textContent.slice(0, 12)), btnH: Math.round(btn.height), sheetBottom: Math.round(sh.getBoundingClientRect().bottom) };
  });
  check('S-96a 320×568 touch: every Settings row reachable (the sheet scrolls), Version history ≥ 44 px',
    reach.rows >= 10 && reach.about && reach.bad.length === 0 && reach.btnH >= 44 && reach.sheetBottom <= 568, JSON.stringify(reach));
  await tp.tap('#history-open'); await tp.waitForSelector('#history .h-entry', { timeout: 3000 }).catch(() => {});
  const g = await tp.evaluate(() => { const x = document.getElementById('history-close').getBoundingClientRect(), s = document.querySelector('#history .sheet');
    return { x: Math.round(x.width), over: s.scrollWidth > s.clientWidth + 1, n: s.querySelectorAll('.h-entry').length }; });
  check('S-96a 320×568 touch: the panel fits the width, ✕ ≥ 44 px', g.x >= 44 && !g.over && g.n > 0, JSON.stringify(g));
  if (shot) await tp.screenshot({ path: shot });
  await ctx.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.HISTORY_SHOT });

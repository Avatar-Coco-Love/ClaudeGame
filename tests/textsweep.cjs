// S-106a (M35, D-427): the Large-text sweep. At 320×568, touch, Large text, every overlay a player can reach is opened
// (one line each in OVERLAYS: a new sheet is one line) and measured: no sideways scroll on the page or in a sheet, no element out past
// the screen's sides (unless inside a sideways scroller), no text clipped by overflow: hidden (unless it ellipsizes),
// every button / tappable ≥ 44 px tall (or its label / switch row is: a tall row of buttons isn't, B-179), and the overlay's close control on screen. KNOWN lists findings
// still open (each with a B-xxx): it may only shrink. smoke.cjs calls browserChecks.
const J = JSON.stringify;
const SETTINGS = 'lumencore.settings.v1', SAVE = 'lumencore.save.v1';
const KNOWN = []; // `${overlay}: ${kind} ${selector}` entries left open, with their B-xxx in a comment

// An ended cycle-3 save with records, so Continue, the cycle line, New Cycle and the Ending summary all show.
async function plant(pg) {
  await pg.evaluate(async ([SAVE, SETTINGS]) => {
    dispatchEvent(new Event('pagehide')); if (window.__lumen && window.__lumen.game) window.__lumen.game.demo = true;
    const { Game } = await import('/src/game.js'), au = new Proxy({}, { get: () => () => {} });
    const s = new Game({ seed: 4242, mode: 'drift', audio: au, size: 160, lean: 'welling' }).toSave(); s.ended = true; s.endedAt = 300; s.cycle = 3;
    s.records = { best: 500, cycles: { 0: { time: 500, drift: 5, surge: 0, lean: null }, 1: { time: 900, drift: 3, surge: 2, lean: 'knotted', hall: true, seed: 2 ** 31 - 1 },
      2: { time: 700, drift: 2, surge: 3, lean: 'welling', seed: 4242 }, 3: { time: 300, drift: 4, surge: 1, lean: 'welling', seed: 4242 } } }; // S-108a: World codes on the Ledger and the Ending
    s.records.cycles[4] = { time: 400, drift: 3, surge: 2, lean: 'welling', seed: 4242 }; s.cycle = 4; // S-109a: one code played 3 times ("This world", "run k of 3 · best")
    localStorage.setItem(SAVE, JSON.stringify(s)); localStorage.setItem(SETTINGS, JSON.stringify({ largeText: true, tutorialAsked: true }));
  }, [SAVE, SETTINGS]);
  await pg.reload(); await pg.waitForTimeout(300);
}
const inGame = async pg => { await pg.tap('#continue'); await pg.waitForTimeout(400); };
const atNexus = async pg => { await inGame(pg); await pg.evaluate(() => { const g = window.__lumen.game, p = g.player; p.x = g.nexus.x; p.y = g.nexus.y + 30; }); await pg.waitForTimeout(250); };
const tab = t => async pg => { await atNexus(pg); await pg.tap('#matrix-btn'); await pg.waitForTimeout(200); await pg.tap(`#matrix .tabs [data-tab="${t}"]`); await pg.waitForTimeout(200); };

// [name, root selector, open(pg) from a fresh title screen, close selector]
const OVERLAYS = [
  ['title', '#title', async () => {}, null],
  ['title link', '#title', async pg => { await pg.evaluate(() => { localStorage.setItem('lumencore.settings.v1', JSON.stringify({ largeText: true, tutorialAsked: true, linkCode: '008F-1SPB' })); const s = JSON.parse(localStorage.getItem('lumencore.save.v1')); s.ended = false; localStorage.setItem('lumencore.save.v1', JSON.stringify(s)); }); await pg.reload(); await pg.waitForTimeout(300); if (await pg.$('#link-line.hidden')) throw new Error('no waiting line'); }, null], // S-110a: the waiting line, measured
  ['settings', '#settings', async pg => pg.tap('#settings-btn'), '#settings-close'],
  ['guide', '#guide', async pg => pg.tap('#guide-btn'), '#guide-close'],
  ['log', '#log', async pg => { await pg.evaluate(async () => { const { LOG } = await import('/src/log.js'); localStorage.setItem('lumencore.log.v1', JSON.stringify({ met: Object.fromEntries(LOG.map(r => [r.id, 1])), done: { spire: 5, anomaly: 128 } })); }); await pg.reload(); await pg.waitForTimeout(250); await pg.tap('#guide-btn'); await pg.waitForTimeout(150); await pg.tap('#guide [data-open="log"]'); }, '#log-close'], // S-115a: every rule showing
  ['history', '#history', async pg => { await pg.tap('#settings-btn'); await pg.waitForTimeout(150); await pg.tap('#history-open'); }, '#history-close'],
  ['feedback', '#feedback', async pg => { await pg.tap('#settings-btn'); await pg.waitForTimeout(150); await pg.tap('#feedback-open'); }, '#feedback-close'],
  ['cycles', '#cycles', async pg => pg.tap('#cycle-line'), '#cycles-close'],
  ['chooser', '#lean', async pg => pg.tap('#new-cycle'), null],
  ['play again', '#lean', async pg => { await pg.tap('#cycle-line'); await pg.waitForTimeout(250); await pg.tap('#cycles-body .cy-again'); }, '#lean-close'], // S-109b: the Ledger's Play again, the field filled
  ['chooser code', '#lean', async pg => { await pg.tap('#new-cycle'); await pg.waitForTimeout(150); await pg.tap('#lean-code-open'); await pg.waitForTimeout(100); await pg.fill('#lean-code-in', 'WWWW-WWWW'); }, '#lean-close'], // S-108b: the field, a code that doesn't read
  ['map', '#mapview', async pg => { await inGame(pg); await pg.evaluate(async () => { const { allKinds } = await import('/src/maplegend.js'), L = window.__lumen; L.mapView.show(); L.mapView.buildLegend(allKinds()); }); }, null],
  ...['core', 'nexus', 'research', 'craft'].map(t => [`matrix ${t}`, '#matrix', tab(t), '#matrix-close']),
  ['matrix prism wall', '#matrix', async pg => { await atNexus(pg); await pg.evaluate(() => { const g = window.__lumen.game; for (const k in g.upgrades) g.upgrades[k] = 2; Object.assign(g.bank, { shard: 40, prism: 0 }); }); await pg.tap('#matrix-btn'); await pg.waitForTimeout(200); if (!(await pg.$('#upgrade-list .prism-wall'))) throw new Error('no ▲ wall line'); }, '#matrix-close'], // S-110c: the line, measured
  ['matrix refract', '#matrix', async pg => { await atNexus(pg); await pg.evaluate(() => { const g = window.__lumen.game; for (const k in g.upgrades) g.upgrades[k] = 2; Object.assign(g.bank, { shard: 200, prism: 0 }); }); await pg.tap('#matrix-btn'); await pg.waitForTimeout(200); if (!(await pg.$('#upgrade-list .buy.refract'))) throw new Error('no refract price'); }, '#matrix-close'], // S-113a: the "or n ◆" price, measured
  ['tutorial done', '#tut-done', async pg => { await inGame(pg); await pg.evaluate(() => document.getElementById('tut-done').classList.remove('hidden')); }, '#tut-done-title'], // S-111a: the finish card's lead
  ['place ring', '#place-menu', async pg => { await inGame(pg); await pg.evaluate(() => { const L = window.__lumen; Object.assign(L.game.craft, { beacon: 1, relay: 1, sink: 1, ward: 1, decoy: 1, geode: 1 }); }); await pg.waitForTimeout(200);
    await pg.evaluate(() => document.getElementById('beacon-btn').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 }))); await pg.waitForTimeout(400); }, '#place-ring button'], // S-114b
  ['pause', '#pause', async pg => { await inGame(pg); await pg.keyboard.press('Escape'); }, '#pause-resume'], // S-114a
  ['first find', '#find', async pg => { await inGame(pg); await pg.evaluate(() => window.__lumen.findCard.show('spire', 'drift', 0, () => {})); }, '#find-ok'], // S-123
  ['ending', '#ending', async pg => { await atNexus(pg); await pg.tap('#matrix-btn'); await pg.waitForTimeout(200); await pg.tap('#ending-open'); }, null],
];

// The measures, inside the page. root: the overlay's selector.
function measure([root, close]) {
  const R = document.querySelector(root), W = innerWidth, H = innerHeight, out = [];
  if (!R || !R.getClientRects().length || getComputedStyle(R).visibility === 'hidden') return { shown: false, out };
  const vis = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none';
  const sel = e => e.id ? '#' + e.id : e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/)[0] : '') + (e.dataset.tab ? `[${e.dataset.tab}]` : '');
  // A sideways scroller by intent scrolls x only (a sheet that scrolls y computes overflow-x auto too: not one).
  const sideways = a => { const c = getComputedStyle(a); return /auto|scroll/.test(c.overflowX) && !/auto|scroll/.test(c.overflowY); };
  const scrollsX = e => { for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) if (sideways(a)) return true; return false; };
  const se = document.scrollingElement;
  if (se.scrollWidth > W + 1) out.push(`page-scroll ${se.scrollWidth}`);
  for (const e of [R, ...R.querySelectorAll('*')]) {
    if (!vis(e) || e.tagName === 'CANVAS' || e.closest('svg') && e.tagName !== 'svg') continue;
    const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    if (r.width && (r.right > W + 1 || r.left < -1) && !scrollsX(e)) out.push(`offside ${sel(e)} ${Math.round(r.left)}–${Math.round(r.right)}`);
    if (/auto|scroll/.test(cs.overflowY) && !sideways(e) && e.scrollWidth > e.clientWidth + 1) out.push(`xscroll ${sel(e)} ${e.scrollWidth}>${e.clientWidth}`);
    const hasText = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (hasText && /hidden|clip/.test(cs.overflowX + cs.overflowY) && cs.textOverflow !== 'ellipsis'
      && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1)) out.push(`clipped ${sel(e)} ${e.scrollWidth}×${e.scrollHeight}>${e.clientWidth}×${e.clientHeight}`);
    if (e.matches('button, [role=button], [role=tab], a[href], input, select, summary') && !e.disabled) {
      const row = e.parentElement.getBoundingClientRect();
      if (r.height < 44 && !(row.height >= 44 && e.parentElement.matches('label, [role=switch]'))) /* B-179: only a label row is the target */ out.push(`small ${sel(e)} ${Math.round(r.width)}×${Math.round(r.height)}`);
    }
  }
  if (close) { const c = document.querySelector(close), r = c && c.getBoundingClientRect();
    if (!c || !vis(c) || r.top < 0 || r.bottom > H || r.left < 0 || r.right > W) out.push(`close-off ${close}`); }
  return { shown: true, out };
}

async function browserChecks(browser, url, check, errors, shotDir = null) {
  const pg = await browser.newPage({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });
  pg.setDefaultTimeout(5000);
  pg.on('pageerror', e => errors.push('textsweep: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  const found = [], unshown = [];
  for (const [name, root, open, close] of OVERLAYS) {
    await plant(pg);
    try { await open(pg); } catch (e) { unshown.push(`${name} (${e.message.split('\n')[0]})`); continue; }
    await pg.waitForTimeout(250);
    const large = await pg.evaluate(() => document.documentElement.classList.contains('text-large'));
    const m = await pg.evaluate(measure, [root, close]);
    if (!m.shown || !large) unshown.push(name + (large ? '' : ' (not Large)'));
    for (const o of m.out) found.push(`${name}: ${o}`);
    if (shotDir) await pg.screenshot({ path: `${shotDir}/sweep-${name.replace(' ', '-')}.png` });
  }
  // The measure can fail: a planted wide box, a clipped line and a 20 px button in Settings are each found.
  await plant(pg); await pg.tap('#settings-btn'); await pg.waitForTimeout(150);
  const self = await pg.evaluate(([fn, root]) => {
    const R = document.querySelector(root + ' .sheet') || document.querySelector(root), d = document.createElement('div');
    d.innerHTML = '<div id="sw-wide" style="width:400px;height:4px"></div><p id="sw-clip" style="overflow:hidden;height:10px;width:60px;white-space:nowrap">a long clipped line of text</p><div><button id="sw-small" style="height:20px;min-height:0">x</button></div><div style="height:50px"><button id="sw-row" style="height:20px;min-height:0">y</button></div>';
    R.appendChild(d); const m = (0, eval)('(' + fn + ')')([root, null]); d.remove(); return m.out.join(' | ');
  }, [measure.toString(), '#settings']);
  check('S-106a sweep self-test: a planted wide box, clipped line, 20 px button and 20 px button in a 50 px row (B-179) are each found',
    /(offside #sw-wide|xscroll)/.test(self) && /clipped #sw-clip/.test(self) && /small #sw-small/.test(self) && /small #sw-row/.test(self), self);
  await pg.close();
  const open = found.filter(f => !KNOWN.some(k => f.startsWith(k))), stale = KNOWN.filter(k => !found.some(f => f.startsWith(k)));
  if (shotDir || process.env.SWEEP_V) console.log(found.join('\n'));
  check(`S-106a Large-text sweep: ${OVERLAYS.length} overlays at 320×568 Large open, none scrolls sideways (page or sheet), sticks out, clips text, has a tap target < 44 px or its close off screen (known open: ${KNOWN.length})`,
    !unshown.length && !open.length && !stale.length, J({ unshown, open: open.slice(0, 30), n: open.length, stale }));
  return found;
}

module.exports = { browserChecks, measure, OVERLAYS, KNOWN };

if (require.main === module) require('./serve.cjs').runStandalone({ browserChecks, shot: process.env.SHOTS });

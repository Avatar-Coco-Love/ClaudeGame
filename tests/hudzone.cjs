// D-235 (owner feedback, session 192): "the buttons on the bottom right get in the way of aiming". The S-75 thumb arc is
// gone; on touch the actions sit in the top-right cluster. At desktop, landscape phones, portrait phones and tablets, with
// all five actions + ⊕ + the hint shown: no HUD button or the minimap enters the aim zone (the lower half of the right
// half, right of the centred ⊕ / hint strip, plus a disc round the core), no two HUD boxes overlap, every touch button is
// ≥ 44 px and on screen. Fails on the arc (v1.14.132). S-97a: + ♪ ≡ / action order (column or fold), checked portrait / tablet; S-97b: landscape rows; S-97c: desktop column / fold. Usage: node tests/hudzone.cjs (HUD_SHOT=dir for screenshots)
const VPS = [[1280, 720, false], [1440, 900, false], [844, 390, true], [568, 320, true], [390, 844, true], [320, 568, true], [768, 1024, true], [1024, 768, true], [1024, 600, true], [360, 640, true], [375, 667, true], [375, 812, true], [384, 854, true], [412, 915, true], [393, 760, true]];
const ACTIONS = ['mode-btn', 'scan-btn', 'beacon-btn', 'echo-btn', 'call-btn'];
const BOXES = ['.top-left', '#minimap', '#mute-btn', '#menu-btn', '#log-btn', ...ACTIONS.map(id => '#' + id), '#matrix-btn', '#hint', '#boss-bar']; // S-103c1: the boss banner (pinned on in setup)

/** Where the aim thumb works and the core sits (w × h): the lower-right quarter right of a ±90 px centre strip, and a disc. */
function aimZone(w, h) {
  return { rect: { l: w / 2 + 90, t: h / 2, r: w, b: h }, disc: { x: w / 2, y: h / 2, r: Math.min(w, h) * 0.15 } };
}
/** S-97a (D-346): portrait / tablet touch order. ♪ over ≡, both left of the minimap; the actions one column under the map's
 * right edge (⟂ ◎ ✦ ◇ ❖ top to bottom), or, where that column would pass h/2, rows ⟂ ◎ / ✦ ◇ / ❖ (⟂ ✦ ❖ on the right edge).
 * ≤ 340 px wide (D-347): ♪ ≡ a row left of ◇ (the bank card needs the width beside the map, the core the cell below). */
function order(r, w, h) {
  const m = r['#minimap'], u = r['#mute-btn'], n = r['#menu-btn'], [a, s, b, e, c] = ACTIONS.map(id => r['#' + id]), bad = [];
  if (!m || !u || !n || !a || !s || !b || !e || !c) return ['missing'];
  if (w <= 340) { if (!(Math.abs(u.t - n.t) < 1 && u.r <= n.l && n.r <= e.l && Math.abs(u.t - e.t) < 1)) bad.push('♪ ≡ not a row left of ◇'); }
  else if (!(u.b <= n.t)) bad.push('♪ not above ≡');
  if (w > 340 && !(u.t < m.b && n.t < m.b)) bad.push('♪ ≡ not beside the map, at the top (owner, D-354)');
  if (!(u.r <= m.l && n.r <= m.l)) bad.push('♪ ≡ not left of the map');
  const edge = q => Math.abs(q.r - m.r) < 1, below = (p, q) => q.t >= p.b;
  // Audit 294 (D-359): folded where style.css folds (≤ 800 tall to 480 wide, ≤ 840 wider); the old map-bottom guess wanted
  // a column at 393×760 / 412×800 that the CSS rightly folds. A column passing h/2 unfolded is still a failure.
  const need = m.b + 8 + 5 * 44 + 4 * 8 > h / 2, fold = w <= 480 ? h <= 800 : h <= 840;
  if (need && !fold) bad.push('column passes h/2 unfolded');
  if (!fold) {
    if (![a, s, b, e, c].every(edge)) bad.push('column off the map edge');
    if (!(below(m, a) && below(a, s) && below(s, b) && below(b, e) && below(e, c))) bad.push('column not ⟂ ◎ ✦ ◇ ❖');
  } else {
    if (![a, b, c].every(edge)) bad.push('⟂ ✦ ❖ off the map edge');
    const row = (p, q) => Math.abs(p.t - q.t) < 1 && q.r <= p.l;
    if (!(below(m, a) && row(a, s) && below(a, b) && row(b, e) && below(b, c))) bad.push('rows not ⟂ ◎ / ✦ ◇ / ❖');
  }
  return bad.length ? [(fold ? 'folded: ' : 'column: ') + bad.join(', ')] : [];
}
/** S-97b (D-346): landscape touch and tablets ≤ 640 tall. ♪ over ≡ left of the map; left of them rows ✦ ◎ ⟂ / ❖ ◇
 * (⟂ nearest ♪, ◇ under ⟂, ❖ under ◎). Fails on the old row (◎ ⟂ ◇ ♪ ≡ map, ✦ ❖ absolute under it). */
function rows(r) {
  const m = r['#minimap'], u = r['#mute-btn'], n = r['#menu-btn'], [a, s, b, e, c] = ACTIONS.map(id => r['#' + id]), bad = [];
  if (!m || !u || !n || !a || !s || !b || !e || !c) return ['missing'];
  const same = (p, q) => Math.abs(p.t - q.t) < 1, leftOf = (p, q) => p.r <= q.l, col = (p, q) => Math.abs(p.l - q.l) < 1 && q.t >= p.b;
  if (!(col(u, n) && u.r <= m.l)) bad.push('♪ not over ≡ left of the map');
  if (!(same(b, s) && same(s, a) && same(a, u) && leftOf(b, s) && leftOf(s, a) && leftOf(a, u))) bad.push('row 1 not ✦ ◎ ⟂ left of ♪');
  if (!(same(c, e) && same(e, n) && col(a, e) && col(s, c))) bad.push('row 2 not ❖ ◇ (◇ under ⟂)');
  return bad.length ? ['rows: ' + bad.join(', ')] : [];
}
/** S-97c (D-346): desktop (mouse). ♪ over ≡ left of the map; the named actions under the map, right-aligned: one column
 * ⟂ ◎ ✦ ◇ ❖, or below 840 tall rows ⟂ / ◎ ✦ / ◇ ❖ (⟂ ✦ ❖ on the right edge). Fails on the old stack (♪ ≡ under the map). */
function desk(r, h) {
  const m = r['#minimap'], u = r['#mute-btn'], n = r['#menu-btn'], [a, s, b, e, c] = ACTIONS.map(id => r['#' + id]), bad = [];
  if (!m || !u || !n || !a || !s || !b || !e || !c) return ['missing'];
  const edge = q => Math.abs(q.r - m.r) < 1, below = (p, q) => q.t >= p.b, row = (p, q) => Math.abs(p.t - q.t) < 1 && q.r <= p.l;
  if (!(u.b <= n.t && u.r <= m.l && n.r <= m.l && u.t < m.b)) bad.push('♪ ≡ not stacked left of the map');
  if (h > 840) {
    if (![a, s, b, e, c].every(edge)) bad.push('column off the map edge');
    if (!(below(m, a) && below(a, s) && below(s, b) && below(b, e) && below(e, c))) bad.push('column not ⟂ ◎ ✦ ◇ ❖');
  } else {
    if (![a, b, c].every(edge)) bad.push('⟂ ✦ ❖ off the map edge');
    if (!(below(m, a) && below(a, b) && row(b, s) && below(b, c) && row(c, e))) bad.push('rows not ⟂ / ◎ ✦ / ◇ ❖');
  }
  return bad.length ? [(h > 840 ? 'desktop column: ' : 'desktop folded: ') + bad.join(', ')] : [];
}
/** S-124 (D-535): ▤ under ≡ in one column, or left of ♪ where ♪ ≡ are a row (≤ 340 px). */
function logSpot(r, w) {
  const l = r['#log-btn'], u = r['#mute-btn'], n = r['#menu-btn']; if (!l || !u || !n) return [];
  return (w <= 340 ? Math.abs(l.t - u.t) < 1 && l.r <= u.l : Math.abs(l.l - n.l) < 1 && l.t >= n.b && l.t - n.b < 12) ? [] : ['▤ not ' + (w <= 340 ? 'left of ♪' : 'under ≡')];
}
const hit = (a, b) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
const inDisc = (a, d) => Math.hypot(Math.max(a.l - d.x, 0, d.x - a.r), Math.max(a.t - d.y, 0, d.y - a.b)) < d.r;

/** Reasons a layout fails ([] = pass). `r`: selector → {l, t, r, b} or null (not shown). */
function judge(r, w, h, touch) {
  const bad = [], z = aimZone(w, h);
  for (const s of BOXES.filter(s => r[s] && s !== '.top-left' && s !== '#hint' && s !== '#matrix-btn')) {
    if (hit(r[s], z.rect)) bad.push(`${s} in the aim zone`);
    if (inDisc(r[s], z.disc)) bad.push(`${s} on the core`);
  }
  const shown = BOXES.filter(s => r[s]);
  for (let i = 0; i < shown.length; i++) for (let j = i + 1; j < shown.length; j++)
    if (hit(r[shown[i]], r[shown[j]])) bad.push(`${shown[i]}×${shown[j]}`);
  for (const s of shown) { const q = r[s];
    if (q.l < 0 || q.t < 0 || q.r > w || q.b > h) bad.push(`${s} off screen`);
    if (touch && s.startsWith('#') && s !== '#hint' && s !== '#minimap' && s !== '#boss-bar' && (q.r - q.l < 44 || q.b - q.t < 44)) bad.push(`${s} < 44 px`); }
  return bad;
}

async function setup(pg, touch) {
  const { newWorld } = require('./pinworld.cjs');
  await pg.evaluate(() => { try { localStorage.clear(); } catch {} });
  await pg.reload(); await pg.waitForFunction(TITLE_UP); // Audit 389 (session 378 debt): waits on state, not fixed sleeps
  await newWorld(pg, touch); await pg.waitForFunction(() => document.getElementById('title').classList.contains('hidden') && window.__lumen.game.player);
  await pg.evaluate(() => { const g = window.__lumen.game; Object.assign(g.research, { scanner: true, wide: true, echo: true });
    g.nexusLevels.lens = 1; g.craft.beacon = 1; g.craft.relay = 1; g.demo = true; g.bossPin = { name: 'The Crucible', frac: 0.6, rgb: '255, 120, 40', ring: 4 }; g.player.x = g.nexus.x; g.player.y = g.nexus.y + 40;
    Object.assign(g.bank, innerHeight > innerWidth ? { shard: 8888, prism: 8888, lumen: 888, tide: 888, calx: 888 } : { shard: 8888, prism: 8888, lumen: 8888 }); });
  // B-149: touch.cjs's 4-digit bank (an empty card hid its width; ♪ ≡ lay on it at 375 / 390 portrait)
  await pg.waitForFunction(() => document.getElementById('bank-shard').textContent === '8888' && !document.getElementById('matrix-btn').classList.contains('hidden')
    && document.getElementById('boss-bar').getClientRects().length > 0);
  await pg.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); // two frames: the HUD settles
}
const { TITLE_UP } = require('./waits.cjs'); // Build 391 (D-468): one shared copy with touch / worldcode
const measure = pg => pg.evaluate(sels => Object.fromEntries(sels.map(s => { const e = document.querySelector(s);
  if (!e || !e.getClientRects().length) return [s, null]; const b = e.getBoundingClientRect();
  return [s, { l: b.left, t: b.top, r: b.right, b: b.bottom }]; })), BOXES);

async function browserChecks(browser, url, check, errors, shots) {
  const { devices } = require('playwright'), { userAgent } = devices['Pixel 7'], out = [], seen = {}, names = [];
  for (const [w, h, touch] of VPS) {
    const ctx = await browser.newContext(touch ? { isMobile: true, hasTouch: true, deviceScaleFactor: 1, userAgent, viewport: { width: w, height: h } }
      : { viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const pg = await ctx.newPage();
    pg.on('pageerror', e => errors.push(`hudzone ${w}×${h}: ` + e.message));
    await pg.goto(url); await pg.waitForFunction(TITLE_UP); await setup(pg, touch);
    const r = await measure(pg), missing = ['#matrix-btn', '#boss-bar', '#log-btn', ...ACTIONS.map(id => '#' + id)].filter(s => !r[s]);
    const bad = [...missing.map(s => `${s} hidden`), ...judge(r, w, h, touch), ...logSpot(r, w), ...(!touch ? desk(r, h) : h <= 480 || (h <= 640 && w > 480) ? rows(r) : order(r, w, h))];
    if (bad.length) out.push(`${w}×${h}: ${bad.join(', ')}`);
    seen[`${w}x${h}`] = Object.fromEntries(ACTIONS.map(id => [id, r['#' + id] && [r['#' + id].l, r['#' + id].t].map(Math.round)]));
    if (shots) await pg.screenshot({ path: `${shots}/hud-${w}x${h}.png` });
    if (touch) { // ⟂ names the new mode for 1 s on a switch (touch: the button is glyph-only): left of ⟂ (of ◎ beside it,
      // S-97a) on no other box; on every phone (S-124: ▤ stands there; short landscape, audit 194, D-238) not at all, the 1.2 s toast names it. Each viewport starts from Focus.
      const nm = () => pg.evaluate(sels => { const n = document.getElementById('mode-name'), b = n.getBoundingClientRect(), m = document.getElementById('mode-btn').getBoundingClientRect();
        const box = { l: b.left, t: b.top, r: b.right, b: b.bottom }, shown = getComputedStyle(n).display !== 'none';
        const on = sels.filter(s => s !== '#mode-btn').filter(s => { const e = document.querySelector(s); if (!e || !e.getClientRects().length) return false;
          const q = e.getBoundingClientRect(); return box.l < q.right && q.left < box.r && box.t < q.bottom && q.top < box.b; });
        const s = document.getElementById('scan-btn').getBoundingClientRect(), mid = (b.top + b.bottom) / 2, c = (m.top + m.bottom) / 2;
        const left = b.right <= Math.min(m.left, s.top < m.bottom && s.bottom > m.top ? s.left : m.left) && Math.abs(mid - c) < 2;
        return { text: n.textContent, shown, op: +getComputedStyle(n).opacity, left, onScreen: b.left >= 0 && b.right <= innerWidth,
          on, toast: document.getElementById('toast').textContent }; }, BOXES);
      await pg.tap('#mode-btn'); await pg.waitForTimeout(350); const on = await nm();
      await pg.waitForTimeout(1100); const off = await nm();
      const ok = on.text === 'Wide' && on.toast.includes('Wide') && (on.shown ? on.op > 0.9 && on.left && on.onScreen && !on.on.length && off.op < 0.1 : h <= 640 || w <= 480) && !(on.shown && w <= 480);
      if (!ok) names.push(`${w}×${h}: ${JSON.stringify({ on, off })}`);
    }
    await ctx.close();
  }
  check('D-235 / D-238 / S-97a ⟂ names the new mode on a touch switch: left of it on no HUD box (toast only on phones, S-124, and ≤ 640 tall), gone ~1 s later',
    names.length === 0, names.join(' | '));
  check('D-235 owner: no HUD button in the aim zone (lower-right, the core), no HUD overlap, touch buttons ≥ 44 px, at desktop / landscape / portrait / tablet; S-97a: ♪ over ≡ left of the map, actions ⟂ ◎ ✦ ◇ ❖ in a column (or folded rows); S-97b landscape / 1024×600: ✦ ◎ ⟂ / ❖ ◇ left of ♪ ≡; S-97c desktop: ♪ ≡ left of the map, named column (or rows below 840 tall); S-103c1: the boss banner shown on none of them',
    out.length === 0, out.join(' | ') || JSON.stringify(seen));
}

module.exports = { browserChecks, aimZone, hudJudge: judge };
if (require.main === module) require('./serve.cjs').runStandalone({ browserChecks, shot: process.env.HUD_SHOT });

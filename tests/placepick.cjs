// S-95 place picker checks (D-317). smoke.cjs calls both. Node: `otherCarried` / `pickPlace` (craft.js) keep the one rule
// (B / ✦ places `craft.last` if carried, else the first carried). Browser: craft a Relay then a Beacon → ✦ on the button,
// ⊕ in the dim strip under it; "Place this next" on the Relay row → ⊕ on the button and B places a Relay 30 cells out;
// the toggle shows only on carried rows; the Relay row names the 24-cell rule; the Guide's Craft group has Beacon + Relay.
// PLACEPICK_SHOT=file writes a 390×844 touch screenshot (✦ active, ⊕ in the strip).
const { devices } = require('playwright');
const { newWorld } = require('./pinworld.cjs');
const audio = new Proxy({}, { get: () => () => {} });

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { craftRelay, craftBeacon, placeKind, otherCarried, pickPlace } = await import('../src/craft.js');
  const g = new Game({ seed: 95, mode: 'drift', audio }); g.spawnTimer = 1e9;
  g.bank.prism = 40; g.bank.shard = 60; craftRelay(g); craftBeacon(g);
  const a = { pk: placeKind(g), others: otherCarried(g).join() };
  const ward = pickPlace(g, 'ward'), relay = pickPlace(g, 'relay');
  const b = { pk: placeKind(g), others: otherCarried(g).join(), last: g.craft.last };
  craftBeacon(g); const c = placeKind(g); // crafting still sets craft.last (unchanged rule)
  check('S-95 pick: Relay then Beacon → B places ✦, ⊕ in the strip; picking an uncarried Ward is refused; picking the Relay makes it next; a craft takes it back',
    a.pk === 'beacon' && a.others === 'relay' && !ward && relay && b.pk === 'relay' && b.others === 'beacon' && b.last === 'relay' && c === 'beacon',
    JSON.stringify({ a, ward, relay, b, c }));
}

const hud = pg => pg.evaluate(() => {
  const L = window.__lumen, rows = [...document.querySelectorAll('#upgrade-list .upgrade')];
  return { glyph: document.getElementById('place-glyph').textContent, more: document.getElementById('place-more').textContent,
    pk: L.game.craft.last, picks: rows.filter(r => r.querySelector('.pick')).map(r => r.dataset.id + (r.querySelector('.pick.on') ? ':on' : '')).join(),
    relayDesc: (rows.find(r => r.dataset.id === 'relay') || { textContent: '' }).querySelector?.('.u-desc')?.textContent || '' };
});

async function browserChecks(browser, url, check, errors, shot) {
  const pg = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  pg.on('pageerror', e => errors.push('placepick: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.clear(); } catch {} });
  await pg.reload(); await pg.waitForTimeout(200);
  await newWorld(pg); await pg.waitForTimeout(200);
  await pg.evaluate(() => { const g = window.__lumen.game; g.player.x = g.nexus.x; g.player.y = g.nexus.y + 40; g.bank.prism = 40; g.bank.shard = 60; });
  await pg.keyboard.press('e'); await pg.waitForTimeout(100);
  await pg.click('#matrix .tabs button[data-tab="craft"]');
  await pg.click('#upgrade-list [data-id="relay"] .buy'); await pg.waitForTimeout(50);
  await pg.click('#upgrade-list [data-id="beacon"] .buy'); await pg.waitForTimeout(150);
  const a = await hud(pg);
  check('S-95 Craft tab: a toggle only on carried rows ("Places next" on the Beacon), the Relay row names ≥ 24 cells; HUD ✦ with ⊕ in the strip',
    a.picks === 'beacon:on,relay' && /out in the caves, ≥ 24 cells from the Nexus/.test(a.relayDesc) && a.glyph === '✦' && a.more === '⊕', JSON.stringify(a));
  await pg.click('#upgrade-list [data-id="relay"] .pick'); await pg.waitForTimeout(150);
  const b = await hud(pg);
  check('S-95 "Place this next" on the Relay row: it becomes "Places next", the HUD shows ⊕ with ✦ in the strip',
    b.picks === 'beacon,relay:on' && b.pk === 'relay' && b.glyph === '⊕' && b.more === '✦', JSON.stringify(b));
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(100);
  await pg.evaluate(() => { const g = window.__lumen.game; g.ringsSeen = new Set([0, 1, 2]); window.__lumen.dev.teleport(30, Math.PI); });
  await pg.keyboard.press('b'); await pg.waitForTimeout(150);
  const c = await pg.evaluate(() => { const g = window.__lumen.game; return { r: g.placeResult, k: g.placeKind, relays: g.relays.length, beacons: g.beacons.length,
    glyph: document.getElementById('place-glyph').textContent, n: document.getElementById('beacon-count').textContent, more: document.getElementById('place-more').textContent }; });
  check('S-95 B 30 cells out places the picked Relay (not a Beacon); on it the button is the pick-up (⊕ ↑), no strip',
    c.r === 'placed' && c.k === 'relay' && c.relays === 1 && c.beacons === 0 && c.glyph === '⊕' && c.n === '↑' && c.more === '', JSON.stringify(c));
  // S-98c desktop: at 1280×720 and 1440×900, both text sizes, the strip sits inline after the count (no overlap), both inside ✦.
  const seen = [];
  await pg.evaluate(() => { const g = window.__lumen.game; g.craft.relay = 1; g.craft.beacon = 2; g.craft.last = 'beacon'; g.player.x = g.nexus.x; g.player.y = g.nexus.y + 40; });
  for (const [w, h] of [[1280, 720], [1440, 900]]) for (const large of [false, true]) {
    await pg.setViewportSize({ width: w, height: h });
    await pg.evaluate(l => document.documentElement.classList.toggle('text-large', l), large); await pg.waitForTimeout(200);
    const m = await pg.evaluate(() => { const r = e => { const b = document.getElementById(e).getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width }; };
      return { btn: r('beacon-btn'), n: r('beacon-count'), more: r('place-more'), text: document.getElementById('place-more').textContent }; });
    const inBtn = x => x.w > 0 && x.l >= m.btn.l - 0.5 && x.r <= m.btn.r + 0.5 && x.t >= m.btn.t - 0.5 && x.b <= m.btn.b + 0.5;
    const apart = m.more.l >= m.n.r - 0.5 || m.more.r <= m.n.l + 0.5 || m.more.t >= m.n.b - 0.5 || m.more.b <= m.n.t + 0.5;
    seen.push({ vp: `${w}x${h}${large ? 'L' : ''}`, ok: m.text === '⊕' && inBtn(m.n) && inBtn(m.more) && apart, n: m.n, more: m.more, btn: m.btn });
  }
  if (shot) { await pg.setViewportSize({ width: 1280, height: 720 }); await pg.evaluate(() => document.documentElement.classList.remove('text-large')); await pg.waitForTimeout(200);
    await pg.screenshot({ path: shot.replace(/(\.png)?$/, '-desktop.png') }); }
  check('S-98c desktop ✦ (1280×720, 1440×900, both text sizes): the ⊕ strip and the count don\'t overlap, both inside the button',
    seen.every(s => s.ok), JSON.stringify(seen.filter(s => !s.ok)));
  await pg.close();

  // Touch 390×844: the strip sits inside the ✦ button's box; the Guide reads ✦ for the key.
  const { userAgent } = devices['Pixel 7'];
  const ctx = await browser.newContext({ isMobile: true, hasTouch: true, deviceScaleFactor: 1, userAgent, viewport: { width: 390, height: 844 } });
  const tp = await ctx.newPage();
  tp.on('pageerror', e => errors.push('placepick touch: ' + e.message));
  await tp.goto(url); await tp.waitForTimeout(200);
  await tp.evaluate(() => { try { localStorage.clear(); } catch {} });
  await tp.reload(); await tp.waitForTimeout(200);
  await newWorld(tp, true); await tp.waitForTimeout(200);
  await tp.evaluate(() => { const g = window.__lumen.game; g.craft.relay = 1; g.craft.beacon = 2; g.craft.last = 'beacon'; g.demo = true; });
  await tp.waitForTimeout(400);
  const box = await tp.evaluate(() => { const r = e => { const b = document.getElementById(e).getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, h: b.height }; };
    return { btn: r('beacon-btn'), more: r('place-more'), text: document.getElementById('place-more').textContent, glyph: document.getElementById('place-glyph').textContent,
      size: parseFloat(getComputedStyle(document.getElementById('place-more')).fontSize) }; });
  if (shot) await tp.screenshot({ path: shot });
  const inside = box.more.h > 0 && box.more.l >= box.btn.l - 0.5 && box.more.r <= box.btn.r + 0.5 && box.more.t >= box.btn.t - 0.5 && box.more.b <= box.btn.b + 0.5;
  check('S-95 touch 390×844: ✦ on the button, ⊕ in a 10 px strip inside its box', inside && box.glyph === '✦' && box.text === '⊕' && box.size === 10, JSON.stringify(box));
  await ctx.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.PLACEPICK_SHOT });

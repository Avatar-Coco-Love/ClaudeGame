// F-7 / F-6 / F-23 (D-540) on a real screen. smoke.cjs calls browserChecks. Every ore, 5 pieces of it, banked in the Nexus ring, at a
// Relay and by lying in Radiance's light: the hold's number and that ore's own count on the HUD each rise by 5, inside the screen.
// Then a star that can't be taken says why, once an approach, and a toast sent under the open Nexus sheet is seen over it.
// Usage: node tests/bank.cjs [--browser]   (BANK_SHOT=prefix writes prefix-star.png, prefix-sheet.png)
const { newWorld } = require('./pinworld.cjs'), { until } = require('./waits.cjs');
const J = JSON.stringify;

async function browserChecks(browser, url, check, errors, shot) {
  const bad = [];
  for (const [w, h, phone, large] of [[1280, 800, false, false], [390, 844, true, false], [320, 568, true, true], [568, 320, true, true]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone }), pg = await ctx.newPage();
    pg.on('pageerror', e => errors.push('bank: ' + e.message)); await pg.goto(url);
    await pg.evaluate(L => localStorage.setItem('lumencore.settings.v1', JSON.stringify({ largeText: L })), large);
    await pg.reload(); await pg.waitForTimeout(200); await newWorld(pg, phone); await pg.waitForTimeout(150);
    for (const how of ['nexus', 'relay', 'light']) for (const k of ['shard', 'prism', 'lumen', 'tide', 'calx']) {
      const r = await pg.evaluate(async ([how, k]) => {
        const g = window.__lumen.game, n = g.nexus, el = document.getElementById('bank-' + k), { makeRelay } = await import('/src/craft.js'), W = g.world, X = W.w / 2, Y = W.h / 2;
        const frames = async f => { for (let i = 0; i < 240 && !f(); i++) await new Promise(q => requestAnimationFrame(q)); await new Promise(q => requestAnimationFrame(() => requestAnimationFrame(q))); };
        g.spawnTimer = 1e9; g.enemies.length = g.pickups.length = g.relays.length = 0; g.nexusLevels.radiance = 0;
        for (let x = -3; x <= 21; x++) for (let y = -3; y <= 3; y++) if (W.get(X + x, Y + y)) W.destroy(X + x, Y + y);
        Object.assign(g.player, { x: n.x + 18 * 32, y: n.y, vx: 0, vy: 0 });
        const was = g.bank[k], text0 = +el.textContent;
        for (let i = 0; i < 5; i++) g.spawnPickup(how === 'light' ? n.x + 8 * 32 : g.player.x, n.y, k, true);
        let hold = 5;
        if (how === 'light') g.nexusLevels.radiance = 1; else { await frames(() => g.cargo[k] === 5); hold = +document.getElementById('cargo-text').textContent; }
        if (how === 'nexus') Object.assign(g.player, { x: n.x, y: n.y }); if (how === 'relay') g.relays.push(makeRelay(W, W.idx(Math.floor(g.player.x / 32), Math.floor(g.player.y / 32))));
        await frames(() => g.bank[k] >= was + 5);
        const b = el.getBoundingClientRect();
        return { hold, up: +el.textContent - text0, bank: g.bank[k] - was, seen: b.width > 0 && b.left >= 0 && b.top >= 0 && b.right <= innerWidth && b.bottom <= innerHeight, left: g.cargoTotal() + g.pickups.length };
      }, [how, k]);
      if (r.hold !== 5 || r.up !== 5 || r.bank !== 5 || !r.seen || r.left) bad.push(`${w}×${h}${large ? 'L' : ''} ${how} ${k} ${J(r)}`);
    }
    if (w === 390) await stars(pg, check, shot);
    await ctx.close();
  }
  check('F-7 every ore, banked at the Nexus, at a Relay and by lying in Radiance\'s light, adds to the hold\'s number and to its own count on screen (4 screens)', !bad.length, bad.join(' | '));
}

async function stars(pg, check, shot) {
  await pg.evaluate(() => { const g = window.__lumen.game, s = g.anomaly.sites.find(q => !q.void), W = g.world, p = g.player; g.relays.length = 0;
    for (let x = -4; x <= 4; x++) for (let y = -4; y <= 4; y++) if (W.get(s.x + x, s.y + y)) W.destroy(s.x + x, s.y + y);
    g.buffs.push(s.kind); window.__s = s; Object.assign(p, { x: (s.x + 0.5) * 32, y: (s.y + 0.5) * 32, vx: 0, vy: 0 }); });
  const on = await until(pg, () => /is already on\. Bank some cargo, then take this star/.test(document.getElementById('toast').textContent));
  if (shot) { await pg.evaluate(() => { window.__lumen.game.player.x += 60; }); await pg.waitForTimeout(500); await pg.screenshot({ path: `${shot}-star.png` }); }
  await pg.evaluate(() => { const g = window.__lumen.game, s = window.__s; g.buffs.length = 0; g.anomaly.taken[g.anomaly.sites.indexOf(s)] = g.stats.time + 150; g.anomaly.told = -1; g.player.x = (s.x + 0.5) * 32; });
  const asleep = await until(pg, () => /This star is asleep\. It wakes in 3 min/.test(document.getElementById('toast').textContent));
  if (shot) { await pg.evaluate(() => { window.__lumen.game.player.x += 60; }); await pg.waitForTimeout(500); await pg.screenshot({ path: `${shot}-asleep.png` }); }
  check('F-6 on a phone: a star of the kind already on, and one asleep, each say why they can\'t be taken', !!on && !!asleep, J({ on, asleep }));
  await pg.evaluate(async () => { const g = window.__lumen.game; Object.assign(g.player, { x: g.nexus.x, y: g.nexus.y, vx: 0, vy: 0 }); }); await pg.waitForTimeout(200);
  await pg.tap('#matrix-btn'); await pg.waitForTimeout(100);
  const seen = await pg.evaluate(async () => { const { toast, clearToasts } = await import('/src/toast.js'); clearToasts(); toast('Deposited'); await new Promise(q => setTimeout(q, 400));
    const e = document.getElementById('sheet-toast'), b = e.getBoundingClientRect(); e.style.pointerEvents = 'auto'; const top = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2) === e; e.style.pointerEvents = '';
    return { text: e.textContent, top, alpha: +getComputedStyle(e).opacity, inside: b.left >= 0 && b.right <= innerWidth && b.bottom <= innerHeight, passes: getComputedStyle(e).pointerEvents }; });
  if (shot) await pg.screenshot({ path: `${shot}-sheet.png` });
  check('D-540 a toast sent while the Nexus sheet is open stands over it, and lets taps through', seen.text === 'Deposited' && seen.top && seen.alpha > 0.9 && seen.inside && seen.passes === 'none', J(seen));
}

module.exports = { browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ browserChecks, shot: process.env.BANK_SHOT });

// S-113b (D-472): phone haptics (haptics.js). navigator.vibrate is stubbed to a log. Touch: three broken cells buzz 8 ms
// at most once per 90 ms; a deposit (15), an upgrade ([30,40,30]), a hit (40) and a relit Spire ([60,50,120]) each log
// their pattern; the Vibration row shows; switched off nothing logs, and that survives a reload. A desktop mouse context
// hides the row and logs nothing. smoke.cjs calls browserChecks. Usage: node tests/haptics.cjs
const { newWorld } = require('./pinworld.cjs');
const J = JSON.stringify;
const STUB = () => { Object.defineProperty(navigator, 'vibrate', { configurable: true, value: p => { (window.__vib ||= []).push({ t: performance.now(), p }); return true; } }); };

/** Run every cue once in the live game; returns the vibrate log. */
async function cues(pg) {
  return pg.evaluate(async () => {
    const g = window.__lumen.game, { T, NEXUS_UPGRADES } = await import('/src/config.js');
    const wait = ms => new Promise(r => setTimeout(r, ms));
    window.__vib = [];
    const w = g.world, x = Math.floor(w.cx) + 6, y = Math.floor(w.cy);
    g.onCellBroken(x, y, T.ROCK); await wait(40); g.onCellBroken(x + 1, y, T.ROCK); await wait(120); g.onCellBroken(x + 2, y, T.ROCK);
    const breaks = window.__vib.slice(); window.__vib = [];
    g.player.x = g.nexus.x; g.player.y = g.nexus.y; g.cargo.shard = 2;
    for (let i = 0; i < 40 && g.cargoTotal() > 0; i++) await wait(50);
    for (const k of Object.keys(g.bank)) g.bank[k] = 1e6;
    g.buyNexus(NEXUS_UPGRADES[0].id);
    g.god = false; g.player.invuln = 0; g.hurtPlayer(1, 0, 0);
    g.audio.spireRelit();
    return { breaks, rest: window.__vib.map(v => v.p) };
  });
}

async function browserChecks(browser, url, check, errors) {
  const touch = { isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 };
  let ctx = await browser.newContext(touch), pg = await ctx.newPage();
  await ctx.addInitScript(STUB);
  pg.on('pageerror', e => errors.push('haptics: ' + e.message));
  await pg.goto(url); await pg.evaluate(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(200);
  await pg.tap('#settings-btn'); await pg.waitForTimeout(150);
  const row = await pg.evaluate(() => { const b = document.querySelector('#settings [data-setting="vibration"]'); return { shown: !!b.offsetParent, on: b.getAttribute('aria-checked') }; });
  await pg.tap('#settings-close'); await pg.waitForTimeout(100);
  await newWorld(pg, true); await pg.waitForTimeout(400);
  const on = await cues(pg);
  const gaps = on.breaks.slice(1).map((v, i) => v.t - on.breaks[i].t);
  check('S-113b haptics (touch): the Vibration row shows, on by default', row.shown && row.on === 'true', J(row));
  check('S-113b haptics: three broken cells buzz 1–3 times, 8 ms each, never two within 90 ms', on.breaks.length >= 1 && on.breaks.length <= 3
    && on.breaks.every(v => v.p === 8) && gaps.every(d => d >= 90), J(on.breaks.map(v => [Math.round(v.t), v.p])));
  const want = [15, [30, 40, 30], 40, [60, 50, 120]].map(p => J(p)), got = on.rest.map(p => J(p));
  check('S-113b haptics: a deposit, an upgrade, a hit and a relit Spire log their patterns', J(got) === J(want), J(got));
  // Off, then reload: the setting stays off and nothing logs.
  await pg.evaluate(() => { const s = JSON.parse(localStorage.getItem('lumencore.settings.v1')); s.vibration = false; localStorage.setItem('lumencore.settings.v1', JSON.stringify(s)); });
  await pg.reload(); await pg.waitForTimeout(200);
  await pg.tap('#settings-btn'); await pg.waitForTimeout(150);
  const off = await pg.evaluate(() => document.querySelector('#settings [data-setting="vibration"]').getAttribute('aria-checked'));
  await pg.tap('#settings-close'); await pg.waitForTimeout(100);
  await newWorld(pg, true); await pg.waitForTimeout(400);
  const offLog = await cues(pg);
  check('S-113b haptics: Vibration off survives a reload and logs nothing', off === 'false' && offLog.breaks.length + offLog.rest.length === 0, J({ off, offLog }));
  await ctx.close();
  // Desktop mouse: no row, no buzz.
  ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } }); pg = await ctx.newPage();
  await ctx.addInitScript(STUB);
  pg.on('pageerror', e => errors.push('haptics desktop: ' + e.message));
  await pg.goto(url); await pg.evaluate(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(200);
  await pg.click('#settings-btn'); await pg.waitForTimeout(150);
  const shown = await pg.evaluate(() => !!document.getElementById('vibration-row').offsetParent);
  await pg.click('#settings-close'); await pg.waitForTimeout(100);
  await newWorld(pg); await pg.waitForTimeout(400);
  const desk = await cues(pg);
  check('S-113b haptics: a desktop mouse context hides the row and logs nothing', !shown && desk.breaks.length + desk.rest.length === 0, J({ shown, desk }));
  await ctx.close();
}

module.exports = { browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ browserChecks });

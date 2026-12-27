// S-119b (M46, D-505 / D-512 / D-513): where new tools come from. Every shown Core Matrix row at 3 and no Lumen ● ever held: the hint slot
// says what ● buys and how far out, counted live, before the goal line; the first ● ends it. The bank first covers a Research row, none
// owned: "Research ready", and the sheet opens on Research that once. Fails on v1.39.363 (no lumenline.js). smoke.cjs calls both.
// Usage: node tests/lumenline.cjs   (LUMENLINE_SHOT=dir)
const { newWorld } = require('./pinworld.cjs');
const quiet = new Proxy({}, { get: () => () => {} });
const J = JSON.stringify;

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { makeTutorial } = await import('../src/tutorial.js');
  const { buyResearch } = await import('../src/research.js');
  const { RESEARCH, LUMEN_D } = await import('../src/config.js');
  const { lumenHint, lumenText, researchReady, researchSaid } = await import('../src/lumenline.js');
  const run = (mode, size) => {
    const o = {}, make = save => new Game({ seed: 4242, mode, audio: quiet, size, save });
    const rows = (g, n) => { for (const k in g.upgrades) g.upgrades[k] = k === 'hull' && mode === 'drift' ? 0 : n; return g; };
    let g = make(); o.fresh = !lumenHint(g) && !researchReady(g);
    rows(g, 3); o.three = lumenHint(g); g.upgrades.magnet = 2; o.oneShort = !lumenHint(g); g.upgrades.magnet = 8;
    if (mode === 'surge') { g.upgrades.hull = 2; o.hull = !lumenHint(g); g.upgrades.hull = 3; }
    g.player.x = g.nexus.x + 41.5 * 32; g.player.y = g.nexus.y;
    o.text = lumenText(g) === `Gold Lumen ● buys new tools, ${LUMEN_D}+ cells out (you:\u00a041)` && LUMEN_D === 55;
    const kept = make(g.toSave()); o.saved = lumenHint(kept);
    g.stats.lumen = 1; o.held = !lumenHint(g) && !researchReady(g);
    const cheap = Math.min(...RESEARCH.map(r => r.cost));
    g.bank.lumen = cheap - 1; o.poor = !researchReady(g); researchSaid(g); // the tab seen before the bank covers a row doesn't count
    g.bank.lumen = cheap; o.ready = researchReady(g);
    researchSaid(g); o.once = !researchReady(g); g.bank.lumen = 200; o.staysSaid = !researchReady(g);
    g = make(g.toSave()); o.load = researchReady(g); buyResearch(g, 'scanner'); o.bought = !researchReady(g) && g.bank.lumen === 190;
    g = make(g.toSave()); g.stats.lumen = g.bank.lumen = 0; o.owns = !lumenHint(g); g.bank.lumen = 99; o.owns2 = !researchReady(g);
    g = rows(make(), 3); g.tutorial = makeTutorial(g); o.tutorial = !lumenHint(g); g.bank.lumen = 99; o.tutorial2 = !researchReady(g);
    return o;
  };
  const all = { drift: run('drift', 256), surge: run('surge', 256), old: run('drift', 160) }, bad = {};
  for (const k in all) bad[k] = Object.keys(all[k]).filter(x => !all[k][x]);
  check('S-119b lumenline: every shown row at 3 and no ● ever held says where ● is (Hull counts in Surge), the first ● ends it; Research ready from the cheapest row\'s ●, until its tab was seen or one is bought, a load says it once more; never with any Research owned nor in the tutorial; both modes, a 160 world too',
    Object.keys(all.drift).length === 16 && Object.values(bad).every(b => !b.length), J(bad));
}

async function browserChecks(browser, url, check, errors, shot) {
  for (const [w, h, touch] of [[1280, 800, false], [390, 844, true]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }), pg = await ctx.newPage();
    pg.on('pageerror', e => errors.push('lumenline: ' + e.message));
    await pg.goto(url); await pg.waitForFunction(() => window.__lumen); await newWorld(pg, touch);
    await pg.waitForFunction(() => window.__lumen.game.stats.time > 0.2);
    const go = d => pg.evaluate(d => { const g = window.__lumen.game, p = g.player; g.god = true; g.stats.mined = 50; g.stats.upgrades = 1;
      p.x = g.nexus.x + d * 32 + 16; p.y = g.nexus.y; p.vx = p.vy = 0; const cx = Math.floor(p.x / 32), cy = Math.floor(p.y / 32);
      if (d) for (let y = -2; y <= 2; y++) for (let x = -3; x <= 3; x++) g.world.cells[(cy + y) * g.world.w + cx + x] = 0; }, d);
    const says = re => pg.waitForFunction(r => new RegExp(r).test(document.getElementById('hint').textContent), re, { timeout: 5000 }).then(() => true, () => false);
    const tab = () => pg.evaluate(() => document.querySelector('#matrix .tabs .selected').dataset.tab);
    const out = {};
    await go(20); out.goal = await says('^Relight \\w+ dormant Spires');
    await pg.evaluate(() => { const g = window.__lumen.game; for (const k in g.upgrades) g.upgrades[k] = k === 'hull' ? 0 : 3; g.bank.prism = 1; }); // 1 ▲: not the ▲ wall
    out.line = await says('^Gold Lumen ● buys new tools, 55\\+ cells out \\(you:\\s20\\)$'); await go(16); out.live = await says('\\(you:\\s16\\)$');
    if (shot) await pg.screenshot({ path: `${shot}/lumen-out-${w}.png` });
    await pg.evaluate(() => { window.__lumen.game.stats.lumen = 1; }); out.back = await says('^Relight \\w+ dormant Spires');
    await go(0); await says('Core Matrix'); await pg.click('#matrix-btn'); out.core = await tab() === 'core'; await pg.click('#matrix-close');
    await go(20); await pg.evaluate(() => { window.__lumen.game.bank.lumen = 10; });
    out.ready = await says(touch ? '^Research ready — back to the Nexus$' : '^Research ready — press E at the Nexus$');
    await go(0); out.home = await says(touch ? '^Research ready: tap Core Matrix$' : '^Research ready: press E$');
    if (shot) await pg.screenshot({ path: `${shot}/lumen-home-${w}.png` });
    await pg.click('#matrix-btn'); out.opens = await tab() === 'research';
    out.echo = await pg.evaluate(() => [...document.querySelectorAll('#upgrade-list .upgrade')].some(r => /Mines beside you, a quarter more ore, or defends you/.test(r.textContent)));
    if (shot) await pg.screenshot({ path: `${shot}/lumen-sheet-${w}.png` });
    await pg.click('#matrix [data-tab="core"]'); await pg.click('#matrix-close'); out.after = await says(touch ? '^Tap Core Matrix to upgrade$' : 'for the Core Matrix$');
    await pg.click('#matrix-btn'); out.once = await tab() === 'core';
    check(`S-119b at ${w} × ${h}: the ● line replaces the goal line and counts live, the first ● brings the goal back; Research ready out there and at the Nexus, the sheet opens on Research that once, then on the tab you left; the Echo's row says what it earns`,
      Object.values(out).every(Boolean), J(out));
    await ctx.close();
  }
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.LUMENLINE_SHOT });

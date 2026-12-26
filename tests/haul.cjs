// S-119a (M46, D-505 / D-510): the long way home, said. The hold filled ≥ 36 cells from the Nexus on two trips, no Relay ever carried or
// placed: the "Cargo full" line names the Relay (≥ 24 cells out, where one may stand), and at the Nexus, once the bank covers one, the
// slot says where to craft it. Fails on v1.39.361 (no haul.js). smoke.cjs calls both. Usage: node tests/haul.cjs   (HAUL_SHOT=dir)
const { newWorld } = require('./pinworld.cjs');
const quiet = new Proxy({}, { get: () => () => {} });
const J = JSON.stringify;

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { makeTutorial } = await import('../src/tutorial.js');
  const { makeRelay } = await import('../src/craft.js');
  const { haulTick, haulFar, fullLine, haulCraft, FULL_LINE, HAUL_LINE } = await import('../src/haul.js');
  const make = (mode, save) => new Game({ seed: 4242, mode, audio: quiet, size: 256, save });
  const at = (g, d) => { g.player.x = g.nexus.x + d * 32; g.player.y = g.nexus.y; haulTick(g); };
  const fill = (g, n) => { g.cargo.shard = n ?? g.stat('cargo'); haulTick(g); };
  const trip = (g, d) => { at(g, d); fill(g); const line = fullLine(g); at(g, 0); fill(g, 0); return line; };
  const poor = g => Object.assign(g.bank, { shard: 40, prism: 11 }), rich = g => Object.assign(g.bank, { shard: 40, prism: 12 });
  const run = mode => {
    const o = {}; let g = make(mode); rich(g);
    o.one = trip(g, 36) === FULL_LINE && !haulCraft(g);
    o.near = trip(g, 35) === FULL_LINE && !haulFar(g);
    o.two = trip(g, 36) === HAUL_LINE;
    o.nexus = haulCraft(g); poor(g); o.short = !haulCraft(g); rich(g);
    at(g, 24); fill(g); o.stands = fullLine(g) === HAUL_LINE; at(g, 23); o.closer = fullLine(g) === FULL_LINE && !haulCraft(g);
    const back = make(mode, g.toSave()); haulTick(back); o.reload = !haulFar(back) && back.haul.far === 0;
    g.craft.relay = 1; haulTick(g); o.crafted = !haulFar(g); g.craft.relay = 0; haulTick(g); o.forGood = !haulFar(g) && trip(g, 60) === FULL_LINE;
    g = make(mode); at(g, 50); fill(g); fill(g, 5); fill(g); fill(g, 0); fill(g); o.oneTrip = g.haul.far === 1; // robbed or woven from, filled again
    g = make(mode); g.relays.push(makeRelay(g.world, 100)); trip(g, 50); trip(g, 50); o.placed = !haulFar(g);
    g = make(mode); g.demo = true; trip(g, 50); trip(g, 50); o.demo = !haulFar(g) && !g.haul;
    g = make(mode); g.tutorial = makeTutorial(g); trip(g, 50); trip(g, 50); o.tutorial = !haulFar(g);
    return o;
  };
  const d = run('drift'), s = run('surge'), bad = o => Object.keys(o).filter(k => !o[k]);
  check('S-119a haul: two trips filled ≥ 36 cells out name the Relay, one or a nearer one does not, nor two fills of one trip; < 24 cells out the arrow\'s line; at the Nexus only with 40 ◆ + 12 ▲; a Relay carried or placed ends it for good; a load counts anew; never the title\'s world or the tutorial; both modes',
    Object.keys(d).length === 14 && !bad(d).length && !bad(s).length, J({ drift: bad(d), surge: bad(s) }));
}

async function browserChecks(browser, url, check, errors, shot) {
  for (const [w, h, touch] of [[1280, 800, false], [390, 844, true]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }), pg = await ctx.newPage();
    pg.on('pageerror', e => errors.push('haul: ' + e.message));
    await pg.goto(url); await pg.waitForFunction(() => window.__lumen); await newWorld(pg, touch);
    await pg.waitForFunction(() => window.__lumen.game.stats.time > 0.2);
    const go = (d, full) => pg.evaluate(([d, full]) => { const g = window.__lumen.game, p = g.player; g.god = true; g.stats.mined = 50; g.stats.upgrades = 1;
      p.x = g.nexus.x + d * 32; p.y = g.nexus.y; p.vx = p.vy = 0; const cx = Math.floor(p.x / 32), cy = Math.floor(p.y / 32);
      if (d) for (let y = -2; y <= 2; y++) for (let x = -3; x <= 3; x++) g.world.cells[(cy + y) * g.world.w + cx + x] = 0;
      g.cargo.prism = g.cargo.lumen = 0; g.cargo.shard = full ? g.stat('cargo') : 0; }, [d, full]);
    const says = re => pg.waitForFunction(r => new RegExp(r).test(document.getElementById('hint').textContent), re, { timeout: 5000 }).then(() => true, () => false);
    const out = {};
    await go(40, true); out.first = await says('^Cargo full — follow the arrow'); await go(0, false);
    await pg.evaluate(() => Object.assign(window.__lumen.game.bank, { shard: 40, prism: 12 })); out.before = await says(touch ? '^Tap Core Matrix to upgrade$' : 'for the Core Matrix$');
    await go(40, true); out.second = await says('^Cargo full\\. A Relay ⊕ \\(Craft\\) would bank it out here$');
    if (shot) await pg.screenshot({ path: `${shot}/haul-out-${w}.png` });
    await go(0, false); out.nexus = await says(`^${touch ? 'Tap Core Matrix' : 'Press E'}, then Craft: a Relay ⊕ banks far ore$`);
    if (shot) await pg.screenshot({ path: `${shot}/haul-nexus-${w}.png` });
    await pg.click('#matrix-btn'); await pg.click('#matrix [data-tab="craft"]');
    out.row = await pg.evaluate(() => [...document.querySelectorAll('#upgrade-list .upgrade')].some(r => /A miner far out earns a third more with one\./.test(r.textContent)));
    if (shot) await pg.screenshot({ path: `${shot}/haul-craft-${w}.png` });
    await pg.evaluate(() => { document.querySelector('#upgrade-list [data-id="relay"] .buy').click(); document.getElementById('matrix-close').click(); });
    out.crafted = await pg.evaluate(() => window.__lumen.game.craft.relay) === 1 && !(await pg.waitForTimeout(300)) && await pg.evaluate(() => !/Relay ⊕ banks/.test(document.getElementById('hint').textContent));
    await go(40, true); out.after = await says('^Cargo full — follow the arrow');
    check(`S-119a at ${w} × ${h}: first far fill today's line, the second names the Relay, the Nexus says where to craft it, the Craft row says what it earns; crafted: today's lines again`,
      Object.values(out).every(Boolean), J(out));
    await ctx.close();
  }
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.HAUL_SHOT });

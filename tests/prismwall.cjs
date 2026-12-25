// S-110c (D-454, B-173): the ▲ wall says where Prisms grow. With every Core row at level 2, 40 ◆ and 0 ▲ (▲ the only thing in the
// way), the Core tab ends with prismHint and the hint slot shows it outside the Nexus (Surge adds the Glitch drop); 3 ▲ or 10 ◆
// (◆ the limit) shows neither; PRISM_D left a pinned world's cells as they were. Fails on v1.32.319 (no prismwall.js).
// smoke.cjs calls both. Usage: node tests/prismwall.cjs   (PRISMWALL_SHOT=path.png)
const { newWorld } = require('./pinworld.cjs');
const quiet = new Proxy({}, { get: () => () => {} });
const J = JSON.stringify;
const WORLD_HASH = 3264194084; // FNV-1a of the pinned seed's 256 cells, taken on v1.32.318 (before PRISM_D)

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { UPGRADES, PRISM_D, prismHint } = await import('../src/config.js');
  const { prismWall, prismWallHint } = await import('../src/prismwall.js');
  const make = (mode, shard, prism, carried = 0) => {
    const g = new Game({ seed: 4242, mode, audio: quiet, size: 160 });
    for (const u of UPGRADES) g.upgrades[u.id] = 2;
    Object.assign(g.bank, { shard, prism }); g.cargo.prism = carried; return g;
  };
  const read = g => [prismWall(g), prismWallHint(g)];
  const out = { wall: read(make('drift', 40, 0)), prisms: read(make('drift', 40, 3)), poor: read(make('drift', 10, 0)), carried: read(make('drift', 40, 0, 1)), surge: read(make('surge', 40, 0)) };
  const lone = make('drift', 40, 0); for (const u of UPGRADES) lone.upgrades[u.id] = lone.topLevel(u); out.maxed = read(lone);
  const dh = make('drift', 40, 0); dh.upgrades.hull = 0; out.driftHull = read(dh); // hidden in Drift at 0: not a row
  check('S-110c prismwall: rows at 2, 40 ◆, 0 ▲ is the wall (tab + hint); 3 ▲, 10 ◆ or all maxed is not; a carried ▲ ends the hint only; hidden Drift Integrity ignored',
    J(out.wall) === '[true,true]' && J(out.prisms) === '[false,false]' && J(out.poor) === '[false,false]' && J(out.carried) === '[true,false]'
    && J(out.surge) === '[true,true]' && J(out.maxed) === '[false,false]' && J(out.driftHull) === '[true,true]', J(out));
  check('S-110c / S-113a prismHint: Drift says where (PRISM_D+ cells, the Veil) and refract; Surge the Glitch drop and refract',
    PRISM_D === 32 && prismHint('drift') === 'Prisms ▲ grow 32+ cells out, in the Veil · or refract ◆ at the Nexus'
    && prismHint('surge') === 'Prisms ▲ grow 32+ cells out · Glitches drop them · or refract ◆', J([prismHint('drift'), prismHint('surge')]));
  const g = new Game({ seed: (0.42 * 2 ** 31) | 0, mode: 'drift', audio: quiet, size: 256 }); (await import('../src/work.js')).clearWorks(g); // S-118a1: halls back to generated ground
  let h = 2166136261; for (const c of g.world.cells) h = Math.imul(h ^ c, 16777619) >>> 0;
  check('S-110c PRISM_D: the pinned world\'s cells unchanged', h === WORLD_HASH, String(h));
}

async function browserChecks(browser, url, check, errors, shot) {
  const pg = await browser.newPage({ viewport: { width: 800, height: 600 } });
  pg.on('pageerror', e => errors.push('prismwall: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await newWorld(pg); await pg.waitForTimeout(300);
  const set = (mode, shard, prism, out) => pg.evaluate(([mode, shard, prism, out]) => {
    const g = window.__lumen.game; g.god = true; g.mode = mode; for (const k in g.upgrades) g.upgrades[k] = 2;
    Object.assign(g.bank, { shard, prism }); g.cargo.prism = 0; g.stats.mined = 50; g.stats.upgrades = 12;
    g.player.x = g.nexus.x + out; g.player.y = g.nexus.y;
  }, [mode, shard, prism, out]);
  const hint = () => pg.evaluate(() => { const h = document.getElementById('hint'); return h.classList.contains('hidden') ? '' : h.textContent; });
  const tab = async () => { // nothing is open here: Esc would open the pause menu (S-114a)
    await pg.evaluate(() => { const g = window.__lumen.game; g.player.x = g.nexus.x; g.player.y = g.nexus.y + 30; }); await pg.waitForTimeout(200);
    await pg.click('#matrix-btn'); await pg.waitForTimeout(200);
    const t = await pg.evaluate(() => { const e = document.querySelector('#upgrade-list .prism-wall'); return e ? e.textContent : ''; });
    await pg.click('#matrix-close'); await pg.waitForTimeout(150); return t; };
  const out = {};
  await set('drift', 40, 0, 300); await pg.waitForTimeout(250); out.hint = await hint(); out.tab = await tab();
  await set('surge', 40, 0, 300); await pg.waitForTimeout(250); out.surgeHint = await hint(); out.surgeTab = await tab();
  if (shot) { await pg.click('#matrix-btn'); await pg.waitForTimeout(200); await pg.evaluate(() => document.querySelector('#upgrade-list .prism-wall').scrollIntoView()); await pg.waitForTimeout(100); await pg.screenshot({ path: shot }); await pg.click('#matrix-close'); }
  await set('drift', 40, 3, 300); await pg.waitForTimeout(250); out.prismHint = await hint(); out.prismTab = await tab();
  await set('drift', 10, 0, 300); await pg.waitForTimeout(250); out.poorHint = await hint(); out.poorTab = await tab();
  const D = 'Prisms ▲ grow 32+ cells out, in the Veil · or refract ◆ at the Nexus', S = 'Prisms ▲ grow 32+ cells out · Glitches drop them · or refract ◆'; // S-113a: + refract (2 lines at 320 Large)
  check('S-110c prismwall (browser): the wall puts the line in the hint slot and at the end of the Core tab (Surge wording in Surge); 3 ▲ or 10 ◆ shows neither',
    out.hint === D && out.tab === D && out.surgeHint === S && out.surgeTab === S && !out.prismHint.includes('Prisms') && !out.prismTab && !out.poorHint.includes('Prisms') && !out.poorTab, J(out));
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.PRISMWALL_SHOT });

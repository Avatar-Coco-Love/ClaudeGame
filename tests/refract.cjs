// S-113a (D-469, D-470): refract. A Core Matrix row short only of Prisms ▲ takes REFRACT_RATE ◆ per missing ▲ (the bank's ▲
// first). Node: rows at level 2, 200 ◆ 0 ▲ → "or 44 ◆", the buy leaves 156 ◆ and level 3; 1 ▲ banked → 32 ◆ and 0 ▲ left; too
// few ◆, an Overdrive level, an affordable row or a non-▲ shortfall → no price; Nexus / Spire prices untouched (buy without the
// flag never refracts). Browser: the Core tab shows "or 44 ◆" and a tap buys it; the ▲ wall line beats an anomaly in range
// (B-178). Fails on v1.35.333 (no refractCost; the anomaly line won the hint slot). smoke.cjs calls both.
// Usage: node tests/refract.cjs   (REFRACT_SHOT=path.png)
const quiet = new Proxy({}, { get: () => () => {} });
const J = JSON.stringify;

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { UPGRADES, REFRACT_RATE, upgradeCost } = await import('../src/config.js');
  const { refractCost, canRefract } = await import('../src/prismwall.js');
  const make = (shard, prism, level = 2, size = 160) => {
    const g = new Game({ seed: 4242, mode: 'drift', audio: quiet, size });
    for (const u of UPGRADES) g.upgrades[u.id] = level;
    Object.assign(g.bank, { shard, prism }); return g;
  };
  const out = {};
  const a = make(200, 0); out.price = refractCost(a, 'beam'); out.plain = a.buy('beam'); out.buy = a.buy('beam', { refract: true });
  out.after = [a.bank.shard, a.bank.prism, a.upgrades.beam];
  const b = make(200, 1); out.price2 = refractCost(b, 'beam'); b.buy('beam', { refract: true }); out.after2 = [b.bank.shard, b.bank.prism, b.upgrades.beam];
  out.poor = refractCost(make(43, 0), 'beam'); out.poorBuy = make(43, 0).buy('beam', { refract: true });
  out.afford = refractCost(make(200, 2), 'beam'); // affordable outright: the normal price only
  const c = make(200, 2); c.buy('beam', { refract: true }); out.affordBuy = [c.bank.shard, c.bank.prism]; // the flag never overpays
  const o = make(5000, 0, 0, 256); const beam = UPGRADES.find(u => u.id === 'beam'); o.upgrades.beam = beam.max; out.over = refractCost(o, 'beam'); // Overdrive: ◆ + ≈ + ⬟
  const m = make(5000, 0, 0, 160); m.upgrades.beam = beam.max; out.maxed = refractCost(m, 'beam');
  out.low = refractCost(make(200, 0, 1), 'beam'); // level 1: no ▲ in the price
  check('S-113a refract: rows at 2, 200 ◆ 0 ▲ price 44 ◆ (20 + 12 × 2); the plain buy refuses, the refract buy leaves 156 ◆, level 3',
    REFRACT_RATE === 12 && out.price === 44 && out.plain === false && out.buy === true && J(out.after) === '[156,0,3]', J(out));
  check('S-113a refract: 1 ▲ banked goes first (20 + 12 = 32 ◆, ▲ to 0); 43 ◆ is too few; an affordable, Overdrive, maxed or ▲-free row shows no price',
    out.price2 === 32 && J(out.after2) === '[168,0,3]' && out.poor === 0 && out.poorBuy === false && out.afford === 0 && J(out.affordBuy) === '[180,0]'
    && out.over === 0 && out.maxed === 0 && out.low === 0 && canRefract(make(200, 0), 'beam') && !canRefract(make(10, 0), 'beam'), J(out));
  const whole = UPGRADES[0].max === 8 && Array.from({ length: 8 }, (_, l) => upgradeCost(l)), sum = UPGRADES.reduce((a, u) => { for (let l = 0; l < u.max; l++) { a[0] += upgradeCost(l).shard; a[1] += upgradeCost(l).prism; } return a; }, [0, 0]);
  check('S-113c prices (D-501): ◆ 8 × 1.6 a level, ▲ 2 a level from level 2; a whole Matrix takes about 1,960 ◆ and 164 ▲',
    J(whole.map(c => c.shard)) === '[8,13,20,33,52,84,134,215]' && J(whole.map(c => c.prism)) === '[0,0,2,4,6,8,10,12]' && Math.abs(sum[0] - 1960) <= 10 && sum[1] === 164, J({ whole, sum }));
  { const out = await require('./gates.cjs').run('pacerun.mjs'), line = k => out.split('\n').find(l => l.startsWith(k)) || '';
    check('S-113c the reward gate: ≥ 85 % of 48 seeds a mode wait ≤ 3 min for the next upgrade all through the first 15 min, median ≤ 165 s, no opening under 45 s; Drift and Surge buy alike at 15 and 45 min, 0.88–1.12 (pacerun.mjs)',
      /gate: pace PASS \(S-113c, 48 seeds/.test(out) && ['drift pace', 'surge pace', 'promise'].every(k => / ok$/.test(line(k))), ['drift pace', 'surge pace', 'promise'].map(line).join(' | ')); }
  // The cadence (tools/pacerun.mjs, ~1 s a run): a greedy miner's longest upgrade gap in 15 min, refract on vs off (the old game).
  const { paceRun } = await import('../tools/pacerun.mjs');
  const pace = ['drift', 'surge'].map(mode => [paceRun(2, mode).gap, paceRun(2, mode, { refract: false }).gap].map(s => Math.round(s)));
  check('S-113a pacerun: seed 2, both modes: the longest upgrade gap in 15 min ≤ 200 s with refract, under half of the old game\'s',
    pace.every(([on, off]) => on <= 200 && on * 2 < off), J(pace));
}

async function browserChecks(browser, url, check, errors, shot) {
  const pg = await browser.newPage({ viewport: { width: 800, height: 600 } });
  pg.on('pageerror', e => errors.push('refract: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await require('./pinworld.cjs').newWorld(pg); await pg.waitForTimeout(300);
  const out = await pg.evaluate(() => { const g = window.__lumen.game; g.god = true; for (const k in g.upgrades) g.upgrades[k] = 2;
    Object.assign(g.bank, { shard: 200, prism: 0 }); g.cargo.prism = 0; g.stats.mined = 50; g.stats.upgrades = 12;
    g.player.x = g.nexus.x; g.player.y = g.nexus.y + 30; return {}; });
  await pg.waitForTimeout(200); await pg.click('#matrix-btn'); await pg.waitForTimeout(200);
  out.row = await pg.evaluate(() => { const b = document.querySelector('#upgrade-list [data-id="beam"] .buy.refract'); return b ? b.textContent.replace(/\s+/g, ' ').trim() : ''; });
  out.rows = await pg.evaluate(() => document.querySelectorAll('#upgrade-list .buy.refract').length);
  if (shot) await pg.screenshot({ path: shot });
  await pg.click('#upgrade-list [data-id="beam"] .buy.refract'); await pg.waitForTimeout(150);
  out.after = await pg.evaluate(() => { const g = window.__lumen.game; return [g.bank.shard, g.bank.prism, g.upgrades.beam]; });
  out.left = await pg.evaluate(() => document.querySelectorAll('#upgrade-list .buy.refract').length); // 156 ◆: still enough for the other rows' 44
  await pg.click('#matrix-close'); await pg.waitForTimeout(150);
  // B-178: at the wall (40 ◆, 0 ▲), standing by a charged anomaly site, the ▲ wall line holds the hint slot.
  out.hint = await pg.evaluate(async () => { const g = window.__lumen.game, { siteCharged } = await import('/src/anomaly.js'), { CELL } = await import('/src/config.js');
    for (const k in g.upgrades) g.upgrades[k] = 2; Object.assign(g.bank, { shard: 40, prism: 0 }); g.anomaly.taught = false;
    const i = g.anomaly.sites.findIndex((s, i) => siteCharged(g, i) && Math.hypot((s.x + 0.5) * CELL - g.nexus.x, (s.y + 0.5) * CELL - g.nexus.y) > 12 * CELL);
    const s = g.anomaly.sites[i]; g.player.x = (s.x + 0.5) * CELL + 2 * CELL; g.player.y = (s.y + 0.5) * CELL; return i; });
  await pg.waitForTimeout(250);
  out.near = await pg.evaluate(() => window.__lumen.game.anomaly.near);
  out.line = await pg.evaluate(() => { const h = document.getElementById('hint'); return h.classList.contains('hidden') ? '' : h.textContent; });
  check('S-113a refract (browser): the Core tab shows "or ◆44" on every ▲-short row; a tap buys the level (156 ◆, 0 ▲, level 3)',
    out.row === 'or ◆44' && out.rows >= 5 && J(out.after) === '[156,0,3]' && out.left >= 4, J(out));
  check('S-113a (B-178): by a charged anomaly at the ▲ wall the hint slot reads the wall line, not the anomaly',
    out.hint >= 0 && out.near === true && out.line.startsWith('Prisms ▲ grow') && out.line.endsWith('or refract ◆ at the Nexus'), J(out));
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.REFRACT_SHOT });

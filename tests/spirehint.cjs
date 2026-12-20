// S-111a (M40, D-459): the goal said. After the first upgrade and before any Spire is seen, the hint slot reads goalLine
// ("Five dormant Spires wait past 64 cells out …"), both modes; 0 upgrades, a seen Spire or the tutorial: not; the ▲ wall
// line wins over it. At 320 × 568 Large text the line takes ≤ 2 lines. Fails on v1.33.323 (no spirehint.js).
// smoke.cjs calls both. Usage: node tests/spirehint.cjs   (SPIREHINT_SHOT=path.png)
const { newWorld } = require('./pinworld.cjs');
const quiet = new Proxy({}, { get: () => () => {} });
const J = JSON.stringify;
const LINE = 'Five dormant Spires wait past 64 cells out: find and relight them';

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { goalLine } = await import('../src/config.js');
  const { goalHint } = await import('../src/spirehint.js');
  const { makeTutorial } = await import('../src/tutorial.js');
  const make = (mode, ups) => { const g = new Game({ seed: 4242, mode, audio: quiet, size: 256 }); g.stats.upgrades = ups; return g; };
  const seen = make('drift', 1); seen.spires[2].seen = true;
  const saved = make('surge', 1); saved.spires[0].seen = true;
  const back = new Game({ seed: 4242, mode: 'surge', audio: quiet, size: 256, save: saved.toSave() }); back.stats.upgrades = 1; // a loaded save: spireCount unset
  const tut = make('drift', 1); tut.tutorial = makeTutorial(tut);
  const out = { drift: goalHint(make('drift', 1)), surge: goalHint(make('surge', 1)), none: goalHint(make('drift', 0)), seen: goalHint(seen), loaded: goalHint(back), tut: goalHint(tut) };
  check('S-111a goalHint: 1 upgrade, no Spire seen → on (both modes); 0 upgrades, a seen Spire (also from a loaded save) or the tutorial → off',
    J(out) === J({ drift: true, surge: true, none: false, seen: false, loaded: false, tut: false }), J(out));
  check('S-111a goalLine: from SPIRE_COUNT and SPIRE_D[0]', goalLine() === LINE, goalLine());
}

async function browserChecks(browser, url, check, errors, shot) {
  const pg = await browser.newPage({ viewport: { width: 320, height: 568 } });
  pg.on('pageerror', e => errors.push('spirehint: ' + e.message));
  await pg.goto(url); await pg.evaluate(() => localStorage.setItem('lumencore.settings.v1', JSON.stringify({ largeText: true, tutorialAsked: true })));
  await pg.reload(); await pg.waitForTimeout(200);
  await newWorld(pg); await pg.waitForTimeout(300);
  const set = (mode, ups, wall = false, seenOne = false) => pg.evaluate(([mode, ups, wall, seenOne]) => {
    const g = window.__lumen.game; g.god = true; g.mode = mode; g.stats.mined = 50; g.stats.upgrades = ups; g.cargo.prism = 0;
    for (const k in g.upgrades) g.upgrades[k] = wall ? 2 : 0; Object.assign(g.bank, wall ? { shard: 40, prism: 0 } : { shard: 0, prism: 0 });
    for (const s of g.spires) s.seen = false; if (seenOne) g.spires[0].seen = true;
    g.player.x = g.nexus.x + 300; g.player.y = g.nexus.y;
  }, [mode, ups, wall, seenOne]);
  const hint = () => pg.evaluate(() => { const h = document.getElementById('hint'); if (h.classList.contains('hidden')) return { t: '', lines: 0 };
    const lh = parseFloat(getComputedStyle(h).lineHeight) || parseFloat(getComputedStyle(h).fontSize) * 1.2;
    const r = document.createRange(); r.selectNodeContents(h); return { t: h.textContent, lines: Math.round(r.getBoundingClientRect().height / lh) }; });
  const out = {};
  await set('drift', 1); await pg.waitForTimeout(250); out.drift = await hint();
  if (shot) await pg.screenshot({ path: shot });
  await set('surge', 1); await pg.waitForTimeout(250); out.surge = await hint();
  await set('drift', 0); await pg.waitForTimeout(250); out.none = (await hint()).t;
  await set('drift', 1, false, true); await pg.waitForTimeout(250); out.seen = (await hint()).t;
  await set('drift', 12, true); await pg.waitForTimeout(250); out.wall = (await hint()).t;
  check('S-111a goal line (browser, 320 × 568 Large): in the hint slot after an upgrade (both modes, ≤ 2 lines); not at 0 upgrades or once a Spire is seen; the ▲ wall line wins',
    out.drift.t === LINE && out.surge.t === LINE && out.drift.lines >= 1 && out.drift.lines <= 2 && out.none !== LINE && out.seen !== LINE && out.wall.startsWith('Pink Prisms ▲'), J(out));
  const texts = await pg.evaluate(() => ({ card: document.querySelector('#tut-done .end-lead').textContent, guide: '' }));
  await pg.goto(url); await pg.waitForTimeout(200); await pg.click('#guide-btn'); await pg.waitForTimeout(200);
  texts.guide = await pg.evaluate(() => { const e = document.querySelector('#guide .g-spires'); return e ? e.textContent : ''; });
  check('S-111a: the Guide has a Spires paragraph (count, band, 80 ▲, light all five); the tutorial finish card names the five Spires',
    texts.guide.startsWith('Spires The world\'s goal. Five dormant Spires stand 64–74 cells out.') && texts.guide.includes('(80 each)') && texts.guide.endsWith('Light all five to end the world.')
    && texts.card.endsWith('Out in a world, find and relight the five Spires.'), J(texts));
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.SPIREHINT_SHOT });

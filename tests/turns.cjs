// D-520 (playtest, session 429). smoke.cjs calls both. Node (the real Game.update): a stick held slantwise in a one-cell tunnel is never pinned at a
// side tunnel's corner (B-194), a stick a little off straight flies on past it, a creature's own assist is as it was. Browser: what the same report
// found on the HUD (names, labels, scrollers, the line at the Nexus). S-121: the late turn is in within 0.6 s.
// Usage: node tests/turns.cjs [--browser] (TURNS_SHOT=prefix: the Nexus, the Guide and the Log, desktop + phone)
const { newWorld } = require('./pinworld.cjs');
const quiet = new Proxy({}, { get: () => () => {} });

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js'), { moveBody } = await import('../src/body.js');
  const { T, CELL } = await import('../src/config.js');
  const g = new Game({ seed: 41, mode: 'drift', audio: quiet }), w = g.world, cx = Math.floor(g.nexus.x / CELL), cy = Math.floor(g.nexus.y / CELL), p = g.player;
  g.spawnTimer = 1e9;
  /** All rock 14 cells round the Nexus but the '.' of `rows` (top left at cx, cy). */
  const carve = rows => {
    for (let y = cy - 14; y <= cy + 14; y++) for (let x = cx - 14; x <= cx + 14; x++) w.cells[w.idx(x, y)] = T.ROCK;
    rows.forEach((r, j) => [...r].forEach((c, i) => { if (c === '.') w.cells[w.idx(cx + i, cy + j)] = T.EMPTY; }));
  };
  const put = (x, y) => Object.assign(p, { x: (cx + x) * CELL, y: (cy + y) * CELL, vx: 0, vy: 0 });
  const at = () => ({ x: p.x / CELL - cx, y: p.y / CELL - cy });
  const step = (x, y, n = 1, fire = false, fps = 60) => { const l = Math.max(1, Math.hypot(x, y)); for (let k = 0; k < n; k++) g.update(1 / fps, { move: { x: x / l, y: y / l }, aim: null, fire }); };
  const SIDE = ['#####.######', '#####.######', '#####.######', '#..........#', '############'];

  carve(SIDE);
  // a stick held right and half up, from many starts, at 30 / 60 / 144 fps: in, never pinned under the corner
  const bad = [];
  for (const fps of [30, 60, 144]) for (let x = 1.4; x < 2.4; x += 0.13) for (const y of [3.32, 3.5, 3.68]) {
    put(x, y); step(0.9, -0.45, 2 * fps, false, fps); if (at().y > 2.6) bad.push(`${fps}: ${x.toFixed(2)}, ${y}`);
  }
  check('D-520 turn: a stick held slantwise past a side tunnel goes in, from 72 starts (it was pinned at the corner)', !bad.length, `${bad.length} pinned: ${bad.slice(0, 4).join(' · ')}`);
  // slightly off straight: past the side tunnel and on
  put(1.5, 3.5); step(0.98, -0.2, 130); check('D-520 turn: a stick a little off straight flies on past a side tunnel', at().x > 9, JSON.stringify(at()));

  // S-121 the late turn: flying right, then only Up from e px past the side tunnel's middle: s until in it (Infinity: a dead stop)
  const late = (e, fps = 60) => {
    put(1.5, 3.5); while (at().x < 5.5 + e / CELL) step(1, 0, 1, false, fps);
    for (let k = 0; k < 3 * fps; k++) { step(0, -1, 1, false, fps); if (at().y < 2.6) return (k + 1) / fps; } return Infinity;
  };
  const run = [30, 60, 144].flatMap(fps => [-24, -12, 0, 8, 12, 16, 20, 24].map(e => [fps, e, late(e, fps)])), slow = run.filter(r => r[2] > 0.6);
  check('S-121 turn: Up pressed from 24 px early to 24 px late is in the side tunnel in ≤ 0.6 s, at 30 / 60 / 144 fps (it crawled at 28 px/s, or stopped dead from 12 px late)', !slow.length, slow.map(r => `${r[0]} fps, ${r[1]} px: ${r[2]}`).join(' · '));
  p.vx = p.vy = 0; g.upgrades.thrust = 4; const fast = [-24, 0, 16].map(e => late(e)); g.upgrades.thrust = 0;
  check('S-121 turn: at Thrusters 4 too, up to 16 px late', fast.every(v => v <= 0.6), fast.join(', '));
  // digging the wall 0.9 cell beside the gap stays put; flying there slides over
  const beside = fire => { put(6.4, 3.32); step(0, 0, 5); for (let k = 0; k < 20; k++) g.update(1 / 60, { move: { x: 0, y: -1 }, aim: { x: 0, y: -1 }, fire }); return at(); };
  const digs = beside(true); carve(SIDE); const flies = beside(false);
  check('S-121 turn: digging the wall 0.9 cell beside a gap stays put, flying there slides over', Math.abs(digs.x - 6.4) < 0.02 && flies.x < 5.8, JSON.stringify({ digs, flies }));
  // straight into the middle of a lone rock: round it, not a dead stop
  carve(['###########', '#.........#', '#.........#', '#....#....#', '#.........#', '#.........#', '###########']);
  put(5.5, 5.4); step(0, -1, 90); check('S-121 turn: Up into the middle of a lone rock flies round it', at().y < 2.6, JSON.stringify(at()));

  // a creature's assist: the half-cell reach, untouched
  carve(SIDE);
  const crawl = off => { const b = { x: (cx + 5.5) * CELL + off, y: (cy + 3.5) * CELL, r: 10 }; for (let k = 0; k < 60; k++) moveBody(w, b, 0, -2, true); return b.y / CELL - cy < 2.5; };
  check('D-520 turn: a hunter still reaches 0.55 cell across, no farther (its pace is what the gates tuned)', crawl(20) && !crawl(28), `20 px ${crawl(20)}, 28 px ${crawl(28)}`);
}

async function browserChecks(browser, url, check, errors, shot) {
  for (const [width, height, touch] of [[1280, 720, false], [390, 844, true]]) {
    const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch }), pg = await ctx.newPage();
    pg.on('pageerror', e => errors.push(e.message)); pg.on('console', m => m.type() === 'error' && errors.push(m.text()));
    await pg.goto(url); await newWorld(pg);
    const r = await pg.evaluate(() => {
      const name = e => (e.getAttribute('aria-label') || '').trim(), labels = [...document.querySelectorAll('label')];
      return { loose: labels.filter(l => !l.control).map(l => l.textContent), bare: [...document.querySelectorAll('input, textarea, select')].filter(i => !i.labels.length && !name(i)).map(i => i.id),
        icons: ['mute-btn', 'menu-btn', 'log-btn'].filter(id => !name(document.getElementById(id)) || !document.getElementById(id).title),
        bars: ['guide', 'log', 'settings', 'matrix', 'history', 'title'].map(id => { const c = getComputedStyle(document.querySelector(`#${id} .sheet`) || document.getElementById(id)); return `${c.scrollbarColor}|${c.colorScheme}`; }) };
    });
    check(`D-520 HUD at ${width}: every <label> has its field and every field a name; ♪ and ≡ are named; every sheet's scroller is dark`,
      !r.loose.length && !r.bare.length && !r.icons.length && r.bars.every(b => /^rgba\(90, 120, 255.*\|dark$/.test(b)), JSON.stringify(r));
    const says = (up, shard, mined) => pg.evaluate(([up, shard, mined]) => { const g = window.__lumen.game; g.stats.upgrades = up; g.bank.shard = shard; g.stats.mined = mined; g.player.x = g.nexus.x; g.player.y = g.nexus.y + 40; }, [up, shard, mined])
      .then(() => pg.waitForTimeout(250)).then(() => pg.evaluate(() => ({ t: document.getElementById('hint').textContent, shown: !document.getElementById('hint').classList.contains('hidden'), b: document.getElementById('matrix-btn').getBoundingClientRect().width > 0 })));
    const first = await says(0, 30, 20); if (shot) await pg.screenshot({ path: `${shot}-nexus-${width}.png` });
    const later = await says(3, 30, 40);
    check(`D-520 HUD at ${width}: at the Nexus the Core Matrix button stands alone; the line under it only announces the first upgrade, and never repeats its key`,
      first.b && later.b && first.t === 'Upgrade ready: open the Core Matrix' && (later.t === '' || !later.shown), JSON.stringify({ first, later }));
    // B-196 (audit 430): the crystal line goes at the 12th cell, though nothing else on the HUD changed (plain rock dug: it hung on until the next pickup)
    const dug = await says(3, 30, 11), gone = await says(3, 30, 12);
    check(`B-196 HUD at ${width}: "Cyan crystal veins" goes at the 12th cell dug, with nothing else changed`, dug.t.startsWith('Cyan crystal') && dug.shown && !gone.t.startsWith('Cyan'), JSON.stringify({ dug, gone }));
    if (shot) { await pg.evaluate(() => document.getElementById('menu-btn').click()); await pg.click('#guide-btn'); await pg.waitForTimeout(150); await pg.screenshot({ path: `${shot}-guide-${width}.png` });
      await pg.evaluate(() => document.querySelector('#guide [data-open="log"]').click()); await pg.waitForTimeout(150); await pg.screenshot({ path: `${shot}-log-${width}.png` }); }
    await ctx.close();
  }
}
module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.TURNS_SHOT });

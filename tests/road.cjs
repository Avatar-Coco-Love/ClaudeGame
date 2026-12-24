// S-117a light roads checks (road.js, D-479). smoke.cjs calls both. Node: what joins (distance, rock, corners, Weave), what is
// powered, the realized speed on and off a road, a wall at top speed, a tow, pick-up and re-lay, an old save, rebuild count.
// Browser: carve and place with the real B key, the line on the floor and the minimap, the toast once, the cost a frame.
// ROAD_SHOT=file writes a 1280×720 screenshot.
const { newWorld } = require('./pinworld.cjs');
const quiet = new Proxy({}, { get: () => () => {} });
const go = (x = 0, y = 0, more = {}) => ({ move: { x, y }, aim: null, fire: false, ...more });
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { upgradeSave } = await import('../src/save.js');
  const { T, CELL, BEACON_STOCK, NEXUS_RADIUS, UPGRADES } = await import('../src/config.js');
  const { ROAD_LINK, ROAD_SPEED, WEAVE_LIFE_S } = { ...(await import('../src/config.js')), ...(await import('../src/config-2.js')) };
  const { roadGraph, lineCells, onRoad } = await import('../src/road.js');
  const { layWoven } = await import('../src/weave.js');
  const cues = [], audio = new Proxy({}, { get: (_, k) => (...a) => { if (k === 'beacon') cues.push(!!a[0]); } });
  /** A quiet world, all rock but an open hall round the Nexus's row (dy -3…3, out to dx 60). `lay` sets Beacons through B. */
  const world = (opts = {}) => {
    const g = new Game({ seed: 41, mode: 'drift', audio, ...opts }), w = g.world, cx = Math.floor(g.nexus.x / CELL), cy = Math.floor(g.nexus.y / CELL);
    g.spawnTimer = 1e9;
    for (let x = cx; x <= cx + 60; x++) for (let y = cy - 3; y <= cy + 3; y++) if (w.cells[w.idx(x, y)] !== T.EMPTY) w.destroy(x, y);
    const at = (dx, dy = 0) => Object.assign(g.player, { x: (cx + dx + 0.5) * CELL, y: (cy + dy + 0.5) * CELL, vx: 0, vy: 0 });
    const step = (i = go(), n = 1) => { for (let k = 0; k < n; k++) g.update(1 / 60, i); };
    const lay = (dx, dy = 0) => { g.craft.beacon = Math.max(1, g.craft.beacon); g.craft.last = 'beacon'; at(dx, dy); step(go(0, 0, { place: true })); return g.placeResult; };
    return { g, w, cx, cy, at, step, lay, rock: (dx, dy = 0) => w.retype(cx + dx, cy + dy, T.ROCK) };
  };
  /** Realized speed (px / s) flying +x from dx: after 1 s of thrust, over the next 0.3 s. */
  const speed = (W, dx, dy = 0) => { W.at(dx, dy); let v = 0; W.step(go(1), 60); for (let k = 0; k < 18; k++) { W.step(go(1)); v += W.g.player.realizedVx / 18; } return v; };

  // The Nexus centre is a cell corner, so a Beacon at dx 13, dy 0 is 13.5 cells out: 8 past the ring; at dx 14 it is 9.01 past.
  const A = world(), out = [13, 22, 31].map(d => A.lay(d)), R = () => roadGraph(A.g);
  check('S-117a 3 Beacons, the first 8 cells from the ring, then 9 apart: 3 links, all lit', out.every(r => r === 'placed') && R().links.length === 3 && R().links.every(l => l.on) && R().powered.size === 3,
    JSON.stringify({ out, links: R().links.map(l => [l.key, l.on]) }));
  const ringEnd = R().links.find(l => !l.key.includes('-'));
  check('S-117a the Nexus link ends on the ring', near(Math.hypot(ringEnd.x1 - A.g.nexus.x, ringEnd.y1 - A.g.nexus.y), NEXUS_RADIUS, 1e-3), JSON.stringify(ringEnd));
  const on = speed(A, 16), off = speed(A, 16, 3);
  check('S-117a realized speed on the road ≥ 1.35 × off it (3 cells beside), and ≤ ROAD_SPEED', on / off >= 1.35 && on / off <= ROAD_SPEED + 0.01, JSON.stringify({ on, off }));
  const S = world({ mode: 'surge' }); [13, 22, 31].forEach(d => S.lay(d));
  check('S-117a the same in Surge', near(speed(S, 16), on, 1), String(speed(S, 16)));
  A.at(45); A.g.road.k = 0; A.step(); const rebuilt = R().builds; A.step(go(1), 200);
  A.at(23); A.g.player.vx = 0; const ease = []; for (let k = 0; k < 20; k++) { A.step(); ease.push(A.g.road.k); }
  check('S-117a the speed eases in over 0.3 s; standing or flying rebuilds nothing', ease[8] > 0.4 && ease[8] < 0.6 && ease[19] === 1 && R().builds === rebuilt, JSON.stringify({ at9: ease[8], builds: [rebuilt, R().builds] }));

  // One rock cell on the line, then broken; one beside the line does nothing.
  A.rock(27, 1); const beside = R().links.length; A.w.destroy(A.cx + 27, A.cy + 1);
  A.rock(27); const cut = { n: R().links.length, lit: R().powered.size, end: onRoad(A.g, (A.cx + 30.5) * CELL, (A.cy + 0.5) * CELL) };
  cues.length = 0; A.w.destroy(A.cx + 27, A.cy); A.step();
  check('S-117a a rock on the line breaks it (the end goes dark), one beside it does not; mined, it is back in a frame with the joined cue',
    beside === 3 && cut.n === 2 && cut.lit === 2 && !cut.end && R().links.length === 3 && R().powered.size === 3 && cues.join() === 'true', JSON.stringify({ beside, cut, cues }));
  A.g.cargo.shard = 5; A.at(40); layWoven(A.g, A.cx + 27, A.cy); const woven = R().powered.size;
  A.step(go(), Math.ceil(WEAVE_LIFE_S * 60) + 2);
  check('S-117a a woven cell on a link breaks it until it opens', woven === 2 && R().powered.size === 3, JSON.stringify({ woven, after: R().powered.size }));

  // Too far; a chain short of the Nexus; the diagonal.
  const B = world(); B.lay(13); B.lay(23); const far = roadGraph(B.g).links.length;
  const C = world(); C.lay(14); const past = roadGraph(C.g).links.length;
  const D = world(); D.lay(30); D.lay(39); const dim = roadGraph(D.g);
  const slow = speed(D, 31), plain = speed(D, 48);
  check('S-117a 10 cells apart: no link; 9.01 from the ring: none', far === 1 && past === 0, JSON.stringify({ far, past }));
  check('S-117a a chain short of the Nexus shows its line and gives no speed', dim.links.length === 1 && !dim.links[0].on && dim.powered.size === 0 && near(slow, plain, 0.5), JSON.stringify({ links: dim.links.length, slow, plain }));
  const w = D.w, diag = lineCells(w, 100.5 * CELL, 100.5 * CELL, 103.5 * CELL, 103.5 * CELL).length, flat = lineCells(w, 100.5 * CELL, 100.5 * CELL, 100.5 * CELL, 95.5 * CELL).length;
  let bad = 0; // the same cells both ways, against 400 samples along the line
  for (let k = 0; k < 300; k++) { const a = [100 + k % 7, 90 + k % 11], b = [100 + (k * 5) % 9, 90 + (k * 3) % 8], c = [a, b].map(q => q.map(v => (v + 0.5) * CELL));
    const f = lineCells(w, ...c[0], ...c[1]), r = new Set(lineCells(w, ...c[1], ...c[0]));
    if (f.length !== r.size || f.some(i => !r.has(i))) bad++;
    for (let t = 0; t <= 400; t++) { const x = c[0][0] + (c[1][0] - c[0][0]) * t / 400, y = c[0][1] + (c[1][1] - c[0][1]) * t / 400; if (!r.has(w.idx(Math.floor(x / CELL), Math.floor(y / CELL)))) { bad++; break; } } }
  check('S-117a a line\'s cells: 4 + 6 corner cells on a 3-step diagonal, 6 straight up; the same both ways, none missed (300 lines)', diag === 10 && flat === 6 && bad === 0, JSON.stringify({ diag, flat, bad }));

  // Told once a world; a dim chain's own line first, then the lit one.
  const E = world(), says = []; const said = () => { if (E.g.events.includes('road')) says.push(E.g.road.say); E.g.events.length = 0; };
  cues.length = 0; for (const d of [31, 22, 13]) { E.lay(d); said(); } E.lay(40); said();
  check('S-117a told once each: joined but short of the Nexus, then joined; the cue is higher on every join', says.length === 2 && /to the Nexus/.test(says[0]) && says[1] === 'Joined: fly faster along the light'
    && cues.join() === 'false,true,true,true' && says.every(s => s.length <= 60), JSON.stringify({ says, cues }));

  // Pick-up: B on a Beacon lifts it, the road goes dark this frame, and it can go down again; full hands refuse.
  E.g.craft.beacon = 0; E.at(22); E.step(go(0, 0, { place: true })); const up = { r: E.g.placeResult, n: E.g.beacons.length, c: E.g.craft.beacon, lit: roadGraph(E.g).powered.size };
  const back = E.lay(22), again = roadGraph(E.g).powered.size;
  E.g.craft.beacon = BEACON_STOCK; E.at(22); E.step(go(0, 0, { place: true })); const full = E.g.placeResult;
  check('S-117a B on a Beacon picks it up and the road past it goes dark; laid again it is lit; with 5 carried it stays', up.r === 'picked' && up.n === 3 && up.c === 1 && up.lit === 1 && back === 'placed' && again === 4 && full === 'carrying' && E.g.beacons.length === 4,
    JSON.stringify({ up, back, again, full }));

  // A save (nothing new in it): joined on waking, and not told again.
  const save = JSON.parse(JSON.stringify(E.g.toSave())), F = new Game({ seed: 41, mode: 'drift', audio: quiet, save: upgradeSave(save) });
  F.update(1 / 60, go());
  check('S-117a a save with Beacons in a row wakes up joined, silently, with nothing about roads in it', roadGraph(F).powered.size === 4 && !F.events.includes('road') && !('road' in save), JSON.stringify({ lit: roadGraph(F).powered.size, ev: F.events }));

  // Top Thrusters into a wall at the end of a road, at 60 and at the slowest frame (0.05 s); and a tow stays inside its line.
  let deep = 0, top = 0;
  for (const dt of [1 / 60, 0.05]) { const G = world(); G.g.upgrades.thrust = UPGRADES.find(u => u.id === 'thrust').max + 2; [13, 22, 31].forEach(d => G.lay(d)); for (let y = -3; y <= 3; y++) G.rock(33, y);
    G.at(8); for (let k = 0; k < 240; k++) { G.g.update(dt, go(1)); top = Math.max(top, G.g.player.realizedVx); deep = Math.max(deep, G.g.player.x + G.g.player.r - (G.cx + 33) * CELL); } }
  check('S-117a top Thrusters on a road (> 540 px / s) never enter the wall at its end', deep <= 0 && top > 540, JSON.stringify({ deep, top }));
  const H = world(); H.g.upgrades.thrust = 8; [13, 22, 31, 40].forEach(d => H.lay(d));
  const s = H.g.bolides.sites[0]; let taut = 0, mean = 0;
  if (s) { H.at(40); s.on = true; Object.assign(s.b, { x: H.g.player.x + 44, y: H.g.player.y, vx: 0, vy: 0 }); H.g.bolides.latched = H.g.bolides.sites.indexOf(s);
    for (let k = 0; k < 70; k++) { H.step(go(-1)); taut = Math.max(taut, Math.hypot(s.b.x - H.g.player.x, s.b.y - H.g.player.y) / CELL); if (k >= 50) mean += -H.g.player.realizedVx / 20; } }
  check('S-117a a tow on a road at top Thrusters: faster than off it (318 px / s), its line never taut (3 cells)', !!s && taut < 3 && mean > 325, JSON.stringify({ taut, mean, latched: H.g.bolides.latched }));
}

async function browserChecks(browser, url, check, errors, shot) {
  const pg = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  pg.on('pageerror', e => errors.push('road: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.clear(); } catch {} });
  await pg.reload(); await pg.waitForTimeout(200);
  await newWorld(pg); await pg.waitForTimeout(200);
  await pg.evaluate(() => { const g = window.__lumen.game, w = g.world, cx = w.w / 2, cy = w.h / 2; g.ringsSeen = new Set([0, 1, 2, 3, 4]); g.bank.prism = 25;
    for (let x = cx; x <= cx + 40; x++) for (let y = cy - 1; y <= cy + 1; y++) if (w.cells[w.idx(x, y)]) w.destroy(x, y);
    for (let k = 0; k <= 70; k++) for (const j of [0, 1]) { const x = Math.floor(cx + 22.5 + k / 14) + j, y = Math.floor(cy + 0.5 - k / 10); if (w.cells[w.idx(x, y)]) w.destroy(x, y); }
    window.__put = (dx, dy = 0) => Object.assign(g.player, { x: (cx + dx + 0.5) * 32, y: (cy + dy + 0.5) * 32, vx: 0, vy: 0 }); window.__put(0, 1); });
  await pg.keyboard.press('e'); await pg.waitForTimeout(80);
  await pg.click('#matrix .tabs button[data-tab="craft"]');
  for (let k = 0; k < 5; k++) await pg.click('#upgrade-list [data-id="beacon"] .buy');
  const row = await pg.evaluate(() => document.querySelector('#upgrade-list [data-id="beacon"]').textContent.replace(/\s+/g, ' '));
  await pg.keyboard.press('Escape');
  const toasts = [];
  const place = async (dx, dy) => { const n = await pg.evaluate(([x, y]) => { window.__put(x, y); return window.__lumen.game.beacons.length; }, [dx, dy]);
    await pg.waitForTimeout(60); await pg.keyboard.press('b');
    await pg.waitForFunction(n => window.__lumen.game.beacons.length > n, n, { timeout: 3000 }).catch(() => {}); };
  await pg.evaluate(() => { window.__t = []; const e = document.getElementById('toast'); new MutationObserver(() => { const s = e.textContent; if (window.__t.at(-1) !== s) window.__t.push(s); }).observe(e, { childList: true, characterData: true, subtree: true }); });
  await place(13, 0); await pg.waitForTimeout(4400); await place(22, 0); await place(31, 0);
  await pg.waitForTimeout(1800); toasts.push(...await pg.evaluate(() => window.__t));
  const r = await pg.evaluate(async () => {
    const g = window.__lumen.game, R = window.__lumen.renderer, cx = g.world.w / 2, cy = g.world.h / 2; window.__put(18, 0);
    g.scan.marks.length = 0;
    await new Promise(q => requestAnimationFrame(() => requestAnimationFrame(q)));
    const mw = R.miniWin;
    const maxCol = (x, y) => { let best = 0; for (const o of [-1, 0, 1]) { const c = R.mctx.getImageData(Math.floor((x * 32 - mw.ox) * mw.sc), Math.floor((y * 32 - mw.oy) * mw.sc) + o, 1, 1).data; best = Math.max(best, c[1]); } return best; };
    return { lit: g.road.powered.size, line: maxCol(cx + 28, cy + 0.5), off: maxCol(cx + 28, cy + 20) };
  });
  check('S-117a in play: 5 Beacons crafted, 3 laid with B, all lit; the line is on the minimap; "Joined" said once',
    /Carried 5\/5/.test(row) && /clear line, up to 9 cells apart/.test(row) && r.lit === 3 && r.line > r.off + 60 && toasts.filter(t => t === 'Joined: fly faster along the light').length === 1, JSON.stringify({ row, r, toasts }));
  await place(27, -7); await pg.evaluate(() => window.__put(24, 0)); await pg.waitForTimeout(600);
  if (shot) await pg.screenshot({ path: shot });
  const cost = await pg.evaluate(async () => { // 20 Beacons in one lit web: the whole cost of roads in a frame, drawing off and on
    const { roadGraph, roadSpeed, drawRoads, drawRoadMarks } = await import('/src/road.js'), g = window.__lumen.game, R = window.__lumen.renderer, w = g.world, cx = w.w / 2, cy = w.h / 2, keep = [...g.beacons];
    g.beacons.length = 0;
    for (let k = 0; k < 20; k++) { const x = cx + 8 + (k % 5) * 5, y = cy - 8 + Math.floor(k / 5) * 5; g.beacons.push({ i: w.idx(x, y), x: (x + 0.5) * 32, y: (y + 0.5) * 32, r: 140 }); }
    for (let x = cx; x < cx + 32; x++) for (let y = cy - 10; y < cy + 10; y++) if (w.cells[w.idx(x, y)]) w.cells[w.idx(x, y)] = 0;
    g.road.dirty = true; const links = roadGraph(g).links.length, all = [], builds = [];
    for (let k = 0; k < 400; k++) { const t = performance.now(); for (let j = 0; j < 5; j++) { roadSpeed(g, 190, 1 / 60); drawRoads(R, R.ctx, g.player.x - 640, g.player.y - 360, 1280, 720); drawRoadMarks(R.mctx, g, 0.03); } all.push((performance.now() - t) / 5); }
    for (let k = 0; k < 60; k++) { g.road.dirty = true; const t = performance.now(); roadGraph(g); builds.push(performance.now() - t); }
    const med = a => a.sort((x, y) => x - y)[a.length >> 1]; g.beacons.length = 0; g.beacons.push(...keep);
    return { links, frame: med(all), build: med(builds) }; });
  check('S-117a 20 Beacons in a lit web add ≤ 0.2 ms of script a frame; a rebuild ≤ 2 ms', cost.links > 25 && cost.frame <= 0.2 && cost.build <= 2, JSON.stringify(cost));
  console.log(`     road cost: ${cost.links} links, ${cost.frame.toFixed(3)} ms a frame, rebuild ${cost.build.toFixed(3)} ms`);
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.ROAD_SHOT });

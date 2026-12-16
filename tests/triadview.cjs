// S-103c2 the Triad's own reads (triadview.js, D-393 / `07-…-48`). smoke.cjs calls nodeChecks + browserChecks.
// Node: a severed tether's stub ends where its line first enters rock (rockAt); sounds fire on their events only (a snap
// when a link is lost, a re-knit when a Node re-forms, the rise tell once, the break once); `triadBare` only while all three
// Nodes are down in a live fight; the map mark only for a seen, stirred, live Triad (kind 'triad', at the Heart); the ending
// reads "Bosses n / 4" on a 256 world (the Triad counts), none on 160; Version history names 1.25. Browser (390 × 844):
// linked in open floor (3 lines with glints, 3 shields), severed in a tunnel (stubs, open Nodes), the Heart bare (open
// strokes, 3 knit arcs); the legend's "Triad" row while it lives, none once broken. Fails on v1.24.269 (no triadview.js).
// Usage: node tests/triadview.cjs [--browser] (TRIADVIEW_SHOT=prefix writes prefix-linked/-severed/-bare.png)
const J = JSON.stringify;

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { stampBosses } = await import('../src/boss.js');
  const { makeTriad, updateTriad, triadBare } = await import('../src/triad.js');
  const { rockAt, drawTriadMark, triadSeen } = await import('../src/triadview.js');
  const { endingSummary } = await import('../src/ending.js');
  const { MINOR_NAMES } = await import('../src/historyparts.js');
  const { CELL, T } = await import('../src/config.js');
  const { TRIAD_RISE_S, TRIAD_KNIT_S, TRIAD_HEART_HP, TRIAD_ENGAGE_R } = await import('../src/config-2.js');
  const calls = {}, spy = new Proxy({}, { get: (o, k) => () => { calls[k] = (calls[k] || 0) + 1; } });
  const make = (size = 256) => { const g = new Game({ seed: 4242, mode: 'drift', audio: spy, size }); g.undertow.off = true; g.vents.off = true; g.enemies.length = 0; g.spawnTimer = 1e9; g.burrow.off = true; return g; };
  const downAll = g => { stampBosses(g, g.bosses.list.map(B => ({ ring: B.ring, down: true })), false); g.triad = makeTriad(g); return g.triad; };
  const at = (g, x, y) => { g.player.x = (x + 0.5) * CELL; g.player.y = (y + 0.5) * CELL; g.player.vx = g.player.vy = 0; };
  const run = (g, s, dt = 1 / 60) => { for (let t = 0; t < s - 1e-9; t += dt) { g.triad.ang = 0; g.triad.stepT = 1e9; updateTriad(g, dt); } };
  { // rockAt: an open line 1; a rock cell across it: where the line enters that cell
    const g = make(), t = downAll(g), w = g.world, y = t.cy, x0 = (t.cx - 2 + 0.5) * CELL, x1 = (t.cx + 2 + 0.5) * CELL, py = (y + 0.5) * CELL;
    for (let i = -2; i <= 2; i++) w.cells[y * w.w + t.cx + i] = T.EMPTY;
    const open = rockAt(w, x0, py, x1, py);
    w.cells[y * w.w + t.cx + 1] = T.ROCK;
    const f = rockAt(w, x0, py, x1, py), back = rockAt(w, x1, py, x0, py), want = ((t.cx + 1) * CELL - x0) / (x1 - x0);
    check('S-103c2 triadview: a severed stub ends where its line first enters rock, from either Node (open line: 1)',
      open === 1 && Math.abs(f - want) < 1e-9 && Math.abs(back - (x1 - (t.cx + 2) * CELL) / (x1 - x0)) < 1e-9, J({ open, f, want, back }));
  }
  { // sounds on their events only
    const g = make(), t = downAll(g), w = g.world, N = t.nodes; at(g, t.cx - 3, t.cy);
    for (const k in calls) delete calls[k];
    run(g, TRIAD_RISE_S + 0.05); const rise = calls.triadRise || 0, quiet = (calls.triadSnap || 0) + (calls.triadKnit || 0);
    const mx = Math.floor((N[0].x + N[1].x) / 2 / CELL), my = Math.floor((N[0].y + N[1].y) / 2 / CELL);
    w.cells[my * w.w + mx] = T.ROCK; run(g, 1); const snap1 = calls.triadSnap || 0; // one link lost: one snap, not one a frame
    w.cells[my * w.w + mx] = T.EMPTY; run(g, 0.1);
    for (const q of N) if (q.k === 2) { q.alive = false; q.knit = TRIAD_KNIT_S; } // a fallen Node, the other two linked
    run(g, 0.1); const snap2 = calls.triadSnap || 0; run(g, TRIAD_KNIT_S + 0.1); const knit = calls.triadKnit || 0;
    for (const q of N) { q.alive = false; } t.bare = true; t.ret = 99; run(g, 0.1);
    const bare = triadBare(g); t.heart.hp = t.heart.held - TRIAD_HEART_HP; run(g, 1 / 60);
    check('S-103c2 Triad sounds: the rise tell once; nothing while linked; a snap per lost link (not per frame); a re-knit when a Node re-forms; the break once',
      rise === 1 && quiet === 0 && snap1 === 1 && snap2 === 2 && knit === 1 && bare && t.down && calls.triadBreak === 1 && !triadBare(g),
      J({ rise, quiet, snap1, snap2, knit, bare, down: t.down, brk: calls.triadBreak }));
  }
  { // triadBare: only all three down in a live fight
    const g = make(), t = downAll(g); at(g, t.cx - 3, t.cy);
    const rest = triadBare(g); run(g, TRIAD_RISE_S + 0.05); const whole = triadBare(g);
    t.nodes[0].alive = t.nodes[1].alive = false; const two = triadBare(g); t.nodes[2].alive = false; const all = triadBare(g);
    g.player.x = t.heart.x + (TRIAD_ENGAGE_R + 1) * CELL; const far = triadBare(g); // B-160: a core that died / fled to the Nexus
    check('S-103c2 triadBare: false at rest, whole, or with a Node standing; true with all three down; B-160: false past TRIAD_ENGAGE_R (the banner\'s reach)', !rest && !whole && !two && all && !far, J({ rest, whole, two, all, far }));
  }
  { // the map mark
    const m = new Proxy({}, { get: (o, k) => k in o ? o[k] : () => {}, set: (o, k, v) => { o[k] = v; return true; } });
    const marks = g => { const l = []; drawTriadMark(m, g, 1, (k, x, y) => l.push([k, x, y])); return l; };
    const g = make(), t = g.triad, w = g.world;
    w.explored[t.cy * w.w + t.cx] = 1; const standing = marks(g).length; // both bosses stand: nothing stirs
    downAll(g); const t2 = g.triad; w.explored[t2.cy * w.w + t2.cx] = 0; const unseen = marks(g).length;
    w.explored[t2.cy * w.w + t2.cx] = 1; const l = marks(g), seen = l.length === 1 && l[0][0] === 'triad' && l[0][1] === t2.heart.x && l[0][2] === t2.heart.y;
    t2.down = true; const gone = marks(g).length;
    check('S-103c2 Triad map mark: none while a boss stands or its Heart is unseen; one ("triad", at the Heart) once seen; none once broken',
      standing === 0 && unseen === 0 && seen && gone === 0 && !triadSeen(g), J({ standing, unseen, l, gone }));
  }
  { // the ending's Bosses row
    const g = make(), s0 = endingSummary(g); downAll(g); const s1 = endingSummary(g); g.triadDown = true; const s2 = endingSummary(g);
    const small = endingSummary(make(160));
    check('S-103c2 ending: "Bosses n / 4" on a 256 world (0 / 4, 2 / 4, 3 / 4 once the Triad is broken; S-107c2: the Antipode is the 4th); a 160 world keeps no row; Version history names 1.25',
      `${s0.bosses}/${s0.bossN}` === '0/4' && `${s1.bosses}/${s1.bossN}` === '2/4' && `${s2.bosses}/${s2.bossN}` === '3/4' && small.bosses === null && /M32/.test(MINOR_NAMES['1.25'] || ''),
      J({ s0: [s0.bosses, s0.bossN], s1: [s1.bosses, s1.bossN], s2: [s2.bosses, s2.bossN], small: small.bosses, m: MINOR_NAMES['1.25'] }));
  }
}

async function browserChecks(browser, url, check, errors, shot) {
  const { newWorld } = require('./pinworld.cjs');
  const pg = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  pg.on('pageerror', e => errors.push('triadview: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.removeItem('lumencore.save.v1'); } catch {} });
  await pg.reload(); await pg.waitForTimeout(200);
  await newWorld(pg); await pg.waitForTimeout(300);
  await pg.evaluate(async () => { // a live Triad in its lair (open floor round it), the core west of it, harmless
    const g = window.__lumen.game, { stampBosses } = await import('./src/boss.js'), { makeTriad } = await import('./src/triad.js');
    g.god = true; g.burrow.off = true; g.swarm.off = true; g.hunters.length = 0; g.hunt.off = true;
    stampBosses(g, g.bosses.list.map(B => ({ ring: B.ring, down: true })), false); g.triad = makeTriad(g);
    const t = g.triad; g.world.reveal((t.cx + 0.5) * 32, (t.cy + 0.5) * 32, 10 * 32);
    g.player.x = (t.cx - 4.5) * 32; g.player.y = (t.cy + 0.5) * 32; g.player.vx = g.player.vy = 0;
  });
  await pg.waitForTimeout(2600);
  const drawn = () => pg.evaluate(() => { const d = window.__lumen.renderer.triadDrawn; return d && { ...d, links: window.__lumen.game.triad.links.map(Number).join('') }; });
  const a = await drawn();
  if (shot) await pg.screenshot({ path: shot + '-linked.png' });
  const legend = () => pg.evaluate(() => { const L = window.__lumen; L.mapView.close(); L.mapView.show(); const r = [L.mapView.kinds.has('triad') ? 1 : 0, ...[...document.querySelectorAll('.maplegend .lg[data-kind="triad"]')].map(e => e.textContent)]; L.mapView.close(); return r; });
  const row = await legend();
  await pg.evaluate(async () => { // rock round a 1-cell tunnel east of the Heart: the rock cuts its tethers
    const g = window.__lumen.game, w = g.world, t = g.triad, { T } = await import('./src/config.js');
    for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const x = t.hx + i, y = t.hy + j; if (w.get(x, y) !== T.BEDROCK) { w.cells[y * w.w + x] = j === 0 || (i === 0 && Math.abs(j) <= 1) ? T.EMPTY : T.ROCK; w.markDirty(x, y); } }
    w.breaks++;
  });
  await pg.waitForTimeout(400);
  const b = await drawn();
  if (shot) await pg.screenshot({ path: shot + '-severed.png' });
  await pg.evaluate(async () => { // all three Nodes down: the Heart bare (the tunnel opened back to a room)
    const g = window.__lumen.game, w = g.world, t = g.triad, { T } = await import('./src/config.js');
    for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const x = t.hx + i, y = t.hy + j; if (w.get(x, y) === T.ROCK) { w.cells[y * w.w + x] = T.EMPTY; w.markDirty(x, y); } }
    w.breaks++;
    for (const n of t.nodes) n.alive = false; t.bare = true; t.ret = 7;
    t.nodes[0].knit = 1; // only the next one back shows progress
  });
  await pg.waitForTimeout(1500);
  const c = await drawn();
  if (shot) await pg.screenshot({ path: shot + '-bare.png' });
  const cull = await pg.evaluate(async () => { // D-415: a view rect beside the Triad draws nothing; one just touching its pad still draws
    const R = window.__lumen.renderer, t = window.__lumen.game.triad, { drawTriad } = await import('./src/triadview.js'), xs = [t.heart.x, ...t.nodes.map(q => q.x)];
    const out = []; for (const left of [Math.max(...xs) + 32 * 1.7, Math.max(...xs) + 32 * 1.5]) { drawTriad(R, R.ctx, left, t.heart.y - 100, 400, 200); out.push([R.triadCulled, !!R.triadDrawn]); }
    return out;
  });
  check('D-415 Triad cull: a view just past its padded box draws nothing; one inside the pad still draws', J(cull) === J([[true, false], [false, true]]), J(cull));
  await pg.evaluate(() => { const g = window.__lumen.game, t = g.triad; t.heart.hp = 0; });
  await pg.waitForTimeout(300);
  const gone = await legend(), down = await pg.evaluate(() => window.__lumen.game.triadDown);
  check('S-103c2 Triad look (390 × 844): linked in open floor 3 glinting lines + 3 shields; severed in a tunnel, dashed stubs to the rock + open Nodes; bare, the open Heart + 3 knit arcs',
    !!a && a.linked === 3 && a.shields === 3 && a.stubs === 0 && !!b && b.stubs >= 4 && b.open >= 2 && b.links !== '111' && !!c && c.bare === 1 && c.arcs === 3 && c.linked === 0, J({ a, b, c }));
  check('S-103c2 Triad legend: the open map\'s legend reads "Triad" while a seen Triad lives; none once broken', J(row) === J([1, 'Triad']) && down === true && J(gone) === J([0]), J({ row, gone, down }));
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: process.argv.includes('--browser'), shot: process.env.TRIADVIEW_SHOT });

// S-79b hunters meet the Weave (D-241, B-120 / B-121; flow.js, hunter.js, weave.js). smoke.cjs calls nodeChecks.
// A Tracer sealed in a tunnel by one woven cell waits (no fade, 10 s) and reaches the core within 2 s of it opening;
// with a detour ≤ 6 cells longer it takes the detour (never sealed); a first-frame Weave press 150° off the facing lays
// nothing until the core has turned, then on the aim line; a Feint in a 3-wide hall walled by woven cells to 1-wide never
// dashes and dies to the beam. Drift = Surge. Usage: node tests/weaveseal.cjs
const quiet = new Proxy({}, { get: () => () => {} });

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { makeTracer } = await import('../src/hunter.js');
  const { layWoven } = await import('../src/weave.js');
  const { CELL, T, WEAVE_AIM_DEG } = await import('../src/config.js');
  const still = { move: { x: 0, y: 0 }, fire: false, aim: null };
  const east = { move: { x: 0, y: 0 }, fire: true, aim: { x: 1, y: 0 } };
  /** Dense rock 30 cells east of the Nexus, the cells of `open` (dx, dy pairs) dug; the core pinned at (1, 2). */
  const lab = (mode, open) => {
    const g = new Game({ seed: 4242, mode, audio: quiet, size: 256 }), w = g.world, ox = w.cx + 30, oy = w.cy;
    g.undertow.off = true; g.vents.off = true; g.burrow.off = true; g.swarm.off = true; g.spawnTimer = 1e9; g.hunt.timer = 1e9; g.hunt.pincer = 1e9;
    g.god = true; g.player.invuln = 1e9; g.cargo.shard = 40;
    for (let y = -2; y <= 14; y++) for (let x = -2; x <= 26; x++) w.cells[w.idx(ox + x, oy + y)] = T.DENSE;
    for (const [x, y] of open) w.cells[w.idx(ox + x, oy + y)] = T.EMPTY;
    w.breaks++;
    const L = { g, w, ox, oy, at: (x, y) => w.idx(ox + x, oy + y) };
    L.pin = (cy = 2) => Object.assign(g.player, { x: (ox + 1.5) * CELL, y: (oy + cy + 0.5) * CELL, vx: 0, vy: 0 });
    L.frame = (intent = still, cy) => { L.pin(cy); g.spawnTimer = 1e9; g.update(1 / 60, intent); g.events.length = 0; };
    L.pin(); g.player.angle = 0; g.update(1 / 60, still); g.events.length = 0;
    return L;
  };
  const tunnel = []; for (let x = 0; x <= 16; x++) tunnel.push([x, 2]);

  // Sealed: one woven cell cuts the only way. 10 s: still live, not fading, sealed. Opened: it reaches the core ≤ 2 s.
  const sealed = mode => {
    const L = lab(mode, tunnel), g = L.g, e = makeTracer(g, L.ox + 14, L.oy + 2); g.hunters.push(e);
    layWoven(g, L.ox + 5, L.oy + 2);
    let sealedSeen = false;
    for (let t = 0; t < 10; t += 1 / 60) { L.frame(); if (e.sealed) sealedSeen = true; }
    const live = g.hunters.includes(e) && e.fade === undefined, x10 = Math.floor(e.x / CELL) - L.ox;
    L.w.cells[L.at(5, 2)] = T.EMPTY; L.w.breaks++; // opened (as a beam hit does)
    let t = 0; for (; t < 2 && !g.hunt.reached; t += 1 / 60) L.frame();
    return { live, sealedSeen, x10, reached: g.hunt.reached, t: +t.toFixed(2), gaveUp: g.hunt.gaveUp };
  };
  const sD = sealed('drift'), sS = sealed('surge');
  const ok = s => s.live && s.sealedSeen && s.x10 >= 6 && s.x10 <= 7 && s.reached === 1 && s.t < 2 && s.gaveUp === 0;
  check('S-79b weave: a Tracer sealed by a woven cell waits at it 10 s (no fade) and reaches the core ≤ 2 s after it opens; Drift = Surge',
    ok(sD) && ok(sS), JSON.stringify({ sD, sS }));

  // Detour: a loop round the woven cell, 4 cells longer: taken, never sealed.
  { const L = lab('surge', [...tunnel, [7, 3], [7, 4], [8, 4], [9, 4], [9, 3]]), g = L.g, e = makeTracer(g, L.ox + 14, L.oy + 2); g.hunters.push(e);
    layWoven(g, L.ox + 8, L.oy + 2);
    let sealedSeen = false, low = false, t = 0;
    for (; t < 8 && !g.hunt.reached; t += 1 / 60) { L.frame(); if (e.sealed) sealedSeen = true; if (Math.floor(e.y / CELL) - L.oy === 4) low = true; }
    check('S-79b weave: with an open detour ≤ 6 cells round the woven cell, the Tracer takes it (never sealed)', !sealedSeen && low && g.hunt.reached === 1 && g.hunt.gaveUp === 0,
      JSON.stringify({ sealedSeen, low, reached: g.hunt.reached, t: +t.toFixed(2) })); }

  // Aim first (B-121): an open room, the core faces east; the press aims 150° (up-left) and fires on the same frame.
  { const room = []; for (let y = -1; y <= 10; y++) for (let x = -1; x <= 12; x++) room.push([x, y]);
    const L = lab('drift', room), g = L.g, a = 150 * Math.PI / 180, aim = { move: { x: 0, y: 0 }, fire: true, aim: { x: Math.cos(a), y: Math.sin(a) } };
    g.research.weave = true; g.beamMode = 'weave'; g.player.angle = 0;
    L.frame(aim, 6); const first = g.weave.live.length;
    for (let i = 0; i < 30 && !g.weave.live.length; i++) L.frame(aim, 6);
    const c = g.weave.live[0], p = g.player, ca = c ? Math.atan2((c.y + 0.5) * CELL - p.y, (c.x + 0.5) * CELL - p.x) : NaN;
    const off = Math.abs(Math.atan2(Math.sin(ca - a), Math.cos(ca - a))) * 180 / Math.PI;
    check(`S-79b weave: a press ${150}° off the facing lays nothing on its first frame, then on the aim line once turned (≤ ${WEAVE_AIM_DEG}°)`,
      first === 0 && !!c && off <= WEAVE_AIM_DEG + 5, JSON.stringify({ first, cell: c && [c.x - L.ox, c.y - L.oy], off: +off.toFixed(1) })); }

  // A Feint in a 3-wide hall walled by woven cells to 1-wide: no open side, no dash; the beam kills it.
  { const hall = [[0, 6], [1, 6]]; for (let y = 5; y <= 7; y++) for (let x = 2; x <= 23; x++) hall.push([x, y]); // 3-wide past the core's cell
    const L = lab('surge', hall), g = L.g;
    for (let x = 2; x <= 13; x++) { layWoven(g, L.ox + x, L.oy + 5); layWoven(g, L.ox + x, L.oy + 7); }
    const e = makeTracer(g, L.ox + 12, L.oy + 6, 'feint'); g.hunters.push(e);
    L.frame(east, 6); g.player.angle = 0;
    for (let t = 0; t < 12 && g.hunters.includes(e); t += 1 / 60) L.frame(east, 6);
    check('S-79b weave: a Feint in a hall walled to 1-wide by woven cells never dashes and dies to the beam',
      !g.hunters.includes(e) && g.hunt.kills === 1 && g.hunt.dashes === 0 && g.weave.live.length === 24,
      JSON.stringify({ alive: g.hunters.includes(e), kills: g.hunt.kills, dashes: g.hunt.dashes, live: g.weave.live.length })); }
}

module.exports = { nodeChecks };
if (require.main === module) {
  let fails = 0;
  nodeChecks((name, ok, info) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : ' ' + (info || '')}`); })
    .then(() => process.exit(fails ? 1 : 0));
}

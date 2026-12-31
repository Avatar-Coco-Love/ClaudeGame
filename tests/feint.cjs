// S-78a Feint checks (M19, D-224, D-225; feint.js, hunter.js). smoke.cjs calls nodeChecks + browserChecks.
// Node (stub halls): a Feint in a 3-wide hall with a Focus ray on it dashes sideways after the 0.15 s tell, not before;
// in a 1-wide tunnel it never dashes and the beam kills it; the cooldown holds (back on the ray inside 1.6 s: no read);
// left / right draws differ across seeds and repeat per seed; Drift = Surge (same path, same dash); the Deep's second slot
// spawns a Feint, the Veil never does; a lured Feint still reads and dashes (S-78b2b). Browser: the tell drawn in the live game, screenshot
// (FEINT_SHOT). Usage: node tests/feint.cjs [--browser]   (FEINT_SHOT=path.png)
const { newWorld } = require('./pinworld.cjs');
const quiet = new Proxy({}, { get: () => () => {} });

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { makeTracer } = await import('../src/hunter.js');
  const { makeDecoy } = await import('../src/decoy.js');
  const { CELL, T, FEINT_TELL_S, FEINT_DASH, FEINT_CD_S, FEINT_LUNGE } = await import('../src/config.js');
  const still = { move: { x: 0, y: 0 }, fire: false, aim: null };
  const east = { move: { x: 0, y: 0 }, fire: true, aim: { x: 1, y: 0 } };
  /** A 24-long hall `wide` cells across, 30 cells east of the Nexus, dense rock round it; the core pinned at its west end. */
  const hall = (mode = 'surge', wide = 3, seed = 4242) => {
    const g = new Game({ seed, mode, audio: quiet, size: 256 }), w = g.world, ox = w.cx + 30, oy = w.cy, mid = 6;
    g.undertow.off = true; g.vents.off = true; g.burrow.off = true; g.swarm.off = true; g.spawnTimer = 1e9; g.hunt.timer = 1e9; g.hunt.pincer = 1e9;
    g.god = true; g.player.invuln = 1e9;
    for (let y = -2; y <= 14; y++) for (let x = -2; x <= 26; x++) w.cells[w.idx(ox + x, oy + y)] = T.DENSE;
    const h = (wide - 1) / 2;
    for (let y = mid - h; y <= mid + h; y++) for (let x = 0; x <= 23; x++) w.cells[w.idx(ox + x, oy + y)] = T.EMPTY;
    w.breaks++;
    const L = { g, w, ox, oy, mid };
    pin(L); g.player.angle = 0; g.update(1 / 60, still); g.events.length = 0;
    return L;
  };
  const pin = L => Object.assign(L.g.player, { x: (L.ox + 1.5) * CELL, y: (L.oy + L.mid + 0.5) * CELL, vx: 0, vy: 0 });
  const frame = (L, intent = east) => { pin(L); L.g.spawnTimer = 1e9; L.g.update(1 / 60, intent); L.g.events.length = 0; };
  /** A Feint at hall cell (x, mid), run `s` s with the beam east; logs the first tell / dash and the path. */
  const run = (mode, { wide = 3, seed = 4242, x = 12, s = 3, hp = 1e9, until = null } = {}) => {
    const L = hall(mode, wide, seed), g = L.g, e = makeTracer(g, L.ox + x, L.oy + L.mid, 'feint');
    e.hp = e.maxHp = hp; g.hunters.push(e);
    const log = { tell: null, dash: null, vyPre: 0, vyDash: 0, vxDash: 0, path: [], speed: e.speed, tellN: null };
    for (let t = 0; t < s; t += 1 / 60) {
      frame(L);
      const f = e.feint || {};
      if (log.tell === null && f.tell > 0) { log.tell = t; log.tellN = [f.nx, f.ny]; }
      if (log.dash === null && f.dash > 0) { log.dash = t; log.vyDash = e.vy; log.vxDash = e.vx; }
      if (log.dash === null) log.vyPre = Math.max(log.vyPre, Math.abs(e.vy));
      log.path.push(+e.x.toFixed(3), +e.y.toFixed(3));
      if (until && until(g, e, t)) break;
      if (!g.hunters.includes(e)) break;
    }
    return { log, e, g, L };
  };

  { // the read: tell first, then a sideways dash
    const { log, g } = run('surge');
    const gap = log.dash !== null && log.tell !== null ? log.dash - log.tell : null;
    check(`S-78a feint: in a 3-wide hall a Focus ray on it starts a ${FEINT_TELL_S} s tell, then it dashes sideways (not before)`,
      gap !== null && gap >= FEINT_TELL_S - 1e-6 && gap <= FEINT_TELL_S + 0.05 && log.vyPre < 0.3 * log.speed && Math.abs(log.vyDash) >= 0.85 * FEINT_DASH * log.speed && g.hunt.dashes >= 1,
      JSON.stringify({ tell: log.tell, gap, vyPre: +log.vyPre.toFixed(1), vyDash: +log.vyDash.toFixed(1), speed: +log.speed.toFixed(1), dashes: g.hunt.dashes }));
  }
  { // S-78b2 (D-230): the lunge. The ray points east (+x), so back up it is west: the dash has vx < 0 (dot < 0 with the
    // ray), at FEINT_LUNGE / hypot(1, FEINT_LUNGE) of the dash speed; the tell chevron already points along the lunge
    const { log } = run('surge'), k = FEINT_LUNGE / Math.hypot(1, FEINT_LUNGE), dv = FEINT_DASH * log.speed;
    const n = log.tellN || [0, 0];
    check('S-78b2 feint: the dash lunges back up the ray toward its origin (dot < 0 with the ray, ≈ 19°) and the chevron points along it',
      log.dash !== null && log.vxDash < 0 && Math.abs(-log.vxDash / dv - k) < 0.08 && n[0] < -0.3 && Math.abs(Math.atan2(n[1], n[0]) - Math.atan2(log.vyDash, log.vxDash)) < 0.05,
      JSON.stringify({ vx: +log.vxDash.toFixed(1), vy: +log.vyDash.toFixed(1), dv: +dv.toFixed(1), k: +k.toFixed(3), n }));
  }
  { // a 1-wide tunnel: no open side, no dash; the beam kills it
    const L = hall('surge', 1), g = L.g, e = makeTracer(g, L.ox + 12, L.oy + L.mid, 'feint'); g.hunters.push(e);
    for (let t = 0; t < 12 && g.hunters.includes(e); t += 1 / 60) frame(L);
    check('S-78a feint: in a 1-wide tunnel it never dashes and the beam kills it', !g.hunters.includes(e) && g.hunt.kills === 1 && g.hunt.dashes === 0 && g.hunt.pinned > 0,
      JSON.stringify({ alive: g.hunters.includes(e), kills: g.hunt.kills, dashes: g.hunt.dashes, pinned: g.hunt.pinned }));
  }
  { // the cooldown: put back on the ray right after the dash: no read for FEINT_CD_S, then a read
    const { e, g, L } = run('surge', { until: (g, e) => e.feint && e.feint.cd > 0 });
    const bx = e.x, back = () => { e.x = bx; e.y = (L.oy + L.mid + 0.5) * CELL; e.vx = e.vy = 0; e.best = Infinity; };
    const r0 = g.hunt.reads; let t1 = null;
    for (let t = 0; t < FEINT_CD_S + 0.4; t += 1 / 60) { back(); frame(L); if (t1 === null && g.hunt.reads > r0) t1 = t; }
    check(`S-78a feint: the cooldown holds (back on the ray: no read inside ${FEINT_CD_S} s, a read just after)`,
      t1 !== null && t1 >= FEINT_CD_S - 0.05 && t1 <= FEINT_CD_S + 0.1, JSON.stringify({ t1 }));
  }
  { // left / right: per seed, repeatable; across seeds, both
    const sides = [], again = [];
    for (let s = 1; s <= 10; s++) { sides.push(Math.sign(run('surge', { seed: s, until: (g, e) => e.feint && e.feint.dash > 0 }).log.vyDash)); }
    for (let s = 1; s <= 3; s++) again.push(Math.sign(run('surge', { seed: s, until: (g, e) => e.feint && e.feint.dash > 0 }).log.vyDash));
    check('S-78a feint: the dash side (rng.feint) differs across 10 seeds and repeats per seed', sides.includes(1) && sides.includes(-1) && again.every((v, i) => v === sides[i]),
      JSON.stringify({ sides, again }));
  }
  { // Drift = Surge: the same path and dash up to the dash's end
    const stop = (g, e) => e.feint && e.feint.cd > 0;
    const d = run('drift', { until: stop }).log, s = run('surge', { until: stop }).log;
    check('S-78a feint: Drift = Surge (same path, same tell and dash)', d.path.length > 30 && d.path.join() === s.path.join() && d.dash === s.dash,
      JSON.stringify({ n: d.path.length, dd: d.dash, sd: s.dash }));
  }
  { // the slots: the Deep's second is a Feint; the Veil never has one (natural seed-1 caves)
    const at = (g, r0) => { const nx = Math.floor(g.nexus.x / CELL), ny = Math.floor(g.nexus.y / CELL);
      for (let r = r0; r < r0 + 10; r++) for (let a = 0; a < 64; a++) { const x = nx + Math.round(Math.cos(a / 10) * r), y = ny + Math.round(Math.sin(a / 10) * r); if (!g.world.solid(x, y)) return [x, y]; } };
    const slots = (r0, n, rule = null, clear = false) => {
      const g = new Game({ seed: 1, mode: 'drift', audio: quiet, size: 256 }); g.mods.thieves = true; g.undertow.off = true; g.burrow.off = true; g.swarm.off = true; g.hunt.pincer = 1e9; g.god = true; if (rule) g.hunt.slot = rule;
      const c = at(g, r0), hold = () => Object.assign(g.player, { x: (c[0] + 0.5) * CELL, y: (c[1] + 0.5) * CELL, vx: 0, vy: 0 });
      for (let k = 0; k < n; k++) { if (clear) g.hunters.length = 0; g.hunt.timer = 0.01; for (let i = 0; i < 5; i++) { hold(); g.update(1 / 60, still); } }
      return { ring: g.ringNow, kinds: g.hunters.map(e => e.hunter).join(), feints: g.hunt.feints };
    };
    const deep = slots(54, 3), veil = slots(30, 3);
    check('S-78a feint: the Deep\'s second Tracer slot spawns a Feint (still 2 at a time); the Veil never does',
      deep.ring >= 2 && deep.kinds === 'tracer,feint' && deep.feints === 1 && veil.ring === 1 && veil.kinds === 'tracer' && !veil.feints, JSON.stringify({ deep, veil }));
    // S-78b (D-229, B-117): the measure hook. Each spawn after the last one was beamed down (cleared): 'live' never
    // makes a Feint, 'alt' alternates Tracer / Feint, 'off' keeps both slots Tracers with one alive.
    // S-78b2b (D-236): the default is 'alt': a lone respawn after a Tracer is a Feint (fails on v1.14.135: 'live')
    const def = slots(54, 2, null, true), live = slots(54, 2, 'live', true), alt = slots(54, 2, 'alt', true), off = slots(54, 3, 'off');
    check('S-78b2b feint: slot rule: by default (alt) a lone respawn after a Tracer is a Feint; live never makes one, off keeps both Tracers',
      def.kinds === 'feint' && def.feints === 1 && live.kinds === 'tracer' && !live.feints && alt.kinds === 'feint' && alt.feints === 1 && off.kinds === 'tracer,tracer' && !off.feints, JSON.stringify({ def, live, alt, off }));
  }
  { // S-78b2b (D-236, supersedes S-78a's rule): a lured Feint still reads the beam: it tells and dashes while it circles a
    // Decoy, and the lure holds (fails on v1.14.135: a lured Feint never read)
    // the Decoy 2 cells out and 1 up from the core, inside the beam's reach (96 px at level 0), so the ray finds it
    const L = hall('surge', 9), g = L.g, e = makeTracer(g, L.ox + 5, L.oy + L.mid - 1, 'feint'); e.hp = e.maxHp = 1e9;
    const dc = makeDecoy(g.world, L.w.idx(L.ox + 3, L.oy + L.mid - 1)); g.decoys.push(dc); g.hunters.push(e);
    let lured = 0, readsLured = 0;
    for (let t = 0; t < 3.5; t += 1 / 60) {
      const p = g.player, dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy);
      const r0 = g.hunt.reads; frame(L, { move: { x: 0, y: 0 }, fire: true, aim: { x: dx / d, y: dy / d } });
      if (e.lure) { lured++; if (g.hunt.reads > r0) readsLured++; }
    }
    check('S-78b2b feint: a lured Feint still reads the beam on it and dashes, and the Decoy keeps it (lure held at the end)', lured > 60 && readsLured > 0 && g.hunt.dashes > 0 && !!e.lure,
      JSON.stringify({ lured, readsLured, dashes: g.hunt.dashes, reads: g.hunt.reads, held: !!e.lure }));
  }
  { // S-78c: the first Feint seen toasts once per world: saved, no re-toast on reload or mode switch; old saves load unseen
    const { upgradeSave, STEPS } = await import('../src/save.js');
    const toasts = (L, n = 30) => { let k = 0; for (let i = 0; i < n; i++) { pin(L); L.g.update(1 / 60, still); k += L.g.events.filter(v => v === 'feint-seen').length; L.g.events.length = 0; } return k; };
    const L = hall('surge', 3), g = L.g;
    const hid = makeTracer(g, L.ox + 6, L.oy + L.mid - 5, 'feint'); g.hunters.push(hid); // in the rock round the hall: no line of sight
    const behind = toasts(L, 10), early = g.feintSeen;
    g.hunters.length = 0; const e = makeTracer(g, L.ox + 5, L.oy + L.mid, 'feint'); e.hp = e.maxHp = 1e9; g.hunters.push(e);
    const first = toasts(L, 60);
    const sv = JSON.parse(JSON.stringify(g.toSave()));
    const again = mode => { const h = new Game({ seed: 4242, mode, audio: quiet, size: 256, save: upgradeSave(JSON.parse(JSON.stringify(sv))) });
      const M = { ...L, g: h, w: h.world }; for (let y = -1; y <= 1; y++) for (let x = 0; x <= 23; x++) h.world.cells[h.world.idx(L.ox + x, L.oy + L.mid + y)] = 0;
      h.world.breaks++; h.undertow.off = true; h.vents.off = true; h.burrow.off = true; h.swarm.off = true; h.spawnTimer = 1e9; h.hunt.timer = 1e9; h.hunt.pincer = 1e9; h.god = true; h.player.invuln = 1e9;
      const f = makeTracer(h, L.ox + 5, L.oy + L.mid, 'feint'); f.hp = f.maxHp = 1e9; h.hunters.push(f);
      return { seen: h.feintSeen, n: toasts(M, 30) }; };
    const reload = again('surge'), swap = again('drift');
    const old = { ...JSON.parse(JSON.stringify(sv)), v: STEPS.findIndex(f => String(f).includes('feintSeen')) + 1 }; delete old.feintSeen; // the format before S-78c's step (S-87a added one after it)
    const up = upgradeSave(old), junk = new Game({ seed: 4242, mode: 'surge', audio: quiet, size: 256, save: upgradeSave({ ...JSON.parse(JSON.stringify(sv)), feintSeen: 'yes' }) });
    check('S-78c feint: the first Feint in sight toasts once ("feint-seen", saved flag); none behind rock, none again after a reload or a mode switch; an old save loads unseen',
      behind === 0 && !early && first === 1 && sv.feintSeen === true && reload.seen && !reload.n && swap.seen && !swap.n && up.feintSeen === false && junk.feintSeen === false,
      JSON.stringify({ behind, early, first, saved: sv.feintSeen, reload, swap, old: up.feintSeen, junk: junk.feintSeen }));
  }
  { // S-78c: the Echo's Defend bolts a Feint that dashed off the core's beam (it does not read the Echo: two-front play)
    const L = hall('surge', 3), g = L.g; g.research.echo = true; g.echoOrder = 'guard';
    const e = makeTracer(g, L.ox + 9, L.oy + L.mid, 'feint'); e.hp = e.maxHp = 1e9; g.hunters.push(e);
    let dashed = false, hitAfter = 0, shots0 = 0;
    for (let t = 0; t < 4; t += 1 / 60) {
      if (!dashed && e.feint && e.feint.dash > 0) { dashed = true; shots0 = g.echo ? g.echo.shots : 0; }
      const n = g.echo ? g.echo.shots : 0; frame(L);
      if (dashed && g.echo && g.echo.shots > n && g.echo.shot && Math.hypot(g.echo.shot.x - e.x, g.echo.shot.y - e.y) < CELL) hitAfter++;
    }
    check('S-78c feint: the Echo on Defend bolts a Feint after it dashed from the core\'s beam', dashed && hitAfter >= 1 && g.hunt.dashes >= 1,
      JSON.stringify({ dashed, hitAfter, shots0, shots: g.echo && g.echo.shots, dashes: g.hunt.dashes }));
  }
  { // audit 184 (D-227): the tell chevron is a static mark, the only warning of the dash: reduced motion keeps it
    const { drawFeints } = await import('../src/feint.js');
    const chevrons = reduced => {
      const g = new Game({ seed: 4242, mode: 'surge', audio: quiet, size: 256 });
      g.settings = { reducedMotion: reduced };
      const e = makeTracer(g, g.world.cx + 4, g.world.cy, 'feint'); e.feint = { tell: 0.1, dash: 0, cd: 0, nx: 0, ny: -1 };
      let strokes = 0, style = '';
      const ctx = new Proxy({}, { get: (_, k) => k === 'stroke' ? () => { if (style === '#ffffff') strokes++; } : () => {},
        set: (_, k, v) => { if (k === 'strokeStyle') style = v; return true; } });
      const R = { game: g, zoom: 1, dpr: 1, glowSprite: () => ({ canvas: {}, half: 10 }) };
      drawFeints(R, ctx, [e]);
      return strokes;
    };
    const on = chevrons(false), off = chevrons(true);
    check('audit 184 feint: the tell chevron draws with reduced motion too (D-227)', on === 1 && off === 1, JSON.stringify({ on, off }));
  }
}

async function browserChecks(browser, url, check, errors, shot) {
  const pg = await browser.newPage({ viewport: { width: 1000, height: 700 } });
  pg.on('pageerror', e => errors.push('feint: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.removeItem('lumencore.save.v1'); } catch {} });
  await pg.reload(); await pg.waitForTimeout(200);
  await newWorld(pg); await pg.waitForTimeout(300);
  await pg.evaluate(async () => {
    const L = window.__lumen, g = L.game, w = g.world, t = document.getElementById('toast');
    window.__toasts = []; new MutationObserver(() => window.__toasts.push(t.textContent)).observe(t, { childList: true, characterData: true, subtree: true });
    L.dev.teleport(54, 0.6);
    const cx = Math.floor(g.player.x / 32), cy = Math.floor(g.player.y / 32);
    for (let y = cy - 6; y <= cy + 6; y++) for (let x = cx - 8; x <= cx + 8; x++) if (w.solid(x, y) && w.get(x, y) !== 5) w.destroy(x, y);
    g.pickups.length = 0; g.god = true; g.burrow.off = true; g.swarm.off = true; g.hunt.timer = 1e9; g.hunt.pincer = 1e9; g.spawnTimer = 1e9;
    const { makeTracer } = await import('./src/hunter.js');
    const e = makeTracer(g, cx + 4, cy, 'feint'); e.hp = e.maxHp = 1e9; g.hunters.push(e);
    g.player.angle = 0;
    // hold the realized tell on screen: the read sets it, then the clock is frozen at half the tell
    e.feint = { tell: 0, dash: 0, cd: 0, nx: 0, ny: -1 };
    window.__feintHold = setInterval(() => { if (e.feint.tell > 0 || e.feint.dash > 0) { e.feint.tell = 0.08; e.feint.dash = 0; } else e.feint.tell = 0.08; e.x = (cx + 4.5) * 32; e.y = (cy + 0.5) * 32; e.vx = e.vy = 0; }, 5);
  });
  await pg.waitForTimeout(400);
  const seen = await pg.evaluate(() => { const g = window.__lumen.game, e = g.hunters.find(h => h.hunter === 'feint'); return { kind: e && e.hunter, tell: e && e.feint.tell > 0, ring: g.ringNow }; });
  if (shot) await pg.screenshot({ path: shot });
  await pg.waitForTimeout(3200); // the ring's toast plays first
  const read = await pg.evaluate(() => { const L = window.__lumen;
    const r = { seen: L.game.feintSeen, toasts: new Set(window.__toasts).size, feint: [...new Set(window.__toasts)].filter(x => /Feint reads your beam/.test(x)).length }; L.mapView.show();
    r.drawn = L.mapView.kinds.has('feint'); r.legend = [...document.querySelectorAll('.maplegend .lg')].some(e => e.dataset.kind === 'feint' && /Feint/.test(e.textContent));
    return r; });
  if (shot) await pg.screenshot({ path: shot.replace(/(\.png)?$/, '-map.png') });
  await pg.evaluate(() => window.__lumen.mapView.close());
  check('S-78c feint: in sight it toasts once ("A Feint reads your beam…"), the map draws its mark and the legend lists "Feint"',
    read.seen && read.feint === 1 && read.drawn && read.legend, JSON.stringify(read));
  await pg.evaluate(() => clearInterval(window.__feintHold));
  check('S-78a feint: a Feint draws in the live game (diamond + tell chevron), no page error', seen.kind === 'feint' && seen.tell && seen.ring >= 2, JSON.stringify(seen));
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: process.argv.includes('--browser') || !!process.env.FEINT_SHOT, shot: process.env.FEINT_SHOT });

// S-87c the Ripple (D-274, ripple.js). smoke.cjs calls nodeChecks. Surge: the core near it in its pocket → tell, lunge
// (16 damage), surfaced and beamable (the beam kills it; the Echo's foe list has it, a Ward's never); Drift: flee to the far
// side, surface, a touch tags it, never a hit. Both pay the same: the pocket full + 3 ▲. Gone 300 s of play (a long gap
// grows nothing); never off its pocket's gel over 600 s of wander (8 seeds); a death mid-lunge sends it under; a save keeps
// its timer and an old-format save loads every Ripple home. S-87d: the Gel gate line (gelrun.mjs). Usage: node tests/ripple.cjs
const quiet = new Proxy({}, { get: () => () => {} });

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { updateRipples } = await import('../src/ripple.js');
  const { beamFoes } = await import('../src/spitter.js');
  const { wardTarget } = await import('../src/ward.js');
  const { beadCount } = await import('../src/gel.js');
  const { upgradeSave, STEPS } = await import('../src/save.js');
  const { CELL, RIPPLE_HP, RIPPLE_DMG, RIPPLE_BACK_S, RIPPLE_PRISMS, GEL_BEADS } = await import('../src/config.js');
  const still = { move: { x: 0, y: 0 }, fire: false, aim: null };
  const make = (mode, seed = 4242) => {
    const g = new Game({ seed, mode, audio: quiet, size: 256 });
    g.hunt.off = true; g.spawnTimer = 1e9; g.enemies = []; g.pickups.length = 0;
    return g;
  };
  const frame = (g, intent = still) => { g.update(1 / 60, intent); g.events.length = 0; };
  // The core 2 cells from Ripple 0 along a row or column of its pocket's gel (so a lunge has a straight gel lane).
  const place = g => {
    const w = g.world, rp = g.gel.ripples[0], c = rp.cell, x = c % w.w, y = Math.floor(c / w.w), id = 1;
    for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) {
      if (w.gel[(y + dy) * w.w + x + dx] === id && w.gel[(y + dy / 2) * w.w + x + dx / 2] === id) {
        const p = g.player; p.x = (x + dx + 0.5) * CELL; p.y = (y + dy + 0.5) * CELL; p.vx = p.vy = 0; p.invuln = 0; return true;
      }
    }
    return false;
  };
  const drain = g => { g.gel.beads[0][0] = 0; g.gel.beads[0][1] = 0; };
  const prisms = g => g.pickups.filter(q => q.kind === 'prism').length;

  // Surge: tell → lunge → hit → surfaced, beamable; the beam kills it; the reward.
  const surge = (() => {
    const g = make('surge'), rp = g.gel.ripples[0], ok = place(g), p = g.player, hull = p.integrity, seen = [];
    g.upgrades.beam = 3; // a Deep-ring core (beam 3: 2.65 dps × 1.6 takes hp 5 in ~1.2 s of the 2.5 s up)
    drain(g);
    let t = 0, tLunge = -1, foeUp = false, foeUnder = beamFoes(g).includes(rp), ward = null;
    for (; t < 3 && rp.state !== 'up'; t += 1 / 60) { frame(g); if (seen[seen.length - 1] !== rp.state) seen.push(rp.state); if (rp.state === 'lunge' && tLunge < 0) tLunge = t; }
    const dmg = hull - p.integrity;
    foeUp = beamFoes(g).includes(rp); ward = wardTarget(g, { x: rp.x, y: rp.y + 1 });
    for (let k = 0; k < 240 && rp.state === 'up'; k++) { const dx = rp.x - p.x, dy = rp.y - p.y, d = Math.hypot(dx, dy) || 1; p.invuln = 1; frame(g, { move: d > 30 ? { x: dx / d, y: dy / d } : { x: 0, y: 0 }, fire: true, aim: { x: dx / d, y: dy / d } }); }
    return { ok, seen: seen.join('>'), tLunge: Math.round(tLunge * 100) / 100, dmg, foeUnder, foeUp, ward: ward === rp, state: rp.state, kills: rp.kills, beads: beadCount(g, 0), prisms: prisms(g), g };
  })();
  check('S-87c Ripple Surge: the core near it in its pocket → a 0.6 s tell, a lunge that hits for 16, then surfaced and in the beam / Echo foe list (not a Ward\'s, not while under); the beam kills it',
    surge.ok && surge.seen === 'tell>lunge>up' && Math.abs(surge.tLunge - 0.6) < 0.05 && surge.dmg === RIPPLE_DMG && !surge.foeUnder && surge.foeUp && !surge.ward && surge.kills === 1 && surge.state === 'gone',
    JSON.stringify({ ...surge, g: undefined }));

  // Drift: flee (never a tell or a hit) to the far side, surface, a touch tags it.
  const drift = (() => {
    const g = make('drift'), rp = g.gel.ripples[0], ok = place(g), p = g.player, seen = [], from = [p.x, p.y];
    drain(g);
    for (let t = 0; t < 8 && rp.state !== 'up'; t += 1 / 60) { frame(g); if (seen[seen.length - 1] !== rp.state) seen.push(rp.state); }
    const far = Math.hypot(rp.x - from[0], rp.y - from[1]) / CELL, foe = beamFoes(g).includes(rp), hull = p.integrity;
    p.x = rp.x; p.y = rp.y; p.vx = p.vy = 0; frame(g);
    return { ok, seen: seen.join('>'), far: Math.round(far * 10) / 10, foe, hurt: hull !== g.stat('hull'), tags: rp.tags, state: rp.state, beads: beadCount(g, 0), prisms: prisms(g), g };
  })();
  check('S-87c Ripple Drift: the core near → it flees to its pocket\'s far side (> 3 cells off), surfaces, never hits and is never a beam foe; a touch tags it',
    drift.ok && drift.seen === 'flee>up' && drift.far > 3 && !drift.foe && !drift.hurt && drift.tags === 1 && drift.state === 'gone', JSON.stringify({ ...drift, g: undefined }));
  check('S-87c Ripple reward equal in both modes: kill or tag → the pocket full (6) + 3 ▲ pickups',
    surge.beads === GEL_BEADS && drift.beads === GEL_BEADS && surge.prisms === RIPPLE_PRISMS && drift.prisms === RIPPLE_PRISMS,
    JSON.stringify({ surge: [surge.beads, surge.prisms], drift: [drift.beads, drift.prisms] }));

  // S-87c2 (B-134): a core sitting on the surfaced Ripple's centre still beams it (hit at the nose, as a hunter, D-259).
  {
    const g = make('surge'), rp = g.gel.ripples[0], p = g.player;
    g.upgrades.beam = 1; Object.assign(rp, { state: 'up', t: 2.5 }); Object.assign(p, { x: rp.x - 3, y: rp.y, vx: 0, vy: 0, invuln: 1 });
    for (let k = 0; k < 30; k++) { p.x = rp.x - 3; p.y = rp.y; p.vx = p.vy = 0; frame(g, { move: { x: 0, y: 0 }, fire: true, aim: { x: 1, y: 0 } }); }
    check('S-87c2 B-134: a core on the surfaced Ripple\'s centre beams it (on-core hit at the nose)', rp.hp < RIPPLE_HP, JSON.stringify({ hp: rp.hp, state: rp.state }));
  }
  // S-87c2 wounds last: beam 0 (too weak for one 2.5 s surfacing) kills it on the 2nd, the hp kept across the dive.
  const wound = (() => {
    const g = make('surge'), rp = g.gel.ripples[0], ok = place(g), p = g.player, ups = [], dives = [];
    g.upgrades.beam = 0; drain(g);
    let last = rp.state, t = 0;
    for (; t < 30 && rp.state !== 'gone'; t += 1 / 60) {
      const dx = rp.x - p.x, dy = rp.y - p.y, d = Math.hypot(dx, dy) || 1, up = rp.state === 'up';
      p.invuln = 1; frame(g, { move: d > 30 ? { x: dx / d, y: dy / d } : { x: 0, y: 0 }, fire: up, aim: { x: dx / d, y: dy / d } });
      if (rp.state !== last) { if (rp.state === 'up') ups.push(rp.hp); if (last === 'up' && rp.state === 'under') dives.push(rp.hp); last = rp.state; }
    }
    return { ok, ups, dives, kills: rp.kills, t: Math.round(t * 10) / 10 };
  })();
  check('S-87c2 Ripple wounds last: at beam 0 it survives the 1st surfacing, keeps that hp across the dive and dies on the 2nd',
    wound.ok && wound.kills === 1 && wound.ups.length === 2 && wound.dives.length === 1 && wound.ups[0] === RIPPLE_HP && wound.dives[0] < RIPPLE_HP && wound.ups[1] === wound.dives[0],
    JSON.stringify(wound));
  // The Echo on Defend still shoots a surfaced, wounded Ripple.
  {
    const g = make('surge'), rp = g.gel.ripples[0], p = g.player;
    g.research.echo = true; g.echoOrder = 'guard';
    for (let i = 0; i < 30; i++) frame(g);
    Object.assign(rp, { state: 'up', t: 2.5, hp: 3 }); Object.assign(p, { x: rp.x + 40, y: rp.y, vx: 0, vy: 0, invuln: 1 });
    Object.assign(g.echo, { x: rp.x + 30, y: rp.y }); g.echo.guardT = 0;
    const shots = g.echo.shots;
    for (let i = 0; i < 20; i++) { p.x = rp.x + 40; p.y = rp.y; g.echo.x = rp.x + 30; g.echo.y = rp.y; p.invuln = 1; frame(g); }
    check('S-87c2 Ripple: the Echo on Defend shoots a surfaced, wounded Ripple', g.echo.shots > shots && rp.hp < 3, JSON.stringify({ shots: g.echo.shots - shots, hp: rp.hp }));
  }

  // B-135: a Ripple brought to hp 0 this frame (by the Echo, after its own pass) and then a mode switch or a death
  // before its next pass still pays the kill (it used to dive at hp 0 and lunge again as a dead foe).
  {
    const rows = ['mode', 'death'].map(how => {
      const g = make('surge'), rp = g.gel.ripples[0];
      drain(g); for (let i = 0; i < 5; i++) frame(g);
      Object.assign(rp, { state: 'up', t: 2, hp: 0 });
      const pz = prisms(g);
      if (how === 'mode') g.setMode('drift'); else g.destabilize();
      return { how, state: rp.state, kills: rp.kills, beads: beadCount(g, 0), prisms: prisms(g) - pz };
    });
    check('B-135 Ripple: killed this frame, then a mode switch or a death before its pass → the kill still pays (gone, pocket full, +3 ▲)',
      rows.every(r => r.state === 'gone' && r.kills === 1 && r.beads === GEL_BEADS && r.prisms === RIPPLE_PRISMS), JSON.stringify(rows));
  }

  // Back after 300 s of play (a 600 s gap counts 0.1 s); a save keeps the timer; an old-format save loads it home.
  {
    const g = drift.g, rp = g.gel.ripples[0];
    updateRipples(g, 600); const gap = RIPPLE_BACK_S - rp.back;
    for (let t = 0; t < 120; t += 1 / 30) updateRipples(g, 1 / 30);
    const sv = JSON.parse(JSON.stringify(g.toSave())), back = new Game({ seed: 4242, mode: 'drift', audio: quiet, save: upgradeSave(JSON.parse(JSON.stringify(sv))) });
    const kept = back.gel.ripples[0].state === 'gone' && Math.abs(back.gel.ripples[0].back - rp.back) < 0.02 && back.gel.ripples[1].state === 'under';
    const old = JSON.parse(JSON.stringify(sv)); old.gel = old.gel.map(e => e.slice(0, 2)); old.v = STEPS.findIndex(f => String(f).includes('[e[0], e[1], 0]')) + 1;
    const up = upgradeSave(old), home = new Game({ seed: 4242, mode: 'drift', audio: quiet, save: up }).gel.ripples.every(r => !r || r.state === 'under');
    for (let t = 0; t < RIPPLE_BACK_S - 120 - 1.5; t += 1 / 30) updateRipples(g, 1 / 30);
    const before = rp.state;
    for (let t = 0; t < 2; t += 1 / 30) updateRipples(g, 1 / 30);
    check('S-87c Ripple: gone 300 s of play (a 600 s gap counts ≤ 0.1 s), then back under its gel; a save keeps the timer; an old-format save loads every Ripple home',
      gap <= 0.1 + 1e-9 && before === 'gone' && rp.state === 'under' && kept && home && up.gel.every(e => e[2] === 0) && sv.gel[0].length === 3,
      JSON.stringify({ gap, before, after: rp.state, kept, home, saved: sv.gel[0] }));
  }

  // Never off its pocket's gel: 600 s of seeded wander, 8 seeds × 4 Ripples, the core parked at the Nexus.
  {
    let bad = [], n = 0;
    for (let s = 1; s <= 8; s++) {
      const g = make('drift', s * 7919), w = g.world;
      for (let t = 0; t < 600; t += 1 / 20) {
        updateRipples(g, 1 / 20);
        for (const rp of g.gel.ripples) if (rp) { n++; if (w.gel[Math.floor(rp.y / CELL) * w.w + Math.floor(rp.x / CELL)] !== rp.id + 1) bad.push(`${s}/${rp.id} @${t.toFixed(1)}`); }
      }
    }
    check('S-87c Ripple: never off its own pocket\'s gel over 600 s of seeded wander (8 seeds × 4)', !bad.length && n > 0, `${n} samples; ${bad.slice(0, 4).join('; ')}`);
  }

  // A death mid-lunge: the core respawns at the Nexus, the Ripple dives (no lunge left in flight); nothing throws.
  {
    const g = make('surge'), rp = g.gel.ripples[0];
    place(g); g.player.integrity = 1;
    let died = false;
    for (let t = 0; t < 3 && !died; t += 1 / 60) { frame(g); died = Math.hypot(g.player.x - g.nexus.x, g.player.y - g.nexus.y) < 4 * CELL; }
    check('S-87c Ripple: a death mid-lunge respawns the core at the Nexus and sends the Ripple under (cooling), no lunge in flight',
      died && rp.state === 'under' && rp.cool > 0 && rp.lunges === 1, JSON.stringify({ died, state: rp.state, cool: rp.cool, lunges: rp.lunges }));
  }

  // S-87d (D-278): the Gel gate, on a spare core (gates.cjs). 32 seeds × 15 min a mode, the mid build, hunters on.
  {
    const out = await require('./gates.cjs').run('gelrun.mjs'), line = k => out.split('\n').find(l => l.startsWith(k)) || '';
    const band = line('mid band:'), rows = ['mid drift:', 'mid surge:'].map(line);
    check('S-87d Gel gate: Drift / Surge ▲/min from gel in 0.8–1.25 (90 % interval meets it), Ripple taken ≥ 50 % of visits each mode, deaths in gel within 2× (gelrun.mjs, 32 seeds × 15 min)',
      /gate: gel PASS \(S-87d, 32 seeds × 15 min\)/.test(out) && /\(0\.8–1\.25\) ok; .* ok; .* ok$/.test(band) && rows.every(r => /▲\/min from gel [\d.]+ .*Ripple taken \d+ \/ visits \d+/.test(r)) && /^crossing .* × [\d.]+/m.test(out),
      band.slice(0, 260));
  }
}

// Browser: a 390×844 Surge frame by a pocket's Ripple: rings drawn under, the surfaced body after the lunge (RIPPLE_SHOT=path.png).
async function browserChecks(browser, url, check, errors, shot) {
  const { newWorld } = require('./pinworld.cjs');
  const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
  pg.on('pageerror', e => errors.push('ripple: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.removeItem('lumencore.save.v1'); } catch {} });
  await pg.reload(); await pg.waitForTimeout(200);
  await newWorld(pg); await pg.waitForTimeout(200);
  const near = await pg.evaluate(() => {
    const L = window.__lumen, g = L.game, w = g.world, rp = g.gel.ripples[0], s = g.gel.sites[0];
    L.dev.teleport(Math.round(Math.hypot(s.x + 0.5 - w.cx, s.y + 0.5 - w.cy)), Math.atan2(s.y + 0.5 - w.cy, s.x + 0.5 - w.cx));
    g.player.x = rp.x + 40; g.player.y = rp.y; g.pickups.length = 0; g.god = true; g.hunt.off = true;
    return { marks: 0 };
  });
  await pg.waitForTimeout(1200);
  const under = await pg.evaluate(() => window.__lumen.renderer.rippleMarks);
  await pg.evaluate(() => { const g = window.__lumen.game, rp = g.gel.ripples[0]; g.setMode('surge'); rp.cool = 0; g.spawnTimer = 1e9; g.player.x = rp.x + 2 * 32; g.player.y = rp.y; if (g.world.gel[Math.floor(g.player.y / 32) * g.world.w + Math.floor(g.player.x / 32)] !== 1) { g.player.x = rp.x; g.player.y = rp.y + 2 * 32; } });
  let st = '';
  for (let i = 0; i < 40 && st !== 'up'; i++) { await pg.waitForTimeout(50); st = await pg.evaluate(() => window.__lumen.game.gel.ripples[0].state); }
  await pg.waitForTimeout(100);
  const up = await pg.evaluate(() => ({ marks: window.__lumen.renderer.rippleMarks, state: window.__lumen.game.gel.ripples[0].state }));
  if (shot) await pg.screenshot({ path: shot });
  await pg.close();
  check('S-87c Ripple drawn: rings while it wanders under (Drift), the surfaced body in Surge (390×844)', under > 0 && up.marks > 0 && up.state === 'up', JSON.stringify({ near, under, up }));
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: process.argv.includes('--browser') || !!process.env.RIPPLE_SHOT, shot: process.env.RIPPLE_SHOT });

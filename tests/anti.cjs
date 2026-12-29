// S-107a the Antipode checks (D-434 / D-435, anti.js). smoke.cjs calls nodeChecks + browserChecks. Node: none on a 160 world
// nor while the Gyre stands (the Gyre down toasts "turns"); it rises within BOSS_WAKE_R after the 2 s tell; its intent is the
// mirror of the core through C; its body never enters a solid cell over 1200 frames on 8 seeds (tunnels dug, the core moving),
// pinned only with I in a solid cell and ≥ ANTI_PIN short; a beam on it shut does 0, open lands (direct and through the
// beam's hp); it bores one cell per 1.2 s toward I (rock / dense / woven / ore (S-107e), no yield / pickup / bank), none past ANTI_R,
// never a site (Temper, vault) / bedrock; a mirror in a crystal cell frees it within 2 bores; the leash sends it home shut, the reset heals it; a touch shoves + heats, no damage (both modes); a mode switch
// keeps the fight; S-107b the mirrored beam (tell from the first frame, 8 / s after 0.3 s unpinned, buried pinned, stopped by
// rock, Drift harmless, Pulse one shot, Weave none); S-107c2 / D-440: a mirror just inside a rock face pins it; D-444: a settling core holds the pin (B-171); loot once; the Triad still rises on Gyre + Crucible down with it alive; the save
// upgrade + the down flag + grow.js keeps the key; S-107d the bossrun --boss=anti gate. Browser: drawn live (ghost while pinned); page hidden resumes.
// Usage: node tests/anti.cjs [--browser] (ANTI_SHOT=path.png)
const quiet = new Proxy({}, { get: () => () => {} });

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { stampBosses } = await import('../src/boss.js');
  const { makeTriad, updateTriad } = await import('../src/triad.js');
  const { makeAnti, updateAnti, antiHit, antiIntent, antiFoes } = await import('../src/anti.js');
  const { beamFoes } = await import('../src/spitter.js');
  const { collides } = await import('../src/body.js');
  const { FREE } = await import('../src/grow.js');
  const { upgradeSave, SAVE_FORMAT } = await import('../src/save.js');
  const { CELL, T, BOSS_WAKE_R, GYRE_RING, KILN_RING } = await import('../src/config.js');
  const { ANTI_ROOM, ANTI_DOOR, ANTI_K, ANTI_PIN, ANTI_HOLD, ANTI_HP, ANTI_BORE_S, ANTI_R, ANTI_RISE_S, ANTI_RESET_S, ANTI_HEAT, ANTI_LOOT, ANTI_LAG, ANTI_BEAM_DPS, ANTI_SHOT_DMG } = await import('../src/config-2.js');
  const { drawAnti } = await import('../src/antiview.js');
  const make = (seed = 4242, mode = 'drift', save) => { const g = new Game({ seed, mode, audio: quiet, save }); g.undertow.off = true; g.vents.off = true; g.enemies.length = 0; g.spawnTimer = 1e9; g.burrow.off = true; return g; };
  const down = (g, rings) => { stampBosses(g, g.bosses.list.map(B => ({ ring: B.ring, down: rings.includes(B.ring) })), false); g.triad = makeTriad(g); g.anti = makeAnti(g); return g.anti; };
  const at = (g, x, y) => { g.player.x = (x + 0.5) * CELL; g.player.y = (y + 0.5) * CELL; g.player.vx = g.player.vy = 0; };
  const run = (g, s, dt = 1 / 60, each) => { for (let t = 0; t < s - 1e-9; t += dt) { if (each) each(); updateAnti(g, dt); } };
  /** A live Antipode in the Gyre's open lair (the Gyre down, the Crucible standing), the core `dx` cells west of C (so its rim's doorway is west, D-437). */
  const live = (seed = 4242, mode = 'drift', dx = 1) => { const g = make(seed, mode), a = down(g, [GYRE_RING]); at(g, a.cx - dx, a.cy); run(g, ANTI_RISE_S + 0.05); return { g, a }; };
  const cellOff = (a, v, c) => v / CELL - c - 0.5;

  { // where and when
    const g160 = new Game({ seed: 4242, mode: 'drift', audio: quiet, size: 160 });
    const g = make(), a = g.anti; at(g, a.cx, a.cy); run(g, 3); const standing = a.state;
    g.bosses.list.find(B => B.ring === GYRE_RING).down = true; g.events.length = 0; run(g, 1 / 60);
    const turns = g.events.includes('anti') && /turns under the Gyre/.test(a.toast);
    const s1 = a.state; run(g, ANTI_RISE_S - 0.1); const s2 = a.state, awake = g.bossAwake; run(g, 0.2); const s3 = a.state;
    const triadRests = !g.triad.stirred && g.triad.state === 'rest';
    const h = make(), u = down(h, [GYRE_RING]); at(h, u.cx + BOSS_WAKE_R + 1, u.cy); run(h, 3); const far = u.state;
    check('S-107a Antipode: none on a 160 world; rests while the Gyre stands; the Gyre down toasts "Something turns under the Gyre"; rises within BOSS_WAKE_R after a 2 s tell (bossAwake); rests beyond; the Triad still waits for the Crucible',
      g160.anti === null && standing === 'rest' && turns && s1 === 'rise' && s2 === 'rise' && awake && s3 === 'live' && far === 'rest' && triadRests,
      JSON.stringify({ g160: g160.anti, standing, turns, s1, s2, s3, far, triadRests }));
  }
  { // the rule: intent = C − ANTI_K × (P − C), for 4 core spots
    const { g, a } = live(), cx = (a.cx + 0.5) * CELL, cy = (a.cy + 0.5) * CELL, bad = [];
    for (const [dx, dy] of [[-2, 0], [0, 3], [1, -2], [-3, 3]]) {
      at(g, a.cx + dx, a.cy + dy); run(g, 1 / 60);
      const px = g.player.x, py = g.player.y, wx = cx - ANTI_K * (px - cx), wy = cy - ANTI_K * (py - cy), I = antiIntent(a, px, py);
      if (Math.abs(a.ix - wx) > 1e-6 || Math.abs(a.iy - wy) > 1e-6 || Math.abs(I.x - wx) > 1e-6 || Math.abs(I.y - wy) > 1e-6) bad.push([dx, dy, a.ix, wx]);
    }
    check('S-107a Antipode rule: its intent is the core\'s mirror through the lair centre, × ANTI_K 2 (4 core spots; D-437)', bad.length === 0, JSON.stringify(bad));
  }
  { // D-437 (Q-079) the rim: at each rise, open cells past ANTI_ROOM of C (within ANTI_R) turn to rock, the doorway toward the core and
    // body cells kept, nothing else touched; never saved. Reach: a core 2 cells out on every bearing but the door's pins it ≤ 5.6 cells
    // away (the mid build's beam, Build 358's probe) within 1.5 s, on 8 seeds (before: 6 / 8 seeds never pinned).
    const bad = [], far = []; let rims = 0, pins = 0, tries = 0;
    for (let k = 1; k <= 8; k++) {
      const g = make(k * 104729), a = down(g, [GYRE_RING]), w = g.world, cx = (a.cx + 0.5) * CELL, cy = (a.cy + 0.5) * CELL;
      const before = []; for (let j = -ANTI_R - 1; j <= ANTI_R + 1; j++) for (let i = -ANTI_R - 1; i <= ANTI_R + 1; i++) before.push(w.get(a.cx + i, a.cy + j));
      at(g, a.cx - 2, a.cy); run(g, ANTI_RISE_S + 0.05); rims += a.rim > 0 ? 1 : 0;
      let n = 0;
      for (let j = -ANTI_R - 1; j <= ANTI_R + 1; j++) for (let i = -ANTI_R - 1; i <= ANTI_R + 1; i++) {
        const was = before[n++], now = w.get(a.cx + i, a.cy + j), ring = Math.max(Math.abs(i), Math.abs(j)), door = i < 0 && Math.abs(j) <= ANTI_DOOR;
        const want = was !== T.EMPTY ? was : ring > ANTI_R || Math.hypot(i, j) <= ANTI_ROOM || door ? T.EMPTY : T.ROCK;
        if (now !== want) bad.push(`${k}: (${i},${j}) ${was}→${now}`);
      }
      if (collides(w, g.player.x, g.player.y, g.player.r)) bad.push(`${k}: core in rock`);
      if (k === 1) { const back = make(k * 104729, 'drift', JSON.parse(JSON.stringify(g.toSave()))); if (back.world.get(a.cx + 4, a.cy) !== T.EMPTY) bad.push('rim saved'); }
      for (let b = 0; b < 8; b++) {
        const ang = b * Math.PI / 4; if (Math.cos(ang) > 0.5) continue; // its mirror lies in the doorway (west)
        tries++; g.player.x = cx + Math.cos(ang) * 2 * CELL; g.player.y = cy + Math.sin(ang) * 2 * CELL;
        let pinned = false, d = 99; run(g, 1.5, 1 / 60, () => { if (a.pinned && !pinned) { pinned = true; d = Math.hypot(a.x - g.player.x, a.y - g.player.y) / CELL; } });
        if (pinned && d <= 5.6) pins++; else far.push(`${k}/${b}: ${pinned ? d.toFixed(2) : 'free'}`);
      }
      if (k === 1) { // a re-rise after the reset re-forms the rim; the tunnel the core came in by is the new doorway
        at(g, a.cx + 2 * BOSS_WAKE_R + 3, a.cy); run(g, ANTI_RESET_S + 0.5); w.destroy(a.cx - 5, a.cy + 4); for (let j = 4; j <= 7; j++) w.destroy(a.cx, a.cy + j); const st = a.state; // a tunnel dug in from the south
        at(g, a.cx, a.cy + 2); run(g, ANTI_RISE_S + 0.05);
        if (st !== 'rest' || w.get(a.cx - 5, a.cy + 4) !== T.ROCK || w.get(a.cx, a.cy + 5) !== T.EMPTY) bad.push(`re-rise: ${st} ${w.get(a.cx - 5, a.cy + 4)} ${w.get(a.cx, a.cy + 5)}`);
      }
    }
    check('D-437 Antipode rim: each rise turns open cells past 3.5 cells of C (within ANTI_R) to rock, doorway toward the core kept, nothing else changed, never saved, re-formed on a re-rise; a core 2 cells out pins it ≤ 5.6 cells away on every bearing but the door\'s (8 seeds)',
      bad.length === 0 && rims === 8 && pins === tries, bad.slice(0, 4).join('; ') + ` rims ${rims} pins ${pins}/${tries} ` + far.slice(0, 4).join(' '));
  }
  { // its walk: 1200 frames on 8 seeds, tunnels dug from the lair, the core moving; never in a solid cell; pinned only when I is solid and far
    const bad = []; let pins = 0, bores = 0, moved = 0;
    for (let k = 1; k <= 8; k++) {
      const g = make(k * 104729), a = down(g, [GYRE_RING]), w = g.world, rnd = (() => { let s = k * 9973; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
      for (let n = 0; n < 6; n++) { let x = a.cx, y = a.cy; for (let s = 0; s < 30; s++) { const d = Math.floor(rnd() * 4); x += [1, -1, 0, 0][d]; y += [0, 0, 1, -1][d]; if (w.get(x, y) !== T.BEDROCK && w.get(x, y) !== T.EMPTY) w.destroy(x, y); } }
      at(g, a.cx - 2, a.cy); run(g, ANTI_RISE_S + 0.05); const x0 = a.x;
      for (let f = 0; f < 1200; f++) {
        if (f % 150 === 0) { const ang = rnd() * 6.283, rr = 3.5 + rnd() * 2.5; at(g, a.cx + Math.round(Math.cos(ang) * rr), a.cy + Math.round(Math.sin(ang) * rr)); }
        run(g, 1 / 60);
        if (collides(w, a.x, a.y, a.r) || w.solidAtPx(a.x, a.y)) bad.push(`${k}: solid at frame ${f}`);
        if (a.pinned) { pins++; if (!w.solidAtPx(a.ix, a.iy) || Math.hypot(a.ix - a.x, a.iy - a.y) < ANTI_PIN * CELL) bad.push(`${k}: pinned with I open / near at ${f}`); }
        if (a.open !== a.pinned) bad.push(`${k}: open ≠ pinned at ${f}`);
      }
      bores += a.bores; moved += Math.abs(a.x - x0) > 1 ? 1 : 0;
    }
    check('S-107a Antipode: its body never enters a solid cell over 1200 frames on 8 seeds (tunnels, the core moving); pinned (= open) only with I in a solid cell ≥ ANTI_PIN (0.4) cell away (and it pins, bores and moves)',
      bad.length === 0 && pins > 0 && bores > 0 && moved >= 6, bad.slice(0, 3).join('; ') + ` pins ${pins} bores ${bores} moved ${moved}`);
  }
  { // S-107c2 / D-440 the pin fix: a core spot whose mirror lies just inside the rim's rock face (0.2 / 0.3 cell; the body stops
    // 0.375 cell out, so the gap is 0.58 / 0.68 cell) pins it within 1.5 s on 8 seeds. ANTI_PIN 0.75 left it stopped, shut, for good (B-169).
    const miss = []; let pins = 0;
    for (const din of [0.2, 0.3]) for (let k = 1; k <= 8; k++) {
      const g = make(k * 104729), a = down(g, [GYRE_RING]), cx = (a.cx + 0.5) * CELL;
      at(g, a.cx - 1, a.cy); run(g, ANTI_RISE_S + 0.05); // doorway west; the east rim's face 3.5 cells from C
      g.player.x = cx - (ANTI_ROOM + din) / ANTI_K * CELL; g.player.vx = g.player.vy = 0;
      let t0 = -1, t = 0; run(g, 1.5, 1 / 60, () => { t += 1 / 60; if (a.pinned && t0 < 0) t0 = t; });
      if (t0 >= 0 && g.world.solidAtPx(a.ix, a.iy)) pins++; else miss.push(`${din}/${k}`);
    }
    check('D-440 Antipode pin fix (B-169): a mirror 0.2–0.3 cell inside the rim\'s rock face pins it within 1.5 s (ANTI_PIN 0.4; 8 seeds)',
      ANTI_PIN === 0.4 && pins === 16, `pins ${pins}/16 ` + miss.slice(0, 4).join(' '));
  }
  { // B-171 / D-444: a settling core (± 2–6 px at 3 Hz, its mirror ~0.1 cell inside the rim's face) pins it once per bore, not
    // per wobble: the old code toggled 17 times in 6 s and never bored (8 / 8 seeds)
    const bad = []; let ok = 0;
    for (const amp of [2, 4, 6]) for (let k = 1; k <= 8; k++) {
      const g = make(k * 104729), a = down(g, [GYRE_RING]), cx = (a.cx + 0.5) * CELL;
      at(g, a.cx - 1, a.cy); run(g, ANTI_RISE_S + 0.05);
      const x0 = cx - (ANTI_ROOM + 0.1) / ANTI_K * CELL; let edges = 0, was = false, t = 0;
      run(g, 6, 1 / 60, () => { t += 1 / 60; g.player.x = x0 + amp * Math.sin(t * 6 * Math.PI); g.player.vx = g.player.vy = 0; if (a.pinned && !was) edges++; was = a.pinned; });
      if (edges <= 2 && a.bores >= 1) ok++; else bad.push(`${amp}/${k}: ${edges} pins ${a.bores} bores`);
    }
    check('D-444 Antipode pin hold (B-171): a core settling ± 2–6 px holds the pin (≤ 2 pins in 6 s) and it bores (ANTI_HOLD 0.5; 8 seeds)',
      ANTI_HOLD === 0.5 && ok === 24, `ok ${ok}/24 ` + bad.slice(0, 3).join('; '));
  }
  { // the shell: shut takes 0 (direct + beam hp), pinned it lands; a beam target either way
    const { g, a } = live(4242, 'drift', 1), w = g.world; run(g, 1);
    const shut = !a.pinned && !a.open && antiHit(g, 10) === 0 && a.held === ANTI_HP;
    a.hp -= 5; run(g, 1 / 60); const shutBeam = a.hp === ANTI_HP && a.held === ANTI_HP, inFoes = beamFoes(g).includes(a) && antiFoes(g).includes(a);
    for (let j = -1; j <= 1; j++) for (let i = 4; i <= 7; i++) w.cells[(a.cy + j) * w.w + a.cx + i] = T.BEDROCK; // nothing to bore: it stays pinned
    at(g, a.cx - 3, a.cy); run(g, 1);
    const pinned = a.pinned && a.open && a.bores === 0, hit = antiHit(g, 10), after = a.held;
    a.hp -= 5; run(g, 1 / 60); const beamHit = a.held === ANTI_HP - 15 && a.hp === a.held;
    run(g, 5); const still = a.pinned && a.bores === 0;
    check('S-107a Antipode shell: unpinned a beam does 0 (direct and through the beam\'s hp), pinned it lands (10, then 5 by the beam\'s hp); it is a beam target both ways; ore / bedrock beyond: never bored, it stays pinned',
      shut && shutBeam && inFoes && pinned && hit === 10 && after === ANTI_HP - 10 && beamHit && still, JSON.stringify({ shut, shutBeam, inFoes, pinned, hit, after, held: a.held, still }));
  }
  { // the bore: one cell per 1.2 s toward I; rock / dense / woven / ore (S-107e, D-445), no yield; never past ANTI_R; never a site / bedrock
    const bore = (dx, types) => {
      const { g, a } = live(4242, 'drift', 1), w = g.world; run(g, 0.5);
      types.forEach((t, n) => { w.cells[a.cy * w.w + a.cx + 4 + n] = t; });
      const p0 = g.pickups.length, bank0 = JSON.stringify([g.bank, g.cargo]); at(g, a.cx - dx, a.cy);
      let f = 0, pinAt = -1, pinS = 0; const times = [], cells = [];
      for (; f < 60 * 12; f++) {
        const b0 = a.bores; run(g, 1 / 60); if (a.pinned) pinS++;
        if (a.pinned && pinAt < 0) pinAt = f;
        if (a.bores > b0) { times.push(f); for (let i = 4; i <= 10; i++) if (w.get(a.cx + i, a.cy) === T.EMPTY && !cells.includes(i)) cells.push(i); }
      }
      return { first: pinAt >= 0 && times.length ? (times[0] - pinAt + 1) / 60 : -1, bores: a.bores, cells, yield: g.pickups.length - p0, pinned: a.pinned, row: [4, 5, 6, 7, 8].map(i => w.get(a.cx + i, a.cy)).join(''),
        bank: JSON.stringify([g.bank, g.cargo]) === bank0, pinS: pinS / 60 };
    };
    const r = bore(2.5, [T.DENSE, T.WOVEN]), far = bore(4, [T.ROCK, T.ROCK, T.ROCK, T.ROCK, T.ROCK]);
    const stops = [T.BEDROCK, T.VAULT, T.TEMPER].map(t => bore(3, [t]));
    check('S-107a Antipode bore: pinned, it opens the cell toward I after 1.2 s (dense, woven: no yield) until it stands at I; never a cell past 7 of C (it stays pinned, open, at the edge); bedrock and a site (vault, Temper) never',
      Math.abs(r.first - ANTI_BORE_S) <= 1 / 60 + 1e-9 && r.bores === 2 && r.yield === 0 && !r.pinned && far.bores === ANTI_R - 3 && far.row.slice(0, 4) === '0000' && far.row[4] === String(T.ROCK) && far.pinned
        && stops.every(s => s.bores === 0 && s.pinned), JSON.stringify({ r, far, stops: stops.map(s => [s.bores, s.pinned, s.row]) }));
    // S-107e (D-445, Q-080): ore opens like rock (no pickup, bank unchanged); a mirror set into a crystal cell (the rim's rock
    // around it) frees it within 2 bores (the old code: pinned the whole 12 s, 0 bores)
    const ores = [T.CRYSTAL, T.PRISM, T.LUMEN, T.TIDE, T.CALX].map(t => bore(3, [t])), freed = bore(2, [T.CRYSTAL]);
    check('S-107e Antipode bores ore: each ore kind (crystal, prism, lumen, tide, calx) opens like rock, no pickup, bank unchanged; a mirror in a crystal cell frees it within 2 bores',
      ores.every(o => o.bores >= 1 && o.row[0] === String(T.EMPTY) && o.yield === 0 && o.bank) && freed.bores >= 1 && freed.bores <= 2 && !freed.pinned && freed.yield === 0 && freed.pinS < 3,
      JSON.stringify({ ores: ores.map(o => [o.bores, o.row, o.yield, o.bank]), freed: [freed.bores, freed.pinned, freed.pinS, freed.row] }));
  }
  { // leash + reset
    const { g, a } = live(4242, 'drift', 2), w = g.world;
    for (let j = -1; j <= 1; j++) for (let i = 4; i <= 7; i++) w.cells[(a.cy + j) * w.w + a.cx + i] = T.BEDROCK;
    at(g, a.cx - 3, a.cy); run(g, 1); antiHit(g, 30);
    at(g, a.cx - (ANTI_R + 3), a.cy); run(g, 2); const homeD = Math.hypot(a.x - (a.cx + 0.5) * CELL, a.y - (a.cy + 0.5) * CELL) / CELL, shutHome = a.home && !a.open && antiHit(g, 5) === 0;
    at(g, a.cx + 2 * BOSS_WAKE_R + 3, a.cy); run(g, ANTI_RESET_S - 1); const mid = a.held, midState = a.state; run(g, 1.1, 1 / 60, () => { g.bossAwake = false; }); const whole = a.held, awake = g.bossAwake;
    check('S-107a Antipode leash: the core past ANTI_R + 2 cells sends it to the lair centre, shut; away > 2 × BOSS_WAKE_R for 20 s puts it back at rest, whole (not before; bossAwake off)',
      homeD < 0.1 && shutHome && mid === ANTI_HP - 30 && midState === 'live' && whole === ANTI_HP && a.state === 'rest' && !awake, JSON.stringify({ homeD, shutHome, mid, midState, whole, state: a.state, awake }));
  }
  { // Drift touch: shove + heat, never damage; Surge too until S-107b; a mode switch keeps the fight
    const touch = mode => {
      const { g, a } = live(99, mode, 2), p = g.player; g.heat = 0; const hull = p.integrity;
      p.x = a.x + 4; p.y = a.y; p.vx = p.vy = 0; updateAnti(g, 1e-6); const v = Math.hypot(p.vx, p.vy), h = g.heat;
      p.x = a.x + 4; p.y = a.y; updateAnti(g, 1e-6); return { v, h, shoves: a.shoves, lost: hull - p.integrity };
    };
    const d = touch('drift'), s = touch('surge');
    const { g, a } = live(4242, 'drift', 2), w = g.world;
    for (let j = -1; j <= 1; j++) for (let i = 4; i <= 7; i++) w.cells[(a.cy + j) * w.w + a.cx + i] = T.BEDROCK;
    at(g, a.cx - 3, a.cy); run(g, 1); antiHit(g, 20); g.mode = 'surge'; run(g, 1); const kept = a.state === 'live' && a.held === ANTI_HP - 20 && a.pinned;
    check('S-107a Antipode touch: the core touching it is shoved and heated 0.15, once per cooldown, no damage (Drift and Surge); a mode switch keeps the fight',
      [d, s].every(r => r.v > 100 && Math.abs(r.h - ANTI_HEAT) < 1e-9 && r.shoves === 1 && r.lost === 0) && kept, JSON.stringify({ d, s, kept }));
  }
  { // S-107b the mirrored beam. `hold` aims the core's beam due east (at the Antipode, which stands east of it) for `s` seconds and
    // returns the hp lost, the first hurt time and what was drawn on the first frame and once live; the hurt grace runs down as in play.
    const hold = (g, a, s, mode = 'focus', after) => {
      const p = g.player, hull0 = p.integrity, r = { game: g }; let first = -1, t = 0, tell = null, lit = null, pinned = 0;
      g.beamMode = mode; g.beam.on = true; p.angle = 0; p.invuln = 0;
      run(g, s, 1 / 60, () => {
        p.invuln = Math.max(0, p.invuln - 1 / 60); t += 1 / 60;
        if (after && t > after.at && !after.done) { after.done = true; after.fn(); }
      });
      return { lost: hull0 - p.integrity, pinned: a.pinned, hits: a.retHits, ret: a.ret && { live: a.ret.live, len: Math.round(Math.hypot(a.ret.x1 - a.ret.x0, a.ret.y1 - a.ret.y0)) } };
    };
    const firstHit = (g, a) => { const p = g.player, hull0 = p.integrity, r = { game: g }; g.beamMode = 'focus'; g.beam.on = true; p.angle = 0; p.invuln = 0;
      let t = 0, at = -1, tell = null; const ctx = new Proxy({}, { get: (o, k) => k in o ? o[k] : () => {} });
      run(g, 1, 1 / 60, () => { t += 1 / 60; if (t < 1.5 / 60) { updateAnti(g, 0); drawAnti(r, ctx); tell = r.antiDrawn && r.antiDrawn.ret; } if (at < 0 && p.integrity < hull0) at = t; });
      drawAnti(r, ctx); return { at: +at.toFixed(3), tell, lit: r.antiDrawn && r.antiDrawn.ret };
    };
    // unpinned (core 1 cell west: I 2 cells east, open), Surge: tell on frame 1, first hurt after ANTI_LAG, then 8 / s
    const u = live(4242, 'surge', 1); run(u.g, 1); const f = firstHit(u.g, u.a);
    const u2 = live(4242, 'surge', 1); run(u2.g, 1); const rate = hold(u2.g, u2.a, 3 + ANTI_LAG);
    // pinned (bedrock east), Surge: buried, never
    const q = live(4242, 'surge', 3), qw = q.g.world;
    for (let j = -1; j <= 1; j++) for (let i = 4; i <= 7; i++) qw.cells[(q.a.cy + j) * qw.w + q.a.cx + i] = T.BEDROCK;
    run(q.g, 1); const pin = hold(q.g, q.a, 3);
    // rock between (a cell at C, after it stands at I): stopped short of the core
    const k = live(4242, 'surge', 1); run(k.g, 1); k.g.world.cells[k.a.cy * k.g.world.w + k.a.cx] = T.BEDROCK; const wall = hold(k.g, k.a, 2);
    // Drift: drawn, never hurts; a switch to Surge mid-hold starts the hurt (only the touch of the line changes)
    const d = live(4242, 'drift', 1); run(d.g, 1); const sw = { at: 0.5, fn: () => { d.g.mode = 'surge'; } };
    const drift = hold(d.g, d.a, 1.4); const both = hold(d.g, d.a, 1.2, 'focus', sw);
    // Pulse: the line while charging (not live); one shot of ANTI_SHOT_DMG per burst. Weave: none.
    const e = live(4242, 'surge', 1); run(e.g, 1); const ep = e.g.player, eh = ep.integrity; e.g.beamMode = 'pulse'; e.g.beam.on = false; ep.angle = 0; ep.invuln = 0;
    e.g.beam.charge = 0.5; run(e.g, 0.5); const charging = e.a.ret && !e.a.ret.live && eh === ep.integrity;
    e.g.beam.charge = 0; e.g.beam.flashLine = { ox: 0 }; updateAnti(e.g, 1 / 60); updateAnti(e.g, 1 / 60); const pulse = { lost: eh - ep.integrity, shots: e.a.shots };
    const v = live(4242, 'surge', 1); run(v.g, 1); const weave = hold(v.g, v.a, 1, 'weave');
    const want = ANTI_BEAM_DPS * 3, ok = Math.abs(rate.lost - want) <= ANTI_BEAM_DPS * 0.6;
    check('S-107b Antipode mirrored beam: drawn from the first frame (tell), unpinned a held beam at it hurts after 0.3 s at 8 / s; pinned it is buried (never); rock between stops it; Drift draws it and never hurts, a switch to Surge mid-hold hurts; Pulse: drawn while charging, one shot per burst; Weave: none',
      f.tell === 1 && f.lit === 2 && f.at >= ANTI_LAG && f.at <= ANTI_LAG + 0.05 && ok && !rate.pinned && pin.pinned && pin.lost === 0 && pin.ret && pin.ret.len === 0 &&
      wall.lost === 0 && !wall.pinned && wall.ret.live && wall.ret.len < 64 && drift.lost === 0 && drift.ret.live && both.lost > 0 &&
      charging && pulse.lost === ANTI_SHOT_DMG && pulse.shots === 1 && weave.ret === null && weave.lost === 0,
      JSON.stringify({ f, rate, want, pin, wall, drift, both, charging, pulse, weave }));
  }
  { // B-170 (audit 364): a Pulse burst fired before it went live (at rest, in its rise) is no shot; only a burst once live is
    const g = make(4242, 'surge'), a = down(g, [GYRE_RING]), p = g.player; g.beamMode = 'pulse'; g.beam.on = false; g.beam.charge = 0;
    g.beam.flashLine = { ox: 1 }; at(g, a.cx - 1, a.cy); p.angle = 0; p.invuln = 0; const h0 = p.integrity;
    run(g, ANTI_RISE_S / 2); g.beam.flashLine = { ox: 2 }; run(g, ANTI_RISE_S / 2 + 0.5, 1 / 60, () => { p.angle = 0; });
    const stale = { state: a.state, shots: a.shots, lost: h0 - p.integrity };
    g.beam.flashLine = { ox: 3 }; updateAnti(g, 1 / 60); const fresh = { shots: a.shots, lost: h0 - p.integrity };
    check('B-170 Antipode: a Pulse burst from before it went live (at rest or in its rise) never fires a return shot; a burst once live does (one)',
      stale.state === 'live' && stale.shots === 0 && stale.lost === 0 && fresh.shots === 1 && fresh.lost === ANTI_SHOT_DMG, JSON.stringify({ stale, fresh }));
  }
  { // undone: loot once, toast; the Triad on Gyre + Crucible down with the Antipode alive; save
    const { g, a } = live(31337, 'drift', 2), w = g.world;
    for (let j = -1; j <= 1; j++) for (let i = 4; i <= 7; i++) w.cells[(a.cy + j) * w.w + a.cx + i] = T.BEDROCK;
    at(g, a.cx - 3, a.cy); run(g, 1); g.events.length = 0;
    const n0 = g.pickups.length; antiHit(g, ANTI_HP + 5); const n1 = g.pickups.length; antiHit(g, 50); run(g, 1); const n2 = g.pickups.length;
    const want = Object.values(ANTI_LOOT).reduce((x, y) => x + y, 0), toast = g.events.includes('anti') && /undone/.test(a.toast);
    const s = g.toSave(), back = make(31337, 'drift', JSON.parse(JSON.stringify(s)));
    const old = JSON.parse(JSON.stringify(make(5).toSave())); delete old.anti; old.v = 44;
    const up = upgradeSave(old), fresh = up && make(5, 'drift', up);
    check('S-107a Antipode undone: loot bursts once (shard 80, prism 20, calx 24), toast "undone", no longer a beam target; saved anti 1 stays down after a reload; a format-44 save upgrades to anti 0 (SAVE_FORMAT); grow.js carries the key',
      n1 - n0 === want && n2 === n1 && toast && g.antiDown && !antiFoes(g) && s.anti === 1 && back.antiDown && back.anti.down && !!up && up.v === SAVE_FORMAT && up.anti === 0 && fresh.antiDown === false && fresh.anti.state === 'rest' && FREE.includes('anti'),
      JSON.stringify({ loot: n1 - n0, want, again: n2 - n1, toast, saved: s.anti, back: back.antiDown, up: up && [up.v, up.anti] }));
    const t = make(7), u = down(t, [GYRE_RING, KILN_RING]), L = t.bosses.list.find(B => B.ring === KILN_RING);
    at(t, L.x, L.y); for (let k = 0; k < 200; k++) { updateTriad(t, 1 / 60); updateAnti(t, 1 / 60); }
    check('S-107a: the Triad still rises on Gyre + Crucible down with the Antipode alive', t.triad.state === 'live' && !u.down && !t.antiDown, JSON.stringify({ triad: t.triad.state, anti: u.state }));
  }
  { // S-107d gate (D-443): tools/bossrun.mjs --boss=anti (antibot.mjs), the world as played, 64 seeds (S-121: 8 read 0.84–1.27): all down,
    // Surge / Drift 0.8–1.25, Surge deaths median ≤ 1, ≥ 1 return hit in the Surge runs; time to down 1.0–1.5× the Crucible's per mode
    const [out, ref] = await Promise.all([require('./gates.cjs').run('bossrun.mjs', ['--boss=anti', '--seeds=64']), require('./gates.cjs').run('bossrun.mjs')]);
    const med = (o, boss, mode) => { const m = o.match(new RegExp(`^${boss} ${mode}: .*?min to down med ([0-9.]+)`, 'm')); return m ? Number(m[1]) : NaN; };
    const x = ['drift', 'surge'].map(m => med(out, 'anti', m) / med(ref, 'crucible', m)), line = out.split('\n').find(l => l.startsWith('gate')) || '';
    check('S-107d: the bossrun.mjs --boss=anti gate passes on 64 seeds (all down, Surge / Drift time 0.8–1.25, Surge deaths median ≤ 1, ≥ 1 return hit), time to down 1.0–1.5× the Crucible\'s in each mode',
      /PASS/.test(line) && x.every(v => v >= 1 && v <= 1.5), `× Crucible ${x.map(v => v.toFixed(2)).join(' / ')} | ` + out.trim().split('\n').map(l => l.slice(0, 70)).join(' | '));
  }
}

async function browserChecks(browser, url, check, errors, shot) {
  const { newWorld } = require('./pinworld.cjs');
  const pg = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  pg.on('pageerror', e => errors.push('anti: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.removeItem('lumencore.save.v1'); } catch {} });
  await pg.reload(); await pg.waitForTimeout(200);
  await newWorld(pg); await pg.waitForTimeout(300);
  await pg.evaluate(async () => {
    const g = window.__lumen.game, w = g.world, { stampBosses } = await import('./src/boss.js'), { makeAnti } = await import('./src/anti.js'), { T } = await import('./src/config.js');
    g.god = true; g.burrow.off = true; g.swarm.off = true; g.hunters.length = 0; g.hunt.off = true;
    stampBosses(g, g.bosses.list.map(B => ({ ring: B.ring, down: B.ring === 3 })), false); g.anti = makeAnti(g);
    const a = g.anti;
    for (let j = -1; j <= 1; j++) for (let i = 4; i <= 8; i++) { w.cells[(a.cy + j) * w.w + a.cx + i] = T.BEDROCK; w.markDirty(a.cx + i, a.cy + j); } // it stays pinned east
    w.breaks++; w.reveal((a.cx + 0.5) * 32, (a.cy + 0.5) * 32, 10 * 32);
    g.player.x = (a.cx - 2.5) * 32; g.player.y = (a.cy + 0.5) * 32; g.player.vx = g.player.vy = 0;
  });
  await pg.waitForTimeout(3500);
  const a = await pg.evaluate(() => { const g = window.__lumen.game, t = g.anti; return { state: t.state, pinned: t.pinned, drawn: window.__lumen.renderer.antiDrawn, awake: g.bossAwake }; });
  if (shot) await pg.screenshot({ path: shot });
  await pg.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
  await pg.waitForTimeout(300);
  await pg.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); const g = window.__lumen.game; g.player.x -= 32; });
  await pg.waitForTimeout(1500);
  const b = await pg.evaluate(() => { const t = window.__lumen.game.anti; return { state: t.state, ix: Math.round(t.ix), x: Math.round(t.x) }; });
  check('S-107a Antipode (browser): risen, pinned east and drawn (body open, its ghost at the mirror point); page hidden mid-fight resumes the fight',
    a.state === 'live' && a.pinned && !!a.drawn && a.drawn.open === 1 && a.drawn.ghost === 1 && b.state === 'live', JSON.stringify({ a, b }));
  // S-107b: the core 1 cell west of C (I open, 2 cells east), the beam held east at it: the return line is drawn bright, back at the core
  await pg.evaluate(() => { const g = window.__lumen.game, t = g.anti; g.player.x = (t.cx - 0.5) * 32; g.player.y = (t.cy + 0.5) * 32; g.player.vx = g.player.vy = 0; });
  await pg.waitForTimeout(600);
  await pg.mouse.move(1100, 400); await pg.mouse.down(); await pg.waitForTimeout(800);
  const c = await pg.evaluate(() => { const t = window.__lumen.game.anti, d = window.__lumen.renderer.antiDrawn; return { pinned: t.pinned, ret: d && d.ret, live: !!(t.ret && t.ret.live), len: t.ret && Math.round(Math.hypot(t.ret.x1 - t.ret.x0, t.ret.y1 - t.ret.y0)) }; });
  if (process.env.ANTI_SHOT2) await pg.screenshot({ path: process.env.ANTI_SHOT2 });
  await pg.mouse.up();
  check('S-107b Antipode (browser): the beam held at it unpinned draws its mirrored beam bright, back toward the core', !c.pinned && c.ret === 2 && c.live && c.len > 32, JSON.stringify(c));
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: process.argv.includes('--browser'), shot: process.env.ANTI_SHOT });

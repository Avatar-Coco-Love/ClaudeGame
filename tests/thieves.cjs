// S-128 Thieves (src/mods.js, src/modsui.js, D-537 / D-545) and B-214 (light.js). smoke.cjs calls both. Node: calm Drift spawns none of the five
// thieves in any ring, a Gyre's motes still come; with the switch on, and in Surge either way, they do; what beating one pays by ring and mode,
// a Ward's kill and a Gyre's motes nothing; a Burrower gives back most of its bite; off sends all away and their catch falls; saves; the gate.
// Browser: the row at 390 and 320 px Large and in Surge, its words, the tap; the calm line on Ward, Lure and Volley; an old world is told
// once; 20 walks out of gel keep ≤ 64 light sprites. THIEVES_SHOT=dir writes screenshots.
const { newWorld } = require('./pinworld.cjs'), { until } = require('./waits.cjs');
const J = JSON.stringify, SEED = 4242;

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js'), { CELL, T, KINDS, TRACER_RETURN, HUNTER_LOOT_SHARDS } = await import('../src/config.js'), { THIEF_PAY } = await import('../src/config-2.js');
  const { makeTracer } = await import('../src/hunter.js'), { spawnSwarm } = await import('../src/mote.js'), { upgradeSave, STEPS } = await import('../src/save.js');
  const audio = new Proxy({}, { get: () => () => {} }), STILL = { move: { x: 0, y: 0 }, aim: null, fire: false };
  /** A core in a 25 × 25 room in ring `ring`, no Glitches, currents or vents. */
  const room = (mode, ring, thieves, open = 12) => { const g = new Game({ seed: SEED, mode, audio, size: 256 }), w = g.world; g.undertow.off = g.vents.off = true; g.spawnTimer = 1e9; g.god = true; g.mods.thieves = thieves; g.upgrades.cargo = 4;
    let at = null; for (let r = 10; r < 124 && !at; r++) for (let a = 0; a < 64 && !at; a++) { const x = w.cx + Math.round(Math.cos(a / 10) * r), y = w.cy + Math.round(Math.sin(a / 10) * r); if ([[-14, 0], [14, 0], [0, 0], [0, 14], [0, -14]].every(([u, v]) => w.ring(x + u, y + v) === ring)) at = [x, y]; }
    const [x, y] = at || [w.cx + 80, w.cy]; for (let v = -open; v <= open; v++) for (let u = -open; u <= open; u++) w.cells[(y + v) * w.w + x + u] = T.EMPTY; w.breaks++;
    g.hold = () => Object.assign(g.player, { x: (x + 0.5) * CELL, y: (y + 0.5) * CELL, vx: 0, vy: 0 }); g.at = [x, y]; g.hold(); g.view = { hw: 8 * CELL, hh: 8 * CELL }; return g; };
  const go = (g, s) => { for (let i = 0; i < s * 30; i++) { g.hold(); g.enemies.length = 0; g.update(1 / 30, STILL); g.events.length = 0; g.pickups.length = 0; } return [g.hunt.spawned, g.swarm.swarms - g.swarm.bossSwarms, g.burrow.spawned]; };

  { const calm = {}, on = {}, surge = {}; for (const ring of [1, 2, 3, 4]) { const g = room('drift', ring, false, 20); calm[g.coreRingIndex()] = go(g, 600); on[ring] = go(room('drift', ring, true, ring === 4 ? 6 : 20), 60); surge[ring] = go(room('surge', ring, false, ring === 4 ? 6 : 20), 60); }
    const came = o => o[1][0] > 0 && o[2][0] > 0 && o[3][1] > 0 && o[4][2] > 0;
    check('S-128 calm Drift: no thief in 10 min in any ring; Thieves on, or Surge with the switch off: they come', J(calm) === '{"1":[0,0,0],"2":[0,0,0],"3":[0,0,0],"4":[0,0,0]}' && came(on) && came(surge), J({ calm, on, surge })); }

  { const g = room('drift', 3, false); spawnSwarm(g, g.player.x + 200, g.player.y, true); g.update(1 / 60, STILL); check('S-128 a Gyre\'s own motes still fly in calm Drift', g.swarm.motes.length === 6 && !g.mods.thieves); }

  // What a kill pays, over what it pays with the bounty off (`pay: false`): the same frame, the same draws.
  const count = g => KINDS.map(k => g.pickups.filter(q => q.kind === k).length), kill = (mode, ring, how, pay = true) => { const g = room(mode, ring, true); if (!pay) g.mods.pay = false; how(g); g.pickups.length = 0; g.update(1 / 60, STILL); return count(g); };
  const hunter = (kind, warded) => g => { const e = makeTracer(g, g.at[0] + 4, g.at[1], kind); e.hp = 0; e.warded = warded; g.hunters.push(e); }, swarm = (boss, warded) => g => { spawnSwarm(g, g.player.x + 150, g.player.y, boss); g.swarm.motes.forEach(m => { m.hp = 0; m.warded = warded; }); };
  const more = (mode, ring, make) => { const a = kill(mode, ring, make), b = kill(mode, ring, make, false); return J(a.map((n, k) => n - b[k])); }, want = ring => J(KINDS.map(k => THIEF_PAY[ring][k] || 0)), none = '[0,0,0,0,0]';
  { const bad = []; for (const kind of ['tracer', 'feint', 'lead', 'flank']) for (const ring of [1, 2, 3, 4]) { if (more('drift', ring, hunter(kind)) !== want(ring)) bad.push(['drift', kind, ring]); if (more('surge', ring, hunter(kind)) !== (ring > 2 ? want(ring) : none)) bad.push(['surge', kind, ring]); if (more('drift', ring, hunter(kind, true)) !== none) bad.push(['ward', kind, ring]); }
    const s = ['drift', 'surge'].map(m => more(m, 3, swarm(false))), nil = [more('drift', 3, swarm(true)), more('drift', 3, swarm(false, true))], base = kill('surge', 3, hunter('tracer'));
    check('S-128 beating a hunter pays 2 ▲ 2 ◆ in the Veil and the Deep, 2 ≈ in the Shoal, 2 ⬟ in the Kiln; in Surge past the Deep only, on top of its loot; a Ward\'s kill none', !bad.length && want(1) === '[2,2,0,0,0]' && want(3) === '[0,0,0,2,0]' && base[0] === HUNTER_LOOT_SHARDS, J({ bad, base }));
    check('S-128 a whole swarm pays once, both modes; a Gyre\'s motes and a Ward\'s kill none', s.every(x => x === want(3)) && nil.every(x => x === none), J({ s, nil })); }

  { const out = warded => { const g = room('drift', 4, true, 2); Object.assign(g.cargo, { shard: 5, prism: 2, calx: 1 }); g.burrow.timer = 0.01; const seen = []; for (let i = 0; i < 60 * 40 && !g.burrow.bites; i++) { g.hold(); g.update(1 / 60, STILL); g.events.length = 0; }
      const b = g.burrow.b, held = count(g); if (!b) return null; seen.push(J(g.cargo)); b.ate = {}; b.warded = warded; b.hp = 0; g.update(1 / 60, STILL); return [seen[0], count(g).map((n, k) => n - held[k])]; }, a = out(false), w = out(true);
    check('S-128 a Burrower beaten gives back most of its bite: ⬟ ▲ ▲ taken, ▲ ▲ back, the best kept; a Ward\'s kill too', !!a && !!w && a[0] === '{"shard":5,"prism":0,"lumen":0,"tide":0,"calx":0}' && a[1][1] >= 2 && a[1][4] === 0 && J(w[1]) === '[0,2,0,0,0]', J({ a, w })); }

  { const g = room('drift', 2, true), e = makeTracer(g, g.at[0] + 5, g.at[1]); e.carry = ['prism', 'shard', 'shard']; g.hunters.push(e); spawnSwarm(g, g.player.x + 100, g.player.y); g.swarm.motes[0].carry = 'tide'; g.burrow.b = { bit: [], ate: {} };
    g.setThieves(false); check('S-128 switched off: all three kinds are gone at once and what they carried falls', !g.hunters.length && !g.swarm.motes.length && !g.burrow.b && J(count(g)) === '[2,1,0,1,0]' && !g.mods.thieves, J(count(g))); }

  { const g = room('drift', 1, true), back = s => new Game({ seed: SEED, mode: s.mode, audio, save: upgradeSave(JSON.parse(J(s))) }), s = g.toSave(), old = JSON.parse(J(s)); delete old.mods; old.v = STEPS.findIndex(f => String(f).includes('mods:')) + 1;
    const o = back(old), so = back({ ...old, mode: 'surge' }), fresh = new Game({ seed: SEED, mode: 'drift', audio, size: 256 }), junk = [null, 7, 'x', [], { thieves: 'yes' }, { thieves: 1, news: 1 }].map(mods => J(back({ ...JSON.parse(J(s)), mods }).mods));
    g.mods.pay = false; const kept = J(g.toSave().mods); delete o.mods.news;
    check('S-128 saves: on stays on; an old world loads with Thieves off, told once if it was in Drift; a new one is off and told nothing; junk is off; the measure hook is never saved',
      back(s).mods.thieves === true && !back(s).mods.news && J(upgradeSave(JSON.parse(J(old))).mods) === '{"thieves":false,"news":true}' && J(so.mods) === '{"thieves":false}' && J(back(o.toSave()).mods) === '{"thieves":false}' && J(fresh.mods) === '{"thieves":false}' && junk.every(m => m === '{"thieves":false}') && kept === '{"thieves":true}' && TRACER_RETURN > 0.5, J({ junk, kept, so: so.mods })); }

  { const out = await require('./gates.cjs').run('thiefrun.mjs', ['--threads=2']);
    check('S-128 gate (thiefrun, 32 seeds × 10 min a ring): Thieves ÷ calm 0.95–1.15, Surge ÷ calm ≥ 0.92 past the Deep, standing still ≤ 0.5 of mining', /^gate .*: PASS$/m.test(out), out.split('\n').map(l => l.slice(0, 95)).join(' | ')); }
}

async function browserChecks(browser, url, check, errors, shot) {
  for (const [vw, vh, large] of [[390, 844, false], [320, 568, true]]) {
    const ctx = await browser.newContext({ viewport: { width: vw, height: vh }, hasTouch: true, isMobile: true }), pg = await ctx.newPage(), tag = `${vw}×${vh}${large ? ' Large' : ''}`; pg.on('pageerror', e => errors.push('thieves: ' + e.message));
    await pg.goto(url); await pg.waitForFunction(() => window.__lumen); await newWorld(pg, true); await until(pg, () => window.__lumen.game.stats.time > 0.2);
    const none = await pg.evaluate(large => { const g = window.__lumen.game; document.documentElement.classList.toggle('text-large', large); g.god = true; g.stats.upgrades = 1; g.stats.mined = 20; g.research.echo = true; g.player.x = g.nexus.x; g.player.y = g.nexus.y + 40; return document.getElementById('toast').textContent; }, large);
    await until(pg, () => !document.getElementById('matrix-btn').classList.contains('hidden')); await pg.tap('#matrix-btn'); await pg.tap('#matrix [data-tab="nexus"]');
    const row = () => pg.evaluate(() => { const e = document.getElementById('thieves'); if (!e) return null; const b = e.querySelector('button'), r = b.getBoundingClientRect(), s = document.querySelector('#matrix .sheet'), sb = s.getBoundingClientRect(); return { text: e.textContent, checked: b.getAttribute('aria-checked'), tap: r.height, inside: r.right <= sb.right && s.scrollWidth <= s.clientWidth, first: e.nextElementSibling?.dataset.id, on: window.__lumen.game.mods.thieves, focus: document.activeElement === b, saved: JSON.parse(localStorage.getItem('lumencore.save.v1') || 'null')?.mods?.thieves }; });
    const notes = async () => { const n = {}; for (const [tab, id] of [['craft', 'ward'], ['research', 'volley'], ['nexus', 'lure']]) { await pg.tap(`#matrix [data-tab="${tab}"]`); n[id] = await pg.evaluate(() => [...document.querySelectorAll('.calm-note')].map(e => [e.closest('.upgrade').dataset.id, e.textContent]).flat().join(': ')); } return n; };
    const off = await row(), quiet = await notes(); if (shot) await pg.screenshot({ path: `${shot}/thieves-off-${vw}.png` });
    await pg.tap('#thieves button'); const on = await row(), loud = await notes(); if (shot) { await pg.evaluate(() => { document.querySelector('#matrix .sheet').scrollTop = 0; }); await pg.screenshot({ path: `${shot}/thieves-on-${vw}.png` }); }
    await pg.tap('#matrix [data-mode="surge"]'); const surge = await row(); await pg.tap('#matrix [data-mode="drift"]'); const again = await row();
    const line = 'Nothing comes in calm Drift. Turn on Thieves at the Nexus.', guard = 'Nothing comes in calm Drift. Defend the Nexus, or turn on Thieves there.';
    check(`S-128 ${tag}: the Thieves row stands above Radiance, off; a tap turns it on, saved, the focus kept; no row in Surge, and Drift finds it as it was`,
      off?.text === 'ThievesOff. Nothing takes your cargo.Off' && off.checked === 'false' && off.tap >= 44 && off.inside && off.first === 'radiance' && /^ThievesOn\. Thieves come for your cargo\. Shoot them: each one pays, and most give back what they took\.On$/.test(on.text) && on.checked === 'true' && on.on && on.saved === true && on.focus && on.inside && surge === null && again.on && !/calm now/.test(none), J({ off, on, surge, again, none }));
    check(`S-128 ${tag}: in calm Drift the Ward, Lure and Echo Volley rows say that nothing comes; with Thieves on they do not`, quiet.ward === `ward: ${guard}` && quiet.volley.endsWith(guard) && quiet.volley.length < 90 && quiet.lure === `lure: ${line}` && J(loud) === '{"ward":"","volley":"","lure":""}', J({ quiet, loud }));
    if (large) { await ctx.close(); continue; }
    // A world from before the switch: told once as it opens, never again.
    const told = async () => { await pg.reload(); await pg.waitForFunction(() => window.__lumen); await pg.tap('#continue'); const said = await until(pg, () => /^Drift is calm now\. Thieves are a switch at the Nexus\.$/.test(document.getElementById('toast').textContent), null, 1500); return [!!said, await pg.evaluate(() => window.__lumen.game.mods.thieves)]; };
    await pg.evaluate(async () => { const { STEPS } = await import('/src/save.js'), L = window.__lumen, s = JSON.parse(JSON.stringify(L.game.toSave())); delete s.mods; s.v = STEPS.findIndex(f => String(f).includes('mods:')) + 1; L.game.demo = true; localStorage.setItem('lumencore.save.v1', JSON.stringify(s)); });
    const first = await told(), second = await told(); check('S-128 an old world in Drift opens calm and is told so once', J([first, second]) === '[[true,false],[false,false]]', J([first, second]));
    await ctx.close();
  }
  // B-214: the light eases as the core leaves gel; every radius on the way kept a canvas.
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } }), pg = await ctx.newPage(); pg.on('pageerror', e => errors.push('thieves light: ' + e.message)); await pg.goto(url); await pg.waitForFunction(() => window.__lumen); await newWorld(pg);
  const n = await pg.evaluate(() => { const { game: g, renderer: r, input } = window.__lumen; g.demo = true; let most = 0, px = 0; for (let k = 0; k < 20; k++) for (let i = 0; i <= 150; i++) { g.gel.cling = Math.max(0, 1 - (i + k / 20) / 150); r.draw(1 / 60, input); most = Math.max(most, r.holeSprites.size); px = Math.max(px, [...r.holeSprites.values()].reduce((a, c) => a + c.width * c.height * 4, 0)); } return { most, mb: Math.round(px / 1e6) }; });
  check('B-214 20 walks out of gel keep ≤ 64 light sprites', n.most > 5 && n.most <= 64, J(n)); await ctx.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: true, shot: process.env.THIEVES_SHOT });

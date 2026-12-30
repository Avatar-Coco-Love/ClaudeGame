// S-93a Grow (D-302, grow.js / growui.js): a 160 world becomes a 256 world in place. smoke.cjs calls nodeChecks + browserChecks.
// Node: 64 seeds, a grown world's inner cells (bar the old bedrock border), rings, vaults, Spires, Anomalies 0–2, gel, chords
// and seeps equal the 160 world's shifted by 48; outer vaults never touch the square; Shoal / Kiln Anomalies, vents, lairs
// present. A played 160 save grows with every item on the same cell, bank / upgrades / Research equal, broken cells open,
// a woken seep's flood, a taken Anomaly and a lit Spire kept; Overdrive and the Chart on; a reload round trip. toSave()'s keys
// are each in growSave's SHIFTED or FREE list. Save: format + 1 (`frame` 0), saneSave refuses a bad frame; growSave refuses a
// 256 / grown save and never touches its input. Browser: the title's Grow button only on a 160 save; confirm grows it and
// the stored save is grown; a throw leaves the stored save. S-93b: the grow toast (not on a reload), the big map's old edge
// + legend row in a grown world only, the Guide's Menu line. Screenshot: env GROW_SHOT (+ -map.png).
// Usage: node tests/grow.cjs
const quiet = new Proxy({}, { get: () => () => {} });

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const { World, vaultSites, remapCell } = await import('../src/world.js');
  const { growSave, canGrow, SHIFTED, FREE } = await import('../src/grow.js');
  const { upgradeSave, STEPS } = await import('../src/save.js');
  const { T, UPGRADES, VAULT_HALF } = await import('../src/config.js');
  const { chartOn } = await import('../src/chart.js');
  const O = 48, F = 160, N = 256, rc = i => remapCell(i, O, F, N), J = JSON.stringify;
  const make = (seed, size, save) => { const g = new Game({ seed, mode: 'drift', audio: quiet, ...(size ? { size } : {}), ...(save ? { save } : {}) }); g.god = true; g.hunters.length = 0; g.hunt.off = true; return g; };
  const grow = g => upgradeSave(growSave(JSON.parse(J(g.toSave()))));
  const pos = (list, shift = 0) => J(list.map(s => [s.x + shift, s.y + shift, s.ring ?? s.kind ?? 0, (s.cells || []).length]));

  // Geometry over 64 seeds: a fresh 160 game vs the same world grown.
  {
    const bad = [], t0 = Date.now();
    for (let k = 1; k <= 64; k++) {
      const seed = k * 104729, a = make(seed, F), b = make(seed, null, grow(a)), wa = a.world, wb = b.world;
      if (wb.frame !== F || wb.w !== N) { bad.push(`${seed} not grown`); continue; }
      for (let y = 0; y < F; y++) for (let x = 0; x < F; x++) {
        const i = y * F + x, o = rc(i), edge = x < 2 || y < 2 || x >= F - 2 || y >= F - 2;
        if (wa.rings[i] !== wb.rings[o]) { bad.push(`${seed} ring ${x},${y}`); break; }
        if (!edge && wa.cells[i] !== wb.cells[o]) { bad.push(`${seed} cell ${x},${y}`); break; }
      }
      const v = vaultSites(seed, N, N, F), inner = v.slice(0, 6), outer = v.slice(6);
      if (J(inner) !== J(vaultSites(seed, F).map(q => ({ ...q, x: q.x + O, y: q.y + O, cells: q.cells.map(rc) })))) bad.push(`${seed} inner vaults`);
      if (outer.length !== 4 || outer.some(q => [q.x, q.y].every(c => c + VAULT_HALF >= O && c - VAULT_HALF < O + F))) bad.push(`${seed} outer vaults ${outer.length}`);
      if (pos(b.spires) !== pos(a.spires, O)) bad.push(`${seed} spires`);
      const an = b.anomaly.sites;
      if (pos(an.filter(s => s.ring < 3)) !== pos(a.anomaly.sites, O) || an.filter(s => s.ring === 3).length !== 6 || an.filter(s => s.ring === 4).length !== 6) bad.push(`${seed} anomalies`);
      for (const key of ['gel', 'chords', 'seeps']) if (pos(b[key].sites) !== pos(a[key].sites, O)) bad.push(`${seed} ${key}`);
      if (b.vents.sites.length < 50 || b.bosses.list.length !== 2) bad.push(`${seed} vents ${b.vents.sites.length} lairs ${b.bosses.list.length}`);
    }
    check('S-93a grow: 64 seeds, a grown world\'s inner cells (bar the old border) / rings / vaults / Spires / Anomalies 0–2 / gel / chords / seeps equal the 160 world\'s shifted; 4 outer vaults clear of the square; 6 + 6 Shoal / Kiln Anomalies, vents, 2 lairs',
      bad.length === 0, bad.slice(0, 4).join('; ') + ` (${Date.now() - t0} ms)`);
  }

  // A played 160 save grows.
  {
    const a = make(4242, F), w = a.world, s0 = a.seeps.sites[0];
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i || j) w.destroy(s0.x + i, s0.y + j);
    for (let t = 0; t < 4; t += 1 / 60) { a.update(1 / 60, { move: { x: 0, y: 0 }, fire: false, aim: null }); a.events.length = 0; a.hunters.length = 0; }
    Object.assign(a.bank, { shard: 900, prism: 80, lumen: 30 }); a.upgrades.beam = 3; a.research.scanner = true;
    const sv = JSON.parse(J(a.toSave())), open = [];
    for (let i = 0; i < F * F && open.length < 2; i++) if (w.cells[i] === T.EMPTY && !w.seep[i] && Math.hypot(i % F - 80, Math.floor(i / F) - 80) > 12) open.push(i);
    sv.beacons = [open[0]]; sv.relays = [open[1]]; sv.anomalies = { 0: 50 };
    sv.spires[0] = { ...sv.spires[0], seen: true, lit: true, mode: 'broken', mask: 255, fed: 0 };
    const before = J(sv), p = make(4242, null, upgradeSave(JSON.parse(J(sv)))), g = make(4242, null, upgradeSave(growSave(sv))), gw = g.world;
    const items = g.beacons.length === 1 && g.relays.length === 1 && g.beacons[0].i === rc(p.beacons[0].i) && g.relays[0].i === rc(p.relays[0].i)
      && gw.cells[g.beacons[0].i] === p.world.cells[p.beacons[0].i];
    const same = J(g.bank) === J(p.bank) && J(g.upgrades) === J(p.upgrades) && J(g.research) === J(p.research) && J(g.anomaly.taken) === J(p.anomaly.taken);
    let br = 0, brOk = true; p.world.broken.forEach((v, i) => { if (v) { br++; if (!gw.broken[rc(i)] || gw.cells[rc(i)] !== T.EMPTY) brOk = false; } });
    const seep = p.seeps.sites[0].flood.length > 0 && J(g.seeps.sites[0].flood) === J(p.seeps.sites[0].flood.map(rc));
    const spire = g.spires[0].lit && g.spires[0].x === p.spires[0].x + O && gw.cells[g.spires[0].y * N + g.spires[0].x] === p.world.cells[p.spires[0].y * F + p.spires[0].x];
    const outer = UPGRADES.every(u => g.topLevel(u) > u.max) && chartOn(g) && !chartOn(p) && g.player.x === p.player.x + O * 32;
    check('S-93a grow: a played 160 save grows: Beacon / Relay on the same cell, bank / upgrades / Research / taken Anomaly equal, broken cells open, the woken seep\'s flood and the lit Spire kept, Overdrive and the Chart on, the core where it was',
      items && same && br > 40 && brOk && seep && spire && outer && J(sv) === before, J({ items, same, br, brOk, seep, spire, outer, input: J(sv) === before }));
    const back = make(4242, null, upgradeSave(JSON.parse(J(g.toSave()))));
    check('S-93a grow: a grown world reloads as itself (frame 160, the same save)', back.world.frame === F && J(back.toSave()) === J(g.toSave()));
    const keys = Object.keys(g.toSave()), loose = keys.filter(k => !SHIFTED.includes(k) && !FREE.includes(k));
    check('S-93a grow: every toSave() key is in growSave\'s SHIFTED or FREE list (a new field can\'t be forgotten)', loose.length === 0, loose.join(', '));
  }

  // Save shape and refusals.
  {
    const f256 = make(7, N).toSave(), f160 = make(7, F).toSave(), at = STEPS.findIndex(f => /frame: 0/.test(String(f))), old = { ...f160, v: at + 1 }; delete old.frame;
    const up = upgradeSave(JSON.parse(J(old)));
    const step = at >= 0 && up && up.frame === 0 && f256.frame === 0;
    const refuse = upgradeSave({ ...f160, frame: F }) === null && upgradeSave({ ...f256, frame: 128 }) === null && upgradeSave({ ...f256, frame: F }) !== null;
    let throws = 0; for (const s of [f256, { ...f160, frame: F }, null]) try { growSave(s); } catch { throws++; }
    check('S-93a grow: format + 1 gives an old save frame 0; saneSave refuses a bad frame; Grow only on an ungrown 160 save (growSave throws otherwise)',
      step && refuse && throws === 3 && canGrow(f160) && !canGrow(f256), J({ step, refuse, throws }));
  }
}

async function browserChecks(browser, url, check, errors, shot) {
  const pg = await browser.newPage({ viewport: { width: 320, height: 568 } });
  pg.on('pageerror', e => errors.push('grow: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(150);
  const put = size => pg.evaluate(async size => {
    const { Game } = await import('/src/game.js');
    const g = new Game({ seed: 77, mode: 'drift', size, audio: new Proxy({}, { get: () => () => {} }) });
    localStorage.setItem('lumencore.save.v1', JSON.stringify(g.toSave()));
  }, size);
  const look = async () => { await pg.reload(); await pg.waitForTimeout(250); return pg.evaluate(() => {
    const b = document.getElementById('grow-world'), r = b.getBoundingClientRect();
    return { shown: !b.classList.contains('hidden') && r.height > 0, fits: r.left >= 0 && r.right <= innerWidth && document.documentElement.scrollWidth <= innerWidth, h: Math.round(r.height) };
  }); };
  await put(256); const a = await look();
  await put(160); const b = await look();
  if (shot) await pg.screenshot({ path: shot });
  check('S-93a grow: the title\'s Grow button shows on a 160 save only, and fits at 320×568', !a.shown && b.shown && b.fits, JSON.stringify({ a, b }));
  // A throw leaves the stored save: confirm stubbed, the grown World's build throws once (the click's start() builds a Game).
  const fail = await pg.evaluate(async () => {
    const before = localStorage.getItem('lumencore.save.v1'), { World } = await import('/src/world.js'), orig = World.prototype.paste;
    World.prototype.paste = () => { throw new Error('test'); };
    (document.getElementById('grow-world').click(), document.querySelector('#askbox [data-pick="grow"]').click()); World.prototype.paste = orig;
    const n = document.getElementById('world-note');
    return { kept: localStorage.getItem('lumencore.save.v1') === before, note: n.textContent, title: !document.getElementById('title').classList.contains('hidden') };
  });
  check('S-93a grow: when growing throws, the stored save is untouched and the note says the world couldn\'t grow', fail.kept && /couldn't grow/.test(fail.note) && fail.title, JSON.stringify(fail));
  // B-141 (audit 254): a throw after the grown Game is built (renderer.attach) must not leave it as `game`, or page hide saves it.
  const late = await pg.evaluate(() => {
    const before = localStorage.getItem('lumencore.save.v1'), L = window.__lumen, r = L.renderer, orig = r.attach, demo = L.game;
    let n = 0; r.attach = function (g) { if (n++ === 0) throw new Error('test'); return orig.call(this, g); };
    (document.getElementById('grow-world').click(), document.querySelector('#askbox [data-pick="grow"]').click()); r.attach = orig;
    dispatchEvent(new Event('pagehide'));
    return { kept: localStorage.getItem('lumencore.save.v1') === before, same: L.game === demo, drawn: r.game === demo };
  });
  check('B-141 grow: a throw after the grown world is built keeps the old game (the renderer back on it) and page hide never saves the grown one', late.kept && late.same && late.drawn, JSON.stringify(late));
  await pg.reload(); await pg.waitForTimeout(250);
  const ok = await pg.evaluate(async () => {
    (document.getElementById('grow-world').click(), document.querySelector('#askbox [data-pick="grow"]').click());
    await new Promise(r => setTimeout(r, 300));
    const s = JSON.parse(localStorage.getItem('lumencore.save.v1')), g = window.__lumen.game;
    return { frame: g && g.world.frame, size: g && g.world.w, saved: s.frame, savedSize: s.size, playing: document.getElementById('title').classList.contains('hidden') };
  });
  check('S-93a grow: confirming grows the world (frame 160, 256 cells), starts it and stores the grown save', ok.frame === 160 && ok.size === 256 && ok.saved === 160 && ok.savedSize === 256 && ok.playing, JSON.stringify(ok));
  // S-93b (D-305): the toast on the grow, the map's old edge + legend row, none on a reload's toast / a fresh 256 / a 160.
  const mapRead = () => pg.evaluate(() => { const L = window.__lumen; L.mapView.show(); const k = L.mapView.kinds, row = !!document.querySelector('.maplegend [data-kind="edge"]'); L.mapView.close(); return { edge: !!(k && k.has('edge')), row }; });
  const t1 = await pg.evaluate(() => { const t = document.getElementById('toast'); return { text: t.textContent, show: t.classList.contains('show') }; });
  const m1 = await mapRead();
  if (shot) { await pg.evaluate(() => window.__lumen.mapView.show()); await pg.waitForTimeout(100); await pg.screenshot({ path: shot.replace(/\.png$/, '') + '-map.png' }); await pg.evaluate(() => window.__lumen.mapView.close()); }
  await pg.reload(); await pg.waitForTimeout(250);
  await pg.evaluate(() => document.getElementById('continue').click()); await pg.waitForTimeout(400);
  const t2 = await pg.evaluate(() => ({ text: document.getElementById('toast').textContent, frame: window.__lumen.game.world.frame }));
  const m2 = await mapRead(), plain = [];
  for (const size of [256, 160]) { await pg.reload(); await pg.waitForTimeout(150); await put(size); await pg.reload(); await pg.waitForTimeout(250); await pg.evaluate(() => document.getElementById('continue').click()); await pg.waitForTimeout(300); plain.push((await mapRead()).edge); }
  check('S-93b grow: "The edge has opened" toasts on the grow, not on a reload; the big map holds the old edge + its legend row in a grown world only (never a fresh 256 or a 160)',
    t1.show && /edge has opened/.test(t1.text) && !/edge has opened/.test(t2.text) && t2.frame === 160 && m1.edge && m1.row && m2.edge && !plain[0] && !plain[1], JSON.stringify({ t1, t2, m1, m2, plain }));
  const gl = await pg.evaluate(() => { document.getElementById('guide-btn').click(); const e = document.querySelector('[data-card="menu"] small'), lh = parseFloat(getComputedStyle(e).lineHeight) || 16; const r = { text: e.textContent, lines: Math.round(e.getBoundingClientRect().height / lh), sw: document.documentElement.scrollWidth }; document.getElementById('guide-close').click(); return r; });
  check('S-93b Guide: the Menu card names Grow and fits 320×568 (≤ 3 lines, no overflow)', /can Grow/.test(gl.text) && gl.lines <= 3 && gl.sw <= 320, JSON.stringify(gl));
  await pg.evaluate(() => { try { localStorage.removeItem('lumencore.save.v1'); } catch {} });
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.GROW_SHOT });

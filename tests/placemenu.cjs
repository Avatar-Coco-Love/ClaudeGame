// S-114b (D-476, players' feedback): the place ring, the Geode at work, the beam's label. smoke.cjs calls nodeChecks +
// browserChecks. Node: a chosen kind is placed, never the last crafted one, and never a pick-up; geodeWork counts to the cell
// that is really turned; every cell type has a label and the label's timing holds. Browser: B tapped places the next kind on
// the way up, B held opens the ring with the world held, a point + let go places that kind, letting go alone or Esc places
// nothing, one kind carried still places at once; touch: hold ✦, lift, tap, and hold, slide, lift. The hint names the hold
// until it was used. Fails on v1.35.338 (no ring). Usage: node tests/placemenu.cjs (SHOTS=dir for screenshots)
const { newWorld } = require('./pinworld.cjs');

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js'), { tryPlace } = await import('../src/craft.js'), { T, CELL } = await import('../src/config.js');
  const { geodeWork, updateGeodes, makeGeode } = await import('../src/geode.js'), { BEAM_LABEL, labelState } = await import('../src/beamlabel.js');
  const { LABEL_IN_S, LABEL_OUT_S, LABEL_FULL } = await import('../src/config-2.js');
  const quiet = new Proxy({}, { get: () => () => {} });
  const g = new Game({ seed: 4242, mode: 'drift', audio: quiet, size: 256 }), w = g.world, p = g.player;
  // a 5×5 pocket 30 cells west of the Nexus, rock round it
  const cx = Math.floor(w.w / 2) - 30, cy = Math.floor(w.h / 2);
  for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) w.retype(cx + x, cy + y, Math.max(Math.abs(x), Math.abs(y)) <= 2 ? T.EMPTY : T.ROCK);
  const go = (x, y) => { p.x = (cx + x + 0.5) * CELL; p.y = (cy + y + 0.5) * CELL; };
  go(-2, 0); Object.assign(g.craft, { relay: 1, geode: 1, beacon: 1, last: 'geode' });
  const a = tryPlace(g, 'relay'); go(0, 0);
  const inRing = tryPlace(g, 'beacon'), relays = g.relays.length;
  go(2, 0); const c = tryPlace(g, 'geode');
  check('S-114b a chosen kind goes down whatever was crafted last: a Relay before the Geode, and a Beacon inside the Relay\'s ring (no pick-up)',
    a && g.relays.length === 1 && relays === 1 && inRing && g.beacons.length === 1 && c && g.geodes.length === 1, JSON.stringify({ a, inRing, relays, c }));
  go(-2, 0); const none = tryPlace(g, 'beacon'); // audit 399: the Beacon is gone from the hands, the core on the Relay
  check('audit 399 a choice no longer carried does nothing: no pick-up of the Relay underfoot', !none && g.relays.length === 1 && g.craft.relay === 0, JSON.stringify({ none, relays: g.relays.length }));
  const s = g.geodes[0], seen = [];
  let right = 0;
  for (let n = 0; n < 3; n++) {
    const at = geodeWork(g, s); let last = at.k, up = true;
    while (geodeWork(g, s).cell === at.cell && !s.grown.includes(at.cell)) { updateGeodes(g, 0.5); const q = geodeWork(g, s); if (!s.grown.includes(at.cell)) { up = up && q.k > last && q.left < at.left; last = q.k; } }
    if (s.grown.at(-1) === at.cell && up && last > 0.95) right++;
    seen.push(+last.toFixed(2));
  }
  const lone = makeGeode(w, cy * w.w + cx); // in the middle of the open pocket: nothing beside it
  check('S-114b geodeWork: progress climbs to 1 and names the very cell that turns, 3 growths in a row; with no rock beside it, "stuck"',
    right === 3 && geodeWork(g, lone).state === 'stuck', JSON.stringify({ right, seen }));
  const types = Object.values(T).filter(t => t !== T.EMPTY), bad = types.filter(t => !BEAM_LABEL[t] || !BEAM_LABEL[t][0] || !BEAM_LABEL[t][1] || BEAM_LABEL[t].join('').length > 48);
  check('S-114b every cell type the beam can meet has a name and a use, ≤ 48 characters', !bad.length, JSON.stringify(bad));
  const L = labelState(), cell = type => ({ x: 1, y: 1, type }), hold = (c, t) => { let r = null; for (let k = 0; k < Math.round(t * 60); k++) r = L.step(1 / 60, c); return r && { ...r }; };
  const early = hold(cell(T.DENSE), LABEL_IN_S / 2), first = hold(cell(T.DENSE), LABEL_IN_S), stay = hold(null, LABEL_OUT_S / 2), gone = hold(null, LABEL_OUT_S);
  for (let k = 1; k < LABEL_FULL; k++) { hold(cell(T.DENSE), 0.3); hold(null, 1); }
  const later = hold(cell(T.DENSE), 0.3); hold(null, 1);
  let rock = 0; for (let k = 0; k < LABEL_FULL + 3; k++) { if (hold(cell(T.ROCK), 0.3)) rock++; hold(null, 1); }
  check('S-114b label: on after a moment, stays a little, its use said the first times then the name alone; plain rock only those first times',
    !early && first && first.use && stay && !gone && later && later.name === 'Dense rock' && later.use === '' && rock === LABEL_FULL, JSON.stringify({ early, first, stay, gone, later, rock }));
}

const setup = pg => pg.evaluate(() => { // a clear floor 30 cells west of the Nexus, everything hostile off
  const L = window.__lumen, g = L.game, w = g.world, cx = Math.floor(w.w / 2) - 30, cy = Math.floor(w.h / 2);
  g.god = true; g.burrow.off = true; g.swarm.off = true; g.hunters.length = 0; g.hunt.off = true; g.ringsSeen = new Set([0, 1, 2]); g.stats.mined = 50;
  for (let y = -4; y <= 4; y++) for (let x = -6; x <= 6; x++) w.retype(cx + x, cy + y, Math.abs(x) <= 4 && Math.abs(y) <= 2 ? 0 : x > 4 ? 2 : 1);
  g.player.x = (cx + 0.5) * 32; g.player.y = (cy + 0.5) * 32; g.player.vx = g.player.vy = 0;
  Object.assign(g.craft, { relay: 1, geode: 1, beacon: 2, last: 'geode' });
});
const state = pg => pg.evaluate(() => { const g = window.__lumen.game, el = document.getElementById('place-menu');
  return { open: !el.classList.contains('hidden'), relays: g.relays.length, geodes: g.geodes.length, beacons: g.beacons.length, t: g.stats.time, hint: document.getElementById('hint').textContent, res: g.placeKind + ' ' + g.placeResult, cell: (g.player.x / 32).toFixed(1) + ' ' + (g.player.y / 32).toFixed(1),
    items: [...document.querySelectorAll('#place-ring button')].map(b => b.dataset.kind).join(), on: (document.querySelector('#place-ring .on') || { dataset: {} }).dataset.kind || '', mid: document.getElementById('place-mid').textContent }; });
const boot = async (pg, url, touch) => { await pg.goto(url); await pg.waitForFunction(() => window.__lumen); await pg.evaluate(() => localStorage.clear());
  await pg.reload(); await pg.waitForFunction(() => window.__lumen); await newWorld(pg, touch); await pg.waitForTimeout(200); await setup(pg); await pg.waitForTimeout(200); };

async function browserChecks(browser, url, check, errors, shots) {
  const { devices } = require('playwright');
  const pg = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  pg.on('pageerror', e => errors.push('placemenu: ' + e.message));
  await boot(pg, url);
  const h0 = await state(pg);
  await pg.mouse.move(640, 300); await pg.keyboard.down('b'); await pg.waitForTimeout(400);
  const a = await state(pg); await pg.waitForTimeout(150); const a2 = await state(pg);
  await pg.keyboard.up('b'); await pg.waitForTimeout(150); const b = await state(pg);
  check('S-114b B held opens the ring of what is carried with the world held; let go with nothing pointed at, it closes and places nothing; the hint named it until then',
    /^Hold B to choose/.test(h0.hint) && a.open && a.items === 'beacon,relay,geode' && a.t === a2.t && !b.open && b.relays + b.geodes + b.beacons === 0 && !/choose what/.test(b.hint), JSON.stringify({ h0, a, b }));
  await pg.keyboard.down('b'); await pg.waitForTimeout(400); await pg.mouse.move(700, 350, { steps: 4 }); await pg.waitForTimeout(60); const c = await state(pg);
  if (shots) await pg.screenshot({ path: shots + '/ring.png' });
  await pg.keyboard.up('b'); await pg.waitForTimeout(150); const d = await state(pg);
  check('S-114b a point at the Relay and a let-go places the Relay, though the Geode was crafted last', c.on === 'relay' && !d.open && d.relays === 1 && d.geodes === 0, JSON.stringify({ c, d }));
  await pg.keyboard.down('b'); await pg.waitForTimeout(400); await pg.keyboard.press('ArrowLeft'); const e = await state(pg); await pg.keyboard.press('Escape'); await pg.waitForTimeout(80); const e2 = await state(pg);
  await pg.keyboard.up('b'); await pg.waitForTimeout(100); const f = await state(pg);
  check('S-114b with two kinds a move key points at the left one; Esc closes the ring, opens no pause menu, places nothing',
    e.on === 'beacon' && !e2.open && f.relays === 1 && f.beacons === 0 && await pg.evaluate(() => document.getElementById('pause').classList.contains('hidden')), JSON.stringify({ e, e2, f }));
  // B-180 (audit 399): the page loses focus with ← held (its key up never comes); the next ring still points right.
  await pg.keyboard.down('b'); await pg.waitForTimeout(400); await pg.keyboard.down('ArrowLeft'); await pg.evaluate(() => {
    dispatchEvent(new Event('blur')); addEventListener('keyup', e => { if (e.code === 'ArrowLeft') e.stopImmediatePropagation(); }, { capture: true, once: true }); });
  await pg.keyboard.up('ArrowLeft'); await pg.keyboard.up('b'); const u0 = await state(pg);
  await pg.keyboard.down('b'); await pg.waitForTimeout(400); await pg.keyboard.press('ArrowRight'); const u = await state(pg); await pg.keyboard.press('Escape'); await pg.keyboard.up('b'); await pg.waitForTimeout(80);
  check('B-180 the ring closed by a lost focus keeps no direction: opened again, → points at the right one', !u0.open && u.open && u.on === 'geode', JSON.stringify({ u0, u }));
  await pg.evaluate(() => { const g = window.__lumen.game; g.player.x += 3.4 * 32; g.player.y += 64; g.craft.last = 'geode'; }); await pg.waitForTimeout(80);
  await pg.keyboard.press('b'); await pg.waitForTimeout(150); const t = await state(pg);
  check('S-114b a tap of B still places the next kind (the Geode); the hint then says it works by itself, before the pick-up',
    t.geodes === 1 && !t.open && /^Geode: next [◆▲] in \d+ s, by itself \(B: pick up\)$/.test(t.hint), JSON.stringify(t));
  await pg.evaluate(() => { const g = window.__lumen.game; g.craft.beacon = 1; g.player.x -= 6 * 32; g.geodes[0].t = 25; g.relays.length = 0; }); await pg.waitForTimeout(80);
  await pg.keyboard.down('b'); await pg.waitForTimeout(100); const one = await state(pg); await pg.keyboard.up('b');
  check('S-114b one kind carried: B places on the way down, no ring', one.beacons === 1 && !one.open, JSON.stringify(one));
  // The label: beam the dense wall to the east.
  const box = await pg.evaluate(() => { const g = window.__lumen.game; g.player.y -= 64; g.player.x += 5 * 32; return true; });
  await pg.mouse.move(1200, 400); await pg.mouse.down(); await pg.waitForTimeout(450);
  const l = await pg.evaluate(() => { const e = document.getElementById('beam-label'), r = e.getBoundingClientRect(), g = window.__lumen.game, t = g.beam.target, p = t && window.__lumen.renderer.worldToScreen((t.x + 0.5) * 32, (t.y + 0.5) * 32);
    return { hidden: e.classList.contains('hidden'), text: e.innerText, dx: p && Math.abs(r.left + r.width / 2 - p.x), dy: p && p.y - r.bottom }; });
  if (shots) await pg.screenshot({ path: shots + '/label.png' });
  await pg.mouse.up(); await pg.waitForTimeout(1100);
  check('S-114b the beam on dense rock names it over the cell, with its use; it goes once the beam is off',
    box && !l.hidden && /Dense rock\s+just harder/.test(l.text) && l.dx < 6 && l.dy > 0 && l.dy < 60 && await pg.evaluate(() => document.getElementById('beam-label').classList.contains('hidden')), JSON.stringify(l));
  await pg.evaluate(() => localStorage.clear()); await pg.close();

  const { userAgent } = devices['Pixel 7'];
  for (const [vw, vh] of [[390, 844], [320, 568], [568, 320]]) {
    const ctx = await browser.newContext({ isMobile: true, hasTouch: true, deviceScaleFactor: 1, userAgent, viewport: { width: vw, height: vh } }), tp = await ctx.newPage();
    tp.on('pageerror', e => errors.push('placemenu touch: ' + e.message));
    await boot(tp, url, true); await tp.evaluate(() => document.documentElement.classList.add('text-large'));
    const cdp = await ctx.newCDPSession(tp), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    const mid = sel => tp.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, l: r.left, t: r.top, r: r.right, b: r.bottom }; }, sel);
    const q = await mid('#beacon-btn');
    await touch('touchStart', q.x, q.y); await tp.waitForTimeout(400); await touch('touchEnd'); await tp.waitForTimeout(120); const o = await state(tp);
    const boxes = []; for (const k of ['beacon', 'relay', 'geode']) boxes.push(await mid(`#place-ring [data-kind="${k}"]`));
    if (shots) await tp.screenshot({ path: `${shots}/ring-${vw}.png` });
    const inside = boxes.every(r => r.l >= 0 && r.t >= 0 && r.r <= vw && r.b <= vh);
    await tp.touchscreen.tap(boxes[1].x, boxes[1].y); await tp.waitForTimeout(150); const r1 = await state(tp);
    await tp.evaluate(() => { window.__lumen.game.player.x += 3.4 * 32; window.__lumen.game.player.y += 64; }); await tp.waitForTimeout(80);
    await touch('touchStart', q.x, q.y); await tp.waitForTimeout(400); const g = await mid('#place-ring [data-kind="geode"]');
    await touch('touchMove', (q.x + g.x) / 2, (q.y + g.y) / 2); await touch('touchMove', g.x, g.y); await touch('touchEnd'); await tp.waitForTimeout(150); const r2 = await state(tp);
    await tp.evaluate(() => { window.__lumen.game.player.x -= 6.8 * 32; }); await tp.waitForTimeout(80);
    await tp.tap('#beacon-btn'); await tp.waitForFunction(() => window.__lumen.game.beacons.length, null, { timeout: 1500 }).catch(() => {}); const r3 = await state(tp);
    check(`S-114b touch ${vw}×${vh} Large: ✦ held opens the ring, all on the screen; lift then tap places the Relay; hold, slide, lift the Geode; a tap the Beacon`,
      o.open && inside && !r1.open && r1.relays === 1 && r1.geodes === 0 && !r2.open && r2.geodes === 1 && r3.beacons === 1 && !r3.open, JSON.stringify({ o, inside, r1, r2, r3 }));
    await ctx.close();
  }
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.SHOTS });

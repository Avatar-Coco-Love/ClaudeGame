// D-483 (owner's feedback): nothing is written where the player mines. smoke.cjs calls nodeChecks + browserChecks. Node: every
// cell type has its note or none by choice, ≤ 60 characters; a note is said once ever, only the time it really shows counts,
// and one that never got its turn comes back. Browser, desktop and phone (touch): with the beam held on each kind of cell, no
// HUD words and no canvas words within CLEAR px of the cell or the core (toasts: their own check, D-484); the note sits
// in the bottom hint slot once, then never; dense rock's crack is its hatch, plain rock's isn't.
// Fails on v1.35.343 (the label over the cell). Usage: node tests/beamnote.cjs (SHOTS=dir for screenshots)
const { newWorld } = require('./pinworld.cjs'), { until } = require('./waits.cjs');
const CLEAR = 60;

async function nodeChecks(check) {
  const { BEAM_NOTE, noteState } = await import('../src/beamnote.js'), { T } = await import('../src/config.js');
  const { BEAM_NOTE_IN_S, BEAM_NOTE_S, BEAM_NOTE_READ_S } = await import('../src/config-2.js');
  const bad = Object.values(T).filter(t => t !== T.EMPTY && (BEAM_NOTE[t] === undefined || (BEAM_NOTE[t] && BEAM_NOTE[t].length > 60)));
  check('D-483 every cell type has a note of ≤ 60 characters, or null by choice', !bad.length && !BEAM_NOTE[T.ROCK] && !!BEAM_NOTE[T.DENSE], JSON.stringify(bad));
  const quiet = [T.VAULT, T.CACHE, T.BOSS_PLATE, T.CHORD, T.SEAM], spoke = [], q = noteState([], t => spoke.push(t)); // S-115b: the first meeting's words, never two voices
  for (const type of quiet) for (let k = 0; k < 300; k++) { q.step(1 / 60, { x: 1, y: 1, type }, true); if (q.line()) spoke.push(q.line()); }
  check('S-115b Vault wall, Vault cache, Boss plate, Chord and Seam have no beam note: the first meeting speaks', quiet.every(t => BEAM_NOTE[t] === null) && !spoke.length, JSON.stringify(spoke));
  const cut = [], m = noteState(cut, t => cut.push(t)), go = s => { for (let k = 0; k < Math.round(s * 60); k++) m.step(1 / 60, { x: 1, y: 1, type: T.DENSE }, !!m.line()); return m.line(); };
  go(0.5); m.clear(); const cutTold = cut.length, back = go(0.5); go(BEAM_NOTE_READ_S);
  check('B-183 a note a sheet covers before it could be read comes back at the next meeting; read, it is told', cutTold === 0 && back === BEAM_NOTE[T.DENSE] && cut.join() === String(T.DENSE), JSON.stringify({ cutTold, back, cut }));
  const told = [], n = noteState(told, t => told.push(t)), run = (type, s, showing = true) => { for (let k = 0; k < Math.round(s * 60); k++) n.step(1 / 60, type && { x: 1, y: 1, type }, showing && !!n.line()); return n.line(); };
  const early = run(T.DENSE, BEAM_NOTE_IN_S / 2), hid = run(T.DENSE, BEAM_NOTE_S * 2, false), dropped = run(0, 0.1, false), none = told.length;
  const first = run(T.DENSE, 0.5), after = run(T.CRYSTAL, 1), gone = run(0, BEAM_NOTE_S), again = run(T.DENSE, 1), rock = run(T.ROCK, 1), next = run(T.CRYSTAL, 2);
  check('D-483 a note waits for its turn, is said once, stays its time after the beam moves on, and never comes back',
    !early && hid === BEAM_NOTE[T.DENSE] && !dropped && none === 0 && first === hid && after === hid && !gone && !again && !rock && next === BEAM_NOTE[T.CRYSTAL] && told.join() === [T.DENSE, T.CRYSTAL].join(),
    JSON.stringify({ early, hid, dropped, none, first, after, gone, again, rock, next, told }));
}

const setup = pg => pg.evaluate(() => { // a clear floor 30 cells west of the Nexus with a wall to the east, everything hostile off
  const L = window.__lumen, g = L.game, w = g.world, cx = Math.floor(w.w / 2) - 30, cy = Math.floor(w.h / 2);
  g.god = true; g.burrow.off = true; g.swarm.off = true; g.hunters.length = 0; g.hunt.off = true; g.ringsSeen = new Set([0, 1, 2]); g.stats.mined = 50;
  window.__wall = t => { for (let y = -5; y <= 5; y++) for (let x = -6; x <= 8; x++) w.retype(cx + x, cy + y, x < 3 && Math.abs(x) <= 4 && Math.abs(y) <= 3 ? 0 : x >= 3 ? t : 1);
    g.player.x = (cx + 0.5) * 32; g.player.y = (cy + 0.5) * 32; g.player.vx = g.player.vy = 0; g.cargo.shard = g.cargo.prism = 0; };
  window.__text = []; const fill = CanvasRenderingContext2D.prototype.fillText; // words drawn on the game's own canvas, in CSS px
  CanvasRenderingContext2D.prototype.fillText = function (s, x, y, ...r) {
    if (this.canvas === L.renderer.canvas) { const m = this.getTransform(), k = this.canvas.width / innerWidth, a = m.transformPoint({ x, y }); window.__text.push({ s, x: a.x / k, y: a.y / k }); }
    return fill.call(this, s, x, y, ...r); };
});
/** The beam has been on a cell of `type` for 0.25 s of play: twice what brings a note up (Audit 409: was a fixed 420 ms). */
const onIt = (pg, type) => pg.evaluate(() => { window.__on = null; }).then(() => until(pg, t => { const g = window.__lumen.game, c = g.beam.on && g.beam.target; if (!c || g.world.get(c.x, c.y) !== t) { window.__on = null; return false; } window.__on ??= g.stats.time; return g.stats.time - window.__on >= 0.25; }, type));
/** With the beam on a wall of `type`: words near the cell or the core, the hint, whether the beam really is on it. */
const look = (pg, clear) => pg.evaluate(clear => {
  const L = window.__lumen, g = L.game, t = g.beam.target, at = (x, y) => L.renderer.worldToScreen(x, y);
  const pts = [at(g.player.x, g.player.y)]; if (t) pts.push(at((t.x + 0.5) * 32, (t.y + 0.5) * 32));
  const near = [], gap = (r, p) => Math.hypot(Math.max(r.left - p.x, 0, p.x - r.right), Math.max(r.top - p.y, 0, p.y - r.bottom));
  for (const e of document.querySelectorAll('#hud, #hud *')) {
    if (e.closest('#toast') || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const r = e.getBoundingClientRect(); if (r.width && pts.some(p => gap(r, p) < clear)) near.push(e.textContent.trim().slice(0, 30));
  }
  for (const c of window.__text) if (pts.some(p => gap({ left: c.x, right: c.x, top: c.y, bottom: c.y }, p) < clear)) near.push('canvas: ' + c.s);
  const h = document.getElementById('hint');
  return { on: !!(g.beam.on && t), near, hint: h.classList.contains('hidden') ? '' : h.textContent, hintGap: Math.round(h.getBoundingClientRect().top - pts[0].y) };
}, clear);

/** D-484: the longest toast, up: px from the core's centre, and whether it is on the screen, or on the hint, ⊕ or a boss's bar. */
const toastGap = (pg, large, boss) => pg.evaluate(async ([large, boss]) => {
  const L = window.__lumen, g = L.game, T = await import('/src/toast.js'), frames = n => new Promise(r => { const f = () => (n-- ? requestAnimationFrame(f) : r()); f(); });
  document.documentElement.classList.toggle('text-large', large); g.bossPin = boss ? { name: 'The Crucible', frac: 0.5, rgb: '255,120,40', ring: 4 } : null;
  Object.assign(g.research, { scanner: true, wide: true, echo: true }); g.nexusLevels.lens = 1; g.craft.beacon = 1; Object.assign(g.bank, { shard: 8888, prism: 8888, lumen: 888, tide: 888, calx: 888 }); // every button and chip up
  if (boss) window.__wall(1); else { g.player.x = g.nexus.x; g.player.y = g.nexus.y; } T.clearToasts(); T.toast('Core destabilized — your cargo scattered where you fell', 9000, 'keep'); // home: ⊕ and its hint are up too; a boss is never near home
  await frames(2); await Promise.all([document.getElementById('toast'), document.querySelector('#boss-bar')].filter(Boolean).flatMap(e => e.getAnimations()).map(a => a.finished.catch(() => {}))); await frames(2);
  const box = s => { const e = document.querySelector(s); return e && e.checkVisibility() ? e.getBoundingClientRect() : null; };
  const t = box('#toast'), p = { x: innerWidth / 2, y: innerHeight / 2 }, hits = ['#matrix-btn', '#hint', '#boss-bar', '.top-left', '#minimap'].filter(s => { const b = box(s); return b && t.left < b.right && b.left < t.right && t.top < b.bottom && b.top < t.bottom; });
  if (t.left < 0 || t.right > innerWidth || t.bottom > innerHeight) hits.push('edge');
  const bar = box('#boss-bar'), gap = Math.round(Math.hypot(Math.max(t.left - p.x, 0, p.x - t.right), Math.max(t.top - p.y, 0, p.y - t.bottom)));
  document.documentElement.classList.remove('text-large'); g.bossPin = null; T.clearToasts(); return { gap, hits, bar: !!bar };
}, [large, boss]);

async function browserChecks(browser, url, check, errors, shots) {
  const { devices } = require('playwright'), { BEAM_NOTE } = await import('../src/beamnote.js'), { T } = await import('../src/config.js');
  const kinds = Object.entries(T).filter(([, t]) => t !== T.EMPTY && t !== T.KNOT && t !== T.WOVEN); // a Knot cell stands only in its own site; Woven rock breaks at a touch
  for (const [vw, vh, touch] of [[1280, 800, false], [390, 844, true], [568, 320, true]]) {
    const ctx = await browser.newContext(touch ? { isMobile: true, hasTouch: true, deviceScaleFactor: 1, userAgent: devices['Pixel 7'].userAgent, viewport: { width: vw, height: vh } } : { viewport: { width: vw, height: vh } });
    const pg = await ctx.newPage(); pg.on('pageerror', e => errors.push('beamnote: ' + e.message));
    await pg.goto(url); await pg.waitForFunction(() => window.__lumen); await newWorld(pg, touch); await pg.waitForTimeout(200); await setup(pg);
    const cdp = touch && await ctx.newCDPSession(pg), finger = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: vh * 0.6 }] });
    const press = async () => { if (!touch) { await pg.mouse.move(vw - 60, vh / 2); await pg.mouse.down(); } else { await finger('touchStart', vw * 0.7); await finger('touchMove', vw * 0.7 + 30); await finger('touchMove', vw * 0.7 + 60); } };
    const lift = () => (touch ? finger('touchEnd') : pg.mouse.up());
    const seen = {}, bad = [], off = [];
    for (const [name, t] of kinds) {
      await pg.evaluate(t => { const L = window.__lumen; window.__wall(t); window.__text.length = 0; }, t); await press(); await onIt(pg, t);
      const r = seen[name] = await look(pg, CLEAR); if (!r.on) off.push(name); if (r.near.length) bad.push(name + ': ' + r.near.join(', '));
      if (shots && (name === 'DENSE' || name === 'ROCK')) await pg.screenshot({ path: `${shots}/${name}-${vw}.png` });
      await lift(); await until(pg, () => !window.__lumen.game.beam.on);
    }
    check(`D-483 ${vw}×${vh}: the beam held on every kind of cell, no words within ${CLEAR} px of the cell or the core`, !bad.length && !off.length, JSON.stringify({ bad, off }));
    const h = seen.DENSE;
    check(`D-483 ${vw}×${vh}: dense rock's one note is in the hint slot at the bottom, clear of the core`, h.hint === BEAM_NOTE[T.DENSE] && h.hintGap > CLEAR && seen.ROCK.hint !== h.hint, JSON.stringify(h));
    if (vw === 1280) {
      await pg.evaluate(() => { window.__wall(1); }); await until(pg, () => JSON.parse(localStorage.getItem('lumencore.settings.v1')).told.includes(2), null, 8000); pg.on('dialog', d => d.accept()); await pg.reload(); await pg.waitForFunction(() => window.__lumen); await newWorld(pg, touch); await pg.waitForTimeout(200); await setup(pg);
      await pg.evaluate(() => window.__wall(2)); await press(); await onIt(pg, 2); const again = await look(pg, CLEAR); await lift();
      check('D-483 the note is said once ever: after a reload dense rock is mined with no note', again.on && !/dense/i.test(again.hint), JSON.stringify(again));
      const px = await pg.evaluate(() => { const L = window.__lumen, r = L.renderer, g = L.game; // the crack alone, on a blank canvas, half broken
        const draw = t => { window.__wall(t); const c = document.createElement('canvas'); c.width = c.height = 32; const k = c.getContext('2d'), x = Math.floor(g.player.x / 32) + 3, y = Math.floor(g.player.y / 32);
          k.translate(-x * 32, -y * 32); r.drawCrackAt(k, { x, y, frac: 0.5 }); const d = k.getImageData(0, 0, 32, 32).data; let far = 0; // bright px near the top-left corner, along the first hatch line
          for (let i = 0; i < 10; i++) if (d[((10 - i) * 32 + i) * 4 + 3] > 120) far++; return far; };
        return { dense: draw(2), rock: draw(1) }; });
      check('D-483 no words needed: dense rock lights up along its hatch as it gives, plain rock splits from the middle', px.dense >= 6 && px.rock <= 2, JSON.stringify(px));
    }
    const far = [], gaps = [];
    for (const [W, H, min] of vw === 390 ? [[390, 844, 160], [320, 568, 60]] : vw === 1280 ? [[1280, 800, 160], [1920, 1000, 160]] : [[568, 320, 40]]) for (const large of [false, true]) for (const boss of [false, true]) {
      await pg.setViewportSize({ width: W, height: H }); const r = await toastGap(pg, large, boss), low = W === 320 && boss; // that phone's boss bar takes the bottom: the toast stays 44 px under the core
      gaps.push(`${W}${large ? 'L' : ''}${boss ? 'B' : ''} ${r.gap}`); if (r.gap < (low ? 40 : min) || r.hits.length || r.bar !== boss) far.push(gaps.at(-1) + ' ' + r.hits.join());
    }
    check(`D-484 ${vw}×${vh}: a toast stands at the edge, clear of the core and the beam, on nothing else`, !far.length, far.join(' | ') || gaps.join(', '));
    if (shots) await pg.screenshot({ path: `${shots}/end-${vw}.png` });
    await ctx.close();
  }
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.SHOTS });

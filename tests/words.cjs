// Build 434 (D-528): the modes tell the truth (F-1 / B-198, F-2 / B-199, F-3's words) and the owner's approved plain words (words.js).
// Node: a mode switch leaves no hunter alive either way; the mode texts say Drift's creatures take cargo, and a Tracer there does take
// it and never the hull; each approved sentence against the rule it states. Browser: the title's three buttons each name the mode they
// start in and do so whatever card is picked; the switch says what changed; every approved text shown in its own place at phone sizes,
// whole, and clear of what is beside it. smoke.cjs calls nodeChecks + browserChecks. Usage: node tests/words.cjs   (WORDS_SHOT=dir)
const { newWorld } = require('./pinworld.cjs');
const quiet = new Proxy({}, { get: () => () => {} }), J = JSON.stringify;

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js'), { MODES, CELL, T, SPIRE_WAKE_S } = await import('../src/config.js');
  const { WORK, ROAD_LINK } = await import('../src/config-2.js'), { makeTracer } = await import('../src/hunter.js'), { WARD_S } = await import('../src/config.js');
  const make = mode => { const g = new Game({ seed: 4242, mode, audio: quiet, size: 256 }); g.hunt.timer = g.hunt.pincer = 1e9; g.spawnTimer = 1e9; return g; };
  const left = ['drift', 'surge'].map(to => { const g = make(to === 'drift' ? 'surge' : 'drift'); for (const k of ['tracer', 'feint', 'lead']) g.hunters.push(makeTracer(g, g.world.cx + 20, g.world.cy, k)); g.setMode(to); return g.hunters.length; });
  check('B-199 a mode switch, either way, leaves no hunter alive', J(left) === '[0,0]', J(left));

  // B-202 (audit 435): a switch never costs cargo. A real theft by each kind, then the switch; a mote's catch falls too; one that got away is gone.
  const all = g => ['shard', 'prism'].reduce((n, k) => n + g.cargo[k] + g.pickups.filter(q => q.kind === k).length, 0), kept = {}, I0 = { move: { x: 0, y: 0 }, fire: false, aim: null };
  for (const kind of ['tracer', 'feint', 'lead', 'away']) { const g = make('drift'), x = g.world.cx + 34, y = g.world.cy; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) g.world.cells[(y + j) * g.world.w + x + i] = T.EMPTY;
    Object.assign(g.player, { x: (x + 0.5) * CELL, y: (y + 0.5) * CELL }); g.cargo.shard = 20; g.cargo.prism = 4; const e = makeTracer(g, x + 2, y, kind === 'away' ? 'tracer' : kind); g.hunters.push(e);
    for (let i = 0; i < 400 && !e.carry.length; i++) { g.update(1 / 60, I0); g.events.length = 0; } if (kind === 'away') e.fade = 0.5;
    const took = e.carry.length, spot = [e.x, e.y]; g.setMode('surge'); kept[kind] = [took, all(g), g.pickups.every(q => q.x === spot[0] && q.y === spot[1])]; }
  const mg = make('drift'); (await import('../src/mote.js')).spawnSwarm(mg, mg.player.x + 60, mg.player.y); mg.swarm.motes[0].carry = 'prism'; mg.setMode('surge'); kept.mote = mg.pickups.map(q => q.kind);
  check('B-202 a mode switch drops all a thief on the run took, where it was (Tracer, Feint, Pincer; a mote\'s catch too); one already fading keeps its catch',
    ['tracer', 'feint', 'lead'].every(k => kept[k][0] > 0 && kept[k][1] === 24 && kept[k][2]) && kept.away[0] > 0 && kept.away[1] === 24 - kept.away[0] && J(kept.mote) === '["prism"]', J(kept));

  const g = make('drift'), y = g.world.cy, x = g.world.cx + 34; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) g.world.cells[(y + j) * g.world.w + x + i] = T.EMPTY;
  g.player.x = (x + 0.5) * CELL; g.player.y = (y + 0.5) * CELL; g.cargo.shard = 30; g.hunters.push(makeTracer(g, x + 2, y)); const hull = g.player.integrity; let low = hull;
  for (let i = 0; i < 180; i++) { g.update(1 / 60, { move: { x: 0, y: 0 }, fire: false, aim: null }); g.events.length = 0; low = Math.min(low, g.player.integrity); }
  check('F-3 the Drift text is true: it says creatures may take cargo, one does, and the hull never drops',
    /take some of your cargo/.test(MODES.drift.blurb) && !/^Calm\. Nothing can hurt you\./.test(MODES.drift.blurb) && g.cargo.shard < 30 && low === hull, J([MODES.drift.blurb, g.cargo.shard, low, hull]));

  const { WORDS, auroraLine } = await import('../src/words.js'), { findText } = await import('../src/finds.js'), rule = id => { const t = findText(id); return `${t.is} ${t.act}`; }; // S-124: the Log's rows show these
  check('D-528 the approved words stand in the Log, with the config\'s numbers',
    ['knot', 'work', 'spire', 'seep', 'wander'].every(id => rule(id).endsWith(WORDS[id])) && rule('weather') === auroraLine() && WORDS.beacon.endsWith('You fly 40 % faster on it.')
      && WORDS.seep.endsWith('Ore next to it gives 2 extra.') && WORDS.wander.includes('for 20 seconds') && auroraLine(12) === 'Green sky: lucky time! For 12 seconds, ore you mine may give 1 extra.' && auroraLine(1).includes('For 1 second, ')
      && WORDS.spire === `Feed it 80 ▲ from inside. ${WORDS.panels} In Surge, guard it for ${SPIRE_WAKE_S} s instead.`, J(WORDS));

  // The claims themselves.
  const { FACET_RING, toggleFacet } = await import('../src/spire.js'), s = g.spires[0]; s.mask = 0; toggleFacet(g, s, 3); const flipped = s.mask;
  const { wardEvery } = await import('../src/power.js'), { makeWard } = await import('../src/ward.js');
  const w = make('drift'), W = w.world, cx = W.cx, cy = W.cy, I = { move: { x: 0, y: 0 }, fire: false, aim: null }; w.god = true; w.hunt.off = true; (await import('../src/work.js')).clearWorks(w);
  for (let x = cx; x <= cx + 44; x++) for (let y = cy - 14; y <= cy + 1; y++) if ((y > cy - 2 || (y < cy - 10 && x > cx + 20)) && W.cells[W.idx(x, y)] !== T.EMPTY) W.destroy(x, y);
  const said = [], lay = (dx, dy) => { w.craft.beacon = 1; w.craft.last = 'beacon'; Object.assign(w.player, { x: (cx + dx + 0.5) * CELL, y: (cy + dy + 0.5) * CELL, vx: 0, vy: 0 }); w.update(1 / 60, { ...I, place: true }); said.push(w.placeResult); };
  lay(13, 0); lay(22, 0); lay(26, -12); lay(34, -12);
  const lit = wardEvery(w, makeWard(W, W.idx(cx + 22, cy + 1))), dark = wardEvery(w, makeWard(W, W.idx(cx + 30, cy - 12))); // 4 cells from each Beacon of the loose pair
  check('D-528 the claims hold: 8 panels, a hit flips the one on each side; an old work misses one or two lamps; a Ward is faster by a line that reaches the Nexus, not by one that does not',
    FACET_RING.length === 8 && flipped === 0b11100 && WORK.veil.lay.length === 1 && WORK.deep.lay.length === 2 && ROAD_LINK === 9 && lit < WARD_S && dark === WARD_S && w.beacons.length === 4, J({ flipped, lit, dark, n: w.beacons.length, said }));
}

const SIZES = [[320, 568, false], [320, 568, true], [360, 780, true], [390, 844, false], [568, 320, false], [568, 320, true], [740, 360, true], [844, 390, false]];

async function browserChecks(browser, url, check, errors, shot) {
  const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }), pg = await ctx.newPage();
  pg.on('pageerror', e => errors.push('words: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  const small = id => pg.evaluate(id => (document.querySelector(`#${id} small`) || { textContent: '' }).textContent, id), mode = () => pg.evaluate(() => window.__lumen.game.mode);
  const title = async () => { await pg.evaluate(() => document.getElementById('menu-btn').click()); await pg.waitForTimeout(150); };
  const pick = m => pg.tap(`.mode-card[data-mode="${m}"]`);
  await newWorld(pg, true); await pg.waitForTimeout(200); await title(); // a Drift world waits
  await pick('surge'); const t = { cont: await small('continue'), fresh: await small('new-world'), cycle: await small('new-cycle'), head: await pg.evaluate(() => { const b = document.querySelector('.new-box'); return !!b && b.contains(document.getElementById('new-world')) && b.querySelectorAll('.mode-card').length === 2 && !b.contains(document.getElementById('continue')); }) }; // any-seed: names the button, no click
  if (shot) await pg.screenshot({ path: `${shot}/title.png`, fullPage: true });
  await pg.tap('#continue'); await pg.waitForTimeout(200); t.on = await mode(); await title(); await pick('surge'); await newWorld(pg, true); await pg.waitForTimeout(200); t.made = await mode();
  await title(); t.cont2 = await small('continue');
  check('B-198 the title says which mode each button starts, whatever card is picked: "Your Drift world" goes on in Drift, New World "Starts in Surge" and does; the cards stand with New World',
    /^Your Drift world · /.test(t.cont) && t.fresh === 'Starts in Surge' && /Drift/.test(t.cycle) && t.head && t.on === 'drift' && t.made === 'surge' && /^Your Surge world · /.test(t.cont2), J(t));

  // B-205: the cards by keyboard.
  const by = async (m, key) => { await pg.focus(`.mode-card[data-mode="${m}"]`); await pg.keyboard.press(key); return [await small('new-world'), await pg.evaluate(() => [...document.querySelectorAll('.mode-card')].map(e => `${e.getAttribute('role')} ${e.getAttribute('aria-checked')}`).join())]; }; // any-seed: reads the button, no click
  const kb = await by('drift', 'Enter').catch(e => [e.message.slice(0, 60)]), kb2 = await by('surge', 'Space').catch(e => [e.message.slice(0, 60)]);
  check('B-205 the title\'s cards can be chosen by keyboard (Enter, Space) and say which one is chosen', J([kb, kb2]) === J([['Starts in Drift', 'radio true,radio false'], ['Starts in Surge', 'radio false,radio true']]), J([kb, kb2]));

  // The switch at the Nexus.
  await pg.tap('#continue'); await pg.waitForTimeout(200); await pg.evaluate(() => { const g = window.__lumen.game; g.player.x = g.nexus.x; g.player.y = g.nexus.y + 30; }); await pg.waitForTimeout(200);
  await pg.tap('#matrix-btn'); await pg.waitForTimeout(150); const sw = {}; const line = () => pg.evaluate(() => [document.getElementById('toast').textContent, (document.getElementById('mode-line') || {}).textContent, document.querySelector('#matrix .sheet').scrollWidth - document.querySelector('#matrix .sheet').clientWidth]);
  sw.before = (await line())[1];
  await pg.tap('#matrix .mode-toggle [data-mode="drift"]'); sw.drift = await line();
  sw.seen = await pg.evaluate(() => { const m = document.getElementById('mode-line'), b = m.querySelector('b'); if (!b) return false; b.scrollIntoView({ block: 'center' }); const q = b.getBoundingClientRect(); return m.contains(document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2)); }); /* B-204: the toast is under the sheet; this is not */ if (shot) { await pg.evaluate(() => document.getElementById('mode-line').scrollIntoView()); await pg.screenshot({ path: `${shot}/switch.png` }); }
  await pg.tap('#matrix .mode-toggle [data-mode="surge"]'); sw.surge = await line();
  await pg.tap('#matrix-close'); await pg.tap('#matrix-btn'); sw.again = (await line())[1]; // opened anew: the plain text
  const blurbs = await pg.evaluate(async () => { const { MODES } = await import('/src/config.js'); return { drift: MODES.drift.blurb, surge: MODES.surge.blurb, cards: [...document.querySelectorAll('.mode-card p')].map(p => p.textContent) }; });
  check('F-2 / F-3 the switch says what changed, and the mode\'s own text stands under it (the title\'s cards say the same)',
    /^Now in Drift: the Glitches are gone/.test(sw.drift[0]) && sw.drift[1] === 'Now in Drift. ' + blurbs.drift && sw.before === blurbs.surge && sw.again === blurbs.surge && sw.seen && /^Now in Surge: /.test(sw.surge[0]) && sw.surge[1] === 'Now in Surge. ' + blurbs.surge && sw.drift[2] <= 0 && J(blurbs.cards) === J([blurbs.drift, blurbs.surge]), J({ sw, blurbs }));

  // Each text in its own place, whole. The hint lines are never said inside the Nexus, so Core Matrix is not beside them; the toast is.
  await pg.tap('#matrix-close'); const bad = [], seen = [];
  for (const [w, h, large] of SIZES) {
    await pg.setViewportSize({ width: w, height: h });
    await pg.evaluate(l => { document.documentElement.classList.toggle('text-large', l); const g = window.__lumen.game; g.god = true; g.enemies = []; g.spawnTimer = 1e9; g.stats.mined = 50; g.player.x = g.nexus.x + 400; }, large); await pg.waitForTimeout(500);
    const r = await pg.evaluate(async () => { const { WORDS, auroraLine } = await import('/src/words.js'), L = window.__lumen, out = {};
      const box = e => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom }; }, lines = e => { const R = document.createRange(); R.selectNodeContents(e); return new Set([...R.getClientRects()].map(b => Math.round(b.top / 4))).size; };
      const hit = (a, b) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b, o = L.renderer.worldToScreen(L.renderer.cam.x, L.renderer.cam.y), k = L.renderer.worldToScreen(L.renderer.cam.x + 52, 0).x - o.x, core = { l: o.x - k, t: o.y - k, r: o.x + k, b: o.y + k };
      const hint = document.getElementById('hint'), toast = document.getElementById('toast'), was = [hint.textContent, hint.className, toast.textContent, toast.className];
      const around = ['.top-left', '#minimap', '#mute-btn', '#menu-btn', '#log-btn', '#scan-btn', '#mode-btn', '#echo-btn', '#beacon-btn'].map(s => [s, document.querySelector(s)]).filter(([, e]) => e && !e.classList.contains('hidden') && e.getBoundingClientRect().width);
      toast.classList.add('show'); toast.style.transition = 'none'; toast.textContent = auroraLine();
      for (const [id, t] of [['prisms', WORDS.prisms], ['panels', WORDS.panels]]) { hint.textContent = t; hint.classList.remove('hidden'); const b = box(hint);
        const n = [hint.scrollWidth > hint.clientWidth + 1 && 'cut', b.l < 0 && 'left', b.r > innerWidth && 'right', b.b > innerHeight && 'low', hit(b, box(toast)) && 'toast', hit(b, core) && 'core', ...around.filter(([, e]) => hit(b, box(e))).map(([s]) => s)].filter(Boolean); out[id] = [lines(hint), n]; }
      const b = box(toast); out.aurora = [lines(toast), [hit(b, core) && 'core', b.r > innerWidth && 'right', ...around.filter(([, e]) => hit(b, box(e))).map(([s]) => s)].filter(Boolean)];
      [hint.textContent, hint.className, toast.textContent, toast.className] = was; toast.style.transition = ''; return out; });
    seen.push(`${w}×${h}${large ? 'L' : ''} ${Object.values(r).map(v => v[0]).join('/')}`);
    for (const [k, [n, hits]] of Object.entries(r)) if (hits.length || n > (k === 'aurora' ? 5 : 3)) bad.push(`${w}×${h}${large ? 'L' : ''} ${k} ${n} ${hits}`);
    if (shot) { await pg.evaluate(async () => { const { WORDS, auroraLine } = await import('/src/words.js'), t = document.getElementById('toast'), h = document.getElementById('hint'); window.__was = [h.textContent, h.className]; h.textContent = WORDS.panels; h.classList.remove('hidden'); t.textContent = auroraLine(); t.classList.add('show'); }); await pg.waitForTimeout(300);
      await pg.screenshot({ path: `${shot}/hud-${w}x${h}${large ? 'L' : ''}.png` }); await pg.evaluate(() => { [document.getElementById('hint').textContent, document.getElementById('hint').className] = window.__was; document.getElementById('toast').classList.remove('show'); }); }
  }
  check('D-528 the hint and toast words on eight phone sizes: never cut, ≤ 3 lines (toast ≤ 5), clear of the core, the panel, the map, the buttons and each other', !bad.length, bad.join(' | ') + ' — ' + seen.join(', '));

  // The Craft tab at the narrowest phone, both text sizes.
  const craft = [];
  for (const large of [false, true]) { await pg.setViewportSize({ width: 320, height: 568 }); await pg.evaluate(l => { document.documentElement.classList.toggle('text-large', l); const g = window.__lumen.game; g.player.x = g.nexus.x; g.player.y = g.nexus.y + 30; }, large); await pg.waitForTimeout(250);
    await pg.tap('#matrix-btn'); await pg.tap('#matrix .tabs [data-tab="craft"]'); await pg.waitForTimeout(150);
    craft.push(await pg.evaluate(async () => { const { WORDS } = await import('/src/words.js'), S = document.querySelector('#matrix .sheet'), t = document.getElementById('upgrade-list').textContent;
      return { all: ['beacon', 'relay', 'ward'].every(k => t.includes(WORDS[k])), x: S.scrollWidth - S.clientWidth, over: [...document.querySelectorAll('#upgrade-list *')].filter(e => { const b = e.getBoundingClientRect(); return b.width && b.right > innerWidth; }).length }; }));
    if (shot) await pg.screenshot({ path: `${shot}/craft${large ? 'L' : ''}.png` });
    await pg.tap('#matrix-close'); }
  check('D-528 the Craft tab at 320 px, also Large: the Beacon, Relay and Ward words whole, nothing past the edge', craft.every(c => c.all && c.x <= 0 && !c.over), J(craft));

  // As an Aurora starts: the words, long enough to read.
  await pg.setViewportSize({ width: 390, height: 844 }); await pg.evaluate(() => { document.documentElement.classList.remove('text-large'); const g = window.__lumen.game; g.setMode('drift'); g.player.x = g.nexus.x; });
  const said = await pg.evaluate(async () => { (await import('/src/toast.js')).clearToasts(); const g = window.__lumen.game, t = document.getElementById('toast'); g.weather.kind = 'aurora'; g.notify('weather-start');
    const end = performance.now() + 9000, on = () => t.classList.contains('show') && /^Green sky/.test(t.textContent); let a = 0, text = ''; while (performance.now() < end) { await new Promise(r => setTimeout(r, 30)); if (on() && !a) { a = performance.now(); text = t.textContent; } if (a && !on()) return [text, performance.now() - a]; } return [text, -1]; });
  check('F-20 an Aurora\'s start says the green sky and what it gives, for ≥ 4.5 s', /^Green sky: lucky time! For \d+ seconds, ore you mine may give 1 extra\.$/.test(said[0]) && said[1] >= 4500, J(said));
  await ctx.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: true, shot: process.env.WORDS_SHOT });

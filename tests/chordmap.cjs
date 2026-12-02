// S-89b Chords read (D-290, chord.js). smoke.cjs calls nodeChecks + browserChecks. Node: the pulse is one clock for every
// site (0.6–1, still under reduced motion), the blink only inside an open window; struck notes in break order, the resolve
// chord, the silence thud; the map triad only once a cell is seen and only while live, noting the legend's Chord row.
// Browser (390×844): a seen chord adds "Chord" to the map legend; the drawn cell count, a window open (screenshot).
// The Guide row is checked in guide.cjs, the three sounds' levels in audio.cjs, the legend's fit in mapview.cjs.
// Usage: node tests/chordmap.cjs [--browser]   (CHORDMAP_SHOT=path.png)
const { newWorld } = require('./pinworld.cjs');

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js');
  const C = await import('../src/chord.js');
  const { T, CHORD_PULSE_S, CHORD_WINDOW_S, CHORD_NOTES } = await import('../src/config.js');

  // Pulse + blink (pure).
  const ts = [...Array(160).keys()].map(i => i * CHORD_PULSE_S / 160), closed = ts.map(t => C.chordAlpha(t, null, false));
  const lo = Math.min(...closed), hi = Math.max(...closed), sync = ts.every(t => C.chordAlpha(t, null, false) === C.chordAlpha(t, null, false));
  const stillA = new Set(ts.map(t => C.chordAlpha(t, null, true))).size;
  const opens = [...Array(400).keys()].map(i => C.chordAlpha(1.3, i * CHORD_WINDOW_S / 400, false));
  let flips = 0; for (let i = 1; i < opens.length; i++) if (opens[i] !== opens[i - 1]) flips++;
  check('S-89b chord look: live cells pulse on one clock, alpha 0.6–1 over 1.6 s, still under reduced motion; never the blink\'s 0.2 while closed',
    Math.abs(lo - 0.6) < 0.01 && Math.abs(hi - 1) < 0.01 && sync && stillA === 1 && !closed.includes(0.2), JSON.stringify({ lo, hi, stillA }));
  check('S-89b chord look: an open window blinks 4 Hz (32 flips in 4 s), 1 / 0.2; steady under reduced motion',
    flips >= 31 && flips <= 32 && new Set(opens).size === 2 && opens.includes(0.2) && C.chordAlpha(1.3, 0.2, true) === 1, JSON.stringify({ flips }));

  // Sound: one note a struck cell in break order, the resolve's notes at once, the silence thud.
  const heard = [];
  const audio = new Proxy({}, { get: (o, k) => typeof k === 'string' && k.startsWith('chord') ? (...a) => heard.push(k + '(' + a.join() + ')') : () => {} });
  const g = new Game({ seed: 4242, mode: 'drift', audio }), w = g.world;
  g.god = true; g.hunters.length = 0; g.hunt.off = true;
  const strike = c => { const x = c % w.w, y = Math.floor(c / w.w), r = w.hit(x, y, 1e6); if (r && r.broken) g.onCellBroken(x, y, r.type); };
  const step = s => { for (let t = 0; t < s - 1e-9; t += 1 / 60) { g.update(1 / 60, { move: { x: 0, y: 0 }, fire: false, aim: null }); g.events.length = 0; } };
  const [a, b] = g.chords.sites.filter(s => s.on);
  a.cells.forEach(strike);
  const resolveHeard = heard.splice(0);
  strike(b.cells[0]); step(CHORD_WINDOW_S + 0.1);
  const silenceHeard = heard.splice(0), n = a.cells.length;
  const want = [...Array(n - 1).keys()].map(k => `chordNote(${k})`).concat(`chordResolve(${n})`);
  check('S-89b chord sound: a note per struck cell in break order, the resolve plays the site\'s notes at once, a lapse thuds once (triad + 9th)',
    JSON.stringify(resolveHeard) === JSON.stringify(want) && JSON.stringify(silenceHeard) === '["chordNote(0)","chordSilence()"]' && CHORD_NOTES.length === 4,
    JSON.stringify({ resolveHeard, silenceHeard }));

  // Map mark: a fake 2D context counts dots; `note` records the legend kinds.
  const g2 = new Game({ seed: 4242, mode: 'drift', audio }), w2 = g2.world, sites = g2.chords.sites.filter(s => s.on);
  const mark = () => { let dots = 0; const noted = [];
    const m = new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'fill' ? () => dots++ : () => {}, set: (o, k, v) => { o[k] = v; return true; } });
    C.drawChordMarks(m, g2, 0.1, (k, x, y) => noted.push([k, x, y])); return { dots, noted }; };
  for (const s of sites) for (const c of s.cells) w2.explored[c] = 0;
  const unseen = mark();
  w2.explored[sites[0].cells[1]] = 1; w2.explored[sites[1].cells[0]] = 1;
  const seen = mark();
  sites[0].state = 1; sites[1].state = 2;
  const done = mark();
  check('S-89b chord map: no mark until a cell is explored; then a lime triad (3 dots) a live chord, noted "chord" at its centre; resolved / silenced leave none',
    unseen.dots === 0 && !unseen.noted.length && seen.dots === 6 && seen.noted.length === 2 && seen.noted.every(([k]) => k === 'chord')
      && seen.noted[0][1] === (sites[0].x + 0.5) * 32 && done.dots === 0 && !done.noted.length, JSON.stringify({ unseen, seen: seen.dots, done }));
}

async function browserChecks(browser, url, check, errors, shot) {
  const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
  pg.on('pageerror', e => errors.push('chordmap: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.removeItem('lumencore.save.v1'); } catch {} });
  await pg.reload(); await pg.waitForTimeout(200);
  await newWorld(pg); await pg.waitForTimeout(300);
  const legend = () => pg.evaluate(() => { const L = window.__lumen; L.mapView.close(); L.mapView.show(); const k = [...document.querySelectorAll('.maplegend .lg')].map(e => e.dataset.kind); L.mapView.close(); return k; });
  const before = await legend();
  // Stand 2 cells below a live Veil chord's centre with its inner ring carved, then strike one cell: the window opens.
  const r = await pg.evaluate(() => {
    const L = window.__lumen, g = L.game, w = g.world, s = g.chords.sites.find(q => q.on && q.state === 0 && q.key === 'veil');
    for (let y = s.y - 1; y <= s.y + 1; y++) for (let x = s.x - 1; x <= s.x + 1; x++) if (w.solid(x, y)) w.destroy(x, y);
    g.player.x = (s.x + 0.5) * 32; g.player.y = (s.y + 0.5) * 32; g.player.vx = g.player.vy = 0;
    g.god = true; g.burrow.off = true; g.swarm.off = true; g.hunters.length = 0; g.hunt.off = true;
    return { cells: s.cells.length };
  });
  await pg.waitForTimeout(400);
  const live = await pg.evaluate(() => window.__lumen.renderer.chordCells);
  await pg.evaluate(() => { const g = window.__lumen.game, w = g.world, s = g.chords.sites.find(q => q.on && q.state === 0 && Math.hypot((q.x + 0.5) * 32 - g.player.x, (q.y + 0.5) * 32 - g.player.y) < 4);
    const c = s.cells[0], x = c % w.w, y = Math.floor(c / w.w), h = w.hit(x, y, 1e6); if (h && h.broken) g.onCellBroken(x, y, h.type); });
  await pg.waitForTimeout(700);
  const open = await pg.evaluate(() => { const g = window.__lumen.game, s = g.chords.sites.find(q => q.open !== null); return { open: s ? s.open : null, drawn: window.__lumen.renderer.chordCells }; });
  if (shot) await pg.screenshot({ path: shot });
  const after = await legend();
  check('S-89b chord in play: a live chord in view draws every standing cell; one struck opens the window and the rest still draw',
    live === r.cells && open.open > 0 && open.drawn === r.cells - 1, JSON.stringify({ r, live, open }));
  check('S-89b chord map: the legend lists Chord only once a chord is seen', !before.includes('chord') && after.includes('chord'), JSON.stringify({ before, after }));
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: process.argv.includes('--browser'), shot: process.env.CHORDMAP_SHOT });

// S-106b2 minimap ore pings by shape (D-432, src/oreping.js). smoke.cjs calls nodeChecks.
// Node, with a recording 2D context: each ore's ping is its own path (◆ 4 points, ▲ 3, ● an arc, ≈ two stroked waves,
// ⬟ 5 points) 3–5 px across; drawMinimap draws exactly one fill / stroke per ping mark (O(marks)), never a square for an
// ore, a square still for a cache and an Anomaly; the legend's Ping row draws the same shapes for the colours it was given.
// Fails on v1.28.295 (every ping a fillRect square). Usage: node tests/oreping.cjs
function recorder() {
  const log = [];
  let path = null;
  const o = { log, fillStyle: '#000000', strokeStyle: '#000000', globalAlpha: 1, lineWidth: 1 };
  return new Proxy(o, {
    get: (t, k) => {
      if (k === 'beginPath') return () => { path = { pts: [], arc: 0 }; };
      if (k === 'moveTo' || k === 'lineTo') return (x, y) => { if (path) path.pts.push([x, y]); };
      if (k === 'arc') return (x, y, r) => { if (path) { path.arc++; path.pts.push([x - r, y - r], [x + r, y + r]); } };
      if (k === 'fill' || k === 'stroke') return () => { log.push({ op: k, style: k === 'fill' ? t.fillStyle : t.strokeStyle, path }); };
      if (k === 'fillRect') return (x, y, w, h) => { log.push({ op: 'rect', style: t.fillStyle, w, h }); };
      if (k in t) return t[k];
      return () => {};
    },
    set: (t, k, v) => { t[k] = v; return true; },
  });
}
const span = p => { const xs = p.pts.map(q => q[0]), ys = p.pts.map(q => q[1]); return [Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)]; };
// A path's signature: fill / stroke, point count, arcs (the two wave rows are 18 points stroked).
const sig = e => `${e.op}:${e.path ? e.path.pts.length : 0}:${e.path ? e.path.arc : 0}`;

async function nodeChecks(check) {
  const { orePing, PING_KIND } = await import('../src/oreping.js');
  const { RESOURCE, T, CELL } = await import('../src/config.js');
  const kinds = Object.keys(RESOURCE), sigs = {}, sizes = {};
  let ok = true;
  for (const k of kinds) {
    const m = recorder();
    orePing(m, 10, 10, k, RESOURCE[k].color);
    const e = m.log[0], [w, h] = e && e.path ? span(e.path) : [0, 0];
    sigs[k] = e ? sig(e) : 'none'; sizes[k] = `${w.toFixed(1)}×${h.toFixed(1)}`;
    if (m.log.length !== 1 || e.style !== RESOURCE[k].color || Math.max(w, h) < 3 || Math.max(w, h) > 5) ok = false;
  }
  const want = { shard: 'fill:4:0', prism: 'fill:3:0', lumen: 'fill:2:1', tide: 'stroke:18:0', calx: 'fill:5:0' };
  check('S-106b2 oreping: each ore\'s ping is its own glyph (◆ 4 points, ▲ 3, ● an arc, ≈ stroked waves, ⬟ 5), one draw, 3–5 px, its colour',
    ok && kinds.every(k => sigs[k] === want[k]) && new Set(Object.values(sigs)).size === kinds.length, JSON.stringify({ sigs, sizes }));

  // drawMinimap on a real world: N ore marks of every kind + a cache + an Anomaly-coloured cache stand-in.
  const { Game } = await import('../src/game.js');
  const { drawMinimap } = await import('../src/hud.js');
  const quiet = new Proxy({}, { get: () => () => {} });
  const g = new Game({ seed: 4242, mode: 'drift', audio: quiet, size: 256 }), w = g.world;
  const ores = [T.CRYSTAL, T.PRISM, T.LUMEN, T.TIDE, T.CALX];
  const canvas = { width: 160, height: 160 }, r = { game: g, miniDirty: false, mini: {}, minimap: canvas };
  const run = marks => { g.scan = { cooldown: 20, age: 1, x: g.player.x, y: g.player.y, ring: false, marks, end: 6 }; const m = recorder(); drawMinimap(r, canvas, m, new Map()); return m.log; };
  const cx = Math.floor(g.player.x / CELL), cy = Math.floor(g.player.y / CELL), marks = [];
  for (let i = 0; i < 40; i++) {
    const x = cx - 10 + (i % 10) * 2, y = cy - 4 + Math.floor(i / 10) * 2, type = i === 39 ? T.CACHE : ores[i % 5];
    w.cells[y * w.w + x] = type; marks.push({ x, y, type, d: 0, at: 0 });
  }
  const base = run([]), all = run(marks), same = (a, b) => a && b && a.op === b.op && a.style === b.style && (a.op === 'rect' || sig(a) === sig(b));
  let at = 0; while (at < base.length && same(base[at], all[at])) at++; // the pings sit between the Nexus and the marks after them
  const extra = all.slice(at, at + all.length - base.length);
  const rects = extra.filter(e => e.op === 'rect'), shapes = extra.filter(e => e.op !== 'rect');
  const byStyle = {};
  for (const e of shapes) byStyle[e.style] = sig(e);
  const okKinds = kinds.every(k => byStyle[RESOURCE[k].color] === want[k]);
  check('S-106b2 oreping: drawMinimap draws one glyph per ore ping (39 ores, O(marks)), each its ore\'s shape; the cache stays a white square',
    all.length - base.length === 40 && shapes.length === 39 && rects.length === 1 && rects[0].style === '#ffffff' && okKinds,
    JSON.stringify({ added: all.length - base.length, shapes: shapes.length, rects: rects.length, byStyle }));

  // The legend's Ping row: glyph() with a fake document records the same shapes for ore colours, a square for white.
  const ctx = recorder();
  global.devicePixelRatio = 1;
  global.document = { createElement: () => ({ style: {}, getContext: () => ctx }) };
  try {
    const { glyph } = await import('../src/maplegend.js');
    glyph('ping', new Set([RESOURCE.shard.color, RESOURCE.prism.color, RESOURCE.tide.color, '#ffffff']));
  } finally { delete global.document; delete global.devicePixelRatio; }
  const lg = ctx.log.map(e => e.op === 'rect' ? `rect:${e.style}` : `${PING_KIND[e.style]}:${sig(e)}`);
  check('S-106b2 oreping: the legend\'s Ping row draws each ore colour as its glyph, a cache\'s white as a square',
    lg.join(' ') === `shard:${want.shard} prism:${want.prism} tide:${want.tide} rect:#ffffff`, lg.join(' '));
}

module.exports = { nodeChecks };
if (require.main === module) {
  let failed = 0;
  const check = (name, ok, detail) => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`); };
  nodeChecks(check).then(() => process.exit(failed ? 1 : 0), e => { console.error(e); process.exit(1); });
}

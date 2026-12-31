// S-40 colour check (node): every pair the player must tell apart by colour alone keeps CIE76 ΔE >= 25 with normal
// vision and under deuteranopia, protanopia and tritanopia (Machado, Oliveira & Fernandes 2009, severity 1.0, applied in
// linear sRGB). Colours are read from src/config.js, so a palette change re-runs the check. Usage: node tests/colours.cjs
const fs = require('fs');
const path = require('path');

const MIN_DE = 25;
const MACHADO = {
  deuteranopia: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
  protanopia: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  tritanopia: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]],
};

const toLin = c => (c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const clamp01 = v => Math.max(0, Math.min(1, v));
const parse = s => s.startsWith('#') ? [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)) : s.split(',').map(Number);

// linear sRGB -> CIE Lab (D65)
function lab([r, g, b]) {
  const X = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, Y = 0.2126 * r + 0.7152 * g + 0.0722 * b,
    Z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883;
  const f = t => t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116;
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
}
function sim(rgb, vision) {
  const l = parse(rgb).map(toLin), m = MACHADO[vision];
  return m ? m.map(row => clamp01(row[0] * l[0] + row[1] * l[1] + row[2] * l[2])) : l;
}
const deltaE = (a, b, vision) => { const A = lab(sim(a, vision)), B = lab(sim(b, vision)); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); };

// The colour groups, pulled from config.js text (node can't import the ES module without a loader; this keeps it plain).
// Each item carries the shape it is drawn with; a pair whose shapes differ is told apart by shape, so it may sit below
// MIN_DE (S-40: "a pair that fails gets a shape difference, not a new colour"). Each shape is proved from the draw code.
function groups() {
  const read = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
  const src = read('config.js'), seepv = read('seepview.js'), bolv = read('bolideview.js'), render = read('render.js'), spit = read('spitter.js'), anom = read('anomaly.js'), terr = read('terrain.js'), knotv = read('knotview.js'), seamv = read('seamview.js'), ping = read('oreping.js'), hud = read('hud.js'), lgd = read('maplegend.js');
  const list = name => JSON.parse(src.match(new RegExp(`${name} = (\\[[^\\]]*\\])`))[1].replace(/'/g, '"'));
  const shapes = {
    // world: every Anomaly site is the same hollow four-pointed star with a dot (D-540), so the kinds rest on colour alone
    sparkle: /ctx\.quadraticCurveTo\(/.test(anom) && /sparkle\(ctx, x, y, R, rot\);/.test(anom),
    diamond: /kind === 'shard'\) \{ g\.moveTo\(0, -5\); g\.lineTo\(3, 0\); g\.lineTo\(0, 5\); g\.lineTo\(-3, 0\)/.test(render),
    triangle: /else \{ g\.moveTo\(0, -5\); g\.lineTo\(4\.5, 3\); g\.lineTo\(-4\.5, 3\); \}/.test(render),
    circle: /kind === 'lumen'\) g\.arc\(/.test(render),
    // S-49: Tide ≈ two wave strokes, Calx ⬟ a pentagon, both upright in the pickup sprite and the terrain glyph
    wave: /kind === 'tide'\) \{[^}]*waves\(g,/.test(render) && /t === T\.TIDE\) \{[^}]*waves\(g,/.test(terr),
    pentagon: /kind === 'calx'\) \{ pentagon\(g,/.test(render) && /else \{[^}]*pentagon\(g,/.test(terr),
    star: /const spikes = 3 \+ tier;/.test(render), // tier t: a (3 + t)-point star
    bars: /t === T\.CHORD\) \{[^}]*for \(const dx of \[-5, 0, 5\]\)/.test(terr), // S-89a: a chord cell's three upright bars
    pool: /ctx\.fillRect\(p\[0\], p\[1\], CELL, CELL\)/.test(seepv), // S-91b: a flooded cell is a whole-cell fill, no glyph
    hexline: /hex\(ctx, b\.x, b\.y, RPX, a\); ctx\.stroke\(\)/.test(bolv), // S-92b: the bolide, a hexagon outline with facet lines
    hatch: /t === T\.TEMPER\) \{[^}]*for \(const o of \[-4, 4\]\)/.test(terr), // S-94b1: a temper cell's diagonal cross-hatch
    loop: /ctx\.strokeRect\(px - h, py - h, 2 \* h, 2 \* h\);[^}]*ctx\.lineTo\(px - d, py\)/.test(knotv), // S-99b1: a knot's interlaced loop (square + 45° square)
    grain: /if \(k > 0 && up\(k - 1\)\) ctx\.lineTo\(x, y\); else ctx\.moveTo\(x, y\);/.test(seamv), // S-102a: a seam's grain line through its cells
    plain: /if \(!\(t in ORE_KIND\) && t !== T\.CACHE && t !== T\.CHORD && t !== T\.TEMPER\) continue;/.test(terr), // rock / dense: no glyph (pass 2 skips them)
    // S-106b1 (D-430): a dense cell's diagonal hatch (S-114b, D-476), painted in paintChunk after the facets, every ring
    dense: /function paintDenseMarks[\s\S]*?!== T\.DENSE\) continue;[\s\S]*?hatchLine\(g, list\[k\], list\[k \+ 1\], s\);[\s\S]*?g\.stroke\(\);/.test(terr) && /function hatchLine[^}]*g\.moveTo\(px \+ a, py \+ s - a\); g\.lineTo\(px \+ b, py \+ s - b\);\n\}/.test(terr) && /\n  paintDenseMarks\(g, w, x0, y0\);/.test(terr),
    // S-106b2 (D-432): a minimap / big-map ore ping is its ore's glyph (oreping.js), drawn by hud.js for every non-cache,
    // non-Anomaly mark and by the legend's Ping row; one proof per ore shape
    ...(() => {
      const used = /else orePing\(m, [^;]*ORE_KIND\[q\.type\], m\.fillStyle\);/.test(hud) && /ping: \(m, x, y, c\) => \{ if \(PING_KIND\[c\]\) orePing\(/.test(lgd);
      return { pdiamond: used && /kind === 'shard'\) \{ m\.moveTo\(x, y - 5 \* s\); m\.lineTo\(x \+ 3 \* s, y\);/.test(ping),
        ptriangle: used && /else \{ m\.moveTo\(x, y - 5 \* s\); m\.lineTo\(x \+ 4\.5 \* s, y \+ 3 \* s\);/.test(ping),
        pcircle: used && /kind === 'lumen'\) m\.arc\(/.test(ping),
        pwave: used && /kind === 'tide'\) \{[^}]*waves\(m,/.test(ping), ppentagon: used && /kind === 'calx'\) \{ pentagon\(m,/.test(ping) };
    })(),
    rhombus: /g\.moveTo\(r \* 1\.3, 0\); g\.lineTo\(0, r \* 0\.75\); g\.lineTo\(-r \* 1\.3, 0\)/.test(spit), // Spitter body
  };
  const anomaly = [];
  for (const m of src.matchAll(/(\w+): \{ name: '[^']+', glyph: '[^']+', fx: .*?rgb: '([^']+)' \}/g)) anomaly.push({ id: m[1], c: m[2], shape: 'sparkle' });
  const SHAPE = { shard: 'diamond', prism: 'triangle', lumen: 'circle', tide: 'wave', calx: 'pentagon' }, res = [];
  for (const m of src.matchAll(/(shard|prism|lumen|tide|calx): \{ color: '(#[0-9a-f]{6})'/g)) res.push({ id: m[1], c: m[2], shape: SHAPE[m[1]] });
  const glitch = list('GLITCH_COLORS').map((c, t) => ({ id: `glitch tier ${t}`, c, shape: `star${3 + t}` }));
  const spitter = { id: 'spitter', c: list('SPITTER_COLORS')[0], shape: 'rhombus' };
  const pairs = [];
  const all = g => { for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) pairs.push([g[i], g[j]]); };
  all(anomaly); all(res);
  for (const g of glitch) pairs.push([g, spitter]);
  // S-46a: Shoal / Kiln rock + dense edges (a cell outline, shape 'cell': no shape exemption, so colour alone must hold)
  // vs each pickup, Overclock amber, and the other new ring's edges.
  const ring = [];
  for (const m of src.matchAll(/name: '(Shoal|Kiln)',.*?rockEdge: '(#[0-9a-f]{6})'.*?denseEdge: '(#[0-9a-f]{6})'/g))
    ring.push({ id: `${m[1]} rock`, c: m[2], shape: 'cell', r: m[1] }, { id: `${m[1]} dense`, c: m[3], shape: 'cell', r: m[1] });
  const amber = anomaly.find(a => a.id === 'overclock');
  for (const e of ring) {
    for (const o of [...res, amber]) pairs.push([e, { ...o, shape: 'cell' }]);
    for (const o of ring) if (o.r > e.r) pairs.push([e, o]); // Kiln < Shoal alphabetically: each cross pair once
  }
  // S-73b (D-197): the Pincer's white pip vs the Deep / Shoal / Kiln edges it crosses and Prism ore (colour alone).
  const pipM = src.match(/PINCER_PIP = '([^']+)'/), pip = pipM && { id: 'pincer pip', c: pipM[1], shape: 'cell' }, under = [];
  for (const m of src.matchAll(/name: '(Deep|Shoal|Kiln)',.*?rockEdge: '(#[0-9a-f]{6})'.*?denseEdge: '(#[0-9a-f]{6})'/g))
    under.push({ id: `${m[1]} rock`, c: m[2], shape: 'cell' }, { id: `${m[1]} dense`, c: m[3], shape: 'cell' });
  const prism = res.find(r => r.id === 'prism');
  if (pip) for (const o of [...under, { ...prism, shape: 'cell' }]) pairs.push([pip, o]);
  // S-77a: the Decoy's peach vs the Ward, Tracer and Pincer it is placed and read beside (colour alone).
  const rgbOf = k => (src.match(new RegExp(`${k}_RGB = '([^']+)'`)) || [])[1], decoy = rgbOf('DECOY') && { id: 'decoy', c: rgbOf('DECOY'), shape: 'cell' };
  const lure = ['WARD', 'TRACER', 'PINCER'].filter(rgbOf).map(k => ({ id: k.toLowerCase(), c: rgbOf(k), shape: 'cell' }));
  if (decoy) for (const o of lure) pairs.push([decoy, o]);
  // S-78a: the Feint's electric violet vs the Tracer, Pincer, Decoy and Ward it hunts beside (colour alone; its diamond aside).
  const feint = rgbOf('FEINT') && { id: 'feint', c: rgbOf('FEINT'), shape: 'cell' };
  const kin = ['TRACER', 'PINCER', 'DECOY', 'WARD'].filter(rgbOf).map(k => ({ id: k.toLowerCase(), c: rgbOf(k), shape: 'cell' }));
  if (feint) for (const o of kin) pairs.push([feint, o]);
  // S-79a: the woven lattice vs every ring's rock / dense edge it is laid against (colour alone; its diagonals aside).
  const woven = rgbOf('WEAVE') && { id: 'woven', c: rgbOf('WEAVE'), shape: 'cell' }, walls = [];
  for (const m of src.matchAll(/name: '(\w+)',\s+r0:.*?rockEdge: '(#[0-9a-f]{6})'.*?denseEdge: '(#[0-9a-f]{6})'/g))
    walls.push({ id: `${m[1]} rock`, c: m[2], shape: 'cell' }, { id: `${m[1]} dense`, c: m[3], shape: 'cell' });
  if (woven) for (const o of walls) pairs.push([woven, o]);
  // S-87a: the gel's lime vs the Deep edges round it, every ore and the Anomaly amber (colour alone: a fill, no shape).
  const gel = rgbOf('GEL') && { id: 'gel', c: rgbOf('GEL'), shape: 'cell' }, near = [...under.slice(0, 2), ...res.map(o => ({ ...o, shape: 'cell' })), { ...amber, shape: 'cell' }];
  if (gel) for (const o of near) pairs.push([gel, o]);
  // S-89a: the chord's lime vs every ring edge (colour alone: a cell outline) and every ore (by its bars: no hex clears all
  // 15 at ΔE 25 under the four visions, best 24; Lumen is 7 under deuteranopia, D-288).
  const chordM = src.match(/CHORD_EDGE = '(#[0-9a-f]{6})'/), chord = chordM && { id: 'chord', c: chordM[1], shape: 'bars' };
  if (chord) for (const o of [...walls, ...res]) pairs.push([chord, o]);
  // S-91b: the seep flood (a whole-cell fill) vs every ring edge and the gel by colour alone; vs the ores and chord by shape
  // (their glyphs / bars; aqua-white failed the Veil edge at 24 and Shard at 7, D-297).
  const seepM = src.match(/SEEP_HUE = '(#[0-9a-f]{6})'/), seep = seepM && { id: 'seep', c: seepM[1], shape: 'pool' };
  if (seep) for (const o of [...walls.map(x => ({ ...x, shape: 'cell' })), gel, ...res, chord].filter(Boolean)) pairs.push([seep, o]);
  // S-92b: the bolide (a faceted hexagon outline) vs every ring fill and edge (the floor it rests on, the rock round it), the
  // seep and the chord by colour alone; vs the ores by shape (no bright hue clears Lumen's gold and the edges both, D-310).
  const src2 = read('config-2.js'), boM = src2.match(/BOLIDE_HUE = '(#[0-9a-f]{6})'/), bolide = boM && { id: 'bolide', c: boM[1], shape: 'cell' }, ground = [];
  for (const m of src.matchAll(/name: '(\w+)',\s+r0:.*?rockFill: '(#[0-9a-f]{6})'.*?denseFill: '(#[0-9a-f]{6})'/g)) ground.push({ id: `${m[1]} rock fill`, c: m[2], shape: 'cell' }, { id: `${m[1]} dense fill`, c: m[3], shape: 'cell' });
  if (bolide) for (const o of [...walls, ...ground, seep && { ...seep, shape: 'cell' }, chord && { ...chord, shape: 'cell' }].filter(Boolean)) pairs.push([bolide, o]);
  if (bolide) for (const o of res) pairs.push([{ ...bolide, shape: 'hexline' }, o]);
  // S-94b1: temper's ember edge vs the Kiln fills / edges it sits in, Calx and the bolide. Normal vision clears 39, but the
  // Kiln rock edge is 13 under protanopia, so a temper cell is told apart by its cross-hatch (D-316).
  const teM = src2.match(/TEMPER_EDGE = '(#[0-9a-f]{6})'/), temper = teM && { id: 'temper', c: teM[1], shape: 'hatch' };
  const kiln = [...walls, ...ground].filter(o => o.id.startsWith('Kiln')).map(o => ({ ...o, shape: 'plain' })), calx = res.find(o => o.id === 'calx');
  if (temper) for (const o of [...kiln, calx, bolide && { ...bolide, shape: 'hexline' }].filter(Boolean)) pairs.push([temper, o]);
  // S-99b1: the knot's pale ivory loop vs the Veil / Deep fills and edges it sits in by colour alone (ΔE ≥ 28); vs the
  // chord's lime (24 under tritanopia), the bolide, temper and the ores by shape (D-361).
  const knM = src2.match(/KNOT_EDGE = '(#[0-9a-f]{6})'/), knot = knM && { id: 'knot', c: knM[1], shape: 'loop' };
  const vd = [...walls, ...ground].filter(o => /^(Veil|Deep) /.test(o.id));
  if (knot) for (const o of [...vd, chord, bolide && { ...bolide, shape: 'hexline' }, temper, ...res].filter(Boolean)) pairs.push([knot, o]);
  // S-102a: the seam's pale copper edge / grain line vs the Veil / Deep fills and edges by colour alone (ΔE ≥ 26); vs the
  // knot (22 under deuteranopia), chord, bolide, temper and the ores by shape (D-387).
  const seM = src2.match(/SEAM_EDGE = '(#[0-9a-f]{6})'/), seam = seM && { id: 'seam', c: seM[1], shape: 'grain' };
  if (seam) for (const o of [...vd, knot, chord, bolide && { ...bolide, shape: 'hexline' }, temper, ...res].filter(Boolean)) pairs.push([seam, o]);
  // S-103a: the Triad's pale violet (TRIAD_HUE) vs the Kiln fills / edges it moves over, temper and the bolide by colour alone;
  // vs Calx by shape.
  const trM = src2.match(/TRIAD_HUE = '(#[0-9a-f]{6})'/), triad = trM && { id: 'triad', c: trM[1], shape: 'plain' };
  if (triad) for (const o of [...kiln, temper, bolide].filter(Boolean)) pairs.push([triad, { ...o, shape: 'plain' }]);
  if (triad && calx) pairs.push([{ ...triad, shape: 'hexline' }, calx]); // ΔE 13 under tritanopia: the Heart's hexagon and Node triangles vs the ⬟ pickup
  // S-103c1 (D-400): each boss's outline line (BOSS_OUTLINE) vs its own ring's rock / dense fills and edges by colour alone
  // (the Crucible's orange BOSS_RGB is ΔE 21 to the Kiln rock edge under tritanopia, so its line is a pale ember).
  const olM = src2.match(/BOSS_OUTLINE = \{ 3: '(#[0-9a-f]{6})', 4: '(#[0-9a-f]{6})' \}/), outl = [];
  if (olM) for (const [ring, c] of [['Shoal', olM[1]], ['Kiln', olM[2]]]) for (const o of [...walls, ...ground].filter(o => o.id.startsWith(ring))) { pairs.push([{ id: ring + ' boss outline', c, shape: 'plain' }, { ...o, shape: 'plain' }]); outl.push(o.id); }
  // S-106b1 (D-429/430): each ring's rock vs its own dense, edge vs edge and fill vs fill (Hearth edges ΔE 2 under protanopia):
  // dense carries its hatch, rock is plain.
  let dense = 0;
  for (const list of [walls, ground]) for (const r of list.filter(o => / rock( fill)?$/.test(o.id))) {
    const d = list.find(o => o.id === r.id.replace('rock', 'dense'));
    if (d) { pairs.push([{ ...r, shape: 'plain' }, { ...d, shape: 'dense' }]); dense++; }
  }
  // S-106b2 (D-429/432): the 5 ore pings pairwise on the map (Shard / Prism ΔE 18 under deuteranopia as squares): by glyph.
  const PSHAPE = { shard: 'pdiamond', prism: 'ptriangle', lumen: 'pcircle', tide: 'pwave', calx: 'ppentagon' };
  let pings = 0;
  for (let i = 0; i < res.length; i++) for (let j = i + 1; j < res.length; j++) {
    pairs.push([{ ...res[i], id: res[i].id + ' ping', shape: PSHAPE[res[i].id] }, { ...res[j], id: res[j].id + ' ping', shape: PSHAPE[res[j].id] }]); pings++;
  }
  return { pairs, shapes, counts: { pings, dense, outline: outl.length, triad: triad ? kiln.length + 3 : 0, seam: seam ? vd.length + 4 + res.length : 0, knot: knot ? vd.length + 3 + res.length : 0, temper: temper ? kiln.length + 2 : 0, bolide: bolide ? walls.length + ground.length + 2 + res.length : 0, seep: seep ? walls.length + 7 : 0, anomaly: anomaly.length, res: res.length, glitch: glitch.length, ring: ring.length, pip: pip ? under.length + 1 : 0, decoy: decoy ? lure.length : 0, feint: feint ? kin.length : 0, woven: woven ? walls.length : 0, gel: gel ? near.length : 0, chord: chord ? walls.length + res.length : 0 } };
}

function run() {
  const out = [], { pairs, shapes, counts } = groups();
  out.push({ name: 'colours: read 3 Anomaly kinds, 5 pickups, 4 Glitch tiers + Spitter, Shoal + Kiln edges, the Pincer pip vs 6 edges + Prism from config.js',
    ok: counts.anomaly === 3 && counts.res === 5 && counts.glitch === 4 && counts.ring === 4 && counts.pip === 7, detail: JSON.stringify(counts) });
  out.push({ name: 'colours: read the Decoy (S-77a) and the Ward, Tracer and Pincer it must read apart from', ok: counts.decoy === 3, detail: JSON.stringify(counts) });
  out.push({ name: 'colours: read the Feint (S-78a) and the Tracer, Pincer, Decoy and Ward it must read apart from', ok: counts.feint === 4, detail: JSON.stringify(counts) });
  out.push({ name: 'colours: read the woven lattice (S-79a) and the 10 ring edges it must read apart from', ok: counts.woven === 10, detail: JSON.stringify(counts) });
  out.push({ name: 'colours: read the gel (S-87a) and the 2 Deep edges, 5 ores and Anomaly amber it must read apart from', ok: counts.gel === 8, detail: JSON.stringify(counts) });
  out.push({ name: 'colours: read the chord (S-89a) and the 10 ring edges + 5 ores it must read apart from', ok: counts.chord === 15, detail: JSON.stringify(counts) });
  out.push({ name: 'colours: read the bolide (S-92b) and the 10 ring edges, 10 ring fills, seep, chord and 5 ores it must read apart from', ok: counts.bolide === 27, detail: JSON.stringify(counts) });
  out.push({ name: 'colours: read temper (S-94b1) and the 4 Kiln fills / edges, Calx and the bolide it must read apart from', ok: counts.temper === 6, detail: JSON.stringify(counts) });
  out.push({ name: 'colours: read the knot (S-99b1) and the 8 Veil / Deep fills / edges, chord, bolide, temper and 5 ores it must read apart from', ok: counts.knot === 16, detail: JSON.stringify(counts) });
  out.push({ name: 'colours: read the seam (S-102a) and the 8 Veil / Deep fills / edges, knot, chord, bolide, temper and 5 ores it must read apart from', ok: counts.seam === 17, detail: JSON.stringify(counts) });
  out.push({ name: 'colours: read the Triad (S-103a) and the 4 Kiln fills / edges, Calx, temper and the bolide it must read apart from', ok: counts.triad === 7, detail: JSON.stringify(counts) });
  out.push({ name: 'colours: read the Gyre / Crucible outlines (S-103c1) and the 4 Shoal + 4 Kiln fills / edges they must read apart from', ok: counts.outline === 8, detail: JSON.stringify(counts) });
  out.push({ name: 'colours: read the seep flood (S-91b) and the 10 ring edges, gel, 5 ores and chord it must read apart from', ok: counts.seep === 17, detail: JSON.stringify(counts) });
  out.push({ name: 'colours: read each ring\'s rock vs dense, edge and fill (S-106b1): 5 rings × 2', ok: counts.dense === 10, detail: JSON.stringify(counts) });
  out.push({ name: 'colours: read the 5 ore pings pairwise on the map (S-106b2): 10 pairs', ok: counts.pings === 10, detail: JSON.stringify(counts) });
  const missing = Object.keys(shapes).filter(k => !shapes[k]);
  out.push({ name: 'colours: each claimed shape is still in the draw code (Anomaly star, ◆ ▲ ● ≈ ⬟ pickups, Glitch star, Spitter rhombus, dense hatch, ore pings)',
    ok: !missing.length, detail: missing.join(', ') });
  const byShape = (a, b) => a.shape !== b.shape && shapes[a.shape.replace(/\d+$/, '')] && shapes[b.shape.replace(/\d+$/, '')];
  for (const vision of ['normal', 'deuteranopia', 'protanopia', 'tritanopia']) {
    const de = pairs.map(([a, b]) => ({ pair: `${a.id}/${b.id}`, de: Math.round(deltaE(a.c, b.c, vision)), shape: byShape(a, b) }));
    const colourOnly = de.filter(x => !x.shape), low = colourOnly.reduce((m, x) => x.de < m.de ? x : m);
    const bad = colourOnly.filter(x => x.de < MIN_DE), shaped = de.filter(x => x.shape && x.de < MIN_DE);
    out.push({ name: `colours (S-40): ${pairs.length} must-tell-apart pairs under ${vision}: ΔE ≥ ${MIN_DE} or a shape difference (colour-only lowest ${low.pair} ${low.de})`,
      ok: !bad.length, detail: bad.map(x => `${x.pair} ${x.de}`).concat(shaped.map(x => `by shape: ${x.pair} ${x.de}`)).join(', ') });
  }
  // S-127 (D-543): the dimmest gem (ORE_DIM's last × the glyph's own 0.85) keeps 1.3 : 1 on the rock of every ring its ore lies in.
  const cfg = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8'), src = cfg('config.js'), dim = +(cfg('config-2.js').match(/ORE_DIM = \[1, [\d.]+, ([\d.]+)\]/) || [])[1];
  const rock = [...src.matchAll(/rockFill: '(#[0-9a-f]{6})'/g)].map(m => m[1]), gems = [...src.matchAll(/(shard|prism|lumen|tide|calx): \{ color: '(#[0-9a-f]{6})'/g)];
  const lum = c => { const [r, g, b] = c.map(toLin); return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05; }, HOME = { shard: [0, 1, 2, 3, 4], prism: [0, 1, 2, 3, 4], lumen: [2, 3, 4], tide: [3], calx: [4] };
  const faint = gems.flatMap(([, id, c]) => HOME[id].map(k => { const f = parse(rock[k]), e = parse(c); return { at: `${id} ring ${k}`, v: lum(f.map((v, i) => v + (e[i] - v) * 0.85 * dim)) / lum(f) }; })).sort((a, b) => a.v - b.v);
  out.push({ name: `colours (S-127): a gem deep in rock keeps ≥ 1.3 : 1 on its ring's rock (lowest ${faint.length && faint[0].at} ${faint.length && faint[0].v.toFixed(2)})`, ok: gems.length === 5 && rock.length === 5 && faint[0].v >= 1.3 });
  // The simulation itself: pure red and green collapse for a deuteranope, stay apart for a tritanope.
  out.push({ name: 'colours: the Machado matrices behave (red/green close under deuteranopia, far under tritanopia)',
    ok: deltaE('#ff0000', '#00ff00', 'deuteranopia') < deltaE('#ff0000', '#00ff00', 'tritanopia') / 2 });
  return out;
}

module.exports = { run, deltaE };
if (require.main === module) {
  let failed = 0;
  for (const r of run()) { if (!r.ok) failed++; console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? '  — ' + r.detail : ''}`); }
  process.exit(failed ? 1 : 0);
}

// S-105b the family on the map (M34, D-422). smoke.cjs calls nodeChecks and browserChecks.
// Node: per leaning a fresh seeded world (160 / 256): the family's map marks note every live site from the start (the unseen
// ones drawn at HALL_DIM, never at full alpha); Heavy marks all its bolides; the other families and a Plain world note only
// seen sites, with no dim draw (fails on old code: unseen sites were never drawn). Browser: a Heavy world's map at 390×844
// lists the bolide legend row at once, no page error.
const J = JSON.stringify;
const quiet = new Proxy({}, { get: () => () => {} });
// A 2D context that records the alpha of every draw (fill / stroke / fillRect) and ignores the rest.
function rec() {
  const draws = [], t = { globalAlpha: 1, draws };
  return new Proxy(t, {
    get: (o, k) => (k in o ? o[k] : ['fill', 'stroke', 'fillRect', 'strokeRect'].includes(k) ? () => draws.push(o.globalAlpha) : () => {}),
    set: (o, k, v) => { o[k] = v; return true; },
  });
}

async function nodeChecks(check) {
  const { Game } = await import('../src/game.js'), { LEANINGS, HALL_FAMS, HALL_DIM } = await import('../src/config-2.js');
  const { LEAN_KEYS } = await import('../src/lean.js');
  const draw = {
    knot: (await import('../src/knotview.js')).drawKnotMarks, chord: (await import('../src/chord.js')).drawChordMarks,
    seep: (await import('../src/seepview.js')).drawSeepMarks, bolide: (await import('../src/bolideview.js')).drawBolideMarks,
    seam: (await import('../src/seamview.js')).drawSeamMarks,
  };
  const marks = (g, fam) => { const m = rec(), n = []; draw[fam](m, g, 1, k => n.push(k)); return { n: n.length, dim: m.draws.filter(a => a === HALL_DIM).length }; };
  const live = (g, fam) => g[HALL_FAMS[fam][0]].sites.filter(s => s.on && (fam === 'seep' ? !s.woke : fam === 'bolide' || s.state === 0)).length;
  const bad = [], seen = {};
  for (const size of [160, 256]) {
    const plain = new Game({ seed: size * 7 + 3, mode: 'drift', audio: quiet, size, lean: null });
    const base = {}; for (const fam in draw) base[fam] = marks(plain, fam);
    for (const fam in draw) if (base[fam].dim || base[fam].n >= live(plain, fam)) bad.push(`plain/${size}/${fam} ${J(base[fam])} of ${live(plain, fam)}`);
    for (const lean of LEAN_KEYS) {
      const g = new Game({ seed: size * 7 + 3, mode: size === 160 ? 'drift' : 'surge', audio: quiet, size, lean }), fam = LEANINGS[lean].family;
      for (const f in draw) {
        const r = marks(g, f), n = live(g, f);
        if (f === fam ? r.n !== n || r.dim === 0 : r.dim !== 0 || r.n >= n) bad.push(`${lean}/${size}/${f} ${J(r)} of ${n}`);
        if (f === fam) seen[`${lean}/${size}`] = `${r.n}/${n}`;
      }
    }
  }
  check('S-105b hallmap: in a leaning world (160 / 256) the map marks every live site of its family from the start (unseen ones dim); the other families and a Plain world mark only seen sites, nothing dim',
    bad.length === 0, J({ bad: bad.slice(0, 6), seen }));
}

async function browserChecks(browser, url, check, errors) {
  const pg = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  pg.on('pageerror', e => errors.push('hallmap: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(async () => {
    const { Game } = await import('/src/game.js'), au = new Proxy({}, { get: () => () => {} });
    const s = new Game({ seed: 4243, mode: 'drift', audio: au, size: 160, lean: 'heavy' }).toSave(); s.cycle = 1;
    localStorage.setItem('lumencore.save.v1', JSON.stringify(s));
  });
  await pg.reload(); await pg.waitForTimeout(300);
  await pg.click('#continue'); await pg.waitForTimeout(400);
  const r = await pg.evaluate(() => {
    const L = window.__lumen; L.mapView.show();
    const out = { bolide: L.mapView.kinds.has('bolide'), n: L.game.bolides.sites.filter(s => s.on).length, row: [...document.querySelectorAll('.maplegend')].some(d => /bolide/i.test(d.textContent)) };
    return out;
  });
  if (process.env.HALLMAP_SHOT) await pg.screenshot({ path: process.env.HALLMAP_SHOT });
  await pg.evaluate(() => window.__lumen.mapView.close());
  check('S-105b hallmap: a fresh Heavy world\'s map at 390×844 shows the bolide legend row at once (its bolides marked, dim, before any is seen)',
    r.bolide && r.row && r.n > 0, J(r));
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: true });

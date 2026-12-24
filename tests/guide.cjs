// S-81 Guide checks (D-254, guide.js). smoke.cjs calls nodeChecks + browserChecks. Node: guideState reads a Game or a
// save alike. Browser: opens from the title and from ≡ in play; one card per HUD button; a rebind changes the shown key;
// locked buttons dim with "Unlocks later"; later ores only once held; Escape closes and focus returns; on phones
// (320×568, 844×390; Large on and off) nothing overflows, text ≥ 12 px (Large ≥ 15), touch shows no keys.
// GUIDE_SHOT=file writes a 390×844 phone screenshot.
const { devices } = require('playwright');
const { newWorld } = require('./pinworld.cjs');
const IDS = ['mute', 'menu', 'map', 'scan', 'echo', 'call', 'beamMode', 'place', 'matrix'];
const LOCKABLE = ['scan', 'echo', 'call', 'beamMode', 'place'];

async function nodeChecks(check) {
  const { guideState, GUIDE_CARDS } = await import('../src/guide.js');
  const none = guideState(null), save = guideState({ research: { scanner: true, wide: true }, nexus: { lens: 1 }, craft: { beacon: 0 }, decoys: [12], stats: { tide: 2 }, bank: {} });
  const game = guideState({ research: { echo: true }, nexusLevels: {}, craft: { ward: 1 }, stats: {}, bank: { lumen: 3 } });
  check('S-81 guideState: nothing for a fresh player; a save and a live Game read alike',
    Object.values(none).every(v => !v) && save.scanner && save.modes && save.lens && save.place && save.tide && !save.echo && !save.calx
      && game.echo && game.place && game.lumen && !game.scanner && !game.modes, JSON.stringify({ save, game }));
  check('S-81 Guide: one card per HUD button', JSON.stringify(GUIDE_CARDS.map(c => c.id)) === JSON.stringify(IDS));
}

const read = pg => pg.evaluate(() => {
  const g = document.getElementById('guide'), lists = g.querySelectorAll('.guide-list'), cards = lists[0] ? [...lists[0].querySelectorAll('.guide-card')] : [];
  const craft = lists[1] ? [...lists[1].querySelectorAll('.guide-card')] : []; // S-88b: the Craft group
  return { open: !g.classList.contains('hidden'), ids: cards.map(c => c.dataset.card),
    locked: cards.filter(c => c.classList.contains('locked')).map(c => c.dataset.card),
    later: cards.filter(c => c.querySelector('small').textContent === 'Unlocks later').map(c => c.dataset.card),
    keys: Object.fromEntries([...g.querySelectorAll('kbd')].map(k => [k.dataset.guideKey, k.textContent])),
    ores: [...g.querySelectorAll('.g-ore')].map(o => o.dataset.ore), modes: g.querySelectorAll('.g-mode').length,
    rows: [...g.querySelectorAll('.guide-modes p, .guide-ores p')].map(p => p.className + ':' + getComputedStyle(p).fontSize), // B-164
    tut: (() => { const c = g.querySelector('.g-tut'), m = [...g.querySelectorAll('.g-mode')].pop(); return c ? { text: c.textContent, after: !!m && m.compareDocumentPosition(c) === Node.DOCUMENT_POSITION_FOLLOWING } : null; })(),
    log: (() => { const c = g.querySelector('[data-card="log"]'), b = c && c.querySelector('button'); return c ? { text: c.textContent, first: c === g.querySelector('.guide-card'), h: b.getBoundingClientRect().height } : null; })(),
    sites: g.querySelectorAll('.g-chord, .g-seep, .g-bolide, .g-temper, .g-knot, .g-seam, .g-triad, .g-anti').length + /Chord Lime|the marked cells still tie it/.test(g.textContent),
    focus: document.activeElement && document.activeElement.id,
    craft: craft.map(c => c.dataset.card + (c.classList.contains('locked') ? ':dim' : ':lit')) };
});

async function browserChecks(browser, url, check, errors, shot) {
  const pg = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  pg.on('pageerror', e => errors.push('guide: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.clear(); } catch {} });
  await pg.reload(); await pg.waitForTimeout(200);
  const hasBtn = await pg.isVisible('#guide-btn');
  check('S-81 Guide: a Guide button on the title', hasBtn);
  if (!hasBtn) { await pg.close(); return; }
  await pg.click('#guide-btn'); await pg.waitForTimeout(100);
  const a = await read(pg);
  check('S-81 Guide opens from the title: one card per button, Drift and Surge, ◆ ▲ only (nothing held yet)',
    a.open && JSON.stringify(a.ids) === JSON.stringify(IDS) && a.modes === 2 && a.ores.join() === 'shard,prism' && a.focus === 'guide-close', JSON.stringify(a));
  // S-115a (D-478): the site kinds' and bosses' rules moved to the Log, word for word (log.cjs reads the rows' own pays).
  check('S-115a Guide: a Log card heads it with an Open button; no site or boss paragraph is left',
    !!a.log && a.log.first && /^☰The LogEvery site, event and boss: .*Open$/.test(a.log.text) && a.log.h >= 40 && a.sites === 0, JSON.stringify([a.log, a.sites]));
  const { LOG } = await import('../src/log.js'), { SEAM_PAY } = await import('../src/config-2.js'), rule = id => LOG.find(r => r.id === id).line, P = k => `${SEAM_PAY.veil[k]}–${SEAM_PAY.deep[k]}`; // S-102c: a tune moves no text
  const RULES = { chord: 'Break every cell within 4 s and it pays; too slow and it falls silent. Carve in first. Arc and Pulse help.',
    seep: 'Open it and light floods the tunnels you carve, so carve where you want it. Ore beside the flood yields +2.',
    bolide: 'Carve to it and touch it to tow it home; it needs a road 2 wide. At the Nexus it banks 6–9 ◆ and 1–2 ▲.',
    temper: 'It cuts only while your beam runs hot: keep the beam on it until the heat arc passes the tick. The last cell pays 1 ⬟ and 8 ◆.',
    knot: 'Never cut it: carve a ring round it; the marked cells still tie it. Freed, it pays 2–3 ◆ and 1–2 ▲.',
    seam: `Cut it along its grain, from a bright end, cell after cell; a cut anywhere else snaps it. Cut clean, it pays ${P('shard')} ◆ and ${P('prism')} ▲.`,
    triad: 'Its Nodes are shielded while linked; rock between two Nodes cuts their link. Break all three to bare the Heart.',
    anti: 'It stands opposite you; it opens only when rock stops it reaching that spot.' };
  for (const [id, t] of Object.entries(RULES)) check(`S-115a the ${id} rule the Guide held is the Log's, word for word`, rule(id) === t, rule(id));
  check('B-164 Guide: every Modes / Resources row in the one row size',
    a.rows.length === 6 && new Set(a.rows.map(r => r.split(':')[1])).size === 1, JSON.stringify(a.rows));
  check('S-104d2 Guide: a Tutorial row after Drift / Surge (from the title, any time; nothing saved)',
    !!a.tut && a.tut.after && a.tut.text === 'Tutorial From the title, any time: six short lessons in a fenced arena. Nothing in it is saved.', JSON.stringify(a.tut));
  check('S-81 Guide: a fresh player sees the unlockable buttons dim, "Unlocks later"',
    a.locked.join() === LOCKABLE.join() && a.later.join() === LOCKABLE.join(), a.locked.join());
  check('S-88b / S-95 Guide: Beacon, Relay, Geode cards in the Craft group, all dim for a fresh player', a.craft.join() === 'beacon:dim,relay:dim,geode:dim', JSON.stringify(a.craft));
  check('S-81 Guide: keys shown on desktop (map M, scan F, Core Matrix E)', a.keys.map === 'M' && a.keys.mute === 'N' && a.keys.scan === 'F' && a.keys.matrix === 'E', JSON.stringify(a.keys));
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(100);
  const b = await read(pg);
  check('S-81 Guide: Escape closes, focus returns to the Guide button', !b.open && b.focus === 'guide-btn', JSON.stringify(b));
  // From ≡ in play, with a rebind and some unlocks.
  await newWorld(pg); await pg.waitForTimeout(300);
  await pg.evaluate(() => { const L = window.__lumen, g = L.game; g.research.scanner = true; g.research.pulse = true; g.stats.lumen = 1; g.bank.prism = 12; g.bank.shard = 40; L.settings.keys.scan = 'KeyG'; });
  await pg.click('#menu-btn'); await pg.waitForTimeout(150);
  await pg.click('#guide-btn'); await pg.waitForTimeout(100);
  const c = await read(pg);
  check('S-81 Guide opens from ≡: unlocked buttons lit, a rebind shows (scan G), ● once held',
    c.open && !c.locked.includes('scan') && !c.locked.includes('beamMode') && c.locked.includes('echo') && c.keys.scan === 'G' && c.ores.includes('lumen'), JSON.stringify(c));
  check('S-88b / S-95 Guide: the Geode card lights once ● is held; Beacon / Relay once affordable', c.craft.join() === 'beacon:lit,relay:lit,geode:lit', JSON.stringify(c.craft));
  const pick = await pg.evaluate(() => ['beacon', 'relay'].map(id => document.querySelector(`#guide [data-card="${id}"] small`).textContent));
  check('S-95 Guide: the Beacon and Relay lines end "pick which one B places in the Craft tab." (the bound key); the Relay names 24 cells',
    pick.every(t => t.endsWith('pick which one B places in the Craft tab.')) && /≥ 24 cells from the Nexus/.test(pick[1]), JSON.stringify(pick));
  await pg.click('#guide-close'); await pg.waitForTimeout(100);
  check('S-81 Guide: ✕ closes', !(await read(pg)).open);
  await pg.close();

  // Phones: no overflow, text sizes, no keys on touch.
  const P7 = devices['Pixel 7'], bad = [];
  for (const [w, h] of [[320, 568], [844, 390], [390, 844]]) for (const large of [false, true]) {
    const ctx = await browser.newContext({ isMobile: P7.isMobile, hasTouch: true, deviceScaleFactor: 2, userAgent: P7.userAgent, viewport: { width: w, height: h } });
    const p = await ctx.newPage(); p.on('pageerror', e => errors.push('guide phone: ' + e.message));
    await p.goto(url); await p.waitForTimeout(150);
    await p.evaluate(l => { try { localStorage.clear(); localStorage.setItem('lumencore.settings.v1', JSON.stringify({ largeText: l })); } catch {} }, large);
    await p.reload(); await p.waitForTimeout(200);
    await p.evaluate(() => document.getElementById('guide-btn').click()); await p.waitForTimeout(150);
    const r = await p.evaluate(min => {
      const g = document.getElementById('guide'), sheet = g.querySelector('.sheet');
      const over = [...g.querySelectorAll('*')].filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.right > innerWidth + 0.5 || b.left < -0.5); }).length;
      const small = [...g.querySelectorAll('*')].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < min)
        .map(e => e.tagName + ':' + getComputedStyle(e).fontSize);
      return { over, hscroll: sheet.scrollWidth > sheet.clientWidth + 1 || document.documentElement.scrollWidth > innerWidth, small, kbd: g.querySelectorAll('kbd').length };
    }, large ? 15 : 12);
    if (shot && w === 390 && !large) await p.screenshot({ path: shot.replace(/(\.png)?$/, '.png') });
    if (r.over || r.hscroll || r.small.length || r.kbd) bad.push(`${w}x${h}${large ? 'L' : ''} ${JSON.stringify(r)}`);
    await ctx.close();
  }
  check('S-81 Guide on phones (320×568, 844×390, 390×844; Large on/off): no overflow, text ≥ 12 px (Large ≥ 15), no keys on touch', bad.length === 0, bad.join(' | '));
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, browser: true, shot: process.env.GUIDE_SHOT });

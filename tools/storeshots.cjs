// S-96g1 store listing pictures (D-341; dev tool, not in smoke: ~1 min). Headless Chromium, New World pinned to one
// seed, no `?dev` (so no dev panel), the HUD on. Writes to store/ (not deployed):
//   phone-1…6.png 1080×1920 (360×640 at DSF 3, touch): title, Hearth mining, Surge fight, Kiln heat, big map, Nexus upgrades
//   tablet-1…2.png 1920×1200 (960×600 at DSF 2, touch): Hearth mining, Surge fight
//   feature.png 1024×500: a seeded cave scene + "Lumen Core" on a canvas in the title's font stack (≤ 60 % of the width)
//   icon-512.png: icons/icon-512.png as is
// and copies phone-1 / phone-2 to icons/shot-1.png / shot-2.png (the manifest's "screenshots"; `tests/store.cjs` checks
// them). Look at each picture once; retake a shot that shows a blank HUD. Usage: node tools/storeshots.cjs [ONLY=phone-3,…]
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { newWorld } = require('../tests/pinworld.cjs');

const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'store');
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const SEED_R = 0.42; // pinworld's PIN_R: the seed the tests already know
const PHONE = { viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true };
const TABLET = { viewport: { width: 960, height: 600 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const FEATURE = { viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1 };

async function fresh(browser, ctx) {
  const pg = await browser.newPage(ctx);
  pg.on('pageerror', e => console.log('page error: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.clear(); } catch {} });
  await pg.reload(); await pg.waitForTimeout(400);
  return pg;
}
async function play(pg) {
  await newWorld(pg, false, SEED_R); await pg.waitForTimeout(400);
  // A run in progress: a small bank, so the HUD's bank card shows (it hides at 0); touch sticks driven in the page,
  // never the mouse (a mouse move flips the HUD to its desktop hints).
  await dev(pg, `L.dev.god(true); L.game.bank.shard += 46; L.game.bank.prism += 9;
    window.__stick = (side, ang, len = 60) => { L.input.sticks[side] = ang == null ? null : { id: -1 - (side === 'aim'), ox: 100, oy: 100, x: 100 + Math.cos(ang) * len, y: 100 + Math.sin(ang) * len }; };
    window.__ore = (types, r = 7) => { const g = L.game, p = g.player, w = g.world, C = 32, px = Math.floor(p.x / C), py = Math.floor(p.y / C); let best = null;
      for (let y = py - r; y <= py + r; y++) for (let x = px - r; x <= px + r; x++) { if (!types.includes(w.get(x, y))) continue;
        const d = Math.hypot(x - px, y - py); if (!best || d < best.d) best = { d, a: Math.atan2(y + 0.5 - p.y / C, x + 0.5 - p.x / C) }; }
      return best; };`);
}
/** Hold the aim stick toward the nearest ore of `types` (else `fallback` rad) for `ms`, walking along `walk` (rad) if given. */
async function mine(pg, types, ms, fallback = 0, walk = null) {
  const step = 250;
  for (let t = 0; t < ms; t += step) {
    await dev(pg, 'const o = window.__ore(a.types); window.__stick("aim", o ? o.a : a.fallback); window.__stick("move", a.walk, a.walk == null ? 0 : 40);', { types, fallback, walk });
    await pg.waitForTimeout(step);
  }
  await dev(pg, 'window.__stick("move", null);');
}
const dev = (pg, fn, arg) => pg.evaluate(([fn, arg]) => { const L = window.__lumen; return new Function('L', 'a', fn)(L, arg); }, [fn, arg]);
const hideToast = pg => pg.evaluate(() => document.getElementById('toast').classList.add('hidden'));
const SHARD = [3], ORE = [3, 4, 8]; // T.CRYSTAL; + PRISM, LUMEN
const KILN = [3, 4, 8, 13]; // + CALX

const SCENES = {
  async title(pg) { await pg.waitForTimeout(1200); },
  async mining(pg) {
    await play(pg); await dev(pg, 'L.dev.teleport(9, 1.2);');
    await mine(pg, SHARD, 4000, -1.3);
  },
  async surge(pg) {
    await play(pg);
    await dev(pg, "L.dev.setMode('surge'); L.dev.teleport(34, 0.4);");
    await mine(pg, ORE, 2000, 0);
    // Glitches path through open cells only and stall in rock ~400 px out, so the shot opens a 7×7 pocket (no yield,
    // dev.teleport's way) and brings the two nearest into it: real Glitches, staged closer.
    for (let t = 0; t < 16; t++) { await dev(pg, 'L.game.spawnTimer = 0;'); await pg.waitForTimeout(250); }
    const e = await dev(pg, `const g = L.game, p = g.player, w = g.world, C = 32, px = Math.floor(p.x / C), py = Math.floor(p.y / C), U = [5, 6, 9, 10, 11, 14, 15];
      for (let y = py - 3; y <= py + 3; y++) for (let x = px - 3; x <= px + 3; x++) if (w.solid(x, y) && !U.includes(w.get(x, y))) w.destroy(x, y);
      const es = g.enemies.filter(e => !e.dead).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, 2);
      es.forEach((e, i) => { e.x = (px + [2.5, -1.5][i]) * C; e.y = (py + [-1.5, 2.5][i]) * C; });
      return es.length ? Math.atan2(es[0].y - p.y, es[0].x - p.x) : null;`);
    if (e == null) console.log('surge: no Glitch out');
    for (let t = 0; t < 4; t++) { // keep the beam on the nearest Glitch as it moves
      await dev(pg, 'const g = L.game, p = g.player, e = g.enemies.filter(e => !e.dead).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; window.__stick("aim", e ? Math.atan2(e.y - p.y, e.x - p.x) : a);', e == null ? 0 : e);
      await pg.waitForTimeout(100);
    }
    await hideToast(pg);
  },
  async kiln(pg) {
    await play(pg); await dev(pg, 'L.dev.teleport(110, 2.2);');
    await mine(pg, KILN, 4500, Math.PI);
    await hideToast(pg);
  },
  async map(pg) {
    await play(pg);
    // An explored world, as after some hours: the Nexus's surroundings and a few arms out.
    await dev(pg, `const g = L.game, w = g.world, n = g.nexus, C = 32; L.dev.maxAll();
      for (const [d, a, r] of [[0, 0, 26], [30, 0.4, 12], [44, 0.6, 10], [34, 2.3, 12], [52, 2.6, 9], [28, 4.1, 11], [40, 5.3, 12], [60, 5.5, 8]])
        g.revealQueue.push(...w.reveal(n.x + Math.cos(a) * d * C, n.y + Math.sin(a) * d * C, r * C));
      L.dev.teleport(40, 5.3);`);
    await pg.waitForTimeout(800); await pg.keyboard.press('KeyN'); await pg.waitForTimeout(700);
  },
  async upgrades(pg) {
    await play(pg);
    await dev(pg, 'L.dev.addShards(354); L.dev.addPrisms(51); L.game.upgrades.beam = 2; L.game.upgrades.cargo = 2;');
    await pg.waitForTimeout(300); await pg.click('#matrix-btn'); await pg.waitForTimeout(300);
    await pg.click('#matrix .tabs button[data-tab="nexus"]'); await pg.waitForTimeout(400);
  },
};

const SHOTS = [
  ['phone-1', PHONE, 'title'], ['phone-2', PHONE, 'mining'], ['phone-3', PHONE, 'surge'], ['phone-4', PHONE, 'kiln'],
  ['phone-5', PHONE, 'map'], ['phone-6', PHONE, 'upgrades'], ['tablet-1', TABLET, 'mining'], ['tablet-2', TABLET, 'surge'],
];

async function feature(browser) {
  const pg = await fresh(browser, FEATURE);
  await play(pg); await dev(pg, 'L.dev.teleport(22, 0.3);');
  await mine(pg, ORE, 3500, 0);
  const width = await pg.evaluate(() => {
    for (const el of document.querySelectorAll('body > *:not(canvas#game)')) el.style.visibility = 'hidden';
    const c = document.createElement('canvas'); c.width = 1024; c.height = 500;
    c.style.cssText = 'position:fixed;inset:0;width:1024px;height:500px;z-index:99;pointer-events:none';
    const x = c.getContext('2d'), font = getComputedStyle(document.querySelector('#title h1')).fontFamily;
    const grad = x.createLinearGradient(0, 0, 640, 0); grad.addColorStop(0, 'rgba(3,4,12,.88)'); grad.addColorStop(1, 'rgba(3,4,12,0)');
    x.fillStyle = grad; x.fillRect(0, 0, 640, 500);
    x.font = `800 66px ${font}`; x.textBaseline = 'middle';
    const a = 'Lumen', b = ' Core', wa = x.measureText(a).width, w = wa + x.measureText(b).width, left = 40;
    x.shadowBlur = 30; x.shadowColor = '#2ef2ff'; x.fillStyle = '#fff'; x.fillText(a, left, 250);
    x.shadowColor = '#ff4fd8'; x.fillStyle = '#ff4fd8'; x.fillText(b, left + wa, 250);
    document.body.appendChild(c);
    return Math.round(w); // the text alone (it ends left of the core at the centre)
  });
  await pg.screenshot({ path: path.join(OUT, 'feature.png') });
  await pg.close();
  return width;
}

let url = '';
(async () => {
  const srv = await require('../tests/serve.cjs').serve(ROOT); url = srv.url;
  const browser = await chromium.launch();
  fs.mkdirSync(OUT, { recursive: true });
  try {
    for (const [name, ctx, scene] of SHOTS) {
      if (ONLY.length && !ONLY.includes(name)) continue;
      const pg = await fresh(browser, ctx);
      await SCENES[scene](pg);
      await pg.screenshot({ path: path.join(OUT, name + '.png') });
      await pg.close(); console.log('wrote store/' + name + '.png');
    }
    if (!ONLY.length || ONLY.includes('feature')) {
      const w = await feature(browser);
      console.log(`wrote store/feature.png (text ${w} px = ${(w / 10.24).toFixed(0)} % of 1024${w > 614 ? ' — OVER 60 %' : ''})`);
    }
    fs.copyFileSync(path.join(ROOT, 'icons/icon-512.png'), path.join(OUT, 'icon-512.png'));
    // The manifest's 2 portrait shots, scaled down in the page until each PNG is ≤ 300 KB (the site carries them).
    const pg = await browser.newPage();
    for (const i of [1, 2]) {
      const src = path.join(OUT, `phone-${i}.png`);
      if (!fs.existsSync(src)) continue;
      const b64 = await pg.evaluate(async data => {
        const img = new Image(); img.src = 'data:image/png;base64,' + data; await img.decode();
        for (let w = 540; ; w -= 36) {
          const c = document.createElement('canvas'); c.width = w; c.height = Math.round(w * img.height / img.width);
          const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height);
          const out = c.toDataURL('image/png').split(',')[1];
          if (out.length * 3 / 4 <= 300 * 1024 || w <= 288) return out;
        }
      }, fs.readFileSync(src).toString('base64'));
      fs.writeFileSync(path.join(ROOT, `icons/shot-${i}.png`), Buffer.from(b64, 'base64'));
      console.log(`wrote icons/shot-${i}.png (${Buffer.from(b64, 'base64').length >> 10} KB)`);
    }
    await pg.close();
  } finally { await browser.close(); await srv.close(); }
})();

// S-17 touch pass checks (Pixel 7 emulation; ◎ ⟂ in the top-right, D-235): landscape title, ♪ ≡ row out of the aim thumb, 44 px targets, hint wrap at 320 px,
// the ⟂ label, the second-finger stick handoff, and (audit 39) sheet tap targets at three phone sizes. smoke.cjs calls browserChecks.
const { newWorld } = require('./pinworld.cjs');
const { devices } = require('playwright');
const { titleUp, inGame, until, settle } = require('./waits.cjs'); // Build 391 (session 378 debt, D-468): waits on state, not fixed sleeps

const rect = (page, sel) => page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect();
  return { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) }; }, sel);

// Start a world with Scanner + Wide unlocked so ◎ and ⟂ are on screen, the core parked in the Nexus.
async function intoGame(page) {
  await page.evaluate(() => { try { localStorage.clear(); } catch {} });
  await page.reload(); await titleUp(page);
  await newWorld(page, true); await inGame(page);
  await page.evaluate(() => { const g = window.__lumen.game; g.research.scanner = true; g.research.wide = true; g.demo = true;
    g.player.x = g.nexus.x; g.player.y = g.nexus.y + 40; });
  await until(page, () => !document.getElementById('scan-btn').classList.contains('hidden') && !document.getElementById('mode-btn').classList.contains('hidden'));
  await settle(page);
}

async function browserChecks(browser, url, check, errors, shots) {
  const P7 = devices['Pixel 7'], { isMobile, hasTouch, deviceScaleFactor, userAgent } = P7;
  const phone = vp => browser.newContext({ isMobile, hasTouch, deviceScaleFactor, userAgent, viewport: vp });

  // ---- Landscape title at 844×390 and 667×375: h1 starts on screen; scrolling #title to its end shows the version line.
  { const ctx = await phone({ width: 844, height: 390 }), pg = await ctx.newPage(); // audit 404 (378's debt, slice 5): one page for both
  pg.on('pageerror', e => errors.push('touch title: ' + e.message));
  await pg.goto(url); await titleUp(pg);
  for (const vp of [{ width: 844, height: 390 }, { width: 667, height: 375 }]) {
    await pg.setViewportSize(vp); await pg.evaluate(() => { document.getElementById('title').scrollTop = 0; }); await settle(pg);
    if (shots && vp.width === 844) await pg.screenshot({ path: `${shots}/title-844x390.png` });
    const h1 = await rect(pg, '#title h1');
    await pg.evaluate(() => { const t = document.getElementById('title'); t.scrollTop = t.scrollHeight; });
    await settle(pg, 1);
    const foot = await rect(pg, '.foot'), ver = await pg.textContent('#version');
    check(`landscape title ${vp.width}×${vp.height}: logo on screen, version line reachable (S-17)`,
      h1.t >= 0 && foot.t >= 0 && foot.b <= vp.height && /v\d/.test(ver), JSON.stringify({ h1Top: h1.t, h1H: h1.h, foot, ver }));
  }
  await ctx.close(); }

  // ---- Landscape HUD at 844×390: ♪ over ≡ left of the minimap (S-97b), all above y 110; targets ≥ 44 px; ♪/≡ ≥ 8 px apart.
  {
    const ctx = await phone({ width: 844, height: 390 }), pg = await ctx.newPage();
    pg.on('pageerror', e => errors.push('touch hud: ' + e.message));
    await pg.goto(url); await titleUp(pg);
    await intoGame(pg);
    if (shots) await pg.screenshot({ path: `${shots}/hud-844x390.png` });
    const r = {};
    for (const s of ['#scan-btn', '#mode-btn', '#mute-btn', '#menu-btn', '#minimap', '.top-left']) r[s] = await rect(pg, s);
    const btns = ['#mute-btn', '#menu-btn']; // ◎ ⟂ share this row again (D-235); tests/hudzone.cjs checks the aim zone
    // S-97b (D-349): ♪ over ≡ (no longer a row), both left of the minimap, the two action rows end by 12 + 96 px
    const row = btns.every((s, i) => r[s].b <= 110 && r[s].r <= r['#minimap'].l && (i === 0 || (r[btns[i - 1]].b <= r[s].t && Math.abs(r[btns[i - 1]].l - r[s].l) < 1)) && r[s].l >= r['.top-left'].r);
    const big = ['#scan-btn', '#mode-btn', ...btns].every(s => r[s].w >= 44 && r[s].h >= 44), gap = r['#menu-btn'].t - r['#mute-btn'].b;
    check('landscape phone: ♪ over ≡ left of the minimap, bottoms ≤ 110 px; ◎ ⟂ ♪ ≡ ≥ 44 px, ♪/≡ gap ≥ 8 (S-17, S-75, S-97b)', row && big && gap >= 8,
      JSON.stringify({ ...Object.fromEntries(btns.map(s => [s, r[s]])), mini: r['#minimap'].l, panel: r['.top-left'].r, gap }));
    // ⟂ names the mode and follows a tap; the Matrix close and mode toggles are 44 px tall on a coarse pointer.
    const before = await pg.textContent('#mode-name');
    await pg.tap('#mode-btn'); await until(pg, b => document.getElementById('mode-name').textContent !== b, before);
    const after = await pg.textContent('#mode-name');
    await pg.evaluate(() => window.__lumen.input.pressed.add('matrix')); await until(pg, () => !document.getElementById('matrix').classList.contains('hidden')); await settle(pg);
    const sizes = await pg.evaluate(() => [...document.querySelectorAll('#matrix-close, .mode-toggle button')]
      .map(e => { const b = e.getBoundingClientRect(); return [e.id || e.dataset.mode, Math.round(b.width), Math.round(b.height)]; }));
    check('⟂ reads Focus, then Wide after a tap (S-17)', before === 'Focus' && after === 'Wide', `${before} → ${after}`);
    check('coarse pointer: Matrix ✕ and mode toggles ≥ 44 px (S-17)', sizes.length === 3 && sizes.every(([, w, h]) => h >= 44 && w >= 44), JSON.stringify(sizes));
    await ctx.close();
  }

  // ---- B-034 (S-25): four landscape phones, Surge, ◆ ▲ ● at 4 digits, ◎ ⟂ ✦ shown: no two HUD rects overlap, ◎ starts ≥ 8 px
  // right of the bank panel, every button ≥ 44 px. At 568×320 ◎ used to start at 168 px, inside the 12–239 px panel.
  // Audit 139: plus 320×568 and 412×915 portrait (the column; ◎ sits under the panel there, so no ◎ gap rule).
  { const ctx = await phone({ width: 568, height: 320 }), pg = await ctx.newPage(); // audit 404 (378's debt, slice 5): one world for all six
  pg.on('pageerror', e => errors.push('touch row: ' + e.message));
  await pg.goto(url); await titleUp(pg);
  await intoGame(pg);
  for (const vp of [{ width: 568, height: 320 }, { width: 640, height: 360 }, { width: 667, height: 375 }, { width: 844, height: 390 }, { width: 320, height: 568 }, { width: 412, height: 915 }]) {
    await pg.setViewportSize(vp);
    // portrait: a 256 world's realistic top (◆ ▲ 4 digits, ● ≈ ⬟ 3: its whole supply is ~6000 / 5000 / 550 / 300 / 350)
    await pg.evaluate(tall => { const { game: g, dev } = window.__lumen; dev.setMode('surge'); g.demo = true; g.enemies = [];
      Object.assign(g.bank, tall ? { shard: 8888, prism: 8888, lumen: 888, tide: 888, calx: 888 } : { shard: 8888, prism: 8888, lumen: 8888 });
      g.craft.beacon = 3; g.research.echo = true; g.nexusLevels.lens = 1; }, vp.height > vp.width);
    await until(pg, () => !document.getElementById('beacon-btn').classList.contains('hidden') && !document.getElementById('echo-btn').classList.contains('hidden')); await settle(pg);
    if (shots && vp.width === 568) await pg.screenshot({ path: `${shots}/hud-568x320.png` });
    const sels = ['.top-left', '#minimap', '#scan-btn', '#mode-btn', '#echo-btn', '#call-btn', '#beacon-btn', '#mute-btn', '#menu-btn', '#log-btn'], r = {}; // S-43: ◇ too
    for (const s of sels) r[s] = await rect(pg, s);
    const hit = (a, b) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b, overlaps = [];
    for (let i = 0; i < sels.length; i++) for (let j = i + 1; j < sels.length; j++) if (hit(r[sels[i]], r[sels[j]])) overlaps.push(sels[i] + '×' + sels[j]);
    const small = sels.slice(2).filter(s => r[s].w < 44 || r[s].h < 44), shown = sels.every(s => r[s].w > 0), gap = vp.width > vp.height ? r['#scan-btn'].l - r['.top-left'].r : 8;
    check(`${vp.width}×${vp.height} ${vp.width > vp.height ? 'landscape' : 'portrait'}, Surge, 4-digit bank, ◎ ⟂ ◇ ❖ ✦: no HUD overlap, ◎ ≥ 8 px past the bank, buttons ≥ 44 px (B-034)`,
      shown && !overlaps.length && !small.length && gap >= 8 && Object.values(r).every(x => x.l >= 0 && x.r <= vp.width && x.b <= vp.height),
      JSON.stringify({ overlaps, small, gap, panel: r['.top-left'], scan: r['#scan-btn'], mode: r['#mode-btn'], echo: r['#echo-btn'], call: r['#call-btn'], beacon: r['#beacon-btn'], mini: r['#minimap'] }));
  }
  await ctx.close(); }

  // ---- B-035 (audit 44): no HUD text wider than its box at the narrowest portrait and landscape phones, Surge, all buttons shown.
  // "INTEGRITY" was 64 px of ink in a 46 / 54 px label and ran into its bar. Checks every visible leaf text node in #hud.
  // Audit 414 (378's debt, slice 7): one world for both sizes; the Matrix-tab and sheet loops below too.
  { const ctx = await phone({ width: 320, height: 568 }), pg = await ctx.newPage();
  pg.on('pageerror', e => errors.push('touch text: ' + e.message));
  await pg.goto(url); await titleUp(pg);
  await intoGame(pg);
  for (const vp of [{ width: 320, height: 568 }, { width: 568, height: 320 }]) {
    await pg.setViewportSize(vp);
    await pg.evaluate(() => { const { game: g, dev } = window.__lumen; dev.setMode('surge'); g.demo = true; g.enemies = []; g.craft.beacon = 3; });
    await until(pg, () => !document.getElementById('beacon-btn').classList.contains('hidden')); await settle(pg);
    const res = await pg.evaluate(() => {
      const over = [...document.querySelectorAll('#hud *')].filter(e => e.offsetParent && !e.children.length && e.textContent.trim() && e.clientWidth > 0)
        .filter(e => e.scrollWidth > e.clientWidth + 1).map(e => `${e.id || e.tagName}:${e.textContent.trim().slice(0, 12)} ${e.scrollWidth}>${e.clientWidth}`);
      const card = document.getElementById('hud-card').getBoundingClientRect(); // S-83: the gauges' labels stay inside the card
      const into = [...document.querySelectorAll('.gauge')].filter(r => r.offsetParent).map(r => {
        const rg = document.createRange(); rg.selectNodeContents(r.querySelector('small'));
        return [r.querySelector('small').textContent, Math.round(rg.getBoundingClientRect().right), Math.round(card.right)]; });
      return { over, into };
    });
    const hits = res.into.filter(([, ink, bar]) => ink > bar - 4);
    check(`${vp.width}×${vp.height}: no HUD text overflows its box; the Cargo / Hull gauge labels end ≥ 4 px inside the card (B-035, S-83)`,
      res.over.length === 0 && hits.length === 0 && res.into.length === 2, JSON.stringify(res));
  }
  await ctx.close(); }

  // ---- Portrait 320×568: the first touch hint wraps (≤ 2 lines, nothing cut); the column stays on the right.
  {
    const ctx = await phone({ width: 320, height: 568 }), pg = await ctx.newPage();
    pg.on('pageerror', e => errors.push('touch portrait: ' + e.message));
    await pg.goto(url); await titleUp(pg);
    await pg.evaluate(() => { try { localStorage.clear(); } catch {} });
    await pg.reload(); await titleUp(pg);
    if (shots) await pg.screenshot({ path: `${shots}/title-320x568.png` });
    await newWorld(pg, true); await inGame(pg);
    await pg.evaluate(() => { const g = window.__lumen.game; g.research.scanner = true; g.research.wide = true; });
    await until(pg, () => !document.getElementById('scan-btn').classList.contains('hidden') && /thumb/i.test(document.getElementById('hint').textContent)); await settle(pg);
    if (shots) await pg.screenshot({ path: `${shots}/hud-320x568.png` });
    const h = await pg.evaluate(() => { const e = document.getElementById('hint'), r = e.getBoundingClientRect(), lh = parseFloat(getComputedStyle(e).lineHeight);
      return { text: e.textContent, sw: e.scrollWidth, cw: e.clientWidth, sh: e.scrollHeight, ch: e.clientHeight, l: Math.round(r.left), r: Math.round(r.right),
        lines: Math.round((e.clientHeight - 16) / lh) }; });
    check('320 px: first touch hint wraps to ≤ 2 lines, nothing cut (S-17)', /thumb/i.test(h.text) && h.sw <= h.cw && h.sh <= h.ch + 1
      && h.lines <= 2 && h.l >= 0 && h.r <= 320, JSON.stringify(h));
    const col = {};
    for (const s of ['#minimap', '#scan-btn', '#mode-btn', '#mute-btn', '#menu-btn']) col[s] = await rect(pg, s);
    const mb = await rect(pg, '#matrix-btn'), hb = await rect(pg, '#hint');
    check('320 px: a 2-line hint never sits under Core Matrix (S-17)', mb.b <= hb.t, JSON.stringify({ matrixBottom: mb.b, hintTop: hb.t }));
    // D-235 (owner): ◎ ⟂ in a row in the top 40 %, out of the aim thumb's lower half (the S-75 arc sat there). S-97a (D-346):
    // ◎ ⟂ right under the minimap, ♪ ≡ left of the map's column; at 320 a row below ◎ (D-347: the bank card needs the room)
    check('portrait 320: ◎ ⟂ in a row under the minimap in the top 40 %, ♪ ≡ a row under them left of the map, all ≥ 44 px (S-17, D-235, D-347)',
      col['#mute-btn'].t === col['#menu-btn'].t && col['#mute-btn'].r <= col['#menu-btn'].l && col['#mute-btn'].t >= col['#scan-btn'].b
      && col['#mute-btn'].r <= col['#minimap'].l && col['#menu-btn'].r <= col['#minimap'].l && col['#scan-btn'].t >= col['#minimap'].b && col['#mode-btn'].t === col['#scan-btn'].t
      && col['#scan-btn'].r <= col['#mode-btn'].l && col['#scan-btn'].b <= 227 && col['#mode-btn'].b <= 227 && ['#scan-btn', '#mode-btn', '#mute-btn', '#menu-btn'].every(s => col[s].h >= 44 && col[s].w >= 44 && col[s].r <= 320), JSON.stringify(col));
    await ctx.close();
  }

  // ---- Audit 39 (B-031): every Matrix/Settings control ≥ 44×44 at 320×568, Pixel 7 portrait and landscape, on all three tabs.
  { const ctx = await phone({ width: 320, height: 568 }), pg = await ctx.newPage();
  pg.on('pageerror', e => errors.push('touch targets: ' + e.message));
  await pg.goto(url); await titleUp(pg);
  await intoGame(pg);
  for (const vp of [{ width: 320, height: 568 }, { width: 412, height: 839 }, { width: 844, height: 390 }]) {
    await pg.setViewportSize(vp);
    await pg.evaluate(() => { const g = window.__lumen.game; Object.assign(g.bank, { shard: 99999, prism: 9999, lumen: 999 }); window.__lumen.input.pressed.add('matrix'); });
    await until(pg, () => !document.getElementById('matrix').classList.contains('hidden')); await settle(pg);
    const small = []; let seen = 0; // seen: buttons measured, so a sheet that never opened can't pass
    for (const tab of ['core', 'nexus', 'research']) {
      await pg.evaluate(t => document.querySelector(`.tabs [data-tab="${t}"]`).click(), tab); await settle(pg);
      seen += await pg.evaluate(() => [...document.querySelectorAll('#matrix button')].filter(e => e.offsetParent).length);
      small.push(...await pg.evaluate(t => { const sr = document.querySelector('#matrix .sheet').getBoundingClientRect().right;
        return [...document.querySelectorAll('#matrix button, #matrix-bank')].filter(e => e.offsetParent)
          .map(e => { const b = e.getBoundingClientRect(); return [t + ':' + (e.id || e.dataset.tab || e.dataset.mode || e.className || e.textContent.trim().slice(0, 8)), Math.round(b.width), Math.round(b.height), Math.round(sr - b.right)]; })
          .filter(([n, w, h, room]) => room < 0 || (n !== t + ':matrix-bank' && (w < 44 || h < 44))); }, tab));
    }
    await pg.evaluate(() => { window.__lumen.input.pressed.add('matrix'); }); await until(pg, () => document.getElementById('matrix').classList.contains('hidden'));
    await pg.evaluate(() => document.getElementById('settings-btn').click()).catch(() => {}); await until(pg, () => !document.getElementById('settings').classList.contains('hidden')); await settle(pg);
    small.push(...await pg.evaluate(() => [...document.querySelectorAll('#settings button')].filter(e => e.offsetParent)
      .map(e => { const b = e.getBoundingClientRect(); return ['settings:' + (e.id || e.textContent.trim().slice(0, 8)), Math.round(b.width), Math.round(b.height)]; })
      .filter(([, w, h]) => w < 44 || h < 44)));
    check(`${vp.width}×${vp.height}: every Matrix tab, ✕, buy and Settings button ≥ 44×44, none past the sheet edge (B-031)`, small.length === 0 && seen >= 25, JSON.stringify({ small, seen }));
    await pg.evaluate(() => document.getElementById('settings-close').click()); await until(pg, () => document.getElementById('settings').classList.contains('hidden'));
  }
  await ctx.close(); }

  // ---- Second finger: two touches on the right half; lift the first, the second steers the aim from where it is.
  {
    const ctx = await phone({ width: 412, height: 839 }), pg = await ctx.newPage();
    pg.on('pageerror', e => errors.push('touch fingers: ' + e.message));
    await pg.goto(url); await titleUp(pg);
    await intoGame(pg);
    const cdp = await ctx.newCDPSession(pg);
    const A = { x: 300, y: 600, id: 1 }, B = { x: 340, y: 500, id: 2 };
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [A] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [A, B] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [A] }); // CDP: the listed point lifts (A); B stays down
    await settle(pg, 1);
    const mid = await pg.evaluate(() => { const s = window.__lumen.input.sticks.aim; return s && { ox: s.ox, oy: s.oy }; });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ ...B, y: B.y - 50 }] }); // B drags straight up
    await settle(pg, 1);
    const aim = await pg.evaluate(() => window.__lumen.input.read({ x: 0, y: 0 }));
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    check('second finger: lift the first aim touch, the second one steers from its own spot (S-17)',
      !!mid && Math.round(mid.ox) === B.x && Math.round(mid.oy) === B.y && aim.aim && aim.aim.y < -0.99 && aim.fire, JSON.stringify({ mid, aim }));
    // B-030: a finger resting on a HUD button (◎ in the right column) is never adopted: its touchend goes to the button, so the stick would stick.
    const sb = await rect(pg, '#scan-btn'), S = { x: Math.round((sb.l + sb.r) / 2), y: Math.round((sb.t + sb.b) / 2), id: 3 }, A2 = { ...A, id: 4 };
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [A2] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [A2, S] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [A2] });
    await settle(pg, 1);
    const adopted = await pg.evaluate(() => { const s = window.__lumen.input.sticks.aim; return s && s.id; });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [S] });
    await settle(pg, 1);
    const C = { x: 300, y: 650, id: 5 };
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [C] }); await settle(pg, 1);
    const fresh = await pg.evaluate(() => { const s = window.__lumen.input.sticks.aim; return s && Math.round(s.oy); });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [C] });
    check('second finger: a touch resting on ◎ is not adopted; the next aim touch still takes the stick (B-030)', adopted == null && fresh === C.y,
      JSON.stringify({ adopted, fresh, scan: sb }));
    await ctx.close();
  }

  // ---- Audit 84 leftover (D-118): short landscape sheets. Old CSS at 568×320: the Matrix showed 2 whole rows under its
  // header + tabs, Settings 4 of 7 rows above the fold. Now ≥ 4 Matrix rows (≥ 3 at Large with a whole world's bank, which
  // wraps under the tabs) and every Settings row, with ✕ and the tabs still ≥ 44 px and on screen.
  { const ctx = await phone({ width: 568, height: 320 }), pg = await ctx.newPage();
  pg.on('pageerror', e => errors.push('touch sheets: ' + e.message));
  await pg.goto(url); await titleUp(pg);
  await intoGame(pg);
  const got = []; // the Matrix at both sizes, then ≡ to the title once and Settings at both
  for (const vp of [{ width: 568, height: 320 }, { width: 667, height: 375 }]) {
    await pg.setViewportSize(vp); await pg.evaluate(() => { const g = window.__lumen.game; Object.assign(g.bank, { shard: 0, prism: 0, lumen: 0 }); g.stats.lumen = 0; }); await settle(pg); // each size starts from a new world's bank
    const sheet = () => pg.evaluate(() => {
      const r = e => e.getBoundingClientRect(), sh = r(document.querySelector('#matrix .sheet')), x = r(document.getElementById('matrix-close'));
      const tabs = [...document.querySelectorAll('#matrix .tabs button')].map(r);
      const rows = [...document.querySelectorAll('#upgrade-list .upgrade')].filter(e => r(e).bottom <= sh.bottom).length;
      const ok = [x, ...tabs].every(b => b.width >= 44 && b.height >= 44 && b.top >= sh.top && b.bottom <= sh.bottom && b.right <= sh.right);
      return { rows, ok, title: document.getElementById('matrix-title').textContent };
    });
    await pg.evaluate(() => window.__lumen.input.pressed.add('matrix')); await until(pg, () => !document.getElementById('matrix').classList.contains('hidden')); await settle(pg);
    const plain = await sheet();
    if (shots && vp.width === 568) await pg.screenshot({ path: `${shots}/matrix-568x320.png` });
    await pg.evaluate(() => { const g = window.__lumen.game; Object.assign(g.bank, { shard: 2750, prism: 1470, lumen: 141 }); g.stats.lumen = 1;
      document.documentElement.classList.add('text-large'); document.querySelector('[data-tab=core]').click(); });
    await settle(pg);
    const large = await sheet();
    await pg.evaluate(() => { document.documentElement.classList.remove('text-large'); window.__lumen.input.pressed.add('matrix'); });
    await until(pg, () => document.getElementById('matrix').classList.contains('hidden')); await settle(pg);
    got.push({ vp, plain, large });
  }
  await require('./pinworld.cjs').quitToTitle(pg); await settle(pg); await pg.tap('#settings-btn'); await until(pg, () => !document.getElementById('settings').classList.contains('hidden')); await settle(pg);
  for (const { vp, plain, large } of got) {
    await pg.setViewportSize(vp); await settle(pg);
    const set = await pg.evaluate(() => { const sh = document.querySelector('#settings .sheet').getBoundingClientRect();
      const rows = [...document.querySelectorAll('#settings .sheet > .set-row')].filter(e => e.getBoundingClientRect().height > 0);
      return { total: rows.length, below: rows.filter(e => e.getBoundingClientRect().bottom > sh.bottom + 0.5).length }; });
    check(`${vp.width}×${vp.height} touch: Matrix shows ≥ 4 whole rows (≥ 3 Large, full bank), ✕ + tabs ≥ 44 px in the sheet; Settings shows all its rows (D-118)`,
      plain.rows >= 4 && large.rows >= 3 && plain.ok && large.ok && plain.title.length > 0 && set.total >= 7 && set.below === 0,
      JSON.stringify({ plain, large, set }));
  }
  await ctx.close(); }
  // ---- B-039 (S-27 rider): 320×568 portrait, Surge, a world's whole supply (2750◆ 1470▲ 141●): the bank panel
  // ends ≥ 6 px left of the minimap. Old CSS (gap 16 px): panel right 219 vs minimap left 212 (7 px under it); 10 px gap 207 (5 px clear); 8 px 203.
  {
    const ctx = await browser.newContext({ isMobile, hasTouch, deviceScaleFactor: 2, userAgent, viewport: { width: 320, height: 568 } });
    const pg = await ctx.newPage();
    pg.on('pageerror', e => errors.push('touch bank: ' + e.message));
    await pg.goto(url); await titleUp(pg);
    await intoGame(pg);
    await pg.evaluate(() => { const g = window.__lumen.game; g.setMode('surge'); g.enemies = []; g.spawnTimer = 1e9;
      Object.assign(g.bank, { shard: 2750, prism: 1470, lumen: 141 }); g.stats.lumen = 1; });
    await until(pg, () => /2750/.test(document.querySelector('.bank').textContent) && /141\b/.test(document.querySelector('.bank').textContent)); await settle(pg);
    if (shots) await pg.screenshot({ path: `${shots}/bank-320x568.png` });
    const panel = await rect(pg, '.top-left'), mini = await rect(pg, '#minimap');
    const bank = await pg.evaluate(() => document.querySelector('.bank').textContent.replace(/\s+/g, ' ').trim());
    check('320×568 Surge, 2750◆ 1470▲ 141●: the bank panel ends ≥ 6 px left of the minimap (B-039)',
      mini.l - panel.r >= 6 && /2750/.test(bank) && /141\b/.test(bank), JSON.stringify({ panelR: panel.r, miniL: mini.l, bank }));
    await ctx.close();
  }
  // ---- B-047 (audit 54 T1): a long toast (the death line, the longest mode line) never covers a HUD control, the bank panel,
  // the hint or the core, portrait or landscape. Old CSS (top 30% everywhere): at 320×568 the death toast covered ◎ (230–308 × 164–208).
  // Audit 74: with all three Anomaly chips showing (the panel's tallest state) — at +100 px the toast overlapped the panel by 2–4 px.
  // Audit 394 (session 378 debt, slice 3): one world for all eight sizes, resized in place (setViewportSize), not eight.
  { const toastCtx = await phone({ width: 320, height: 568 }), pg = await toastCtx.newPage();
  pg.on('pageerror', e => errors.push('touch toast: ' + e.message));
  await pg.goto(url); await titleUp(pg);
  await intoGame(pg);
  for (const vp of [{ width: 320, height: 568 }, { width: 375, height: 667 }, { width: 412, height: 915 }, { width: 568, height: 320 }, { width: 667, height: 375 }, { width: 740, height: 360 }, { width: 844, height: 390 }, { width: 915, height: 412 }]) {
    await pg.setViewportSize(vp);
    await pg.evaluate(async () => { document.documentElement.classList.remove('text-large'); (await import('/src/toast.js')).clearToasts(); document.getElementById('toast').textContent = ''; }); // the last size's toast gone, not queued behind
    // Surge: the integrity row makes the bank panel its tallest. Wait for the camera to settle on the core first.
    // Audit 134: the camera rests 36 px ahead of the core (render.js look-ahead), so wait on that spot; a wait on
    // the core itself (< 2 px) could never pass and burned its 5 s timeout at every size (59 of this file's 108 s).
    await pg.evaluate(() => { const g = window.__lumen.game; g.setMode('surge'); g.enemies = []; g.spawnTimer = 1e9; g.craft.beacon = 1; g.stats.mined = 50; g.buffs = ['overclock', 'lodestone', 'ballast']; g.research.echo = true; g.nexusLevels.lens = 1; });
    const settled = await pg.waitForFunction(() => { const L = window.__lumen, p = L.game.player, c = L.renderer.cam;
      return Math.hypot(c.x - p.x - Math.cos(p.angle) * 36, c.y - p.y - Math.sin(p.angle) * 36) < 2; }, null, { timeout: 5000 }).then(() => true, () => false);
    await pg.evaluate(() => { document.getElementById('integrity-row').classList.remove('hidden'); window.__lumen.game.notify('destabilized'); }); // the row main.js shows in Surge
    await until(pg, () => /destabilized/.test(document.getElementById('toast').textContent)); await settle(pg);
    const measure = () => pg.evaluate(() => {
      const box = el => { const r = el.getBoundingClientRect(); return { id: el.id || el.className, l: r.left, t: r.top, r: r.right, b: r.bottom }; };
      const vis = el => !el.classList.contains('hidden') && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().width > 0;
      const t = box(document.getElementById('toast')), L = window.__lumen;
      const hud = ['.top-left', '#minimap', '#mute-btn', '#menu-btn', '#log-btn', '#scan-btn', '#mode-btn', '#echo-btn', '#call-btn', '#beacon-btn', '#matrix-btn', '#hint']
        .map(s => document.querySelector(s)).filter(vis).map(box);
      // The core sits up to 36 world px (render.js look-ahead) from the screen centre, any direction, + its own 16 px.
      const o = L.renderer.worldToScreen(L.renderer.cam.x, L.renderer.cam.y), k = L.renderer.worldToScreen(L.renderer.cam.x + 52, 0).x - o.x;
      hud.push({ id: 'core', l: o.x - k, t: o.y - k, r: o.x + k, b: o.y + k });
      const hits = hud.filter(h => t.l < h.r && h.l < t.r && t.t < h.b && h.t < t.b).map(h => h.id);
      // Audit 84 (B-078): the bank panel never runs under a row button (named chips at 701–932 px did).
      const pan = hud.find(h => h.id === 'top-left'), under = hud.filter(h => /btn/.test(h.id) && pan && pan.l < h.r && h.l < pan.r && pan.t < h.b && h.t < pan.b).map(h => h.id);
      hits.push(...under.map(id => 'panel×' + id));
      return { text: document.getElementById('toast').textContent, t: [t.l, t.t, t.r, t.b].map(Math.round), core: hud[hud.length - 1], hits, buttons: hud.length };
    });
    const death = await measure();
    if (shots) await pg.screenshot({ path: `${shots}/toast-${vp.width}x${vp.height}.png` });
    // S-113c: the real words of both mode switches (they were pasted here, and could drift from the game's), under the tall Surge panel.
    const said = await pg.evaluate(() => ['drift', 'surge'].map(m => { document.querySelector(`#matrix .mode-toggle [data-mode="${m}"]`).click(); return document.getElementById('toast').textContent; }));
    const surge = await measure(); await pg.evaluate(t => { document.getElementById('toast').textContent = t; }, said[0]);
    const mode = await measure(); mode.hits.push(...surge.hits, ...(said[0].startsWith('Now in Drift: ') && said[1].startsWith('Now in Surge: ') ? [] : said));
    // Audit 84 (B-079): Large text makes the Surge panel ~8 px taller; the toast moves down with it.
    await pg.evaluate(() => { document.documentElement.classList.add('text-large'); document.getElementById('toast').textContent = 'Core destabilized — your cargo scattered where you fell'; });
    await settle(pg);
    const large = await measure();
    check(`${vp.width}×${vp.height}: a long toast covers no HUD control, panel, hint or the core; the panel clears the buttons, also Large (B-047, B-078, B-079)`,
      settled && /destabilized/.test(death.text) && death.buttons >= 8 && !death.hits.length && !mode.hits.length && !large.hits.length, JSON.stringify({ settled, death: death.hits, mode: mode.hits, large: large.hits, t: large.t }));
  }
  await toastCtx.close(); }
  // ---- B-089 (audit 104): with ≈ / ⬟ held (S-49) the five-chip bank ran under the minimap (portrait, 12–315 vs 212 at
  // 320 px) and under ◎ ⟂ ◇ (568–844 landscape). Phones lay it out 3 + 2. Surge, Echo + 3 buffs, every button shown,
  // plain and Large: the panel overlaps no button or the minimap (portrait: ≥ 6 px clear of it), and the death toast
  // covers neither the panel, a button, ⊕ nor the hint. Large 740×360 also failed before with any 4-digit bank (21.6 px bank font).
  // Audit 399 (session 378 debt, slice 4): one world for all six sizes, as the toast loop above.
  const oreCtx = await phone({ width: 320, height: 568 }), pg = await oreCtx.newPage();
  pg.on('pageerror', e => errors.push('touch ores: ' + e.message));
  await pg.goto(url); await titleUp(pg);
  await intoGame(pg);
  for (const vp of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 568, height: 320 }, { width: 667, height: 375 }, { width: 740, height: 360 }, { width: 844, height: 390 }]) {
    const bad = [];
    await pg.setViewportSize(vp);
    await pg.evaluate(async () => { document.documentElement.classList.remove('text-large'); (await import('/src/toast.js')).clearToasts(); document.getElementById('toast').textContent = ''; }); // as above: the last size's toast gone
    await pg.evaluate(() => { const g = window.__lumen.game; g.setMode('surge'); g.enemies = []; g.spawnTimer = 1e9; g.craft.beacon = 1; g.research.echo = true; g.nexusLevels.lens = 1;
      g.buffs = ['overclock', 'lodestone', 'ballast']; Object.assign(g.bank, { shard: 2750, prism: 1470, lumen: 141, tide: 359, calx: 477 }); g.stats.lumen = g.stats.tide = g.stats.calx = 1;
      document.getElementById('integrity-row').classList.remove('hidden'); g.notify('destabilized'); });
    for (const large of [false, true]) {
      await pg.evaluate(l => document.documentElement.classList.toggle('text-large', l), large);
      if (!large) await until(pg, () => /destabilized/.test(document.getElementById('toast').textContent));
      await settle(pg);
      const r = await pg.evaluate(() => {
        const out = {};
        for (const s of ['.top-left', '#toast', '#minimap', '#scan-btn', '#mode-btn', '#echo-btn', '#call-btn', '#beacon-btn', '#mute-btn', '#menu-btn', '#log-btn', '#matrix-btn', '#hint']) {
          const q = document.querySelector(s).getBoundingClientRect(); if (q.width > 0) out[s] = { l: q.left, t: q.top, r: q.right, b: q.bottom };
        }
        out.rows = new Set([...document.querySelectorAll('.bank > span:not(.hidden)')].map(e => Math.round(e.getBoundingClientRect().top))).size;
        return out;
      });
      const hit = (a, b) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b, pan = r['.top-left'];
      for (const k of Object.keys(r).filter(k => k[0] === '#' && k !== '#toast')) {
        if (!/matrix|hint/.test(k) && hit(pan, r[k])) bad.push(`${large ? 'L ' : ''}panel×${k}`);
        if (r['#toast'] && hit(r['#toast'], r[k])) bad.push(`${large ? 'L ' : ''}toast×${k}`);
      }
      if (hit(r['#toast'], pan)) bad.push(`${large ? 'L ' : ''}toast×panel (panel ends ${Math.round(pan.b)}, toast ${Math.round(r['#toast'].t)}–${Math.round(r['#toast'].b)}, ⊕ ${r['#matrix-btn'] ? Math.round(r['#matrix-btn'].t) : '-'})`);
      if (vp.height > 480 && r['#minimap'].l - pan.r < 6) bad.push(`${large ? 'L ' : ''}minimap gap ${Math.round(r['#minimap'].l - pan.r)}`);
      const want = vp.width > 340 && vp.width <= 400 && vp.height > 480 ? 3 : 2; // D-354: 341–400 portrait goes 2 + 2 + 1 (♪ ≡ beside the map)
      if (r.rows !== want) bad.push(`${large ? 'L ' : ''}bank rows ${r.rows}`);
      if (shots && vp.width === 320 && !large) await pg.screenshot({ path: `${shots}/ores-320x568.png` });
    }
    check(`${vp.width}×${vp.height} Surge, ◆ ▲ ● ≈ ⬟ banked: the bank goes 3 + 2 and clears the minimap, buttons and toast, also Large (B-089)`, !bad.length, bad.join(', '));
  }
  await oreCtx.close();
}

module.exports = { browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ browserChecks }); // audit 330 (D-403): alone, it runs what smoke runs

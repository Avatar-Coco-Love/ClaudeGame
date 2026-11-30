// S-82 map zoom + pan (owner, session 207; D-254). smoke.cjs calls browserChecks. Phone (touch, real CDP touches): a pinch
// out halves the window; one finger drags its centre and closes nothing; ⌖ shows only when zoomed and resets; the window
// never leaves the world; a tap closes; reopening starts from the default view. Desktop: the wheel zooms about the cursor,
// a mouse drag pans and closes nothing, a still click closes. Usage: node tests/mapzoom.cjs (MAPZOOM_SHOT=path)
async function browserChecks(browser, url, check, errors, shot) {
  const st = pg => pg.evaluate(() => { const L = window.__lumen, w = L.game.world, v = L.mapView.gesture.window(), b = document.querySelector('#mapview .mapreset');
    return { open: L.mapView.open, ...v, W: w.w, H: w.h, btn: !!b && !b.classList.contains('hidden') && b.getBoundingClientRect().width >= 44 ? b.getBoundingClientRect() : null }; });
  const inWorld = s => s.cx - s.cells / 2 >= -1e-6 && s.cy - s.cells / 2 >= -1e-6 && s.cx + s.cells / 2 <= s.W + 1e-6 && s.cy + s.cells / 2 <= s.H + 1e-6;
  { // phone, portrait, touch
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    pg.on('pageerror', e => errors.push('mapzoom phone: ' + e.message));
    await pg.goto(url); await pg.waitForTimeout(200);
    await require('./spire.cjs').pinnedNewWorld(pg); await pg.waitForTimeout(300);
    const cdp = await pg.context().newCDPSession(pg), wait = ms => pg.waitForTimeout(ms);
    const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
    await pg.evaluate(() => window.__lumen.mapView.show()); await wait(100);
    const m = await pg.evaluate(() => { const r = document.getElementById('bigmap').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; });
    const a = await st(pg);
    // a pinch out about the map's middle: 60 px apart → 120 px
    await touch('touchStart', [[m.x - 30, m.y], [m.x + 30, m.y]]); await wait(30);
    for (let i = 1; i <= 6; i++) { await touch('touchMove', [[m.x - 30 - 5 * i, m.y], [m.x + 30 + 5 * i, m.y]]); await wait(20); }
    await touch('touchEnd', []); await wait(150);
    const b = await st(pg);
    if (shot) await pg.screenshot({ path: shot });
    check('S-82 map (phone): a pinch out halves the window (160 → 80 cells) about its middle, keeps the map open and shows ⌖',
      a.cells === 160 && !a.btn && Math.abs(b.cells - 80) < 2 && b.open && !!b.btn && Math.hypot(b.cx - a.cx, b.cy - a.cy) < 2, JSON.stringify({ a, b }));
    // one finger drags 100 px right: the centre moves 100 px of map left (80 cells over the map's width)
    await touch('touchStart', [[m.x, m.y]]); await wait(30);
    for (let i = 1; i <= 5; i++) { await touch('touchMove', [[m.x + 20 * i, m.y]]); await wait(20); }
    await touch('touchEnd', []); await wait(150);
    const c = await st(pg), want = b.cx - 100 * b.cells / m.w;
    check('S-82 map (phone): one finger drags the centre (≈ 100 px of map) and closes nothing',
      c.open && Math.abs(c.cx - want) < 1.5 && Math.abs(c.cy - b.cy) < 0.5 && Math.abs(c.cells - b.cells) < 0.01, JSON.stringify({ c, want }));
    // drag far, many times, each way, at the closest zoom: the window stays inside the world
    await pg.evaluate(() => { const g = window.__lumen.mapView.gesture, v = g.view(); g.v = g.clamp({ ...v, cells: 10 }); });
    const edges = [];
    for (const [dx, dy] of [[1, 1], [-1, -1], [1, -1], [-1, 1]]) {
      for (let k = 0; k < 14; k++) {
        await touch('touchStart', [[m.x - dx * 120, m.y - dy * 120]]);
        for (let i = 1; i <= 4; i++) { await touch('touchMove', [[m.x - dx * 120 + dx * 60 * i, m.y - dy * 120 + dy * 60 * i]]); await wait(10); }
        await touch('touchEnd', []); await wait(30);
      }
      edges.push(await st(pg));
    }
    check('S-82 map (phone): the window never leaves the world (zoomed to the 32-cell floor, dragged to each corner: it stops at the edge)',
      edges.every(s => inWorld(s) && s.cells === 32 && s.open) && edges.every(s => Math.min(s.cx - 16, s.cy - 16, s.W - 16 - s.cx, s.H - 16 - s.cy) < 0.01), JSON.stringify(edges.map(s => [s.cx, s.cy, s.cells])));
    let e = await st(pg); // B-130: a drag that starts on ⌖ (Chromium then sends no click for the next tap there)
    const bx = e.btn.x + e.btn.width / 2, by = e.btn.y + e.btn.height / 2;
    await touch('touchStart', [[bx, by]]); for (let i = 1; i <= 4; i++) { await touch('touchMove', [[bx - 50 * i, by + 50 * i]]); await wait(10); }
    await touch('touchEnd', []); await wait(100); e = await st(pg);
    await pg.touchscreen.tap(e.btn.x + e.btn.width / 2, e.btn.y + e.btn.height / 2); await wait(150);
    const f = await st(pg);
    check('S-82 map (phone): ⌖ puts back the default view (160 cells on the core), hides itself, and its tap leaves the map open (B-130: also after a drag that began on it)',
      f.open && f.cells === 160 && Math.abs(f.cx - a.cx) < 0.01 && Math.abs(f.cy - a.cy) < 0.01 && !f.btn, JSON.stringify(f));
    await pg.evaluate(() => { const g = window.__lumen.mapView.gesture, v = g.view(); g.v = g.clamp({ x: v.x + 640, y: v.y, cells: 40 }); });
    await pg.touchscreen.tap(m.x, m.y + m.w / 2 + 20); await wait(150);
    const h = await st(pg);
    await pg.evaluate(() => window.__lumen.mapView.show()); await wait(100);
    const i = await st(pg);
    check('S-82 map (phone): a tap closes the map; reopening starts from the default view',
      !h.open && i.open && i.cells === 160 && Math.abs(i.cx - a.cx) < 0.01 && !i.btn, JSON.stringify({ h: h.open, i }));
    await pg.close();
  }
  { // desktop: wheel and mouse drag
    const pg = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    pg.on('pageerror', e => errors.push('mapzoom desktop: ' + e.message));
    await pg.goto(url); await pg.waitForTimeout(200);
    await require('./spire.cjs').pinnedNewWorld(pg); await pg.waitForTimeout(300);
    await pg.keyboard.press('KeyN'); await pg.waitForTimeout(150);
    const m = await pg.evaluate(() => { const r = document.getElementById('bigmap').getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width }; });
    const a = await st(pg), px = m.l + m.w * 0.3, py = m.t + m.w * 0.6;
    const under = s => ({ x: s.cx - s.cells / 2 + (px - m.l) / m.w * s.cells, y: s.cy - s.cells / 2 + (py - m.t) / m.w * s.cells });
    await pg.mouse.move(px, py); await pg.mouse.wheel(0, -100); await pg.waitForTimeout(100);
    const b = await st(pg), ua = under(a), ub = under(b);
    await pg.mouse.wheel(0, 100); await pg.waitForTimeout(50); await pg.mouse.wheel(0, 100); await pg.waitForTimeout(100);
    const c = await st(pg);
    check('S-82 map (desktop): a wheel notch up halves the window about the cursor (the cell under it stays); down twice stops at 160',
      Math.abs(b.cells - 80) < 0.01 && Math.hypot(ua.x - ub.x, ua.y - ub.y) < 0.5 && c.cells === 160 && b.open && c.open, JSON.stringify({ a, b, c, ua, ub }));
    for (let i = 0; i < 25; i++) await pg.mouse.wheel(0, -4);
    await pg.waitForTimeout(100);
    const t = await st(pg);
    check('B-131 map (desktop): 25 trackpad-sized wheel deltas (−4 px each, 100 in all) zoom like one notch (≈ 80 cells), not to the floor',
      t.open && t.cells > 70 && t.cells < 90, JSON.stringify(t));
    await pg.mouse.wheel(0, 100); await pg.mouse.wheel(0, -100); await pg.waitForTimeout(50);
    const d0 = await st(pg);
    await pg.mouse.move(m.l + m.w / 2, m.t + m.w / 2); await pg.mouse.down();
    await pg.mouse.move(m.l + m.w / 2, m.t + m.w / 2 - 120, { steps: 6 }); await pg.mouse.up(); await pg.waitForTimeout(100);
    const d = await st(pg);
    await pg.mouse.click(m.l + 20, m.t + 20); await pg.waitForTimeout(100);
    const e = await st(pg);
    check('S-82 map (desktop): a mouse drag pans (centre moves down the world) and closes nothing; a still click closes',
      d.open && d.cy - d0.cy > 10 && Math.abs(d.cx - d0.cx) < 0.5 && !e.open, JSON.stringify({ d0, d, e: e.open }));
    await pg.close();
  }
}

module.exports = { browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks: null, browserChecks, browser: true, shot: process.env.MAPZOOM_SHOT });

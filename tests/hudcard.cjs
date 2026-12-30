// S-83 (D-255) HUD card checks: the owner's pick (mockups D + E, Q-054). smoke.cjs calls browserChecks.
// Stub states (one synchronous evaluate, so no frame runs between): idle → quiet after HUD_QUIET_S; a bank rise wakes it
// with "+n", which clears when the run of changes ends; full cargo, Surge hull ≤ half, the Nexus ring and Always show
// pin it; the rings fill to the share. Live: a new world shows it, it fades by itself, a bank rise brings it back.
// Phone landscape: the card with five kinds, 4-digit counts, "+120" over each and the hull ring stays clear of ◎ ⟂ ◇ ♪ ≡ and the map.
// Usage: node tests/hudcard.cjs [--browser] (HUDCARD_SHOT=path for screenshots)
async function browserChecks(browser, url, check, errors, shot) {
  const { HUD_QUIET_S } = await import('../src/config.js');
  { // desktop: the rules, then the live loop
    const pg = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    pg.on('pageerror', e => errors.push('hudcard: ' + e.message));
    await pg.goto(url); await pg.waitForTimeout(200);
    await pg.evaluate(() => { try { localStorage.removeItem('lumencore.save.v1'); } catch {} });
    await pg.reload(); await pg.waitForTimeout(200);
    await require('./pinworld.cjs').newWorld(pg); await pg.waitForTimeout(300);
    const r = await pg.evaluate(Q => {
      const L = window.__lumen, c = L.hudCard, s = L.settings, el = id => document.getElementById(id);
      const stub = o => ({ bank: { shard: 100, prism: 10, lumen: 0, tide: 0, calx: 0, ...o.bank }, mode: o.mode || 'drift', player: { integrity: o.hp ?? 40 },
        stat: id => (id === 'cargo' ? 20 : 40), cargoTotal: () => o.cargo ?? 5, inNexus: () => !!o.nexus });
      const quiet = () => el('hud-card').classList.contains('quiet'), out = {};
      let t = 1e6;
      const run = (o, dt) => { const g = stub(o); c.update(g, t, ''); t += dt; c.update(g, t, ''); return quiet(); };
      c.update(stub({}), t, 'x'); // a fresh key
      out.idleEarly = run({}, Q - 0.5); out.idleLate = run({}, 1);
      out.wake = run({ bank: { shard: 106 } }, 0.1); out.plus = el('delta-shard').textContent;
      run({ bank: { shard: 109 } }, 0.1); out.plus2 = el('delta-shard').textContent; // the same run: +9
      out.after = run({ bank: { shard: 109 } }, Q + 1); out.plusGone = el('delta-shard').textContent;
      run({ bank: { shard: 115 } }, 0.1); run({ bank: { shard: 65 } }, 0.1); run({ bank: { shard: 69 } }, 0.1); // B-129: +6, spend 50, +4
      out.plusSpend = el('delta-shard').textContent; run({ bank: { shard: 69 } }, Q + 1);
      out.full = run({ cargo: 20 }, Q + 1); out.fullCls = el('cargo-fill').classList.contains('full');
      out.p = el('cargo-fill').style.getPropertyValue('--p');
      out.hullLow = run({ mode: 'surge', hp: 20 }, Q + 1); out.hullShown = !el('integrity-row').classList.contains('hidden');
      out.hullP = el('integrity-fill').style.getPropertyValue('--p'); out.hullText = el('integrity-text').textContent;
      out.hullOk = run({ mode: 'surge', hp: 21 }, Q + 1);
      out.nexus = run({ nexus: true }, Q + 1);
      s.hudAlways = true; out.always = run({}, Q + 1); s.hudAlways = false; out.alwaysOff = run({}, 0.01);
      out.drift = run({}, 0); out.driftHull = el('integrity-row').classList.contains('hidden');
      L.game.player.y = L.game.nexus.y + 400; c.reset(L.game, performance.now() / 1000);
      return out;
    }, HUD_QUIET_S);
    check('S-83 card: quiet only after HUD_QUIET_S idle; a bank rise wakes it with "+6" → "+9" in one run, cleared after; a spend mid-run keeps the gains (+6 −50 +4 → "+10", B-129)',
      !r.idleEarly && r.idleLate && !r.wake && r.plus === '+6' && r.plus2 === '+9' && r.after && r.plusGone === '' && r.plusSpend === '+10', JSON.stringify(r));
    check('S-83 card: full cargo (amber ring), Surge hull ≤ half, the Nexus ring and Always show pin it; hull ring Surge only, rings fill to the share',
      !r.full && r.fullCls && r.p === '100.0' && !r.hullLow && r.hullShown && r.hullP === '50.0' && r.hullText === '20' && r.hullOk && !r.nexus && !r.always && r.alwaysOff && r.driftHull, JSON.stringify(r));
    const a = await pg.evaluate(() => document.getElementById('hud-card').classList.contains('quiet'));
    await pg.waitForTimeout(HUD_QUIET_S * 1000 + 800);
    const b = await pg.evaluate(() => ({ q: document.getElementById('hud-card').classList.contains('quiet'), op: getComputedStyle(document.getElementById('hud-card')).opacity }));
    if (shot) await pg.screenshot({ path: shot.replace(/(\.png)?$/, '-quiet.png') });
    await pg.evaluate(() => { window.__lumen.game.bank.shard += 6; }); await pg.waitForTimeout(150);
    const c = await pg.evaluate(() => ({ q: document.getElementById('hud-card').classList.contains('quiet'), d: document.getElementById('delta-shard').textContent }));
    const saved = await pg.evaluate(() => { const L = window.__lumen; document.querySelector('#settings [data-setting="hudAlways"]').click();
      const v = JSON.parse(localStorage.getItem('lumencore.settings.v1')).hudAlways; document.querySelector('#settings [data-setting="hudAlways"]').click(); return v; });
    check('S-83 card live: a new world shows it, it fades by itself (opacity 0), a deposit brings it back with "+6"; Always show is saved',
      !a && b.q && b.op === '0' && !c.q && c.d === '+6' && saved === true, JSON.stringify({ a, b, c, saved }));
    await pg.close();
  }
  const fits = [];
  for (const [w, h] of [[568, 320], [844, 390], [390, 844]]) for (const large of [false, true]) {
    const pg = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    pg.on('pageerror', e => errors.push('hudcard phone: ' + e.message));
    await pg.goto(url); await pg.waitForTimeout(200);
    await pg.evaluate(() => { try { localStorage.removeItem('lumencore.save.v1'); } catch {} });
    await pg.reload(); await pg.waitForTimeout(200);
    await require('./pinworld.cjs').newWorld(pg, true); await pg.waitForTimeout(300);
    const r = await pg.evaluate(async large => {
      const L = window.__lumen, g = L.game; document.documentElement.classList.toggle('text-large', large);
      L.dev.setMode('surge'); g.demo = true; g.enemies = []; g.player.y = g.nexus.y + 400;
      g.research.scanner = true; g.research.wide = true; g.research.echo = true; g.nexusLevels.lens = 1; g.craft.beacon = 3;
      document.querySelectorAll('.bank > span').forEach(e => e.classList.remove('hidden'));
      for (let i = 0; i < 3; i++) await new Promise(r => requestAnimationFrame(r));
      Object.assign(g.bank, { shard: 2750, prism: 1470, lumen: 141, tide: 980, calx: 960 }); L.hudCard.reset(g, performance.now() / 1000);
      Object.assign(g.bank, { shard: 2870, prism: 1590, lumen: 261, tide: 1100, calx: 1080 }); // "+120" on every kind
      for (let i = 0; i < 3; i++) await new Promise(r => requestAnimationFrame(r));
      document.querySelectorAll('.bank > span').forEach(e => e.classList.remove('hidden'));
      const R = e => e.getBoundingClientRect(), card = R(document.getElementById('hud-card'));
      const hit = (p, q) => p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom;
      const ids = ['scan-btn', 'mode-btn', 'echo-btn', 'call-btn', 'beacon-btn', 'mute-btn', 'menu-btn', 'log-btn', 'minimap'];
      const boxes = ids.map(id => [id, R(document.getElementById(id))]).filter(([, b]) => b.width > 0);
      const d = [...document.querySelectorAll('.delta')].filter(e => e.offsetParent && e.textContent).length;
      return { under: boxes.filter(([, b]) => hit(card, b)).map(([id]) => id), d, hull: !document.getElementById('integrity-row').classList.contains('hidden'),
        on: card.right <= innerWidth && card.bottom <= innerHeight, w: Math.round(card.width), h: Math.round(card.height) };
    }, large);
    if (shot && !large) await pg.screenshot({ path: shot.replace(/(\.png)?$/, `-${w}x${h}.png`) });
    fits.push(r.under.length === 0 && r.d === 5 && r.hull && r.on ? '' : `${w}x${h}${large ? 'L' : ''} ${JSON.stringify(r)}`);
    await pg.close();
  }
  check('S-83 card on phones (568×320, 844×390, 390×844; Large on/off): five kinds, 4-digit counts, five "+120", the hull ring: clear of every button and the minimap',
    fits.every(f => !f), fits.filter(Boolean).join(' | '));
}

module.exports = { browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks: null, browserChecks, browser: true, shot: process.env.HUDCARD_SHOT });

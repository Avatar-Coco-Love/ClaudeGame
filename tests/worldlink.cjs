// S-110a the world link (M39, D-453): `?w=XXXX-XXXX` opens that world. Node: linkCode on none / good / lower case, no dash /
// a bad check character / other params kept apart; dropLink keeps every other param as written. Browser (320×568 touch,
// Large): an ended save + a link → the New Cycle card filled, Begin starts that seed / leaning (cells equal a direct new
// Game), the address has no `w`; a mid-cycle save → the title's waiting line (Forget ≥ 44 px), kept across a reload, the
// next New Cycle filled from it, Begin clears it; Forget clears it; a bad link → the note, nothing kept, gone on reload.
// Fails on v1.32.320 (no worldlink.js, no line, no card). smoke.cjs calls both. Usage: node tests/worldlink.cjs (WORLDLINK_SHOT=path.png)
const J = JSON.stringify;
const SAVE = 'lumencore.save.v1', SETTINGS = 'lumencore.settings.v1';

async function nodeChecks(check) {
  const { linkCode, dropLink, encode } = await import('../src/worldcode.js');
  const c = encode(555123, 'welling'), bare = c.replace('-', ''), badc = bare.slice(0, 7) + (bare[7] === '0' ? '1' : '0');
  const got = [linkCode(''), linkCode('?dev'), linkCode('?w=' + c), linkCode('?w=' + bare.toLowerCase()), linkCode('?dev&w=' + c + '&x=2'), linkCode('?w=' + badc), linkCode('?w='), linkCode(null)];
  check('S-110a linkCode: none → null; a good code, lower case / no dash, among other params → "XXXX-XXXX"; a bad check character or empty → "bad"',
    J(got) === J([null, null, c, c, c, 'bad', 'bad', null]), J({ got, c, badc }));
  const drops = [dropLink('?w=' + c), dropLink('?dev&w=' + c), dropLink('?w=x&dev&x=1'), dropLink(''), dropLink('?dev'), dropLink('?w')];
  const { shareText } = await import('../src/worldcode.js'), txt = shareText(c, { origin: 'https://a.example', pathname: '/ClaudeGame/' });
  check('S-110b shareText: "Lumen Core world <code> <origin + path>?w=<code>", and S-110a\'s linkCode reads the code back from that address',
    txt === `Lumen Core world ${c} https://a.example/ClaudeGame/?w=${c}` && linkCode(new URL(txt.split(' ').pop()).search) === c, J({ txt }));
  check('S-110a dropLink: `w` gone, every other param kept as written (`?dev` stays `?dev`)', J(drops) === J(['', '?dev', '?dev&x=1', '', '?dev', '']), J(drops));
}

async function browserChecks(browser, url, check, errors, shot) {
  const { encode } = await import('../src/worldcode.js'), code = encode(555123, 'welling');
  const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errors.push('worldlink: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  const put = (ended, cycle, link) => pg.evaluate(async ([ended, cycle, link, SAVE, SETTINGS]) => {
    dispatchEvent(new Event('pagehide')); if (window.__lumen && window.__lumen.game) window.__lumen.game.demo = true;
    const { Game } = await import('/src/game.js'), au = new Proxy({}, { get: () => () => {} });
    const s = new Game({ seed: 4242, mode: 'surge', audio: au }).toSave(); s.cycle = cycle; if (ended) { s.ended = true; s.endedAt = 300; }
    s.records = { best: 500, cycles: { 0: { time: 500, drift: 5, surge: 0, lean: null } } };
    localStorage.setItem(SAVE, JSON.stringify(s)); localStorage.setItem(SETTINGS, JSON.stringify({ largeText: true, tutorialAsked: true, linkCode: link || '' }));
  }, [ended, cycle, link, SAVE, SETTINGS]);
  const st = () => pg.evaluate(SETTINGS => {
    const line = document.getElementById('link-line'), f = document.getElementById('link-forget'), r = f.getBoundingClientRect();
    return { line: line.classList.contains('hidden') ? '' : line.querySelector('span').textContent, forget: !f.classList.contains('hidden'), fh: r.height, fr: r.right,
      kept: JSON.parse(localStorage.getItem(SETTINGS) || '{}').linkCode || '', card: !document.getElementById('lean').classList.contains('hidden'),
      field: !document.getElementById('lean-code').classList.contains('hidden'), val: document.getElementById('lean-code-in').value, search: location.search, sx: document.documentElement.scrollWidth };
  }, SETTINGS);
  const begin = async () => { await pg.tap('#lean-code-go'); await pg.waitForTimeout(600);
    return pg.evaluate(async () => { const L = window.__lumen.game, { Game } = await import('/src/game.js'), au = new Proxy({}, { get: () => () => {} }), d = new Game({ seed: 555123, mode: 'drift', audio: au, lean: 'welling' });
      return { seed: L.world.seed, lean: L.lean, cycle: L.cycle, mode: L.mode, same: L.world.cells.length === d.world.cells.length && L.world.cells.every((c, i) => c === d.world.cells[i]) }; }); };

  // An ended save + a link: the card opens filled; Begin starts that world.
  await put(true, 3); await pg.goto(url + '?x=1&w=' + code.replace('-', '').toLowerCase()); await pg.waitForTimeout(400);
  const ended = await st(), g = await begin(), after = await st();
  check('S-110a world link: an ended save + `?w=` opens New Cycle with the field filled; the address keeps `?x=1`, drops `w`; Begin starts that seed / Welling (cells equal a direct new Game), cycle 4, Surge kept, nothing left waiting',
    ended.card && ended.field && ended.val === code && ended.search === '?x=1' && g.seed === 555123 && g.lean === 'welling' && g.same && g.cycle === 4 && g.mode === 'surge' && !after.kept, J({ ended, g, after }));

  // Mid-cycle: the code waits on the title, kept across a reload; the next New Cycle is filled; Begin clears it.
  await put(false, 2); await pg.goto(url + '?w=' + code); await pg.waitForTimeout(400);
  const mid = await st();
  if (shot) await pg.screenshot({ path: shot });
  await pg.reload(); await pg.waitForTimeout(300);
  const again = await st();
  await put(false, 0, code); await pg.reload(); await pg.waitForTimeout(300);
  const first = await st();
  check('S-110a world link: mid-cycle `?w=` → no card; the title reads "World <code> waits: finish this world to begin it" with Forget (≥ 44 px, on screen), kept across a reload (address has no `w`); cycle 0 says "your first world"',
    !mid.card && mid.line === `World ${code} waits: finish this world to begin it` && mid.forget && mid.fh >= 44 && mid.fr <= 320 && mid.sx <= 320 && mid.kept === code && mid.search === ''
    && again.line === mid.line && again.kept === code && first.line === `World ${code} waits: finish your first world to begin it`, J({ mid, again, first }));
  await put(true, 2, code); await pg.reload(); await pg.waitForTimeout(300);
  const title = await st();
  await pg.tap('#new-cycle'); await pg.waitForTimeout(300);
  const card = await st(), g2 = await begin(), cleared = await st();
  check('S-110a world link: once the world has ended the line reads "New Cycle begins it"; New Cycle opens with the field filled; Begin starts it and clears the waiting code',
    title.line === `World ${code} waits: New Cycle begins it` && !title.card && card.card && card.field && card.val === code && g2.seed === 555123 && g2.same && !cleared.kept, J({ title, card, g2, cleared }));

  // Forget, and a bad link.
  await put(false, 2, code); await pg.reload(); await pg.waitForTimeout(300);
  await pg.tap('#link-forget'); await pg.waitForTimeout(200);
  const forgot = await st();
  await put(false, 2); await pg.goto(url + '?w=' + code.slice(0, 8) + (code[8] === '0' ? '1' : '0')); await pg.waitForTimeout(400);
  const bad = await st();
  await pg.reload(); await pg.waitForTimeout(300);
  const gone = await st();
  check('S-110a world link: Forget clears the line and the kept code; a bad link reads "That link\'s world code isn\'t valid" (no Forget, nothing kept, no `w`), gone on the next load',
    !forgot.line && !forgot.kept && bad.line === "That link's world code isn't valid" && !bad.forget && !bad.kept && !bad.card && bad.search === '' && !gone.line, J({ forgot, bad, gone }));
  await ctx.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.WORLDLINK_SHOT });

// D-228 (owner ask): the title's older-world note. smoke.cjs calls nodeChecks + browserChecks.
// Node: missingContent / worldNote read the saved size's profile (a 160 world lacks the Shoal & Kiln rings, the outer vaults
// and Overdrive; a 256 world lacks nothing; no save is no note). Browser: a 160 save shows the note under Continue, a 256
// save doesn't; at 320×568 with Large text the note fits (no overflow, no page scroll). Screenshot: env WORLDNOTE_SHOT.

async function nodeChecks(check) {
  const { missingContent, worldNote } = await import('../src/worldnote.js');
  const { WORLD_SIZE_NEW, WORLD_SIZE_OLD } = await import('../src/config.js');
  const old = missingContent(WORLD_SIZE_OLD), note = worldNote({ size: WORLD_SIZE_OLD });
  check('D-228: a 160 world is missing the Shoal & Kiln rings, 4 outer vaults and Overdrive; the note names them',
    old.length === 3 && /Shoal & Kiln/.test(note) && /outer vaults/.test(note) && /Overdrive/.test(note), note);
  check('D-228: a new-size world (and no save) gets no note', missingContent(WORLD_SIZE_NEW).length === 0
    && worldNote({ size: WORLD_SIZE_NEW }) === '' && worldNote(null) === '');
}

async function browserChecks(browser, url, check, errors, shot) {
  const pg = await browser.newPage({ viewport: { width: 320, height: 568 } });
  pg.on('pageerror', e => errors.push('worldnote: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(150);
  const put = size => pg.evaluate(async ([size, large]) => {
    const { Game } = await import('/src/game.js');
    const g = new Game({ seed: 77, mode: 'drift', size, audio: new Proxy({}, { get: () => () => {} }) });
    localStorage.setItem('lumencore.save.v1', JSON.stringify(g.toSave()));
    const s = JSON.parse(localStorage.getItem('lumencore.settings.v1') || '{}'); s.largeText = large;
    localStorage.setItem('lumencore.settings.v1', JSON.stringify(s));
  }, [size, true]);
  const look = async () => { await pg.reload(); await pg.waitForTimeout(250); return pg.evaluate(() => {
    const n = document.getElementById('world-note'), c = document.getElementById('continue'), r = n.getBoundingClientRect();
    return { shown: !n.classList.contains('hidden') && r.height > 0, text: n.textContent, large: document.documentElement.classList.contains('text-large'),
      fits: n.scrollWidth <= n.clientWidth + 1 && r.left >= 0 && r.right <= innerWidth, pageX: document.documentElement.scrollWidth <= innerWidth,
      below: r.top >= c.getBoundingClientRect().bottom - 1, cont: !c.classList.contains('hidden'), w: Math.round(r.width), h: Math.round(r.height) };
  }); };
  await put(160); const a = await look();
  if (shot) await pg.screenshot({ path: shot });
  check('D-228: a 160 save shows the older-world note under Continue, naming the Shoal & Kiln rings',
    a.shown && a.cont && a.below && /Shoal & Kiln/.test(a.text), JSON.stringify(a));
  check('D-228: at 320×568 with Large text the note fits (no overflow, no sideways page scroll)', a.large && a.fits && a.pageX, `${a.w}×${a.h} px`);
  await put(256); const b = await look();
  check('D-228: a 256 save shows no note (Continue still there)', !b.shown && b.cont && b.text === '', JSON.stringify(b));
  await pg.evaluate(() => { try { localStorage.removeItem('lumencore.save.v1'); localStorage.removeItem('lumencore.settings.v1'); } catch {} });
  await pg.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks }); // audit 330 (D-403): alone, it runs what smoke runs

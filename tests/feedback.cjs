// S-96b Feedback checks (D-325 / D-335; feedback.js, feedbackui.js, errlog.js). smoke.cjs calls nodeChecks + browserChecks.
// Node: issueUrl has the label, kind, VERSION; stays ≤ 7000 with 2000 chars + 10 long errors and keeps the text whole;
// details off → no seed / UA. Browser: an error lands in the log; send dim until a kind; Bug fields only for Bug; the
// draft survives a reload; Guide card opens it; Esc closes it only; 320×568 + a 320×300 keyboard view fit; long sheets
// (history, feedback) scrolled to the bottom keep ✕ in view and it closes; About buttons ≥ 44 px on touch, inside the
// sheet. FEEDBACK_SHOT=file writes a 320×568 screenshot.
const { devices } = require('playwright');

async function nodeChecks(check) {
  const { issueUrl, issueBody, detailLines } = await import('../src/feedback.js');
  const { VERSION } = await import('../src/config.js');
  const text = 'word '.repeat(400).slice(0, 2000);
  const d = { lines: detailLines({ world: { size: 256, seed: 4242 }, ring: 'Hearth', mode: 'drift', sessionMin: 3, deaths: 1, playMin: 40,
    graphics: 'auto', level: 0, vw: 320, vh: 568, dpr: 2, touch: true, ua: 'TestAgent/1.0 ' + 'x'.repeat(200), frameMs: 16.7 }),
    errors: Array.from({ length: 10 }, (_, i) => `Error ${i} ` + 'e'.repeat(290)) };
  const f = { kind: 'Bug', text, expect: 'no crash', again: 'Always', feel: 3 };
  const u = issueUrl(f, d), q = new URL(u).searchParams, body = q.get('body');
  check('S-96b issueUrl: label feedback, "[Bug]" title, VERSION in the body, ≤ 7000 chars, the 2000-char text whole',
    q.get('labels') === 'feedback' && /^\[Bug\] word/.test(q.get('title')) && body.includes(VERSION) && u.length <= 7000 && body.includes(text),
    JSON.stringify({ len: u.length, title: q.get('title') }));
  check('S-96b issueUrl trims errors before details (seed kept, some errors dropped)', body.includes('seed 4242') && (body.match(/Error \d/g) || []).length < 10);
  const small = new URL(issueUrl({ kind: 'Idea', text: 'more caves' }, d)).searchParams.get('body');
  check('S-96b a short message keeps every detail and all 10 errors', small.includes('Browser: TestAgent') && (small.match(/Error \d/g) || []).length === 10);
  const off = new URL(issueUrl({ kind: 'Idea', text: 'hi' }, null)).searchParams.get('body');
  check('S-96b details off: no seed, no user agent, still the version', !/seed|TestAgent|Browser:/.test(off) && off.includes(VERSION), off);
  check('S-96b Bug-only fields stay out of other kinds', !issueBody({ kind: 'Idea', text: 'x', expect: 'y', again: 'Once' }, null).includes('expect'));
}

const st = pg => pg.evaluate(() => {
  const $ = id => document.getElementById(id);
  return { open: !$('feedback').classList.contains('hidden'), sendOff: $('fb-send').disabled, bug: !$('fb-bug').classList.contains('hidden'),
    text: $('fb-text').value, count: $('fb-count').textContent, status: $('fb-status').textContent, focus: document.activeElement && document.activeElement.id,
    settings: !$('settings').classList.contains('hidden'), guide: !$('guide').classList.contains('hidden') };
});

async function browserChecks(browser, url, check, errors, shot) {
  const pg = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  pg.on('pageerror', e => errors.push('feedback: ' + e.message));
  await pg.goto(url); await pg.waitForTimeout(200);
  await pg.evaluate(() => { try { localStorage.clear(); } catch {} });
  await pg.reload(); await pg.waitForTimeout(200);
  const log = await pg.evaluate(async () => {
    dispatchEvent(new ErrorEvent('error', { message: 'Boom test', filename: 'http://x/src/thing.js?v=1', lineno: 42 }));
    return (await import('./src/errlog.js')).errors();
  });
  check('S-96b a script error lands in the log as message + file:line', log.some(l => l === 'Boom test (thing.js:42)'), JSON.stringify(log));
  await pg.click('#settings-btn'); await pg.waitForTimeout(100);
  await pg.click('#feedback-open'); await pg.waitForTimeout(100);
  const a = await st(pg);
  check('S-96b About → Feedback opens; send dim until a kind is picked; focus on ✕', a.open && a.sendOff && !a.bug && a.focus === 'feedback-close', JSON.stringify(a));
  await pg.click('#fb-kinds button:nth-child(2)'); // Idea
  const b = await st(pg);
  await pg.click('#fb-kinds button:nth-child(1)'); // Bug
  const c = await st(pg);
  check('S-96b a kind lights send; the Bug fields show only for Bug', !b.sendOff && !b.bug && c.bug, JSON.stringify({ b, c }));
  await pg.fill('#fb-text', 'The core got stuck'); await pg.fill('#fb-expect', 'to slide');
  await pg.click('#fb-show');
  const shown = await pg.evaluate(() => document.getElementById('fb-detail-text').textContent);
  check('S-96b Show expands the exact details (version, world, Boom test error)', /Version: /.test(shown) && /World: /.test(shown) && shown.includes('Boom test'), shown.slice(0, 200));
  await pg.reload(); await pg.waitForTimeout(200);
  await pg.click('#settings-btn'); await pg.waitForTimeout(100); await pg.click('#feedback-open'); await pg.waitForTimeout(100);
  const d = await st(pg);
  check('S-96b the draft survives a reload (kind, text, live count)', d.text === 'The core got stuck' && d.bug && !d.sendOff && d.count === '18 / 2000', JSON.stringify(d));
  await pg.evaluate(() => { window.open = u => { window.__fbUrl = u; return null; }; });
  await pg.click('#fb-send'); await pg.waitForTimeout(100);
  const e = await st(pg), sent = await pg.evaluate(() => ({ u: window.__fbUrl || '', draft: localStorage.getItem('lumencore.feedbackDraft') }));
  check('S-96b Open GitHub issue: the prefilled issue URL, thanks line, draft cleared, send dim again',
    /^https:\/\/github\.com\/avatar-coco-love\/ClaudeGame\/issues\/new\?labels=feedback&title=%5BBug%5D/.test(sent.u) && sent.u.includes('to%20slide')
      && /^Thanks/.test(e.status) && sent.draft === null && e.sendOff && e.text === '', JSON.stringify({ e, u: sent.u.slice(0, 120) }));
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(100);
  const f = await st(pg);
  check('S-96b Esc closes Feedback only (Settings stays), focus back on its button', !f.open && f.settings && f.focus === 'feedback-open', JSON.stringify(f));
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(100);
  await pg.click('#guide-btn'); await pg.waitForTimeout(100);
  await pg.click('#guide [data-open="feedback"]'); await pg.waitForTimeout(100);
  const g = await st(pg);
  check('S-96b the Guide card "Feedback" opens the form over the Guide', g.open && g.guide, JSON.stringify(g));
  await pg.click('#feedback-close'); await pg.waitForTimeout(100);
  check('S-96b ✕ closes it and the Guide stays', await pg.evaluate(() => document.getElementById('feedback').classList.contains('hidden') && !document.getElementById('guide').classList.contains('hidden')));
  await pg.close();

  // Phones: 320×568 touch, then the 320×300 keyboard-sized view.
  const { userAgent, isMobile, hasTouch } = devices['iPhone SE'];
  const ctx = await browser.newContext({ isMobile, hasTouch, userAgent, deviceScaleFactor: 2, viewport: { width: 320, height: 568 } });
  const tp = await ctx.newPage();
  tp.on('pageerror', e => errors.push('feedback touch: ' + e.message));
  await tp.goto(url); await tp.waitForTimeout(300);
  await tp.tap('#settings-btn'); await tp.waitForTimeout(150);
  const about = await tp.evaluate(() => {
    const sh = document.querySelector('#settings .sheet'), r = sh.getBoundingClientRect();
    return [...document.querySelectorAll('.about-btns > *')].map(b => { b.scrollIntoView({ block: 'nearest' }); const q = b.getBoundingClientRect();
      return { id: b.id, h: Math.round(q.height), inside: q.left >= r.left && q.right <= r.right && q.top >= r.top - .5 && q.bottom <= r.bottom + .5 }; });
  });
  check('S-96b About at 320×568 touch: all three (+ Privacy, S-96c) ≥ 44 px and inside the sheet', about.length === 3 && about.every(b => b.h >= 44 && b.inside), JSON.stringify(about));
  // History, scrolled to the bottom: ✕ in view and it closes (D-335).
  await tp.tap('#history-open'); await tp.waitForSelector('#history .h-entry', { timeout: 3000 }).catch(() => {});
  const h = await tp.evaluate(() => { const s = document.querySelector('#history .sheet'); s.scrollTop = s.scrollHeight; return new Promise(r => requestAnimationFrame(() => {
    const x = document.getElementById('history-close').getBoundingClientRect(), b = s.getBoundingClientRect();
    r({ scrolled: s.scrollTop, x: Math.round(x.top), top: Math.round(b.top), inView: x.top >= b.top - .5 && x.bottom <= b.bottom && x.top >= 0, hit: document.elementFromPoint(x.left + x.width / 2, x.top + x.height / 2) === document.getElementById('history-close') }); })); });
  check('S-96b Version history scrolled to the bottom: ✕ stays in view, on top', h.scrolled > 500 && h.inView && h.hit, JSON.stringify(h));
  await tp.tap('#history-close'); await tp.waitForTimeout(100);
  check('S-96b … and that ✕ closes it', await tp.evaluate(() => document.getElementById('history').classList.contains('hidden')));
  await tp.tap('#feedback-open'); await tp.waitForTimeout(100);
  await tp.tap('#fb-kinds button:nth-child(1)'); await tp.tap('#fb-show'); await tp.waitForTimeout(100);
  const fit = async () => tp.evaluate(() => {
    const s = document.querySelector('#feedback .sheet'), r = s.getBoundingClientRect(); s.scrollTop = s.scrollHeight;
    const x = document.getElementById('feedback-close').getBoundingClientRect();
    const small = [...s.querySelectorAll('button')].filter(b => b.getClientRects().length && b.id !== 'feedback-close' && b.getBoundingClientRect().height < 44).map(b => b.textContent);
    return { over: s.scrollWidth > s.clientWidth + 1, bottom: Math.round(r.bottom), vh: innerHeight, closeIn: x.top >= r.top - .5 && x.top >= 0, closeW: Math.round(x.width), small };
  });
  const p = await fit();
  check('S-96b Feedback at 320×568 touch: no sideways overflow, buttons ≥ 44 px, ✕ in view scrolled down', !p.over && p.bottom <= p.vh && p.closeIn && p.closeW >= 44 && !p.small.length, JSON.stringify(p));
  await tp.evaluate(() => { document.querySelector('#feedback .sheet').scrollTop = 0; });
  if (shot) await tp.screenshot({ path: shot });
  await tp.setViewportSize({ width: 320, height: 300 }); await tp.waitForTimeout(150);
  await tp.focus('#fb-text');
  const k = await fit();
  check('S-96b Feedback at 320×300 (keyboard up): fits, ✕ in view', !k.over && k.bottom <= k.vh && k.closeIn, JSON.stringify(k));
  await ctx.close();
}

module.exports = { nodeChecks, browserChecks };
if (require.main === module) require('./serve.cjs').runStandalone({ nodeChecks, browserChecks, shot: process.env.FEEDBACK_SHOT });

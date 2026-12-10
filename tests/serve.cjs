// One static server + standalone runner for every test file (session 101; was pasted into 11 files, audit 99).
// createServer(): serves the repo (404 outside it). serve(): listens on a free port → { url, close }.
// runStandalone({ nodeChecks, browserChecks, browser, shot, args, pageErrors }): what `node tests/<x>.cjs` does alone:
// node checks, then (if `browser`) Chromium + browserChecks(browser, url, check, errors, ...(args || [shot])), exit 0/1.
// tests/docs.cjs fails if any other tests/*.cjs calls http.createServer, so the copies don't grow back, and (audit 330,
// D-403) if a test file with browserChecks has no runStandalone (alone, it must run what smoke runs).
// plantSaveAndReload(page, edit, old): plant a save and reload (smoke.cjs and the files that take it).
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.md': 'text/markdown; charset=utf-8' };

function createServer(root = ROOT) {
  return http.createServer((req, res) => {
    let p;
    try { p = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html')); } catch { p = ''; }
    if (!p || !p.startsWith(root) || !fs.existsSync(p) || !fs.statSync(p).isFile()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' });
    fs.createReadStream(p).pipe(res);
  });
}

async function serve(root = ROOT) {
  const server = createServer(root);
  await new Promise(r => server.listen(0, r));
  return { server, url: `http://localhost:${server.address().port}/`, close: () => new Promise(r => server.close(r)) };
}

/** Same PASS/FAIL line format as smoke.cjs. Returns { check, failed() }. */
function reporter() {
  let failed = 0;
  const check = (name, ok, detail = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`); };
  return { check, failed: () => failed };
}

async function runStandalone({ nodeChecks, browserChecks, browser = true, shot, args, pageErrors = true } = {}) {
  const { check, failed } = reporter();
  try {
    if (nodeChecks) await nodeChecks(check);
    if (browser && browserChecks) {
      const { chromium } = require('playwright');
      const srv = await serve(), b = await chromium.launch(), errors = [];
      try { await browserChecks(b, srv.url, check, errors, ...(args || [shot])); }
      finally { await b.close(); await srv.close(); }
      if (pageErrors) check('no page errors', errors.length === 0, errors.join(' | '));
    }
  } catch (e) { check('standalone run finished', false, e.stack || e.message); }
  process.exit(failed() ? 1 : 0);
}

// Plant a save, then reload. Always use this: a plain reload fires `pagehide`, which saves the running game over the
// planted one (bit sessions 4 and 5). `edit(save)` runs in the page and returns the save to store (null = current save).
/** `old`: the edit writes a pre-S-45 format, and every such save is a 160 world (S-46b2): the live (256) game's progress
 *  is moved onto a 160 world of the same seed before edit() sees it. */
async function plantSaveAndReload(page, edit, old = false) {
  await page.evaluate(async ([src, old]) => {
    dispatchEvent(new Event('pagehide')); // flush the live game first so edit() sees current state
    window.__lumen.game.demo = true;      // ...then stop it from saving again during the reload
    const k = 'lumencore.save.v1';
    let cur = JSON.parse(localStorage.getItem(k));
    if (old) {
      const { Game } = await import('/src/game.js'), au = new Proxy({}, { get: () => () => {} });
      const small = new Game({ seed: cur.seed, mode: cur.mode, size: 160, audio: au }).toSave();
      cur = { ...small, bank: cur.bank, upgrades: cur.upgrades, nexus: cur.nexus, stats: cur.stats, mode: cur.mode };
    }
    localStorage.setItem(k, JSON.stringify((0, eval)(src)(cur)));
  }, [edit.toString(), old]);
  await page.reload(); await page.waitForTimeout(400);
}

module.exports = { ROOT, TYPES, createServer, serve, reporter, runStandalone, plantSaveAndReload };

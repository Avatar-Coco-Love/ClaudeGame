// Audit 129: the bot gates (tools/*.mjs) run as child processes. run(tool, args) starts one at most once per arg list and
// returns a promise of its stdout (rejects on a non-zero exit, as execFileSync threw). smoke.cjs calls prestart() first,
// so the gates run on spare cores beside the rest of the smoke (they were ~130 s of its node phase, back to back);
// a test file run alone just starts its own. The bots are seeded sims: running beside other work changes no result.
// D-455 (owner ask): a gate that passed is cached in tests/gatecache/<key>.txt (committed, so the next session reuses it).
// The key hashes the tool, its args, the Node version and every source file the tool imports (config-2.js: the values read from it; static + dynamic, followed
// through tools/ and src/; a tool that spawns children keys on every tool's closure). Same key = same seeded sim = same
// output, so the ~50 CPU-minutes of gates rerun only when a file they read changes. A failing gate is never cached.
// GATES=fresh ignores the cache (still writes it). prune() keeps exactly the current SMOKE keys.
const { execFile, execFileSync } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const CACHE = path.join(__dirname, 'gatecache');
const started = new Map(), keys = new Map(), stats = { cached: 0, ran: 0 };

const sha = s => crypto.createHash('sha256').update(s).digest('hex');
/** Every repo file `file` reads through relative imports (static `from '...'` and dynamic `import('...')`), itself included. */
function closure(file, seen = new Set()) {
  if (seen.has(file)) return seen;
  seen.add(file);
  const src = fs.readFileSync(file, 'utf8');
  for (const m of src.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+)['"](\.{1,2}\/[^'"]+)['"]/gm)) closure(path.resolve(path.dirname(file), m[1]), seen);
  if (/child_process/.test(src)) // a tool that runs other tools: every tool (and what it imports) counts
    for (const f of fs.readdirSync(path.join(ROOT, 'tools')).filter(f => /\.m?js$/.test(f))) closure(path.join(ROOT, 'tools', f), seen);
  return seen;
}
/** Audit 414: the names a list of sources imports from config-2.js, or null when one takes it whole (`* as`, dynamic). */
function namesRead(srcs) {
  const names = new Set();
  for (const src of srcs) {
    const any = [...src.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+)['"][^'"]*\/config-2\.js['"]/gm)].length, named = [...src.matchAll(/\b(?:import|export)\s*\{([^}]*)\}\s*from\s*['"][^'"]*\/config-2\.js['"]/g)];
    if (any !== named.length) return null;
    for (const m of named) for (const n of m[1].split(',')) if (n.trim()) names.add(n.trim().split(/\s+as\s+/)[0]);
  }
  return [...names].sort();
}
/** Every config-2.js export as text: { name: value }, or null for the lot if one is a function (its text wouldn't show what it reads). */
const values = new Map();
function configValues(src) {
  if (!values.has(src)) values.set(src, JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `const m = await import('data:text/javascript;base64,${Buffer.from(src).toString('base64')}'), { inspect } = await import('util');
    const all = Object.entries(m), bad = v => typeof v === 'function' || (v && typeof v === 'object' && Object.values(v).some(bad));
    console.log(JSON.stringify(all.some(([, v]) => bad(v)) ? null : Object.fromEntries(all.map(([k, v]) => [k, inspect(v, { depth: Infinity, maxArrayLength: Infinity, maxStringLength: Infinity, breakLength: Infinity })]))));`], { encoding: 'utf8' })));
  return values.get(src);
}
/** config-2.js as one gate's key sees it (debt of audits 404 / 409): only the values its files read, so a new number elsewhere reruns nothing. */
function configPart(src, srcs) { const names = namesRead(srcs), v = names && configValues(src); return v ? names.map(n => n + '=' + v[n]).join('\n') : src; }
/** File bytes as the key sees them: config.js's VERSION line (bumped every PR, read only by UI files, checked below) left out. */
const bytes = (rel, buf) => (rel === 'src/config.js' ? buf.toString('utf8').replace(/^export const VERSION = .*$/m, '') : buf);
/** The cache key of one gate: tool + args + Node version + the path and bytes of every file in its closure. */
function key(tool, args = [], cfg2 = null) { // cfg2: another config-2.js text (checks only)
  const files = [...closure(path.join(ROOT, 'tools', tool))].sort(), srcs = files.map(f => fs.readFileSync(f)), text = srcs.map(String);
  const part = (rel, buf) => (rel === 'src/config-2.js' ? configPart(cfg2 || String(buf), text) : bytes(rel, buf));
  return sha([tool, ...args, process.version, ...files.map((f, k) => path.relative(ROOT, f) + '\0' + sha(part(path.relative(ROOT, f), srcs[k])))].join('\n')).slice(0, 24);
}

function run(tool, args = []) {
  const id = [tool, ...args].join(' ');
  if (!started.has(id)) {
    const k = key(tool, args), file = path.join(CACHE, k + '.txt');
    keys.set(id, k);
    if (process.env.GATES !== 'fresh' && fs.existsSync(file)) { stats.cached++; started.set(id, Promise.resolve(fs.readFileSync(file, 'utf8'))); }
    else started.set(id, new Promise((resolve, reject) => {
      stats.ran++;
      execFile(process.execPath, [path.join(ROOT, 'tools', tool), ...args], { encoding: 'utf8', maxBuffer: 1 << 24 }, (err, stdout) => {
        if (err) return reject(err);
        try { fs.mkdirSync(CACHE, { recursive: true }); fs.writeFileSync(file, stdout); } catch { /* a read-only checkout still passes */ }
        resolve(stdout);
      });
    }));
  }
  return started.get(id);
}
// Every gate a smoke test awaits (same tool + args as the test, or it simply runs twice). Unawaited rejections are held.
const SMOKE = [['pacerun.mjs'], ['arcrun.mjs'], ['thiefrun.mjs', '--threads=2'], ['defendrun.mjs', '--threads=2'], ['eventrun.mjs'], ['eventrun.mjs', '--call'], ['biomefoe.mjs', '--biome=kiln', '--seeds=32'], ['biomefoe.mjs', '--biome=shoal', '--seeds=8'], ['biomefoe.mjs', '--biome=kiln', '--wards=2'], ['bossrun.mjs'], ['bossrun.mjs', '--boss=gyre'], ['bossrun.mjs', '--boss=triad', '--seeds=32'], ['bossrun.mjs', '--boss=anti', '--seeds=64'], ['echobot.mjs', '--orders'], ['huntrun.mjs', '--rings=deep', '--no-echo', '--seeds=32'], ['huntrun.mjs', '--rings=deep', '--no-echo', '--seeds=16'], ['huntrun.mjs', '--no-echo', '--seeds=32'], ['huntrun.mjs', '--no-echo', '--decoy', '--feint', '--seeds=16'], ['huntrun.mjs', '--no-echo', '--decoy', '--seeds=96', '--threads=4'], ['huntrun.mjs', '--rings=deep', '--no-echo', '--weave', '--why', '--seeds=1', '--minutes=2'], ['huntrun.mjs', '--rings=deep', '--mode=drift', '--no-echo', '--seed=2', '--minutes=1'], ['huntrun.mjs', '--rings=deep', '--no-echo', '--seed=9'], ['featrun.mjs'], ['gelrun.mjs'], ['geoderun.mjs', '--powered'], ['homerun.mjs'], ['workrun.mjs'], ['wanderrun.mjs'], ['chordrun.mjs'], ['seeprun.mjs'], ['bolidrun.mjs'], ['temperrun.mjs'], ['knotrun.mjs'], ['knotrun.mjs', '--plan=d2'], ['seamrun.mjs'], ['tutorialrun.mjs'], ['leanrun.mjs', '--no-time'], ['hallrun.mjs']];
/** Audit 264 (B-143, D-320): settles once every gate started so far has exited (at once when none was started), so a
 *  timed budget measures the game, not the smoke's own bot processes on the same cores. */
const idle = () => Promise.allSettled([...started.values()]);
function prestart() { for (const [t, ...a] of SMOKE) run(t, a).catch(() => {}); }
/** After a full smoke: delete cache files that are no SMOKE gate's current key (old code, renamed args). Returns the count. */
async function prune() {
  await idle();
  const live = new Set(SMOKE.map(([t, ...a]) => keys.get([t, ...a].join(' ')) || key(t, a)));
  let n = 0;
  for (const f of fs.existsSync(CACHE) ? fs.readdirSync(CACHE) : []) if (!live.has(f.replace(/\.txt$/, ''))) { fs.unlinkSync(path.join(CACHE, f)); n++; }
  return n;
}

/** Smoke check: every run(...) in a test file is in SMOKE (else prestart misses it and it runs back to back again), and no
 *  test file still runs a tool with execFileSync. */
function nodeChecks(check) {
  const fs = require('fs'), dir = __dirname, calls = [], sync = [];
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.cjs') && f !== 'gates.cjs')) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8');
    for (const m of src.matchAll(/gates\.cjs'\)\.run\('([^']+)'(?:, \[([^\]]*)\])?\)/g))
      calls.push([m[1], ...(m[2] ? m[2].split(',').map(a => a.trim().replace(/^'|'$/g, '')) : [])].join(' '));
    if (/execFileSync\([^\n]*tools\//.test(src)) sync.push(f);
  }
  // Audit 430 (D-521): D-518's rule (read a miss or a pass on two more sets of seeds) needs a tool that can: --from=N shifts every seed loop.
  const FROM = ['bossrun', 'wanderrun', 'temperrun', 'biomefoe', 'pacerun', 'arcrun', 'defendrun'], fixed = FROM.filter(t => { const s = fs.readFileSync(path.join(ROOT, 'tools', t + '.mjs'), 'utf8'); return !/arg\('from', 1\)/.test(s) || /let [ks] = 1; [ks] <= (seeds|SEEDS|far)\b/.test(s); });
  check('audit 430: the noisy gates take --from=N, and no seed loop in them still starts at 1', !fixed.length, fixed.join(', '));
  const known = new Set(SMOKE.map(a => a.join(' '))), missing = calls.filter(c => !known.has(c));
  check('audit 129: every bot gate a test awaits is prestarted by smoke.cjs (gates.cjs SMOKE), none runs with execFileSync',
    calls.length >= SMOKE.length && !missing.length && !sync.length, `calls ${calls.length}, missing ${missing.join('; ') || '—'}, sync ${sync.join(', ') || '—'}`);
}

/** D-455 smoke checks: the cache key follows imports and args, and a cheap gate rerun fresh matches its cached stdout. */
async function cacheChecks(check) {
  const rel = t => [...closure(path.join(ROOT, 'tools', t))].map(f => path.relative(ROOT, f)), sb = rel('surgebot.mjs'), lr = rel('leanrun.mjs');
  const allTools = fs.readdirSync(path.join(ROOT, 'tools')).filter(f => /\.m?js$/.test(f)).every(f => lr.includes('tools/' + f));
  check('D-455 gate cache key: imports followed (surgebot reads src/game.js + config.js, not hud.js; huntrun reaches antibot through surgebot); a tool that spawns keys on all tools/',
    sb.includes('src/game.js') && sb.includes('src/config.js') && rel('huntrun.mjs').includes('tools/antibot.mjs') /* only via surgebot: transitive */ && !sb.includes('src/hud.js') && allTools,
    `surgebot ${sb.length} files, leanrun ${lr.length}`);
  const reads = [...new Set(SMOKE.flatMap(([t]) => rel(t)))].filter(f => f !== 'src/config.js' && /import\s*\{[^}]*\bVERSION\b/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
  const cfg = fs.readFileSync(path.join(ROOT, 'src/config.js'), 'utf8'), bumped = Buffer.from(cfg.replace(/VERSION = '[^']*'/, "VERSION = '9.9.9'"));
  check('D-455 a VERSION bump keeps the gate cache: no gate reads VERSION outside config.js, and the key ignores that line',
    !reads.length && bumped.toString() !== cfg && bytes('src/config.js', bumped) === bytes('src/config.js', Buffer.from(cfg)), reads.join(', '));
  check('D-455 gate cache key: stable, and differs by args', key('bossrun.mjs') === key('bossrun.mjs') && key('bossrun.mjs') !== key('bossrun.mjs', ['--boss=gyre']));
  { const c2 = fs.readFileSync(path.join(ROOT, 'src/config-2.js'), 'utf8'), was = SMOKE.map(([t, ...a]) => key(t, a)), diff = src => SMOKE.filter(([t, ...a], k) => key(t, a, src) !== was[k]).length;
    const add = diff(c2 + '\n// a note\nexport const NEW_NUMBER = 7;\n'), read = diff(c2.replace(/\bPOWER_R = 4\b/, 'POWER_R = 5')), fn = configPart(c2 + '\nexport const f = () => POWER_R;\n', []).includes('() =>');
    const whole = [namesRead(["import * as C from '../src/config-2.js';"]), namesRead(["const { A } = await import('../src/config-2.js');"])], names = namesRead(["import { A, B as C } from './config-2.js';\nexport { D } from './config-2.js';"]);
    check('audit 414 gate cache key: a number or note added to config-2.js that no gate reads keeps every key; a changed one that all read changes them all; a file read whole or a function counts whole',
      add === 0 && read === SMOKE.length && fn && whole.every(n => n === null) && names.join() === 'A,B,D', JSON.stringify({ add, read, of: SMOKE.length, fn, whole, names })); }
  const t = ['featrun.mjs'], cached = await run(...[t[0], []]).catch(e => 'ERR ' + e.message);
  const fresh = await new Promise(r => execFile(process.execPath, [path.join(ROOT, 'tools', t[0])], { encoding: 'utf8' }, (e, out) => r(e ? 'ERR ' + e.message : out)));
  check('D-455 a gate rerun fresh prints exactly its cached output (the sims are deterministic)', cached === fresh && !/^ERR/.test(fresh), `${cached.length} vs ${fresh.length} chars`);
  const bad = (fs.existsSync(CACHE) ? fs.readdirSync(CACHE) : []).filter(f => !/^[0-9a-f]{24}\.txt$/.test(f));
  check('D-455 tests/gatecache holds only <24-hex key>.txt files', !bad.length, bad.join(', '));
}

module.exports = { run, cacheChecks, prestart, idle, prune, key, closure, stats, SMOKE, nodeChecks, CACHE };

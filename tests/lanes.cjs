// Audit 419 (D-506, D-508): the smoke's browser files in LANES lanes, each with its own Chromium (own contexts, storage and service
// workers), all in this process, on the one server. A lane takes the next file as soon as it is free. ALONE: files that measure real time
// (a frame's cost, a toast's seconds) run one by one after the lanes are empty, in smoke's order. LANES=1: every file one by one, as before.
// A file that throws is a FAIL of its own and the rest still run; nothing is ever run twice.
const fs = require('fs'), path = require('path');
const LANES = Math.max(1, Number(process.env.LANES) || 2);
const ALONE = ['drawcost', 'quality', 'bigworld', 'facets', 'road', 'power', 'spire', 'hud', 'hud.toastChecks', 'haptics'];

/** jobs: [[name, async browser => …]]. `launch()` opens a lane's browser; the first lane and the files alone use `browser`. */
async function runLanes(jobs, { browser, launch, check, time = (name, fn) => fn(), lanes = LANES, alone = ALONE }) {
  const names = jobs.map(j => j[0]), done = [], bad = [], apart = lanes > 1 ? alone : [], queue = jobs.filter(j => !apart.includes(j[0]));
  const one = async ([name, fn], b) => { try { await time(name, () => fn(b)); } catch (e) { bad.push(name); check(`${name} browser checks finished`, false, e.message); } done.push(name); };
  const lane = async b => { while (queue.length) await one(queue.shift(), b); };
  await Promise.all(Array.from({ length: lanes }, async (_, k) => {
    if (!k) return lane(browser);
    const b = await launch(); try { await lane(b); } finally { await b.close(); }
  }));
  for (const j of jobs) if (apart.includes(j[0])) await one(j, browser);
  const lost = names.filter(n => done.filter(d => d === n).length !== 1), unknown = alone.filter(n => !names.includes(n));
  check('audit 419: every browser file ran exactly once, in a lane or alone', done.length === jobs.length && !lost.length && !unknown.length, `${jobs.length} files, ${lanes} lanes; not once: ${lost.join(', ') || '—'}; ALONE without a file: ${unknown.join(', ') || '—'}`);
  return { done, bad };
}

/** The test files whose browserChecks smoke.cjs hands to no job (a file made and never run): tutoffer.cjs runs inside tutorial.cjs. */
function unrun(smoke = fs.readFileSync(path.join(__dirname, 'smoke.cjs'), 'utf8')) {
  const inline = new Map([...smoke.matchAll(/^const (\w+) = require\('\.\/(\w+)\.cjs'\)/gm)].map(m => [m[1], m[2]]));
  const ran = new Set([...smoke.matchAll(/^    job\('[^']+', browser => (?:require\('\.\/(\w+)\.cjs'\)|(\w+))\.browserChecks\(/gm)].map(m => m[1] || inline.get(m[2])));
  const table = smoke.match(/^    for \(const \[f, env, label\] of \[\n([\s\S]*?)^    \]\) job\(f, browser => require\(`\.\/\$\{f\}\.cjs`\)\.browserChecks\(/m); // Build 443: rows run only while that loop hands each to job
  if (table) for (const m of table[1].matchAll(/\['(\w+)', '\w+', '[^']+'\]/g)) ran.add(m[1]);
  return fs.readdirSync(__dirname).filter(f => f.endsWith('.cjs') && /function browserChecks\s*\(/.test(fs.readFileSync(path.join(__dirname, f), 'utf8'))).map(f => f.slice(0, -4)).filter(n => !ran.has(n) && n !== 'tutoffer');
}

/** Node check: lanes overlap, a file alone never overlaps another, a throwing file fails by name and the rest still run. */
async function nodeChecks(check) {
  let live = 0, most = 0, aloneMost = 0, open = 0; const said = [];
  const job = n => [n, async () => { live++; await new Promise(r => setTimeout(r, 5)); most = Math.max(most, live); if (n === 'z') aloneMost = live; live--; if (n === 'c') throw new Error('x'); }];
  const r = await runLanes(['a', 'z', 'b', 'c', 'd', 'e'].map(job), { browser: {}, launch: async () => (open++, { close: async () => { open--; } }), check: (n, ok) => said.push([n, ok]), lanes: 2, alone: ['z'] });
  check('audit 419 lanes: two files at once, a timing file only by itself and last, a throw is a FAIL and stops no other file',
    most === 2 && aloneMost === 1 && open === 0 && r.done.length === 6 && r.done[5] === 'z' && r.bad.join() === 'c' && said.filter(s => !s[1]).length === 1, JSON.stringify({ most, aloneMost, open, done: r.done.join(''), said }));
  const lost = unrun(), src = fs.readFileSync(path.join(__dirname, 'smoke.cjs'), 'utf8').replace(/\['ask', 'ASK_SHOT', '[^']+'\],/, '');
  check('audit 419: every test file with browserChecks has its job in smoke.cjs (one taken out is noticed)', !lost.length && unrun(src).join() === 'ask', lost.join(', '));
}

module.exports = { runLanes, nodeChecks, ALONE, LANES };

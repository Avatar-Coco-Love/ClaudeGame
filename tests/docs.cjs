// Docs health: keeps the handoff cheap to read and the version history consistent.
// Usage: node tests/docs.cjs   (also run at the start of tests/smoke.cjs)
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DOC_CAP = 8192; // bytes. A doc near the cap gets split word for word into a "-2" file; docs/archive is exempt.
const CODE_CAP = 600;  // lines per src/*.js and tests/*.cjs file (CLAUDE.md: split a file as it passes ~600; S-18)

function run() {
  const out = [];
  const check = (name, ok, detail = '') => out.push({ name, ok, detail });

  const docs = fs.readdirSync(path.join(ROOT, 'docs')).filter(f => f.endsWith('.md')).map(f => 'docs/' + f);
  const over = ['CLAUDE.md', ...docs].map(f => [f, fs.statSync(path.join(ROOT, f)).size]).filter(([, n]) => n > DOC_CAP);
  check(`docs under ${DOC_CAP} bytes`, over.length === 0, over.map(([f, n]) => `${f}=${n}`).join(', '));

  const status = fs.readFileSync(path.join(ROOT, 'docs/02-Current-Status-and-Next-Step.md'), 'utf8');
  check('handoff (02) under 60 lines', status.split('\n').length <= 60, `${status.split('\n').length} lines`);
  // Audit 159 (D-199): 02 hit 8 KB three times (Design 132, session 155, audit 159); a 7 KB cap leaves a build's growth room.
  const STATUS_CAP = 7168, sBytes = Buffer.byteLength(status);
  check(`handoff (02) under ${STATUS_CAP} bytes`, sBytes <= STATUS_CAP, `${sBytes} bytes`);
  check('handoff (02) has exactly one Next step', (status.match(/^## Next step/gm) || []).length === 1);
  // Audit 164 (D-204): 02's next step said "Build 164" where the rotation (CLAUDE.md) makes 164 an Audit. The next step
  // names the next session's number and type; both must follow the counter: n = counter + 1, n % 5 = 2 Design, 4 Audit.
  const counter = +(status.match(/Session counter: (\d+)/) || [])[1], next = (status.split(/^## Next step.*$/m)[1] || '').match(/\b(Build|Design|Audit) (\d+)/);
  const due = n => (n % 5 === 2 ? 'Design' : n % 5 === 4 ? 'Audit' : 'Build');
  // D-235: an owner ask that takes a session's slot defers that slot's type by one session, named in the next step as
  // "deferred from <counter>"; only the displaced type qualifies, so the rotation can't drift by more than that one step.
  const nextText = status.split(/^## Next step.*$/m)[1] || '', deferred = new RegExp(`deferred from ${counter}\\b`).test(nextText);
  const okType = next && (next[1] === due(counter + 1) || (deferred && next[1] === due(counter)));
  check('handoff (02) next step names session counter + 1 and the type the rotation makes due (or the one an owner ask deferred, D-235)', !!counter && !!next && +next[2] === counter + 1 && okType,
    next ? `counter ${counter}, next "${next[0]}", due ${due(counter + 1)}` : `counter ${counter}, no "Build|Design|Audit n" in the next step`);

  const version = (fs.readFileSync(path.join(ROOT, 'src/config.js'), 'utf8').match(/VERSION = '([^']+)'/) || [])[1];
  const log = fs.readFileSync(path.join(ROOT, 'docs/05-Changelog.md'), 'utf8');
  const entries = [...log.matchAll(/^## v(\S+)/gm)].map(m => m[1]);
  check('VERSION matches the top changelog entry', !!version && entries[0] === version, `config ${version}, changelog ${entries[0]}`);
  check('changelog versions are unique', new Set(entries).size === entries.length);

  const dec = docs.filter(f => /^docs\/06-Decisions(-\d+)?\.md$/.test(f)).map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
  const ids = [...dec.matchAll(/^###? (D-\d+)\b/gm)].map(m => m[1]), top = Math.max(...ids.map(d => +d.slice(2))); // Audit 404: most headings since about D-230 are ##, and 250 of them were never read
  check('decision IDs are unique', new Set(ids).size === ids.length && ids.length > 0.9 * top, `${ids.length} decisions, last D-${top}`);

  const code = ['src', 'tests'].flatMap(d => fs.readdirSync(path.join(ROOT, d)).filter(f => /\.c?js$/.test(f)).map(f => d + '/' + f));
  const long = code.map(f => [f, fs.readFileSync(path.join(ROOT, f), 'utf8').split('\n').length]).filter(([, n]) => n > CODE_CAP);
  check(`code files under ${CODE_CAP} lines`, long.length === 0 && code.length > 10, long.map(([f, n]) => `${f}=${n}`).join(', ') || `${code.length} files`);

  const pasted = fs.readdirSync(path.join(ROOT, 'tests')).filter(f => f.endsWith('.cjs') && f !== 'serve.cjs')
    .filter(f => /http\.createServer\s*\(/.test(fs.readFileSync(path.join(ROOT, 'tests', f), 'utf8')));
  check('tests serve through tests/serve.cjs (no pasted http servers)', pasted.length === 0, pasted.join(', '));
  const alone = fs.readdirSync(path.join(ROOT, 'tests')).filter(f => f.endsWith('.cjs') && f !== 'smoke.cjs')
    .filter(f => { const src = fs.readFileSync(path.join(ROOT, 'tests', f), 'utf8'); return /function browserChecks\s*\(/.test(src) && !/runStandalone\s*\(/.test(src); });
  check('audit 330 (D-403): every test file with browserChecks runs them alone through runStandalone (debt carried by audits 319, 324)', alone.length === 0, alone.join(', '));

  const inbox = fs.readdirSync(path.join(ROOT, 'docs/inbox')).filter(f => f !== 'README.md');
  check('inbox processed (only README left)', inbox.length === 0, inbox.join(', '));
  return out;
}

module.exports = { run };
if (require.main === module) {
  const res = run();
  for (const r of res) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? '  — ' + r.detail : ''}`);
  process.exit(res.some(r => !r.ok) ? 1 : 0);
}

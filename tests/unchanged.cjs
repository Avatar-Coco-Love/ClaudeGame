// Audit 314 (D-380): the smoke reads the repo for 10+ minutes; a file edited meanwhile (VERSION bumped, a doc written)
// fails checks that are not wrong (8 false FAILs in one session). snap() at the start, changed(before) at the end names
// the files whose size or mtime moved (tracked + untracked, .gitignore'd left out), so the FAIL says "rerun", not "bug".
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');

/** path → "size:mtime" for every tracked and untracked (not ignored) file; null when git is missing. */
function snap() {
  let list;
  try { list = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(f => f && !f.startsWith('tests/gatecache/')); } catch { return null; } // D-455: the run writes its own gate cache
  const out = new Map();
  for (const f of list) { try { const s = fs.statSync(path.join(root, f)); out.set(f, `${s.size}:${s.mtimeMs}`); } catch { out.set(f, 'gone'); } }
  return out;
}

/** The files added, removed or changed since `before` (a snap()); [] when either snap is missing. */
function changed(before, after = snap()) {
  if (!before || !after) return [];
  const keys = new Set([...before.keys(), ...after.keys()]);
  return [...keys].filter(k => before.get(k) !== after.get(k)).sort();
}

module.exports = { snap, changed };

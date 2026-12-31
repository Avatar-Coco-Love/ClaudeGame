// S-96d store package checks (D-323, D-342), run by smoke.cjs (node only). The web manifest carries the store fields
// (id, fullscreen override, games category); every icon / screenshot it lists is a PNG at its stated size; the Bubblewrap
// config (android/twa-manifest.json) names, colours and icons match the web manifest; versionCode never drops below the
// one at origin/main (when git has it); android.yml is manual-only, pins Bubblewrap and stops without the signing secrets.
// Usage: node tests/store.cjs
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');

const readJson = f => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')); } catch (e) { return null; } };
function pngSize(f) {
  const p = path.join(ROOT, f);
  if (!fs.existsSync(p)) return '';
  const b = fs.readFileSync(p);
  return b.toString('ascii', 1, 4) === 'PNG' ? `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}` : '';
}

function run() {
  const out = [];
  const check = (name, ok, detail = '') => out.push({ name, ok, detail });
  const m = readJson('manifest.webmanifest'), t = readJson('android/twa-manifest.json');
  check('S-96d: web manifest has id "./", display_override fullscreen and the games category',
    !!m && m.id === './' && JSON.stringify(m.display_override) === '["fullscreen"]' && (m.categories || []).includes('games'),
    m ? `id ${m.id}, override ${JSON.stringify(m.display_override)}, categories ${JSON.stringify(m.categories)}` : 'missing or bad JSON');
  const listed = [...((m && m.icons) || []), ...((m && m.screenshots) || [])];
  const bad = listed.filter(i => pngSize(i.src) !== i.sizes).map(i => `${i.src} ${pngSize(i.src) || 'missing'} ≠ ${i.sizes}`);
  check('S-96d: every manifest icon and screenshot is a PNG at its stated size', !!m && listed.length >= 3 && bad.length === 0, bad.join('; ') || `${listed.length} files`);

  check('S-96d: twa-manifest parses and names match the web manifest (name, launcher name)',
    !!t && !!m && t.name === m.name && t.launcherName === m.short_name, t ? `${t.name} / ${t.launcherName}` : 'missing or bad JSON');
  const colours = t ? ['themeColor', 'backgroundColor', 'navigationColor'].filter(k => t[k] !== '#03040c') : ['all'];
  check('S-96d: twa colours #03040c (theme, background, navigation) match the web manifest',
    !!m && m.theme_color === '#03040c' && m.background_color === '#03040c' && colours.length === 0, colours.join(', '));
  check('S-96d: twa is fullscreen, default orientation, no notifications, custom-tabs fallback',
    !!t && t.display === 'fullscreen' && t.orientation === 'default' && t.enableNotifications === false && t.fallbackType === 'customtabs');
  // The icon URLs are absolute (Bubblewrap downloads them) and must end at the manifest's own 512 icons on the same site.
  const site = t ? `https://${t.host}${t.startUrl}` : '';
  const icon = p => ((m && m.icons) || []).find(i => i.sizes === '512x512' && i.purpose === p);
  const iconOk = !!t && !!icon('any') && !!icon('maskable') && t.iconUrl === site + icon('any').src && t.maskableIconUrl === site + icon('maskable').src;
  check('S-96d: twa icon and maskable icon are the web manifest\'s 512 icons on the start URL\'s site',
    iconOk && t.webManifestUrl === site + 'manifest.webmanifest' && t.fullScopeUrl === site, t ? `${t.iconUrl}, ${t.maskableIconUrl}` : '');

  let mainCode = null, gitNote = 'no origin/main copy';
  try {
    const txt = execFileSync('git', ['show', 'origin/main:android/twa-manifest.json'], { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString();
    mainCode = JSON.parse(txt).appVersionCode; gitNote = `origin/main ${mainCode}`;
  } catch (e) { /* first PR with the file, or no git: only the shape is checked */ }
  const code = t && t.appVersionCode;
  check('S-96d: twa versionCode is a whole number ≥ 1 and never below origin/main\'s',
    Number.isInteger(code) && code >= 1 && (mainCode == null || code >= mainCode), `this ${code}, ${gitNote}`);

  let yml = '';
  try { yml = fs.readFileSync(path.join(ROOT, '.github/workflows/android.yml'), 'utf8'); } catch (e) { /* checked below */ }
  const on = (yml.match(/^on:\n((?:[ \t]+.*\n)+)/m) || [])[1] || '';
  const secrets = ['ANDROID_KEYSTORE_B64', 'ANDROID_KEYSTORE_PASSWORD', 'ANDROID_KEY_PASSWORD'].filter(s => !yml.includes(`secrets.${s}`));
  check('S-96d: android.yml runs on workflow_dispatch only, pins Bubblewrap to an exact version, reads the 3 signing secrets',
    /^\s*workflow_dispatch:\s*$/.test(on) && /@bubblewrap\/cli@\d+\.\d+\.\d+'/.test(yml) && secrets.length === 0 && /Signing secrets missing/.test(yml),
    yml ? `on: ${on.trim()}; missing ${secrets.join(', ') || 'none'}` : 'missing');
  const pages = fs.readFileSync(path.join(ROOT, '.github/workflows/pages.yml'), 'utf8');
  check('S-96d: the Pages deploy does not ship android/ (CI-only, D-323)', !/\bandroid\b/.test((pages.match(/cp -r ([^\n]+) _site\//) || [])[1] || ''));

  // S-96g1 (D-341): 2 portrait shots ship with the site (icons/, ≤ 300 KB each); the listing text fits Play's limits.
  const shots = ((m && m.screenshots) || []).filter(i => i.form_factor === 'narrow');
  const big = shots.map(i => [i.src, fs.existsSync(path.join(ROOT, i.src)) ? fs.statSync(path.join(ROOT, i.src)).size : 0])
    .filter(([, n]) => !n || n > 300 * 1024).map(([f, n]) => `${f} ${n >> 10} KB`);
  const tall = shots.every(i => { const [w, h] = i.sizes.split('x').map(Number); return h > w && i.src.startsWith('icons/') && i.label; });
  check('S-96g1: the manifest lists 2 portrait (narrow) shots in icons/, labelled, each ≤ 300 KB',
    shots.length === 2 && tall && big.length === 0, big.join('; ') || shots.map(i => `${i.src} ${i.sizes}`).join(', '));
  let md = '';
  try { md = fs.readFileSync(path.join(ROOT, 'store/listing.md'), 'utf8'); } catch (e) { /* checked below */ }
  const part = h => ((md.split(/^## /m).find(s => s.startsWith(h + '\n')) || '').slice(h.length + 1)).trim();
  const LIMITS = { 'Title': 30, 'Short description': 80, 'Full description': 4000, 'Release notes': 500 };
  const lens = Object.entries(LIMITS).map(([h, n]) => [h, [...part(h)].length, n]);
  check('S-96g1: store/listing.md has a title ≤ 30, short ≤ 80, full ≤ 4000 and release notes ≤ 500 characters (none empty)',
    lens.every(([, l, n]) => l > 0 && l <= n), lens.map(([h, l, n]) => `${h} ${l}/${n}`).join(', '));
  check('S-96g1: the listing title is the app name; the full text says no ads, no account, offline, Drift and Surge',
    part('Title') === (m && m.name) && ['No ads', 'No account', 'offline', 'Drift', 'Surge'].every(w => part('Full description').includes(w)), part('Title'));
  // B-216 (audit 449): the listing's Drift line is the game's own blurb (config.js MODES), so a change of one can't leave the other behind.
  const blurb = (fs.readFileSync(path.join(ROOT, 'src/config.js'), 'utf8').match(/^  drift: \{ name: 'Drift', blurb: '([^']+)'/m) || [])[1] || '';
  const line = (part('Full description').match(/^• Drift — (.+)$/m) || [])[1] || '';
  check('B-216: the store listing says of Drift what the title says', !!blurb && line.toLowerCase() === blurb.toLowerCase(), `${line} | ${blurb}`);
  return out;
}

module.exports = { run };

if (require.main === module) {
  let fails = 0;
  for (const r of run()) { if (!r.ok) fails++; console.log(`${r.ok ? 'PASS' : 'FAIL'} ${r.name}${r.detail ? ' — ' + r.detail : ''}`); }
  console.log(`${fails ? fails + ' failed' : 'all passed'}`);
  process.exit(fails ? 1 : 0);
}

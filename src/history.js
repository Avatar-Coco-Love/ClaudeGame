// S-96a (D-326): Version History. Settings → About → "Version history" reads docs/05-Changelog.md itself (pages.yml
// copies it and docs/archive/changelog-*.md into the site at the same paths), newest first, grouped by minor with its
// milestone name. Entries newer than settings.seenVersion carry "New"; closing the panel sets it to VERSION. No nag:
// no dot on the title, no auto-open (D-325). Text only via textContent: no HTML from the file.
import { VERSION } from './config.js';
import { HISTORY_PARTS, MINOR_NAMES } from './historyparts.js';
import { back } from './back.js';

export const VERSION_RE = /^\d+\.\d+\.\d+$/;
const tidy = s => s.replace(/\*\*/g, '').replace(/`/g, '').trim();

// Markdown changelog → [{version, date, lines[]}]. A bullet's wrapped lines join with a space.
export function parseChangelog(text) {
  const out = [];
  let cur = null, open = false; // open: the last line belongs to a bullet still running
  for (const raw of String(text).split('\n')) {
    const h = /^## v(\d+\.\d+\.\d+)(?:\s*[—–-]\s*(\d{4}-\d{2}-\d{2}))?/.exec(raw);
    if (h) { cur = { version: h[1], date: h[2] || '', lines: [] }; out.push(cur); open = false; continue; }
    if (!cur) continue;
    if (/^#/.test(raw)) { cur = null; continue; }
    const b = /^\s*[-*] +(.*)$/.exec(raw);
    if (b) { cur.lines.push(tidy(b[1])); open = true; }
    else if (!raw.trim()) open = false;
    else if (open) cur.lines[cur.lines.length - 1] += ' ' + tidy(raw);
    else { cur.lines.push(tidy(raw)); open = true; }
  }
  return out;
}

// -1 / 0 / 1 for two x.y.z strings.
export function cmpVersion(a, b) {
  const p = String(a).split('.').map(Number), q = String(b).split('.').map(Number);
  for (let i = 0; i < 3; i++) if ((p[i] || 0) !== (q[i] || 0)) return (p[i] || 0) < (q[i] || 0) ? -1 : 1;
  return 0;
}

export const minorOf = v => v.split('.').slice(0, 2).join('.');
// D-335: a minor counts milestones shipped (D-046), so its heading says the milestone is done, not that its slices are in it.
export const minorTitle = m => 'v' + m + (MINOR_NAMES[m] ? ' · ' + MINOR_NAMES[m] + ' done' : '');

export function setupHistory({ settings, save }) {
  const $ = id => document.getElementById(id);
  const panel = $('history'), body = $('history-body'), more = $('history-more'), note = $('history-note');
  if (!settings.seenVersion) { settings.seenVersion = VERSION; save(settings); } // a first run: nothing is "new"
  // gen: each fill's number; a fetch that returns after a newer fill started is dropped (B-146).
  let open = false, next = 0, lastMinor = '', seen = settings.seenVersion, busy = false, gen = 0;
  $('about-version').textContent = 'v' + VERSION;

  const HISTORY_PAGE = 20; // S-98b: entries one "Older versions" tap adds at least
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  function add(entries) {
    for (const en of entries) {
      const m = minorOf(en.version);
      if (m !== lastMinor) { body.appendChild(el('h3', 'h-minor', minorTitle(m))); lastMinor = m; }
      const fresh = cmpVersion(en.version, seen) > 0;
      const sec = el('section', 'h-entry' + (fresh ? ' new' : ''));
      sec.dataset.version = en.version;
      const h = el('h4', null, 'v' + en.version);
      if (en.date) h.appendChild(el('small', null, en.date));
      if (fresh) h.appendChild(el('span', 'h-new', 'New'));
      const ul = el('ul');
      for (const l of en.lines) ul.appendChild(el('li', null, l));
      sec.append(h, ul);
      body.appendChild(sec);
    }
  }
  async function load(path) {
    const res = await fetch(path, { cache: 'no-cache' });
    if (!res.ok) throw new Error(res.status);
    return parseChangelog(await res.text());
  }
  async function fill() {
    const my = ++gen;
    body.textContent = ''; lastMinor = ''; next = 0; note.textContent = ''; busy = false;
    more.classList.add('hidden');
    try { const es = await load('docs/05-Changelog.md'); if (my !== gen) return; add(es); more.classList.toggle('hidden', next >= HISTORY_PARTS.length); }
    catch { if (my === gen) note.textContent = 'Version history needs a connection once.'; }
  }
  more.addEventListener('click', async () => {
    if (busy || next >= HISTORY_PARTS.length) return;
    busy = true;
    const my = gen;
    // S-98b (D-351): one tap loads parts until ≥ HISTORY_PAGE new entries or none are left (a part holds 5–10)
    let got = 0;
    try { while (got < HISTORY_PAGE && next < HISTORY_PARTS.length) {
      const es = await load('docs/archive/' + HISTORY_PARTS[next]); if (my !== gen) return; add(es); next++; got += es.length; note.textContent = ''; } }
    catch { if (my !== gen) return; note.textContent = 'Older versions need a connection once.'; }
    busy = false;
    more.classList.toggle('hidden', next >= HISTORY_PARTS.length);
  });

  function show() {
    open = true; seen = settings.seenVersion; back.opened('history', hide);
    $('history-now').textContent = "You're on v" + VERSION;
    panel.classList.remove('hidden'); $('history-close').focus();
    fill();
  }
  function hide() {
    if (!open) return;
    back.closed('history'); open = false; panel.classList.add('hidden');
    settings.seenVersion = VERSION; save(settings);
    $('history-open').focus();
  }
  $('history-open').addEventListener('click', show);
  $('history-close').addEventListener('click', hide);
  panel.addEventListener('click', e => { if (e.target === panel) hide(); });
  return { get open() { return open; } };
}

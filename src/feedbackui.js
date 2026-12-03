// S-96b (D-325): the Feedback form (#feedback). Opened from Settings → About and the Guide's Feedback card, never by
// itself. The draft lives in localStorage (try/catch) and is cleared after a send. Esc / ✕ / backdrop close it only.
import { FEEDBACK_EMAIL, FEEDBACK_TEXT_MAX } from './config-2.js';
import { FB_KINDS, FB_AGAIN, issueUrl, issueTitle, issueBody, detailLines, medianFrame } from './feedback.js';
import { errors } from './errlog.js';

const DRAFT = 'lumencore.feedbackDraft';
const blank = () => ({ kind: '', text: '', expect: '', again: '', feel: 0 });
function readDraft() {
  try { const d = JSON.parse(localStorage.getItem(DRAFT) || 'null'); if (d && typeof d === 'object') return { ...blank(), ...d }; } catch { /* none */ }
  return blank();
}

/** snap(): { game, settings, quality, touch, deaths } from main.js, read at send / show time. */
export function setupFeedback(snap) {
  const $ = id => document.getElementById(id);
  const panel = $('feedback'), text = $('fb-text'), send = $('fb-send'), copy = $('fb-copy'), email = $('fb-email');
  let open = false, from = null, f = readDraft();
  text.maxLength = FEEDBACK_TEXT_MAX;
  const chips = (box, list, key, num) => {
    box.replaceChildren(...list.map((v, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = v; b.dataset.v = num ? i + 1 : v; return b; }));
    box.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const v = num ? Number(b.dataset.v) : b.dataset.v;
      f[key] = f[key] === v && key !== 'kind' ? (num ? 0 : '') : v; keep(); paint();
    });
  };
  chips($('fb-kinds'), FB_KINDS, 'kind'); chips($('fb-again'), FB_AGAIN, 'again'); chips($('fb-feel'), ['1', '2', '3', '4', '5'], 'feel', true);

  function details() {
    if (!$('fb-incl').checked) return null;
    const s = snap(), g = s.game && !s.game.demo ? s.game : null, q = s.quality;
    return { errors: errors(), lines: detailLines({
      world: g && { size: g.world.w, seed: g.world.seed }, ring: g && g.ringName(), mode: g && g.mode,
      sessionMin: Math.round(performance.now() / 6000) / 10, deaths: s.deaths, playMin: g ? Math.round(g.stats.time / 6) / 10 : 0,
      graphics: s.settings.graphics, level: q ? q.level : '?', vw: innerWidth, vh: innerHeight, dpr: devicePixelRatio || 1,
      touch: s.touch, ua: navigator.userAgent, frameMs: medianFrame() }) };
  }
  const plain = () => issueTitle(f) + '\n\n' + issueBody(f, details());
  function paint() {
    for (const [id, key] of [['fb-kinds', 'kind'], ['fb-again', 'again'], ['fb-feel', 'feel']])
      for (const b of $(id).children) { const on = String(f[key]) === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }
    $('fb-bug').classList.toggle('hidden', f.kind !== 'Bug');
    $('fb-count').textContent = `${text.value.length} / ${FEEDBACK_TEXT_MAX}`;
    for (const b of [send, copy, email]) { b.disabled = !f.kind; b.classList.toggle('dim', !f.kind); }
    email.classList.toggle('hidden', !FEEDBACK_EMAIL);
    if (!$('fb-detail-text').classList.contains('hidden')) { const d = details(); $('fb-detail-text').textContent = (d ? [...d.lines, ...d.errors.map(e => 'Error: ' + e)] : ['(not included)']).join('\n'); }
  }
  function keep() { try { localStorage.setItem(DRAFT, JSON.stringify(f)); } catch { /* storage unavailable */ } }
  function status(msg) { $('fb-status').textContent = msg; }
  function sent() {
    try { localStorage.removeItem(DRAFT); } catch { /* ignore */ }
    f = blank(); text.value = ''; $('fb-expect').value = ''; paint();
    status('Thanks — every message is read by the next design session.');
  }
  text.addEventListener('input', () => { f.text = text.value; keep(); paint(); });
  $('fb-expect').addEventListener('input', e => { f.expect = e.target.value; keep(); });
  $('fb-incl').addEventListener('change', paint);
  $('fb-show').addEventListener('click', () => {
    const t = $('fb-detail-text'), hid = t.classList.toggle('hidden');
    $('fb-show').textContent = hid ? 'Show' : 'Hide'; $('fb-show').setAttribute('aria-expanded', !hid); paint();
  });
  send.addEventListener('click', () => { if (!f.kind) return; window.open(issueUrl(f, details()), '_blank', 'noopener'); sent(); });
  copy.addEventListener('click', async () => {
    if (!f.kind) return;
    const t = plain();
    let ok = false;
    try { await navigator.clipboard.writeText(t); ok = true; } catch {
      const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select();
      try { ok = document.execCommand('copy'); } catch { /* none */ } a.remove();
    }
    status(ok ? 'Copied — paste it anywhere' : 'Copy failed — select the text under Show instead');
  });
  email.addEventListener('click', e => {
    if (!f.kind || !FEEDBACK_EMAIL) return e.preventDefault();
    email.href = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(issueTitle(f))}&body=${encodeURIComponent(issueBody(f, details()))}`;
    setTimeout(sent, 0);
  });

  function show(opener) {
    open = true; from = opener || null; f = readDraft(); text.value = f.text; $('fb-expect').value = f.expect; status('');
    panel.classList.remove('hidden'); paint(); $('feedback-close').focus();
  }
  function hide() { if (!open) return; open = false; panel.classList.add('hidden'); if (from) from.focus(); }
  $('feedback-open').addEventListener('click', e => show(e.currentTarget));
  $('guide-body').addEventListener('click', e => { const b = e.target.closest('[data-open="feedback"]'); if (b) show(b); });
  $('feedback-close').addEventListener('click', hide);
  panel.addEventListener('click', e => { if (e.target === panel) hide(); });
  addEventListener('keydown', e => { if (open && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); hide(); } }, true);
  return { get open() { return open; }, show, hide };
}

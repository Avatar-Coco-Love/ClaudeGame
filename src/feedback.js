// S-96b (D-325): Feedback with no backend. Pure parts (node-testable): the issue title / body / URL, the game-details
// text, the frame-time window. The form itself is feedbackui.js. The player's text is never trimmed to fit: the URL
// drops the errors first, then the details (FEEDBACK_URL_MAX).
import { VERSION } from './config.js';
import { FEEDBACK_REPO, FEEDBACK_URL_MAX, FEEDBACK_TEXT_MAX } from './config-2.js';

export const FB_KINDS = ['Bug', 'Idea', 'Balance', 'Praise', 'Other'];
export const FB_AGAIN = ['Always', 'Sometimes', 'Once'];
const oneLine = s => String(s || '').replace(/\s+/g, ' ').trim();

export function issueTitle(f) {
  const t = oneLine(f.text);
  return `[${f.kind || 'Other'}] ` + (t.length > 60 ? t.slice(0, 60).trimEnd() + '…' : t || 'Feedback');
}

/** d: { lines: ['Version: …', …], errors: ['…'] } or null (details off). */
export function issueBody(f, d) {
  const out = [`**Kind:** ${f.kind || 'Other'}`];
  if (f.feel) out.push(`**Feeling:** ${f.feel} / 5`);
  out.push('', '### What happened?', String(f.text || '').slice(0, FEEDBACK_TEXT_MAX) || '_(empty)_');
  if (f.kind === 'Bug') {
    if (oneLine(f.expect)) out.push('', '### What did you expect?', String(f.expect));
    if (f.again) out.push('', '### Can you make it happen again?', f.again);
  }
  if (d && d.lines && d.lines.length) out.push('', '### Game details', ...d.lines.map(l => '- ' + l));
  if (d && d.errors && d.errors.length) out.push('', '### Recent errors', ...d.errors.map(l => '- `' + l.replace(/`/g, "'") + '`'));
  out.push('', `_Sent from Lumen Core v${VERSION}_`);
  return out.join('\n');
}

const build = (f, d) => `https://github.com/${FEEDBACK_REPO}/issues/new?labels=feedback&title=${encodeURIComponent(issueTitle(f))}&body=${encodeURIComponent(issueBody(f, d))}`;

/** The prefilled-issue URL, ≤ FEEDBACK_URL_MAX: errors go first (oldest first), then details from the end. */
export function issueUrl(f, d, max = FEEDBACK_URL_MAX) {
  let dd = d ? { lines: [...(d.lines || [])], errors: [...(d.errors || [])] } : null, u = build(f, dd);
  while (u.length > max && dd && dd.errors.length) { dd.errors.shift(); u = build(f, dd); }
  while (u.length > max && dd && dd.lines.length) { dd.lines.pop(); u = build(f, dd); }
  return u;
}

/** Game details as lines; `g` is a plain snapshot (feedbackui.js gathers it). */
export function detailLines(g) {
  const L = [`Version: ${VERSION}`];
  L.push(g.world ? `World: ${g.world.size} · seed ${g.world.seed}` : 'World: none (title screen)');
  if (g.world) L.push(`Ring: ${g.ring}`, `Mode: ${g.mode}`);
  L.push(`This session: ${g.sessionMin} min, ${g.deaths} deaths`);
  if (g.world) L.push(`Play time: ${g.playMin} min`);
  L.push(`Graphics: ${g.graphics} · level ${g.level}`, `Viewport: ${g.vw}×${g.vh} @${g.dpr}x`, `Input: ${g.touch ? 'touch' : 'keyboard'}`,
    `Frame: ${g.frameMs == null ? 'no data' : g.frameMs + ' ms median (60 s)'}`, `Browser: ${g.ua}`);
  return L;
}

/** Played-frame gaps over the last FRAME_WINDOW_MS, for the median in the details. */
const FRAME_WINDOW_MS = 60000, frames = [];
export function noteFrame(now, gap) {
  if (!(gap > 0) || gap > 1000) return;
  frames.push([now, gap]);
  while (frames.length && (now - frames[0][0] > FRAME_WINDOW_MS || frames.length > 4000)) frames.shift();
}
export function medianFrame() {
  if (!frames.length) return null;
  const s = frames.map(f => f[1]).sort((a, b) => a - b);
  return Math.round(s[s.length >> 1] * 10) / 10;
}

// S-96b (D-325): the last ERRLOG_MAX script errors, for Feedback's game details. `error` + `unhandledrejection` →
// message + file:line, each ≤ 300 chars. Memory only, never saved. main.js imports this first so early errors count.
const LOG = [];
export const ERRLOG_MAX = 10, ERRLOG_LEN = 300;
const short = f => String(f || '').replace(/^.*\//, '').replace(/\?.*$/, '');

export function logError(msg, where) {
  LOG.push((String(msg || 'error') + (where ? ' (' + where + ')' : '')).slice(0, ERRLOG_LEN));
  if (LOG.length > ERRLOG_MAX) LOG.shift();
}
export const errors = () => LOG.slice();

if (typeof addEventListener === 'function') {
  addEventListener('error', e => logError(e.message, e.filename ? short(e.filename) + ':' + (e.lineno || 0) : ''));
  addEventListener('unhandledrejection', e => {
    const r = e.reason, at = r && r.stack && /([^/\s()]+\.js[^:\s]*):(\d+)/.exec(r.stack);
    logError('Unhandled: ' + (r && r.message ? r.message : String(r)), at ? short(at[1]) + ':' + at[2] : '');
  });
}

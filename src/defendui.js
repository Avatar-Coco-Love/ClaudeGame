// S-129 the Nexus tab's Defend row (the rules: defend.js), the hint slot's line while it runs and the toast as it ends. The rank picked is kept for the
// page only; it follows as a new one opens. Under an open sheet the world runs on, so `defendTick` keeps the row's reason and button true.
import { RESOURCE } from './config.js';
import { DEFEND_RANKS, DEFEND_POT, DEFEND_AWAY_S } from './config-2.js';
import { defendBlock, defendWait, startDefend, topRank } from './defend.js';
import { WORDS } from './words.js';

const el = (tag, cls, text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; return e; };
let pick = 0, pickFor = null, topWas = 0;

/** The ore of a pot or a pay, as the bank's own chips: "▲13 ◆21". */
const ore = pay => { const s = el('span', 'd-pay'); for (const k of ['prism', 'shard']) if (pay[k]) s.append(el('span', k, RESOURCE[k].glyph + pay[k]), ' '); return s; };

const why = g => {
  const b = defendBlock(g), m = Math.ceil(defendWait(g) / 60);
  return { run: WORDS.defendRun, busy: WORDS.defendBusy, dig: WORDS.defendDig, wait: `Again in ${m} minute${m === 1 ? '' : 's'}.` }[b] || '';
};

/** `begun`: the sheet is to close, the world runs on under it. */
export function defendRow(g, begun) {
  if (g.tutorial) return null;
  const top = topRank(g);
  if (pickFor !== g || top !== topWas) { pickFor = g; topWas = pick = top; }
  const row = el('div', 'mod-row defend'), text = el('span'), b = el('button', '', 'Defend'), ranks = el('div', 'd-ranks'), line = el('small', 'd-line'), pot = el('span'), say = el('span', 'd-why');
  row.id = 'defend'; ranks.setAttribute('role', 'group'); ranks.setAttribute('aria-label', 'Rank'); say.setAttribute('role', 'status');
  const show = () => {
    pot.replaceChildren(`Rank ${pick} of ${DEFEND_RANKS}${pick <= g.defend.held ? ', held' : ''}: up to `, ore(DEFEND_POT[pick - 1]));
    [...ranks.children].forEach((e, i) => { e.classList.toggle('on', i + 1 === pick); e.setAttribute('aria-pressed', i + 1 === pick); });
  };
  for (let r = 1; r <= DEFEND_RANKS; r++) {
    const e = el('button', r <= g.defend.held ? 'held' : '', String(r)); e.type = 'button'; e.disabled = r > top; e.setAttribute('aria-label', `Rank ${r}${r > top ? ', not open yet' : r <= g.defend.held ? ', held' : ''}`);
    e.addEventListener('click', () => { pick = r; show(); }); ranks.append(e);
  }
  line.append(pot, say); // one line where it fits: the row must not push the upgrades off a phone's sheet
  text.append(el('b', '', 'Defend the Nexus'), el('small', '', WORDS.defend), ranks, line);
  b.type = 'button'; b.className = 'd-go'; b.addEventListener('click', () => { if (startDefend(g, pick)) begun(); });
  row.append(text, b); show(); fill(g, say, b);
  return row;
}
function fill(g, say, b) { const s = why(g); if (say.textContent !== s) say.textContent = s; if (b.disabled !== !!s) b.disabled = !!s; }
/** Each frame the sheet is open. */
export function defendTick(g) { const row = document.getElementById('defend'); if (row) fill(g, row.querySelector('.d-why'), row.querySelector('.d-go')); }

export function defendHint(g) {
  const r = g.defend.run; if (!r) return '';
  return r.away > 0 ? `Back to the Nexus! ${Math.ceil(DEFEND_AWAY_S - r.away)}` : WORDS.defendNow;
}

/** '' after a death: its own toast says enough. */
export function defendToast(g) {
  const l = g.defend.last; if (!l || l.why === 'death') return '';
  if (l.why === 'held') return `Nexus defended: ${[['prism', 1], ['shard', 1]].filter(([k]) => l.pay[k]).map(([k]) => `+${l.pay[k]} ${RESOURCE[k].glyph}`).join(' ')}${l.opened ? `. Rank ${l.rank + 1} is open` : ''}`;
  return { lost: 'They took it all. Try again.', away: 'You left the Nexus: the raiders took the pot' }[l.why] || 'The raiders are gone, and the pot with them';
}

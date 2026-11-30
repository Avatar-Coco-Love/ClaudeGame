// S-83 (D-255): the top-left HUD card (owner's pick of mockups D + E, Q-054). Ring gauges for cargo and hull (a conic
// gradient filled to --p %), a "+n" floating above each bank count that rose in the current run of changes, and quiet: the card
// fades out HUD_QUIET_S after its last change unless something pins it (Settings → Always show HUD, full cargo, hull at or
// under HUD_HULL_PIN in Surge, inside the Nexus ring). Layout never moves when it fades (opacity only), so nothing jumps.
import { HUD_QUIET_S, HUD_HULL_PIN, KINDS } from './config.js';

const $ = id => document.getElementById(id);

export function createHudCard(settings) {
  let key = '', changedAt = 0, bankAt = -Infinity, prev = null, base = null, quiet = null, deltas = '';
  const card = {
    /** A new world (or a reload): show the card now, no deltas. */
    reset(g, now) { key = ''; changedAt = now; bankAt = -Infinity; prev = KINDS.map(k => g.bank[k]); base = null; deltas = ''; this.update(g, now, ''); },
    /** `extra`: anything else the card shows (chips: buffs, the Echo order), so a change there wakes it too. */
    update(g, now, extra) {
      const cap = g.stat('cargo'), total = g.cargoTotal(), hull = g.stat('hull'), hp = Math.max(0, Math.ceil(g.player.integrity));
      const bank = KINDS.map(k => g.bank[k]), surge = g.mode === 'surge';
      const k = [bank.join(), total, cap, hp, hull, g.mode, extra].join('|');
      if (k !== key) {
        key = k; changedAt = now;
        if (prev && bank.some((v, i) => v !== prev[i])) {
          if (now - bankAt > HUD_QUIET_S || !base) base = prev.slice();
          bank.forEach((v, i) => { if (v < prev[i]) base[i] -= prev[i] - v; }); // B-129: a spend lowers the base, so it never eats the run's "+n"
          bankAt = now;
        }
        prev = bank;
        const cf = $('cargo-fill'), inf = $('integrity-fill');
        cf.style.setProperty('--p', Math.min(100, total / cap * 100).toFixed(1)); cf.classList.toggle('full', total >= cap);
        $('cargo-text').textContent = total; $('cargo-row').setAttribute('aria-label', `Cargo ${total} of ${cap}`);
        inf.style.setProperty('--p', Math.max(0, Math.min(100, hp / hull * 100)).toFixed(1));
        $('integrity-text').textContent = hp; $('integrity-row').setAttribute('aria-label', `Hull ${hp} of ${hull}`);
        $('integrity-row').classList.toggle('hidden', !surge);
      }
      if (base && now - bankAt > HUD_QUIET_S) base = null; // the run of changes is over: the "+n" go
      const d = KINDS.map((kk, i) => (base && bank[i] > base[i] ? bank[i] - base[i] : 0)), dk = d.join();
      if (dk !== deltas) { deltas = dk; KINDS.forEach((kk, i) => { $('delta-' + kk).textContent = d[i] ? '+' + d[i] : ''; }); $('hud-card').querySelector('.bank').classList.toggle('rising', d.some(Boolean)); }
      const pinned = !!settings.hudAlways || total >= cap || (surge && hp <= hull * HUD_HULL_PIN) || g.inNexus();
      const q = !pinned && now - changedAt > HUD_QUIET_S;
      if (q !== quiet) { quiet = q; $('hud-card').classList.toggle('quiet', q); }
      return q;
    },
    get quiet() { return quiet; },
  };
  return card;
}

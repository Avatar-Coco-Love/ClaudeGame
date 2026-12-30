// F-4 Three save slots (D-530): the one door to the stored worlds, and the title's row of slots.
// Slot 1 keeps the key every save so far has, so an old save needs no move and is never copied, deleted or rewritten to get
// here. A world is written only to the slot it was started in (`playing`), whatever the title has picked since, and nothing
// is written while the title shows. A slot is never emptied to make room: a new world overwrites it in one setItem, which
// leaves the old value when storage is full. Settings, the Log, a waiting world link and the feedback draft are shared.
import { upgradeSave } from './save.js';
import { modeName } from './words.js';

export const SLOT_KEYS = ['lumencore.save.v1', 'lumencore.save.slot2', 'lumencore.save.slot3'];

// One world runs in one tab (D-534): `last` is the text this tab last saw or wrote in its slot; anything else there came from
// another tab, which is the newer one, so this tab stops instead of saving over it (main.js `persist`).
/** The stored worlds. `selected`: the title's slot (0–2); `playing`: the slot of the running world, or null. */
export class Slots {
  constructor(storage = () => globalThis.localStorage) {
    this.storage = storage; this.seen = []; this.playing = null; this.last = null; this.stopped = false; this.selected = this.latest();
  }
  /** The stored text of slot n; null when empty or when storage can't be read. */
  raw(n) { try { return this.storage().getItem(SLOT_KEYS[n]); } catch { return null; } }
  /** Slot n as { raw, save }: `save` upgraded, or null when empty or unreadable. Read once per stored text (an old format takes 156 ms). */
  look(n) {
    const raw = this.raw(n);
    if (!this.seen[n] || this.seen[n].raw !== raw) {
      let save = null;
      if (raw != null) try { save = upgradeSave(JSON.parse(raw)); } catch { /* damaged: kept, never opened */ }
      this.seen[n] = { raw, save };
    }
    return this.seen[n];
  }
  /** A copy of slot n's world, or null. */
  read(n = this.selected) { const { save } = this.look(n); return save && structuredClone(save); }
  /** True when anything is stored, even a save this build can't read (newer format or damaged): D-005, never drop it unasked. */
  exists(n = this.selected) { return this.raw(n) != null; }
  any() { return SLOT_KEYS.some((_, n) => this.exists(n)); }
  /** The first empty slot, or -1. */
  free() { return SLOT_KEYS.findIndex((_, n) => !this.exists(n)); }
  /** The slot played last: a readable save before a damaged one, a dated one before an undated one, else slot 1. */
  latest() {
    let best = 0, top = -1;
    SLOT_KEYS.forEach((_, n) => { const { save } = this.look(n), at = save ? 1 + (save.playedAt || 0) : 0; if (at > top) { top = at; best = n; } });
    return best;
  }
  /** The picked slot's world runs from here on. */
  play() { this.playing = this.selected; this.last = this.raw(this.playing); this.stopped = false; }
  /** Nothing more is written from here, and the title says why until a world is started. */
  stop() { this.playing = null; this.stopped = true; }
  /** True when another tab has saved, replaced or deleted the running world's slot since this one last looked. */
  taken() { return this.playing !== null && this.raw(this.playing) !== this.last; }
  /** Saves the running world in its own slot, dated. False when the browser refused (full or blocked): what was there stays. */
  write(data) {
    if (this.playing === null) return true;
    try { const text = JSON.stringify({ ...data, playedAt: Date.now() }); this.storage().setItem(SLOT_KEYS[this.playing], text); this.last = text; return true; } catch { return false; }
  }
  remove(n) { try { this.storage().removeItem(SLOT_KEYS[n]); } catch { /* storage unavailable */ } }
}

/** Seconds played, short: "under 1 min", "42 min", "4 h 12 min". */
export function playedFor(s) {
  const m = Number.isFinite(s) && s > 0 ? Math.floor(s / 60) : 0;
  return m < 1 ? 'under 1 min' : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
}
/** When, by the calendar day: "today", "yesterday", "3 days ago", then the date; a save from before F-4 has none: "unknown". */
export function playedWhen(at, now = Date.now()) {
  if (!at) return 'unknown';
  const day = t => { const d = new Date(t); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5; }, n = day(now) - day(at);
  return n <= 0 ? 'today' : n === 1 ? 'yesterday' : n < 7 ? `${n} days ago` : new Date(at).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}
/** A slot card's lines: mode, cycle (from 1), Spires, time played, last played. */
export function slotLines({ raw, save }, now) {
  if (raw == null) return ['Empty'];
  if (!save) return ["Can't be read"];
  const sp = Array.isArray(save.spires) ? save.spires : [];
  return [modeName(save.mode), ...(Number.isInteger(save.cycle) && save.cycle >= 1 ? [`Cycle ${save.cycle}`] : []),
    ...(sp.length ? [`Spires ${sp.filter(s => s && s.lit).length}/${sp.length}`] : []), playedFor(save.stats && save.stats.time), `Last: ${playedWhen(save.playedAt, now)}`];
}

export const BAD_NOTE = "This slot holds a save this version can't read (from a newer version, or damaged). It is kept until you delete or replace it.";

export const TAKEN_NOTE = 'This world was changed in another tab, so this tab stopped. Nothing was saved over it.';

export const SAVE_FAIL = "Your world isn't being saved: this browser's storage is full or blocked";

/** The title's row and its questions. `changed()` redraws the title. Returns { draw(), room(then) }. */
export function setupSlots({ $, slots, askBox, changed }) {
  const row = $('slots'), del = $('slot-delete');
  const cards = SLOT_KEYS.map((_, n) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'slot'; b.dataset.slot = n + 1; b.setAttribute('role', 'radio');
    b.addEventListener('click', () => { slots.selected = n; changed(); }); row.append(b); return b;
  });
  const holds = n => { const { save } = slots.look(n); return save ? `your ${modeName(save.mode)} world` : "a save this version can't read (from a newer version, or damaged)"; };
  /** Runs `yes` only if slot n still holds what the question was about (another tab may have saved there); else asks again. */
  const same = (n, raw, yes, again) => { if (slots.raw(n) === raw) yes(); else { changed(); again(); } };

  /** Finds the slot for a new world, then `then()`: an empty slot at once; else it asks, and an empty slot is offered first. */
  function room(then) {
    const n = slots.selected, raw = slots.raw(n), free = slots.free();
    if (raw == null) { then(); return; }
    const replace = { id: 'replace', label: `Replace slot ${n + 1}`, danger: true }, cancel = { id: null, label: 'Cancel' };
    askBox({ title: 'New World', buttons: free >= 0 ? [{ id: 'free', label: `Use slot ${free + 1}` }, replace, cancel] : [cancel, replace],
      text: free >= 0 ? `Slot ${n + 1} holds ${holds(n)}. Start in the empty slot ${free + 1} and keep it, or replace it for good.`
        : `Slot ${n + 1} holds ${holds(n)}, and every slot is full. A new world here erases it: bank, upgrades, map, records. This can't be undone.` },
    id => id === 'free' ? same(free, null, () => { slots.selected = free; then(); }, () => room(then)) : same(n, raw, then, () => room(then)));
  }

  function erase() {
    const n = slots.selected, raw = slots.raw(n);
    askBox({ title: `Delete slot ${n + 1}?`, text: `This erases ${holds(n)}: bank, upgrades, map, records. Your other slots, settings and Log stay. This can't be undone.`,
      buttons: [{ id: null, label: 'Cancel' }, { id: 'delete', label: `Delete slot ${n + 1}`, danger: true }] },
    () => same(n, raw, () => { slots.remove(n); changed(); (row.classList.contains('hidden') ? $('new-world') : cards[n]).focus(); }, erase));
  }
  del.addEventListener('click', erase);

  function draw() {
    const any = slots.any(); // a new player sees no empty slots
    row.classList.toggle('hidden', !any); del.classList.toggle('hidden', !slots.exists()); del.textContent = `Delete slot ${slots.selected + 1}`;
    document.querySelector('.new-head').textContent = any ? `New World in slot ${slots.selected + 1}: choose a mode` : 'New World: choose a mode';
    cards.forEach((b, n) => {
      const at = slots.look(n), lines = slotLines(at), on = n === slots.selected;
      b.replaceChildren(...[`Slot ${n + 1}`, ...lines].map((t, i) => { const e = document.createElement(i === 1 ? 'b' : 'small'); e.textContent = t; return e; }));
      b.dataset.mode = at.save ? at.save.mode : ''; b.classList.toggle('selected', on); b.setAttribute('aria-checked', on);
      b.setAttribute('aria-label', `Slot ${n + 1}: ${lines.join(', ')}`);
    });
  }
  return { draw, room };
}

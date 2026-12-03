# 09 — Implementation Log, part 34

Continues `09-Implementation-Log-33.md`; sessions 244–249 archived in audit 254 (`archive/2026-12-03-09-sessions-244-249.md`), 250–253 in audit 259 (`archive/2026-12-03-09-sessions-250-253.md`). Newest last.

## Session 254 — Audit: B-141 a half-started grown world saved on page hide, 09 / 05 archive (v1.19.195, D-307)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): `grow.js` (`growSave` keys vs `toSave`,
  geode / seep / gel / chord / Anomaly saves are by site id, so `framed()` order keeps them), `growui.js`, `hud.js`
  `drawOldEdge` (window tests right), `world.ring` (by `rings[]`, so the old Deep corners stay Deep), `grow.cjs`.
- B-141: `start()` set `game` before `renderer.attach`; a throw there left the grown world as `game`, and pagehide then
  saved it over the 160 save the note said was kept. Fix: attach first, set `game` after (D-307). New check failed on
  v1.19.194 (`kept` false; the later grow checks then failed too, the store being grown), passes now (grow.cjs 0 FAIL).
- Docs drift: `08-…-3` Grow lacked S-93b; added. D-304…D-306 match the code. Debt: nothing carried twice.
- Workflow review (D-138): too little: failure-path checks stub the first throw only (World.paste), not later steps of
  the same transaction; rule: a "kept as it was" claim gets one check per step that can throw (D-307). Too much: none.
- Archived word for word: 09 sessions 244–249, 05 v1.18.186–v1.19.190.

## Session 255 — Build: S-92a Bolides, sites / tow / bank / save (v1.19.196, D-308, D-309)
- `bolide.js` (+ `config-2.js`, the first tuning part 2): 2 Veil + 2 Deep sites via `framed()` before the gel carve,
  3×3 stamped open; latch on touch, damped spring 1.5 cells behind, thrust × 0.8, taut at 3 holds the core, bank once,
  death unlatches; Weave refuses its cells; format 37 (`bolides`, `bolideSkip`), `growSave` shifts it; bots `bolide: 'off'`.
- `bolide.cjs` 6 checks (all fail on v1.19.195: no module). Measured: 200 tries left ~1 % of worlds a bolide short, 1000
  leaves 1 in 1 200 (seed 4242 at 256: 3). A 1-wide road stops the bolide flush at the pocket; core held at 96 px.
- Test pitfall: sites chosen after the gel carve differed from the generated world's (picked them next to `seepAt`).
  `grow.cjs` pinned the frame step as the last STEPS entry (D-221 pin): now it must only exist. No bugs.
- Smoke 1: 3 fixtures met a bolide (gel lane latched one; tracer's first floor was a pocket; haulrun's straight
  bot snagged in its own 1-wide tunnel, 6/20 never home): each now runs `clearBolides` (as bots). For S-92c: a tow
  snagged in a 1-wide tunnel holds until the player widens it or falls (no drop key, Q-062).
- This conversation runs 6 PRs at the owner's ask (D-309), each by a fresh subagent; this is one of them.

## Session 256 — Build: S-92b Bolides read: look, map, Guide, sound (v1.19.197, D-310)
- `bolideview.js`: ember-gold faceted hexagon (double outline, 3 facet lines), turns while towed; tow line brighter
  taut; shown once a ring cell is open + explored (`bolideSeen`); map hexagon + dot, legend "Bolide" (20); Guide row;
  hum / knock (`bolide.js` calls) + `depositDone` and toast at banking. `config-2.js` `BOLIDE_HUE` etc.
- Checks: `bolidemap.cjs` 2 node + 2 browser (fail on v1.19.196: no module), `audio.cjs` hum / knock, `colours.cjs`
  27 bolide pairs (+ `hexline` shape), `guide.cjs` row, `mapview.cjs` legend text. Screenshot: hexagon + line read
  clearly against the Veil teal. Measured: hum at vol 0.03 read loud 50 ms (-45 RMS), 0.02 never does.
- Observed: `reveal` explores through rock, so "explored" alone would draw a sealed bolide (rule: carved ring cell).
  No bugs.

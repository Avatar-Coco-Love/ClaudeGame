# 09 — Implementation Log, part 46

Continues `09-Implementation-Log-45.md` (part 45 at 7.4 KB after session 360). Newest last. Sessions 361–363 archived in audit 369 (`archive/2026-12-17-09-sessions-359-363.md`).

## Audit 364 — the Antipode sweep: B-170 a stale Pulse burst answered on waking, 09 + changelog archives (v1.29.305, D-442)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): `anti.js` (rise, pin, bore, leash, touch,
  mirror), `antiview.js` (look, map mark), its sounds, `maplegend` / `guide` / `ending` / `bossbar` wiring, `bossrun.mjs`
  and `surgebot.mjs` anti edits. One bug: **B-170** `mirror` counts a Pulse burst by `beam.flashLine` changing, but it
  runs only while live and the line is never cleared, so any burst from before the rise (even minutes before) fired a
  return shot (4 hp, Surge) on the first live frame. Fixed: going live takes the current line as seen (D-442).
- New `anti.cjs` check (a burst at rest and one mid-rise, then live 0.5 s; then a fresh burst): failed on the old code
  (shots 1, lost 4), passes now (0, then 1). No visual change, no screenshot needed.
- D-436…441 checked against `config-2.js` / `anti.js` / `antiview.js`: match. No debt carried twice (audits 354 / 359:
  none open). Archives: `09` sessions 354–358 → `archive/2026-12-16-09-sessions-354-358.md`; 05 v1.25.280–v1.27.284 →
  `archive/changelog-v1.25.280-v1.27.284.md` (HISTORY_PARTS updated).
- Workflow (D-138): too little: event cursors (`seenFlash`) updated only in one state miss events from the others;
  one-off so far, noted in D-442 (a second case gets a check). Too much: nothing new. Next: Build 365 S-107d gate.

## Build 365 — S-107d: the `bossrun --boss=anti` gate, ANTI_HP 240, M36 ✅ (v1.30.306, D-443)
- `tools/antibot.mjs` (route `anti` in `surgebot.mjs`), `bossrun.mjs --boss=anti` (Gyre down, its start and Wards,
  `--hold`), smoke check in `anti.cjs` (gate PASS + 1.0–1.5× the Crucible per mode; fails on the old ANTI_HP 150: 0.79×).
- Results (8 seeds, max build): Drift 0.79 / Surge 0.80 min, Crucible 0.67 / 0.69 → 1.18 / 1.16×; deaths 0; return hits
  15 (Surge); bores ~12 per down; walk median 0.27 s (gaps > 0.1 s); pinned out of reach 3–4 times per mode.
- Observed: **B-171 (open)** the pin flickers: a core drifting a few px (settling after a step) moves I across the rim
  face, so `pinned` toggles frame to frame (100–600 raw pins per down) and the bore clock resets each time (seed 39595:
  0 bores in a whole fight). The shell blinks and the open sound repeats (throttled 0.5 s). Next build fixes it.
- Observed: a mirror in ore pins it for good (it never bores ore): one pin, down in 18 s on seed 7919 (Q-080).
- Spec's picker as written stalled (2 / 8 Drift down): the bot narrowed it (D-443). No visual change, no screenshot.

## Build 366 — B-171 fixed: the Antipode's pin holds its point (v1.30.307, D-444)
- `anti.js`: pinned, I stays the pin point while the mirror is < ANTI_HOLD (0.5 cell, `config-2.js`) from it and that
  cell is still rock. New `anti.cjs` check: core wobbling ± 2 / 4 / 6 px at 3 Hz, mirror 0.1 cell inside the rim face,
  8 seeds: ≤ 2 pins and ≥ 1 bore in 6 s on 24 / 24 (old code: 17 pins, 0 bores on all 24: proven by stash).
- Gate re-run in smoke (`bossrun --boss=anti`): PASS, Drift 0.74 / Surge 0.82 min, 1.10 / 1.19× the Crucible, deaths 0. No visual change beyond no blink, no screenshot.
- Workflow (D-138): fine; a bug logged by a gate build was fixed the next build, as planned.

## Design 367 — the Antipode replayed after D-444; Q-080 settled; M37 the World code planned (v1.30.308, D-445 / D-446)
- `bossrun --boss=anti` (8 seeds × 2): all down, Drift 0.74 / Surge 0.82 min, deaths 0, return hits 66, pins 60–72 per
  down, ~10 bores per down, walk median 0.15 s, no blink. Screenshots 390 × 844 (free / pinned / beam), viewed: reads
  hold; ore (crystal, prism) sits in the rim box. No bug found.
- Q-080 probe (scratch, rim as re-formed, 9 seeds): random-spot players hit a never-ending ore pin in 149 / 360 fights
  (41 %); with ore bored 0 / 360 → D-445, S-107e. (The bot's ore filter, D-443, hid this from the gate.)
- After M36 (D-446): Q-067 still unanswered, so M37 the World code (S-108a / b) is next after S-107e; Play steps first
  the day it lands. Specs: `07-Build-Specs-54.md`; new parts `06-…-67`.
- Workflow (D-138): too little: a gate bot that avoids a trap (the ore filter) hides it from the gate; a narrowed bot
  now gets a probe of the un-narrowed player in the next design session (this one did). Too much: nothing new.

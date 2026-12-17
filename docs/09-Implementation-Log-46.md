# 09 — Implementation Log, part 46

Continues `09-Implementation-Log-45.md` (part 45 at 7.4 KB after session 360). Newest last.

## Build 361 — S-107c1 the Antipode's banner + look (v1.29.302, D-439)
- S-107c split (D-439): c1 here, c2 = sounds, map, Guide, ending. `bossbar.js` names "The Antipode" from its rise
  within BOSS_WAKE_R of its body, bar by `held`. `antiview.js` takes the draw from `anti.js` (now 174 lines): rise ring,
  parted plates when open, pulsing ghost while pinned, bored-cell rims (`a.marks`, ANTI_MARK_S 2 s). New
  `tests/antiview.cjs` (node + browser, in smoke); fails on the old code (no `antiview.js`). `anti.cjs` still green.
- Looked (`ANTIVIEW_SHOT`, 390 × 844): free, a filled gold rhombus in the round room; pinned against the bedrock, two
  hollow plates with the white seam, clearly different from shut; Surge, the solid gold return line onto the core.
  The banner sits under the bank card, clear of the HUD. No bug.

## Design 362 — the Antipode played: one bore per pin, a pin stalemate → D-440 (v1.29.303)
- Probe (scratch, `updateAnti` + the real beam: 5.4 / s, reach 7.5 cells; 8 seeds × Drift / Surge): the re-formed room
  is identical on every seed. A bot stepping to the nearest spot whose mirror is ≥ 1 cell deep in rock downs it in
  49.5 s (24 pins of exactly 1.2 s = one bore each, 30 bores), Drift = Surge; Surge hurt 4 hp (1 return hit). Standing
  still holding the beam: Drift 0 hurt, never downs it; Surge ~7.7 hp / s.
- **B-169** (design, fixed in c2 by D-440): a mirror point < ANTI_PIN 0.75 cell inside rock = stopped, shut, no bore,
  ghost half in the wall; a "mirror is rock" bot stalls for good after 9 pins. ANTI_PIN 0.4 or 0.35: down in 46.7 s.
- Looked (`ANTIVIEW_SHOT`, 390 × 844, pinned): banner clear under the bank card, plates read, ghost in the bedrock faint
  but visible; no minimap mark yet (c2). Specs: S-107c2 / d refined in `07-Build-Specs-53.md`. Next: Build 363 c2.

## Build 363 — S-107c2: the pin fix, the Antipode's sounds, map mark, Guide row, ending n / 4 (v1.29.304)
- ANTI_PIN 0.75 → 0.4 (D-440, B-169 fixed); new `anti.cjs` check pins a mirror 0.2 / 0.3 cell inside the rim's face
  within 1.5 s: 0 / 16 before, 16 / 16 after. The spec's 0.5 cell passes on the old code too (gap 0.88), so not used (D-441).
- Sounds (`audio.js`): antiRise / antiOpen (throttled 0.5 s, on each new pin) / antiBore / antiUndone; offline peaks
  -35 / -38.5 / -39 / -32.6 dBFS, all under the sting's -31.4, < 0.2 % above 2 kHz.
- Map: `antiMark` / `drawAntiMark` (`antiview.js`, drawn by `hud.js` for minimap + map); legend row "Antipode". It made
  the landscape legend overflow at Large (568 × 320) → tighter columns (D-441). Viewed: the 390 × 844 minimap mark (small,
  gold, clear of the core's arrow) and the 568 × 320 Large legend (both columns inside the map's height).
- Guide: "The Antipode" row after the Triad's; ending counts 4 bosses (`ending.cjs`, `triadview.cjs`, `bossmarks.cjs`
  updated from 3). Changelog v1.25.276–279 archived word for word (05 near the cap). Next: Audit 364, then Build 365 S-107d gate.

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

# 07 — Build Specs, part 31: M23 the Chord (Design 237, D-286)

Continues `07-Build-Specs-30.md` (M22 built). Build order: S-89a → S-89b → S-89c. One PR each (D-063), each usable end
to end (D-139). Numbers in `config.js`, never inline. Logic in a new `chord.js` (`game.js` 567 / `render.js` 575 lines:
a call and a draw hook there at most; a file past 600 lines splits in that PR).

**Why (D-286):** four beam modes (Focus, Wide, Pulse, Arc) are researched, but rock and ore pay the same whichever one
cuts them, and the Feint (M19) is the only reason to aim. The Chord is a cluster of resonant rock that pays only when
every cell of it breaks within a few seconds: one rule in both modes (D-152), you carve the approach first (pillar 3),
and the loop closes (find → carve → strike → bank). A cell type and a timer, not a new layer.

## S-89a — Chords: sites, the strike window, the pay, the silence, save
- **Cell:** `T.CHORD` 17 (`MATERIAL`: hp `CHORD_HP` 0.7, × the ring's `hpMul` as rock; `yield: null`; edge
  `CHORD_EDGE` '#c6ff5a', fill a dark of it). Start lime; `colours.cjs` adds it with a ΔE bar vs every ring's rock /
  dense edge and every ore edge, and Build moves the hex if a pair fails. Solid for movement, hunters' fields, light.
  Not in `ORE_KIND` (the Echo's Mine never targets one), not in the Burrower's `DIG` (creatures never break one).
- **Sites:** `chordSites(seed, size, spires)` (seeded stream `'chord'`, chosen in `Game` after the Gel, as Anomalies):
  `CHORD_COUNT` = { veil: 6, deep: 6 } on every size, the centre cell d in the ring's band and ≥ 3 cells inside it,
  ≥ `CHORD_GAP` 8 cells from each other and from every vault, Spire and gel pocket centre, `CHORD_TRIES` 40 a site.
  **Shape:** 3 or 4 chord cells on the 16 cells at Chebyshev distance 2 around the centre, ≥ 2 cells apart from each
  other (no two touch), each one only if it is ROCK or DENSE (never ore, Lumen, a shell or bedrock). The centre and the
  ring at distance 1 are left as generated: the player carves in. Picks use a fresh `seededStream(seed, 'chord:' + k)` per
  site, so one site never shifts another or any earlier placement (D-025).
- **Rule:** the first chord cell of a site to break opens its window, `CHORD_WINDOW_S` 4 s of play. Breaking the rest
  inside it **resolves** the chord; the window lapsing **silences** it: its standing cells turn to the ring's `T.ROCK`
  (same hp as rock, no yield), and the broken ones paid nothing. A cell not hit for `CHORD_HEAL_DELAY` 1 s loses its
  damage at `CHORD_HEAL` 1 hp / s (× its hp), so pre-cracking every cell does not make the window a formality.
- **Pay (resolved):** a burst at the last cell, as a cache: `CHORD_PAY` = { veil: { shard: 6 }, deep: { prism: 3 } } per
  chord cell (worth 6 / 9 a cell, 18–36 a chord). No ●: Lumen stays the Deep's ore (research pacing).
- **Beam modes (no new code beyond the cell type):** Arc arcs a chord cell to others of `T.CHORD` (its "same type"
  rule); Pulse pierces through the distance-1 cell; Wide's side rays may crack two. Each mode suits a shape; none is needed.
- **Feedback (minimum, the look comes in S-89b):** cells drawn in `CHORD_EDGE` as ore; toasts "Chord resolved +n ◆"
  (the pay) and "The chord fell silent".
- **Save** (format + 1, an upgrade step, D-005): `chords` = one byte a site (0 live, 1 resolved, 2 silenced); silenced
  cells re-stamped ROCK on load. The window is not saved: a reload during one silences that chord (no free retry, no
  strand). An old save: a site with any explored cell is skipped (`chordSkip`, D-023's way, as `gelSkip`).
- **Edge cases:** a mode switch or death keeps the window running; the page hidden pauses it (play time); a Lens
  rift / Lock / boss / Weave / Geode never stamps a chord cell (Geodes grow into `T.ROCK` only, so a silenced cell may
  become a slot, which is fine); a chord cell broken by a Pulse that also breaks the last one in the same frame resolves.
- **Checks (`tests/chord.cjs`):** sites are seeded and stable, never on ore / vault / Spire / gel, ≥ 8 apart, 3–4 cells
  none touching; 64 seeds × both sizes fit ≥ 5 a ring; break all inside 4 s → pay once, in the ring's ore; let it lapse
  → standing cells ROCK, no pay; heal undoes a pre-crack; save / load keeps states, a mid-window reload silences;
  an old save skips seen sites; Echo / Burrower leave chords alone. Each fails on v1.17.178.

## S-89b — Chords read: hum, tell, sound, map, Guide
- **Look:** a live chord's cells pulse together (`CHORD_PULSE_S` 1.6 s, alpha 0.6–1; still under reduced motion).
  An open window: its standing cells blink at 4 Hz and a thin arc around each drains over the window (the countdown).
  Silenced cells draw as plain rock; resolved ones are open floor.
- **Sound:** a struck cell plays one note of a chord (sines; the site's notes are 3–4 of a fixed major triad + 9th, in
  break order), a resolve plays all at once, silence a low damped thud. Levels in `tests/audio.cjs` below the pickup tick.
- **Map:** a live chord seen (any cell explored) draws a small lime triad mark on the minimap / map; a legend row
  "Chord" (`maplegend.js`), noted only once one is seen (17 kinds must still fit 4 lines at 320 Large: re-measure,
  D-284). Resolved / silenced chords leave no mark.
- **Guide:** a row under Resources (after the ores; `guide.js`): "Chord — lime rock in the Veil and Deep. Break every cell within 4 s and it
  pays; too slow and it falls silent. Carve in first. Arc and Pulse help."
- **Checks (`tests/chordmap.cjs`):** pulse in sync, blink only in a window, map mark only once seen and only while
  live, legend row, Guide card, three audio levels; one 390×844 screenshot viewed.

## S-89c — `chordrun` gate: solvable for everyone, fair in both modes; M23 ✅
- **Solvable (deterministic, no bot):** 64 seeds × both sizes, every site: from its centre cell, the time to break
  the other 2–3 cells in turn (cell hp × ring hpMul / dps + a 0.25 s turn each) ≤ 0.8 × `CHORD_WINDOW_S` at Focus
  Beam Power L0 in the Veil and L2 in the Deep, and every cell within L0 Beam Range (96 px) of the centre.
- **Fair (bot, as `gelrun` / `geoderun`):** 32 seeds × 20 min, mid build, hunters on: the bot carves to a seen chord's
  centre and strikes in order. Gate: chords resolved / struck, Surge ÷ Drift, 0.8–1.25 (a 90 % interval printed);
  report the chord share of banked worth (expect ≤ 10 %: a find, not a farm), and resolves by beam mode.
- In smoke via `gates.cjs` (TIME line). Pass → M23 ✅, VERSION 1.18. A miss is tuned in `CHORD_WINDOW_S` / `CHORD_HP`
  only, each read at 32 seeds (D-253), and logged in `09` either way.

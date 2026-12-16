# 06 — Decisions log, part 65

Continues `06-Decisions-64.md` (part 64 at 7.9 KB after D-429; same rules: supersede, never edit; list rejected
alternatives). D-430 on.

## D-430 — dense rock's mark: two corner ticks, painted in the chunk cache (Build 353, S-106b1)
- A dense cell gets ⌜ top left + ⌟ bottom right (inset 6, arm 8, 2 px, alpha 0.5, its ring's dense edge colour;
  `DENSE_MARK` in `config-2.js`), drawn by `terrain.js paintDenseMarks` after the facets, every ring, facets on or off,
  one path per colour. Rock stays plain. `tests/colours.cjs` now holds each ring's rock vs dense (edges + fills, 10 pairs)
  by the proved shape `dense`; `tests/densemark.cjs` checks the ticks per cell and that idle frames repaint no chunk.
- Rejected: the spec's other option, an inner square (pass 1 already strokes a faint inset square on every cell, so a
  square reads as "more of the same"; the facets also refill it away); a per-frame overlay (a cost every frame for a
  static read); a glyph in pass 2 with the ores (would read as ore, and glows).

## D-431 — a chunk paint starts from a clean canvas state (Audit 354, B-168)
- `terrain.js paintChunk` sets `lineCap` butt, `lineJoin` miter, `globalAlpha` 1, `shadowBlur` 0 right after its
  transform, and `paintGel` sets its own cap: a reused chunk canvas paints like a fresh one, and a pass that changes the
  cap (the dense ticks' square, pass 3's round) cannot reach a later pass. Second leak of its kind (B-127), so it gets
  a check: `densemark.cjs` paints every gel + dense chunk from a context left at 'round' and wants butt rims.
- Rejected: `save()` / `restore()` around each pass (more lines per pass, and every new pass must remember it); resetting
  only after `paintDenseMarks` (leaves the round-cap leak on graphics Low).

## D-433 — the old-phone budget holds; M35 ✅ v1.29 (Build 356, S-106c)
- Probe (`AUTO=1 VP=phone RATE=6 tools/perf.cjs`, new `AUTO` option: logs each step Auto takes and frame time per level):
  Auto steps L0 → L1 at 3.0 s and → L2 at 6.0 s in both loot and surge. Fixed-level runs, L2 ÷ L0 mean frame: loot
  38.3 / 127.1 = 0.30, surge 20.5 / 85.5 = 0.24 (inside the Auto run 0.24 / 0.27). Both under the spec's 10 s and 0.6 bar,
  so no draw code changes. At L2 the loot run's biggest steps are pickups (31 %) and light (22 %): the place to look if a
  tester's phone is still slow. S-106c was M35's last slice: M35 ✅, VERSION minor 1.29 (D-046).
- Rejected: caching the pickup sprites anyway (the bar is met; a cache adds bookkeeping with no measured need); a smoke
  check on Auto timing (headless software raster, minutes per run, ratios drift with machine load: a probe, not a gate).

## D-432 — an ore ping is its pickup glyph at 0.45 scale (Build 355, S-106b2)
- `oreping.js orePing` draws the pickup's own path (render.js: ◆ 3 × 5, ▲, ● r 3.5, ≈ two waves, ⬟ r 4.5) scaled 0.45, so
  a ping is 3–4.5 px: one fill (a stroke for ≈) per mark, in `hud.js drawMinimap` for every ore mark and in the legend's Ping
  row (colour → ore via `PING_KIND`). Cache and Anomaly pings stay 4.5 px squares. `colours.cjs` adds the 10 ping pairs
  with shapes proved from `oreping.js` + its two callers; `oreping.cjs` counts one draw per mark and fails on v1.28.295.
- Rejected: text glyphs at ping size (fonts hint to mush below 6 px and cost a text layout per mark); bigger squares (size
  is the Anomaly / cache cue); a separate ping sprite cache (40 marks at most per ping, paths are cheaper than the bookkeeping).

## D-434 — the fourth boss is the Antipode: it mirrors your position; pinned by rock = open (Design 357)
- Play-test (`bossrun`, 8 seeds × 3 bosses): every boss is a rule learnt once, then a 40–70 s beam, and Surge deaths are
  0 in all 24 runs. None of them answers where the core stands. The Antipode's one rule is the core's mirror point
  (intent I = C − 1.5 (P − C)); it can only stand on open floor, so rock between it and I pins it, and only a pinned
  Antipode takes damage (intent vs realized, drawn as a ghost at I). It bores toward I while pinned, so each pin ends
  and the player must move round. Surge returns the beam from I: buried in rock when pinned, straight back when not.
- It rises in the Gyre's open lair once the Gyre is down (no new stamp, no skip list, so no explored Shoal strands it;
  D-023). The Triad's rise is named as Gyre + Crucible, never "all bosses". Save 45 `anti` flag; fight state unsaved (D-158).
- Pillars: Drift and Surge get the same rule and reward (Drift never hurts, Surge's hurt is the mirror); top-down
  geometry (a rhombus); one small complete system with no new progression unlock. The gate adds "at least one return
  hit in 8 Surge runs" so the fourth boss can hurt.
- Rejected: a light-eating boss (dark reads on phones, fresh off M35's accessibility work); a timing / rhythm boss
  (taps on a beat are hard on touch and cannot be heard by every player); a rock-weaving boss (the Triad is already
  terrain-as-shield); a new lair in the Deep (a stamp into explored worlds needs a skip list); a second mirror phase.

## D-435 — the wait for Q-067 is filled with the fourth boss's specs, built as M36 (Design 357)
- The Play steps (`04-Roadmap-10` item 2) still wait on the owner's Q-067 and package id; nothing in M27 can move
  without them. The fourth boss was the plan's next item after launch and needs no owner step, so Design 357 specs it
  (`07-Build-Specs-52.md`, S-107a…d) and the Build sessions take it in order. Once Q-067 lands, the Play steps go first.
- Rejected: idle Build sessions on polish with no spec (D-139 wants usable slices); cycle depth first (item 5: only if
  play data shows New Cycles are played, and there is none before launch); a new ring (parked, the riskiest item).

## D-436 — the Antipode as built: pinned = stopped short; a reset puts it to rest (Build 358, S-107a)
- `anti.js` per `07-…-52`: a 12 px body moved by `body.js` (slides along rock, never inside a cell); **pinned** = I in a
  solid cell, ≥ ANTI_PIN short, and the body realized < 0.2 of its step this frame (so it is not pinned while still
  sliding toward a corner). The bore opens the first solid cell on the line to I (`solidOnLine`, the Triad's DDA).
  Shut, it stays a beam target that takes 0 (the Triad Nodes' rule), so a shot at it never passes through to rock.
- The reset (away > 2 × BOSS_WAKE_R for ANTI_RESET_S) puts it back **at rest**, whole, not just healed: a live Antipode
  sets `bossAwake` every frame, so weather and rifts would never start again (B-159's lesson from the Triad).
- The Triad's rise names the Gyre and the Crucible (`triad.js bothDown`), never "every boss". Save 45 `anti` 0 / 1.
- Rejected: pinned = I solid alone (it opened while still gliding along a wall); shut = not a foe (beam passes through).

## D-437 — the Antipode's rim re-forms at each rise; ANTI_K 2 (Audit 359, settles Q-079)
- At each rise, open cells further than ANTI_ROOM 3.5 cells (centre to centre) from C and within ANTI_R 7 (Chebyshev)
  turn to rock (no yield), except a doorway (≤ ANTI_DOOR 1.2 cells of the ray from C toward the core), cells a body or a
  placed thing holds, and vault / Spire floors. Never saved (a reload reads generated terrain); a re-rise re-forms it.
- ANTI_K 1.5 → 2: every spot in the round room mirrors into the rim; a core 2 cells out pins it 5.0–5.1 cells away on
  every bearing but the door's, 8 / 8 seeds (mid build reach 5.6; before, 6 / 8 seeds never pinned). Supersedes D-434's
  K and `07-…-52`'s "stand near a wall": stand ~2 cells out. A pin at 2 cells lasts one bore (1.2 s): S-107d tunes.
- Rejected: a fence (the lair edge pins like rock: a second rule beside rock, never bored); a larger K alone (no rock
  within ANTI_R on most bearings); the 9 × 9 lair's own edge (≥ 7.4 cells off, beyond mid reach).

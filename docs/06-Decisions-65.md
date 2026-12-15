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

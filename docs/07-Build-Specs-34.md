# 07 — Build Specs, part 34: grow an older world (session 249, owner ask, D-302)

Continues `07-Build-Specs-33.md`. An owner ask goes first (D-235): S-93a → S-93b, then M25 (S-92a…c). One PR each
(D-063), each usable end to end (D-139). `game.js` 575 / `main.js` 570 / `config.js` 586 lines: a call there at most;
logic in a new `grow.js`. Measured numbers below are from session 249 (`node`, seeds 1…100 / 1…1000).

## S-93a — Grow: a 160 world becomes a 256 world in place, progress kept
- **Frame:** a grown world is `size` 256 with `frame` 160 (saved). Offset `O = (256 − 160) / 2` = 48 cells (derived,
  never tuned). `new World(seed, skip, 256, 160)` builds the 160 world (its own `vaultSkip`) as `world.inner`, then
  composites: cells and `rings` inside the square [48, 208)² are the 160 world's, shifted; its 2-cell bedrock border
  takes the 256 world's generated cells there (ring stays Deep: the edge opens, D-302); outside is the 256 world's
  terrain, rings by distance (all ≥ Shoal, since the square's edge is d 80 on the axes) and Tide / Calx ores.
  The square's corners (d 80…113) stay Deep: explored ground never toughens (Shoal 8 736 cells vs 13 884 fresh).
- **Vaults:** `vaultSites(seed, w, h, frame)`: with a frame the inner 'vault' list is the 160 one shifted (measured
  identical to the 256 list's first 6) and an outer draw is refused when its 7×7 is within `VAULT_HALF` + 2 of the
  square (naive: 99 / 400 land on it; filtered: all 4 placed in 1000 / 1000 seeds, 44 % Shoal). The world keeps the
  unskipped list as `world.allVaults`; `anomaly.js`, `vent.js`, `boss.js`, `lock.js` read it instead of calling
  `vaultSites` (one source, so a frame can't be forgotten).
- **Inner sites from the frame:** everything in Hearth / Veil / Deep is placed on `world.inner` with its own code and
  shifted by O: Spires (saved anyway), anomalies of rings 0–2, gel pockets, chords, seeps (one helper
  `framed(world, fn)` in `grow.js`; cell-index lists remapped). Measured: anomalies match the naive 256 draw, but gel
  differs in 36 / 100 seeds, chords 12, seeps 17 (GEL_EDGE, outer-vault blocks), so the frame is the one rule.
  Shoal / Kiln content (anomalies 3–4, vents, lairs, Locks, Undertow, swarm, Overdrive, Chart) comes from the grown
  world unchanged: each already reads `world.rings` (12 / 12 anomalies, both lairs, ~125 vents placed in 100 / 100).
  Site order is kept, so saved indices (`anomalies`, `vaultSkip`, `gelSkip`, `chordSkip`, `seepSkip`) stay valid.
- **`growSave(s)` (pure, `grow.js`):** returns a new save, `size` 256, `frame` 160; `explored` / `broken` re-packed
  into 256² at +O; every coordinate shifted: `player`, `pickups` (+O·CELL px), placed items, `geodes`, `geodeLoose` (cell index
  `i` → `(y+O)·256 + x+O`), Spires (x, y, `keep`), seep floods; `bosses` stays [] (new lairs stamp as for an old
  save). Bank, upgrades, Nexus, Research, craft, records, stats, cycle, ended carry as they are. A check lists
  `toSave()`'s keys: each is in the shifted list or the coordinate-free list, else it fails (a future field can't
  be forgotten).
- **Save (format + 1):** step `frame: 0`; `saneSave` accepts `frame` 0, or 160 only with `size` 256.
- **Title:** when `missingContent(size)` is non-empty the D-228 note gains a "Grow this world" button. Confirm text:
  "Grow this world? The bedrock edge opens onto the Shoal and Kiln; your bank, upgrades, Research, map and Spires stay.
  This can't be undone." Then `growSave` → `new Game` → persist. If either throws, the old save is untouched and a
  toast says the world couldn't grow. A grown world's note is ''. New World / New Cycle are unchanged (fresh 256).
- **Checks (`grow.cjs`):** 64 seeds: every inner cell, ring, vault, Spire, anomaly 0–2, gel, chord and seep of a grown
  world equals the 160 world's shifted; outer vaults never touch the square; Shoal / Kiln anomalies, vents, lairs
  present. A played 160 save (bank, matrix, Research, Beacons, Relays, a woken seep, a taken anomaly, a lit Spire) grows:
  each item sits on the same cell type, bank / upgrades equal, broken cells open, Overdrive buyable, Chart on.
  Reload round trip; the button only on a 160 save; a throw leaves the save. Generation: 27 ms vs 19 ms fresh 256
  (one-off on load); bitsets 4.3 → 10.9 KB each. Fails on v1.19.190 (no `frame`).

## S-93b — Grow: the opened edge reads
- First load of a grown world: one toast "The edge has opened: the Shoal lies beyond" (saved `grownSeen`, format + 1).
- Map view: the old square's edge as a faint dashed outline (legend row "Old edge"), only in a grown world.
- Guide: the title card names Grow. `tools/perf.cjs` gets a `grown` scenario: frame time ≤ 1.05× fresh 256 at `VP=phone`.
- Rejected here: a cut-scene or camera pan (the toast + the open wall are enough); re-ringing unexplored old corners
  as Shoal (Q-063).

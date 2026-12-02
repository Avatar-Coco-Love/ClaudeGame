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

## S-93b — Grow: the opened edge reads (refined at Design 252, D-305)
- **Toast, on the grow:** `growui.js`, right after `start(grown)`: "The edge has opened: the Shoal lies beyond"
  (5 s, the ring toast's tier). Not saved: no `grownSeen`, no format bump (the grow is one click; the map outline below
  stays for good). A reload of a grown world shows nothing new.
- **Map view only:** in a grown world (`world.frame`), `drawMinimap` with a `view` (the big map) strokes the old
  square [48, 208) cells as a dashed line, `rgba(255,255,255,0.35)`, 1 px, dash 4 / 4 map px, under the marks and over
  the cells, drawn whether explored or not (it is knowledge the player had). The minimap skips it (1 px dashes at its
  scale read as noise). `kinds.set('edge')` → legend row "Old edge" (a short dashed line glyph), last in the order.
- **Guide:** the Menu card line becomes "Back to this title: Continue, Settings, Guide; an older world can Grow there."
  (one line at 320 px: measure it; else drop "there").
- **Perf:** `tools/perf.cjs` `grown`: a 160 save grown, the core at d 78 east (Deep, the old edge) with the map shut;
  median frame ≤ 1.05× `far` at `VP=phone`. Not in smoke (perf is a tool).
- **Checks (`grow.cjs`):** the toast fires once on the grow and not on a reload; the map's `kinds` holds 'edge' in a
  grown world only (a fresh 256 and a 160 never); the legend row shows; Guide line fits 320×568. Screenshot the map.
- Play-test (Design 252, seed 77, 40 seeds measured): the band just outside the square is Shoal 82 %, Kiln 18 % (the
  corners, d > 104); half of it rock. "Entering the Kiln" already fires when a corner steps Deep → Kiln, so no extra
  warning. In play nothing marked where the old world ended: the outline is the one fix.
- Rejected here: a cut-scene or camera pan; a saved first-load flag (format + 1 for one toast); the outline on the
  minimap; a world-space line on the ground (the edge opened, D-302); re-ringing old corners (Q-063, closed by D-305).

## S-92a in a grown world (note for Build, D-305)
- Bolide sites sit in the Veil / Deep, all inside a grown world's square: place them with `framed()` (as gel / chords
  / seeps), so a 160 save that grows later keeps its bolides. `bolides` x, y go in `growSave`'s SHIFTED list (+48),
  `bolideSkip` in FREE (indices); the key-list check in `grow.cjs` fails until they do. Add 16 grown seeds to
  `bolide.cjs`'s placement check.

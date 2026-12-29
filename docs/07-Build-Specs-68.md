# 07 — Build Specs, part 68: the map's opening view; the Burrower read again (Design 432)

Continues `07-Build-Specs-67.md`. One PR each: **S-122** (Build 433), audit 434, **S-120b** (Build 435). No save change in either. *Measured* = run in Design 432 on a scratch copy of v1.40.372.

## S-122 — the map opens on what you have explored
**The fault.** The map view always opens 160 cells wide. A new world has 24–27 cells explored: 54–58 px of a phone's 358 (*measured*, 12 seeds a mode).

**The rule.** It opens on the **explored box** (the smallest square window round every explored cell), 8 cells to spare on each side, never closer than 64 cells, never wider than 160. When the box plus its margin needs 160 or more: today's view, 160 on the core.

| Bot (never sent home by a lost way: faster than a person) | start | 1 min | 2 min | 3 min | 5 min | 8 min |
|---|---|---|---|---|---|---|
| opens at, median cells, start build Drift | 64 | 100 | 103 | 113 | 160 | 160 |
| the explored box on a 358 px map, now → then | 58 → 145 | 188 → 301 | 195 → 302 | 217 → 307 | 333 | 358 |

So it is a first-minutes change; it is today's map from about 5 bot-minutes on. Surge and a mid build: the same within a few cells.
- **Why 64:** half the Hearth and some dark stay round the first blob, so it reads as a place in something bigger; at 32 or 48 it reads as the whole world. Viewed at 390 × 844, 844 × 390, 1280 × 800, 320 × 568 Large.
- The box also takes in an open rift and a Wanderer (their marks can lie past it). A ping reaches 12 cells and the core reveals 7, so the margin holds it. The Nexus and "You" are always inside: both stand on explored cells.
- **A leaning world opens as today** (160): there the map draws its family's unseen sites, dim, as a route to plan (S-105b). The HUD minimap doesn't change (it is the aim corner, D-252).
- Zooming out still reaches 160, in to 32. **⌖ shows whenever the view isn't the opening one, wider too**, and goes back to it.

**The catch: the Spire rings.** At 64 and 74 cells out they leave a narrow window, and they are there to say how far.
- While a Spire is unseen and less than a quarter of the inner ring is inside the window (72 points on it), the map says it in words, low in the picture: **"Spires: 64–74 cells out"** (from `SPIRE_D`), in the Spire colour with a dark rim, 12 px, 14 at Large.
  That holds at any zoom or pan, so today's zoomed-in map gains it too. No direction, as before (D-459).
- The legend's "Spires" row with the dashed ring goes while the words stand (the row names a mark that isn't there). A seen Spire inside the window still lists "Spire".
- At 100 cells round the Nexus 14 % of the ring shows, in four corner scraps: words. At 108, 28 %: rings.

**Code** (prototyped; 0.2 ms a box on 256 × 256, once an open):
- `config-2.js`: `MAP_OPEN_MIN` 64, `MAP_OPEN_PAD` 8, `BAND_SEEN` 0.25.
- `mapgesture.js`: `exploredBox(world)`; `home()` builds the view above once and keeps it until the map opens again (`show()` clears it; the world holds still while it is open); `zoomed()` compares `|cells − home.cells|`, not `<`. `maxCells()` stays the zoom-out stop.
- `spirehint.js`: `bandIn(g, win)` and `drawBandNote`; `drawSpireBand` skips the legend note under `BAND_SEEN`. `hud.js` draws the words last, in canvas px, map view only.

**Checks.** Of the 22 test files that open the map, three fail on the prototype, each because it takes 160 at the start for granted: `mapzoom.cjs` (5), `spireband.cjs` (1), `grow.cjs` (1). They set the wide view first (`gesture.v = clamp({ …, cells: 160 })`);
what they check stays. New, in `mapzoom.cjs`, failing on the old code: a new world opens at 64 with the whole box inside; a planted 90-cell box opens at 106 on the box's middle; 144 or more → 160 on the core; a leaning world 160; ⌖ after zooming **out**;
an open rift past the box is inside. In `spireband.cjs`: words and no legend row at 64, rings and no words at 160, neither once all are seen or in the tutorial. The words fit at 320 × 568 Large. The Guide's Map line stays; `08`'s map line; changelog.

**Rejected:** opening on the core at a fixed closer zoom (a trip out leaves the Nexus or the way back off the picture; the box holds both); a floor of 48 or 32; opening wide until the first upgrade or once the goal is named (that is just when the blob is small);
wide enough for the rings always (148 cells: today's map); an arrow or the rings squeezed onto the edge (reads as a direction); easing from wide to close on open (motion each time for one glance); remembering the last zoom (D-254).

## S-120b, read again after S-121: bite 1, and it comes a little more often
Supersedes the numbers of S-120b in `07-Build-Specs-66.md`; its reasons and its rerun list stand. *Measured* on today's movement and bots. Kiln = haul with ÷ without, Drift / Surge (0.85–0.95 each, gap ≤ 0.05), 96 seeds from 1 and from 97:

| Lunge / bite / a kill pays / gap between visits | Kiln 1–96 | Kiln 97–192 | verdict |
|---|---|---|---|
| 22 / 3 / belly + ◆ + ▲ / 20–30 s (shipped) | 0.885 / **0.979** | 0.876 / **0.986** | out |
| 28 / 1 / belly / 20–30 s (the old spec) | **0.951** / 0.938 | 0.945 / 0.932 | out by 0.001 |
| 28 / 2 / belly / 20–30 s | 0.885 / 0.938 | 0.867 / 0.932 | gap 0.053, 0.065: out |
| 28 / 1 / belly / 20–30 s, 7 hp | **0.952** / 0.921 | – | out |
| **28 / 1 / belly / 16–24 s** | **0.937 / 0.933** | **0.942 / 0.936** | passes both |

- **Do the last row:** `BURROW_DMG` 28, `BURROW_BITE` 1, `BURROW_EVERY_S` [16, 8] (from [20, 10]), a kill pays its belly only (keep the prism draw). One knob that costs both modes alike pulls the pair off the edge; the bite is too coarse for it (1 → 2 is 7 points).
- With 2 Wards: 0.942 / 0.915 on 96 (≤ 1.00). Shoal on the whole trip (its creature is untouched): 0.896 / 0.921 on 32, 0.899 / 0.915 on 96: move that gate to `--seeds=32`, as specced. `echobot --orders` passes on 144 seeds (level 2: shares 33.8 / 22.6 %, Auto ÷ Defend 0.904, added gain 1.332).
- **Temper needs 288 seeds, not 96.** Surge ÷ Drift (0.8–1.25) on 1–96 / 97–192 / 193–288: shipped **0.741** / 0.930 / 0.941; the new Burrower 0.840 / **0.793** / 0.831. Sets of 96 fall on either side of the floor with nothing changed: only 36–62 veins a mode are cleared in each.
  **Pooled: 0.859 shipped, 0.820 new**, 1.33 → 1.47 deaths a run, vein ÷ mine 1.00 / 0.90. Same bounds. `temperrun` gets `--threads` (as `huntrun`, D-523); about 27 CPU-minutes, cached after.
- **First fix its bot** (the readings above have it): it drops a vein past `DETOUR` 30 cells and picks it again at 30, so when the way round starts outward it flips between the two for the rest of the run (Drift seeds 11 and 52: 515 and 427 "left"). Drop it past `DETOUR` + 6. Prove `left` ≤ 20 a run on those seeds.
- **The edge:** Temper sits 0.02 over its floor. If the build misses there: the cost is Surge's travel and healing, not the lunge, so `TEMPER_*` can't fix it and no bound moves: read `left` and the deaths near veins first.
- Order: the bot fix and the seeds on today's numbers (they must pass: 0.859), then the Burrower.

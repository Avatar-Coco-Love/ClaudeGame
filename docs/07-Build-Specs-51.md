# 07 — Build Specs, part 51: M35 Launch prep, reading and devices (D-427, `04-Roadmap-10.md`)

One PR each (D-063), each usable end to end (D-139). M35 makes the game readable on the phones and eyes Play testers
bring. Already built, not redone: Large text (S-40), key remapping (S-39), reduced motion, graphics auto. Design 352
specs S-106b (colour-blind safe reads, from an inventory of hue-only reads) and S-106c (old-phone frame budget).

### ✅ S-106a — the Large-text sweep (Build 351, D-428) (a check, then the fixes it finds)
- `tests/textsweep.cjs` (browser, in smoke): at 320 × 568, touch, `text-large`, open every overlay a player can reach
  (title, Settings, Guide and each of its sections, Version history, Feedback, the map + legend, Core Matrix, Nexus,
  Research, Crafting, Cycles sheet, the New Cycle chooser, the Ending, a toast, the tutorial card): list them in one
  array, each with how to open it, so a new sheet is one line.
- Per overlay: no horizontal scroll (`scrollWidth ≤ clientWidth + 1` on the document and on every element with text),
  every button / tappable ≥ 44 × 44 px (or its row is), no text clipped by `overflow: hidden` (an element whose
  `scrollHeight > clientHeight + 1` and is not a scroller), and its close control on screen.
- Fix what it finds in the same PR, CSS first (`style.css`, `--ts`). If the fixes are big, ship the check with a known-
  failures list (each named, with a B-xxx) that only shrinks, and fix them in S-106a2.
- Checks: the sweep itself; one screenshot of the worst overlay before / after, viewed. Fails on old code only where it
  found something; if it finds nothing, prove it can fail by shrinking a button in a test page.

## Design 352: measured gaps (D-429)
`tests/colours.cjs` (S-40) already holds every listed pair at CIE76 ΔE ≥ 25 under normal vision and the three CVD
simulations, or proves a shape difference. Two reads escape it because their shapes vanish or never existed (ΔE normal /
deuteranopia / protanopia / tritanopia):
- **Rock vs dense** (no glyph, `terrain.js` skips both; `world.look`): Hearth edges 20 / 8 / **2** / 21, fills 9 / 2 / 4 / 6;
  Kiln edges 32 / 21 / 34 / 16; Shoal 48 / 34 / 38 / 19. Dense costs more to mine and blocks the beam longer.
- **Minimap ore pings** (1.5 px squares, `hud.js` S-11): Shard / Prism 123 / **18** / 50 / 121; Prism / Calx 47 / 15 / 17 / 61;
  Shard / Calx 78 / 21; Shard / Tide 35 / 28 / 19. Anomaly pings are bigger (2.25 px): size already separates them.
- Not gaps: Lair octagons (one per ring, ΔE ≥ 51); Drift / Surge cards (named); Anomaly kinds (pass, hexagram shared).

### ✅ S-106b1 — dense rock reads by shape (Build 353, D-430)
- A dense cell gets a mark in the terrain cache: two short inset corner ticks (or one inner square at 0.35 alpha of its
  edge colour), drawn once per chunk, no per-frame cost. Rock unchanged. Every ring, both modes. One rule, no setting.
- Checks: `colours.cjs` adds rock vs dense edge per ring with shape `dense` proved from the draw code (fails today:
  Hearth 2 under protanopia, no shape); a chunk redraw count unchanged; a Hearth screenshot, normal + protanopia, viewed.

### ✅ S-106b2 — minimap pings carry the ore's shape (Build 355, D-432)
- On the minimap and big map, an ore ping draws its glyph at ping size (◆ ▲ ● ≈ ⬟ at 3–4 px, the pickup's path scaled)
  instead of a square; cache and Anomaly pings unchanged. The legend's ping row shows the same shapes.
- Checks: `colours.cjs` adds the 10 ping pairs with their shapes proved from `hud.js`; a ping draw stays O(marks).

### ✅ S-106c — the old-phone budget (probe first) (Build 356, D-433: bar met, no draw change, M35 ✅)
- `tools/perf.cjs` at `VP=phone`, 6× throttle, Auto: report when Auto reaches each level and L2 ÷ L0 frame time in the
  loot and surge runs. If Auto settles at L2 within 10 s and L2 ≤ 0.6 × L0, record it and close (no code); else find
  the costliest step at L2 (`SKIP`) and drop or cache it. Headless rasters in software: read ratios, not ms (S-15).

# 09 — Implementation Log, part 58

Sessions before audit 444 are in `archive/`. Newest at the end.

## Audit 444 — the newest code; two warnings a phone could not play; B-212, B-213 (v1.40.385, D-541)
- No subagent tool: sweep in-session (D-232), newest first: `anomaly`, `home`, `toast`, `finds`, `findcard`, `hail`, `log`, `logui`, `endcard`, the held drones in `music`, and what they stand on.
- **B-212 fixed** (the lead from 443): the second ring's locked vault never told its rule. After the Shoal's card a player met the Kiln's ring, whose beam only sparks grey, and nothing said why, no dot on ▤ either; the words were in the Log, unmarked. Each ring's now has a card of its own (`untoldRow`; `locks` holds 1 met, 2 told).
- **B-213 fixed** (F-16's kind, open since 443): through the phone model the Burrower's rumble stood at −97 dBFS and the Heart-bare tone at −91, the music at −62. The rumble warns of the hardest hit in the Kiln: on a phone there was no sound of it. Each has a thin voice now: −61 and −60; on headphones ≤ 1 dB louder, all old ceilings hold.
- Same measure, not changed: the boss layer −86, the Kiln's Surge music −77 (`04-Roadmap-12.md`).
- Radiance's words said only ore you break; since 443 all loose ore in the light banks.
- **Read and right:** a refused star (a kind on, asleep, beside a Relay, just taken), loose ore against Motes, buffs and a full hold, the toast's two lines, both lock texts against `lock.js`, D-534 … D-540 against the code. No `confirm()`. No file over 600 lines.
- **Performance:** `perf.cjs` on a phone's screen: drawing takes 3.3–6.3 ms a frame in all seven scenes it reached, no scene stands out (cut off before the pack).
- **Proof:** on v1.40.384 the new checks in `findcard.cjs` and `audio.cjs` fail.
- Sessions 435–438 → `archive/`.
- Viewed at 390 × 844: the Kiln vault's card, met after the Shoal's.
- **Workflow review** (D-138). Too little: a limit written into a decision ("only in the Log") went out without asking what the player sees at that moment; and one deep sound was fixed while its two siblings were noted for later, though one measuring run covers all three. When a fault has siblings, measure them in the same PR. Too much: nothing new.

## Session 445 — Build: S-126, Arc (v1.40.386, D-542)
- `arclevels.js` (as `echolevels.js`), `ARC_LEVELS` in `config-2.js`; `ARC_N`, `ARC_CELLS`, `ARC_MUL` are gone from `config.js`. Save format 51: `arcLevels`.
- **Measured** (`tools/arcrun.mjs`, 24 seeds × 10 min, Deep, Drift, × the plain beam), as bought / both rows full: start 1.17 / 1.24, mid 1.08 / 1.27, max 1.12 / 1.39. Mid on seeds 101… and 201…: 1.06 / 1.26, 1.05 / 1.26; Surge 1.05 / 1.25. The ratios agree with Design 442; the ◆ a minute are 10 lower, since this probe starts at the Nexus and no stars are taken.
- One row alone gives 1.12–1.14 × at mid, the two together 1.27: more jumps are worth more when each hits harder.
- **`arc.cjs` moved with the design:** the ray × 0.8 → × 1; clusters 1.3–1.5 × → 1.6–1.9 × (now 1.69–1.79); rock 0.8 × → 1 ×. New: a jumped cell's crack (the old code kept none), levels, save, line width, rows in the browser. `arcrun` runs in the smoke.
- Viewed: a vein with two jumped cells cracked (1280 × 800), the two rows at 390 × 844 (there ⅝ was unreadable, so percent).

## Session 446 — Build: S-127, dim ore and the Scanner (v1.40.387, D-543)
- `oredim.js` (the rule), `ORE_DIM` and `ORE_DEEP` in `config-2.js`; `terrain.js`, `facets.js`, `hud.js`, `weather.js` read it. `SCAN_SHOW_S` 6 → 15, the Scanner's row and Guide line reworded. No save change.
- **Found while building:** the tutorial's vein was 221 dim, 85 fainter and 6 bright cells over 39 seeds; it is bright now.
- **Measured:** `perf.cjs` phone, ×4, the mining scene, 3 runs each, old and new in turn: mean 86.9 → 89.1 ms (1.03 ×), inside the runs' own spread. The dimmest gem on its rock: 1.48 : 1 (Prism in the Veil).
- **Proof** (`oredim.cjs`): with the old `markDirty` the neighbour chunk stays stale, with the old map listener the map's ore stays dim. Both fail.
- Viewed at 390 × 844: a planted field in the Deep, a tunnel through it. The first row reads as ore, the rest as shapes in the stone.
- `icons/finds.webp` and the store pictures taken again (deep ore shows in them). `storeshots.cjs` picks the site shots' size by weight, so `manifest.webmanifest` needs the new one (`shot-1` 432 × 768; the smoke caught it).

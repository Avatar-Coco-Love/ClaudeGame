# 09 — Implementation Log, part 58

Continues `09-Implementation-Log-57.md` (part 57 at 7 KB after session 441). Newest at the end.

## Session 442 — Design: Arc, dim ore, Thieves, Defend the Nexus, goals (v1.40.383, D-537)
- No gameplay code. Specs S-126, S-127 (`07-…-71`), S-128 … S-130 (`-72`). New questions Q-089, Q-090; Q-085 and Q-086 rewritten as choices ready to ask. The owner wasn't asked in this session: nothing of theirs is recorded as settled.
- **Prototyped on a scratch copy:** Arc's numbers (24 seeds × 3 builds × 14 variants), creatures on and off in both modes, a bounty in two sizes, dim ore in `paintChunk`, and a whole defence (field from the Nexus, waves, a pot, a defender with a slow, unsteady aim) over mined worlds.
- **Found:** Drift past the Deep loses 28–30 % of its time to thieves, first theft after 24 s: more than the players said, and more than `biomefoe` shows (top build, one creature, a Relay beside it).
- **Found:** Surge out there earns 0.74 of a world with no creatures. As long as Drift lost as much, the two were even; a calm Drift alone would break pillar 2. Paying for beaten creatures brings both back to about 1.
- **Found:** removing Arc's rock penalty, what the players would ask for, changes nothing they could notice. Its jumps are the gain, and they are never drawn as damage.
- **Found:** the map draws all explored ore in full colour: dim rock alone would have been given away by it.
- A perfect aim made Defend look too easy (rank 1 held with no loss); with a quarter second of delay and a swaying aim it holds 75 %, and two Wards decide the higher ranks.
- `huntrun --rings=deep,shoal,kiln --seeds=16` prints "cost FAIL" today (Drift ÷ Surge 1.56 pooled): a report outside smoke's own rows; S-128 replaces what it measures.
- Viewed at 390 × 844: ore now, dim, and pinged; the Nexus tab (963 px of content in 810: two rows more will scroll).

## Session 443 — Build: the small faults, three texts (v1.40.384, D-540)
- **B-200 fixed** (F-6): `anomaly.js` `refusal`, event `anomaly-no`; new shape `sparkle`, used in the world and by the Scanner; `icons/finds.webp` drawn anew.
- **B-201 closed, not reproduced** (F-7): `tests/bank.cjs`, 5 ores × Nexus / Relay / light × 4 screens (1280 × 800, 390 × 844, 320 × 568 and 568 × 320 at Large).
- **F-23:** `home.js` `bankLoose`. **F-16:** `MUSIC_WANDER.air`; `renderMusic` takes `phone: true` (two highpasses at 450 Hz). The Burrower's rumble and the Heart's tone are the same kind of low drone and were not measured on a phone: `04-Roadmap-12.md`.
- **D-539:** `findText(id, mode, left, lock)`, `locks` in the Log's key. The first wording made the Log's row 336 px high at 320 px Large (limit 240); cut to what fits.
- Toast under the Nexus sheet: `toast.js` writes both lines.
- Viewed at 390 × 844: a star refused, asleep, and "Deposited" over the sheet.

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

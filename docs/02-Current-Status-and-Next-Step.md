# 02 — Current Status & Next Step

_Last updated: 2026-12-02_ · **Session counter: 253** · **Version: v1.19.194**
**Scope (D-119, `01`):** M1–M24 ✅ (v1.0 = M5 … v1.17 = M22 Geode, v1.18 = M23 Chord, v1.19 = M24 Seep; milestones in `04`). Balance: S-86 built (D-269). M21–M23: D-271…291. M24 Seep: S-90, S-91a…c ✅ (D-296/297/301, `seeprun`). Owner's Grow (old 160 world in place): S-93a / b ✅ (D-304 / D-306, `grow.js`, `growui.js`); next M25 Bolide S-92a…c (D-300, `07-…-33`, grown-world note `07-…-34`). 02 ≤ 7 KB (D-199): detail in `08-…-3`.

## What's real right now
- Static web game (vanilla JS, no build), Pages from `main`. Share image `og.png` (D-044).
- 256×256-cell procedurally generated world (seeded). Size is saved data (S-45, D-120): `World(seed, skip, size)`, `WORLD_PROFILES[size]` = rings / vaults / Anomaly counts; `WORLD_SIZE_NEW` 256 (S-46b2), old saves `_OLD` 160; size is required everywhere (D-125). Rings (S-46a, D-122): Hearth / Veil / Deep; a 256 world adds Shoal (d 80, ×2.2) / Kiln (d 104, ×2.6), 4 outer vaults, Anomalies [3,5,8,6,6]. Perf: `bigworld.cjs`. Cell types: `08-…-2`.
- Core movement: analog intent → target velocity → acceleration → axis-separated collision → realized velocity, plus corner assist so the core slides into 1-cell tunnels.
- Mining beam: grid raycast from the core's centre, damage over time, crack overlay, particles, and pickups that the Attractor pulls in.
- Cargo limit, auto-deposit inside the Nexus ring, and a Core Matrix with 6 upgrades (beam, range, thrust, cargo, attractor, integrity).
  Overdrive (S-50, D-140): a 256 world adds 2 levels past each max (`over`, `OVERDRIVE_COST` ◆ + ≈ + ⬟, `Game.topLevel`).
- Nexus tab: Radiance (5 levels, ▲, D-009): +96 px light / level. Chart (S-52, D-143, `chart.js`, 256 only): L1 ≈24 ▲10 minimap current arrows (explored Shoal chunks), L2 ⬟24 ▲10 seen vents, bright in the tell.
  Lens (S-63, D-176, ▲ 40, all sizes): C / ❖ (D-177) calls a rift for ▲ 30 (150 s cooldown, unsaved; own site stream). Gate S-64 PASS (D-178). `08-…-2`.
  Rings (S-65, D-179, `nexusview.js`): a hexagon per structure built (`08-…-2`).
- Modes: Drift (calm) and Surge (Glitches that chase you, contact damage, cargo scatters where you fall and can be recovered, the Nexus repels Glitches and heals you).
  A Glitch stuck 6 s fades out (D-017); kills drop a Prism half the time (D-018).
- Ring foes, events and bosses (detail: `08-…-2`): Spitters (S-32), Rift (S-57), Locks (S-58/59), Crucible (S-60), Gyre (S-61), Burrower (S-53), Motes (S-54); M17 hunters (`game.hunters`: Tracer, Pincer pair, Feint; detail `08-…-3`).
- Weather (S-33), Anomalies (S-35…37), Echo (S-42/43, `echo.js`; S-69, D-184: Mine / Defend / Auto, new = Auto; S-70, D-185: upgrades, `echolevels.js`; S-71 gate `echobot --orders` in smoke, D-187 / D-189): `08-…-2`.
- Shoal / Kiln (S-47a/b, S-48a/b): Undertow, brittle glass, Kiln heat, flare vents (D-144). `08`.
- PWA (S-38), Graphics (S-41), Keys (S-39), Large text + colour-blind (S-40): `08`.
- Music (S-44, D-115, `music.js`): pad by ring + Drift bell / Surge pulse (equal RMS); slider `settings.music` 50.
- Settings (S-3): volume, mute, shake, reduced motion (D-016, D-020); short landscape 2 columns (D-118).
- Feel (S-4, D-021), depth rings (S-8, D-028): `08-…-2`.
- Lumen ● (S-10) buys Research (S-11): Scanner ping (S-12), beam modes Wide / Pulse / Arc / Weave (S-13, S-14, S-21, S-55 `arc.js`, D-151; Weave S-79a/b, S-85 `weave.js`, D-240 / D-242). `08`, `08-…-2`.
- Crafting (S-16, `craft.js`): Beacons (light), Relays (remote deposit, S-22/S-34), Heat Sinks (S-51, D-141, `heatsink.js`: Kiln heat gain × 0.4 within 5 cells),
  Wards (S-56, D-153/154, `ward.js`: ▲8 ◆30, 1.2 hp / 0.8 s at the nearest creature ≤ 4 cells; no loot), Decoys (S-77a, D-212,
  `decoy.js`: a hunter seeing one ≤ 6 cells circles it 3 s (D-239), never touching, then it is spent; S-77b2, D-218 / D-220: Nexus Lure ▲30, refilled as items bank). `08`.
- Seeps (S-91a…c, D-296/297/301, `seep.js`, `seepview.js`): 6 sealed springs; a carve wakes a 40-cell flood (ore beside +2). `08-…-3`.
- Chords (S-89a…c, D-286…291, `chord.js`, gate `chordrun`): 6 Veil + 6 Deep sites of 3–4 `T.CHORD` cells; all broken in 4 s pays, else rock; pulse, blink, notes, map triad: `08-…-3`.
- Gel (S-87a…d, `gel.js`; D-271…278) and Geode (S-88a/b, `geode.js`; D-280…284): `08-…-3`.
- Vaults (S-9), Spires (S-19/S-27/S-20/S-28: found, fed, facet puzzle), Wake (S-23/S-31), Ending (S-24), New Cycle (S-29). Detail: `08`.
- HUD card top-left (S-83, D-255, `hudcard.js`): bank | Cargo / Hull rings, "+n", fades 4 s after a change unless pinned (Settings → Always show HUD).
- Guide (S-81, D-263, `guide.js`): title, beside Settings; a card per HUD button, dim until unlocked.
- Settings → Faceted rock (S-84, D-256): `settings.facets`, `renderer.facetsOn()` (off on Low too); 11 rows fit 320×568.
- Darkness/light, minimap (D-123; tap / N: map, D-191; swipe aims, D-252; zoom D-266 / D-267; legend S-76, `maplegend.js`), Nexus pointer, toasts, audio ceilings. `08`.
- Desktop (WASD + mouse), touch (twin sticks). Touch: actions top-right, out of the aim corner (D-235, `hudzone.cjs`; S-75 arc gone); ⟂'s 1 s name below it, toast only in short landscape (D-238). Phones: no key badges, buttons ≥ 44 px, landscape ◎⟂♪≡ top row, glyph-only ◎ ⟂ ≤ 700 px (D-050, D-058, D-064); bank wraps 3 + 2 (D-137).
- Autosave to localStorage (`save.js`) every 10 s, on deposit, and on page hide. Format 36 (`frame`, S-93a), old ones upgraded on load; a 160 world's title note names what a New World adds (D-228); malformed fields load empty (B-037); no seed / unreadable map = no save (B-066); tests never pin the number or `SAVE_FORMAT - n` (`saveformat.cjs`, D-221).
- History: `05` changelog, `06` decisions (D-xxx, part 47 from D-303; last D-306), `03` questions (Q-xxx), `08`, `08-…-2`, `08-…-3` system detail, `09` log (tail: `09-…-34`). Bare "continue": `10` (D-136).
- Seeded per draw (`game.rng.*`, D-025). Dev tools (S-7) `window.__lumen.dev.*` (`?dev`); one test server `tests/serve.cjs` (D-133); M2 rules (D-022…D-024); bots in `tools/`. Detail: `08`.
- Specs (1 PR each, D-063): S-1…S-91c built, except S-79d1b / b2 (not merged, D-250 / D-257; b3 is, D-259) and S-79d2 (read, out of band, D-262). Code: Glitches `glitch.js`, HUD `hud.js`, grid `body.js` (D-053), light `light.js`, chunk paint `terrain.js` (pre-scaled to the screen, D-116); a blurred 'lighter' draw is clipped (`R.glowPad`, D-149); no file > 600 lines (`docs.cjs`).

## Verified / Health
- `node tests/smoke.cjs`: all passing, ~500 s (gates beside it, TIME lines; D-166). Perf: `tools/perf.cjs` (`VP=phone`, D-160; `pack` = hunters + a Pincer pair, 1.00× of `deep`, audit 159).
  Test New World: `newWorld` (`pinworld.cjs`, D-188). Swallowed waits: `node -r ./tools/waitprobe.cjs`.

## Next step (one thing)
Audit 254 (counter % 5 == 4): health check per `CLAUDE.md` (newest code first: `grow.js`, `growui.js`, `hud.js` edge); then Build 255: S-92a (`07-…-33`, D-300; bolides via `framed()`, note `07-…-34`). (Build 253: S-93b, D-306.)

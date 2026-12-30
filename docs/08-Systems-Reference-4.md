# 08 — Systems Reference, part 4

Continues `08-Systems-Reference-3.md`. Audit 274 moved `02`'s "What's real right now" list here word for word (`02` was at
7117 of 7168 bytes), so `02` stays a handoff note. One line per system; update the line here when the system changes,
and add new systems here (or a new part) rather than in `02`.

## What's real right now (index; detail in `08`, `08-…-2`, `08-…-3`)
- Static web game (vanilla JS), Pages from `main`; `og.png` (D-044).
- 256×256-cell procedurally generated world (seeded). Size is saved data (S-45, D-120): `World(seed, skip, size)`, `WORLD_PROFILES[size]` = rings / vaults / Anomaly counts; `WORLD_SIZE_NEW` 256 (S-46b2), old saves `_OLD` 160; size is required everywhere (D-125). Rings (S-46a, D-122): Hearth / Veil / Deep; a 256 world adds Shoal (d 80, ×2.2) / Kiln (d 104, ×2.6), 4 outer vaults, Anomalies [3,5,8,6,6]. Perf: `bigworld.cjs`. Cell types: `08-…-2`.
- Core movement: analog intent → target velocity → acceleration → axis-separated collision → realized velocity, plus corner assist into 1-cell tunnels (D-520: part 7).
- Mining beam: grid raycast from the core's centre, damage over time, crack overlay, particles, and pickups that the Attractor pulls in.
- Cargo limit, auto-deposit inside the Nexus ring, and a Core Matrix with 6 upgrades (beam, range, thrust, cargo, attractor, integrity).
  Overdrive (S-50, D-140): a 256 world, 2 levels past each max (`OVERDRIVE_COST` ◆ ≈ ⬟, `Game.topLevel`).
- Nexus tab: Radiance (5 levels, ▲, D-009): +96 px light / level, home ore (part 6). Chart (S-52, D-143, `chart.js`, 256 only): L1 ≈24 ▲10 minimap current arrows (explored Shoal chunks), L2 ⬟24 ▲10 seen vents, bright in the tell.
  Lens (S-63, D-176, ▲ 40, all sizes): C / ❖ (D-177) calls a rift for ▲ 30 (150 s cooldown, unsaved; own site stream). `08-…-2`.
  Rings (S-65, D-179, `nexusview.js`): a hexagon per structure built (`08-…-2`).
- Modes: Drift (calm) and Surge (Glitches that chase you, contact damage, cargo scatters where you fall and can be recovered, the Nexus repels Glitches and heals you).
  A Glitch stuck 6 s fades out (D-017); kills drop a Prism half the time (D-018).
- Ring foes, events and bosses (detail: `08-…-2`): Spitters (S-32), Rift (S-57), Locks (S-58/59), Crucible (S-60), Gyre (S-61), Burrower (S-53), Motes (S-54); M17 hunters (`game.hunters`: Tracer, Pincer pair, Feint; detail `08-…-3`).
- Weather (S-33), Anomalies (S-35…37), Echo (S-42/43, `echo.js`; S-69…71, `echolevels.js`, gate `echobot --orders`): `08-…-2`.
- Shoal / Kiln (S-47a/b, S-48a/b): Undertow, brittle glass, Kiln heat, flare vents (D-144). `08`.
- Music (S-44, D-115, `music.js`): pad by ring + Drift bell / Surge pulse (equal RMS); slider `settings.music` 50.
- Settings (S-3): volume, mute, shake, reduced motion (D-016, D-020); short landscape 2 columns (D-118).
- Feel (S-4), depth rings (S-8): `08-…-2`. PWA, Graphics, Keys (touch: shown after a hardware key, S-98a), Large text, colour-blind (S-38…41): `08`.
- Lumen ● (S-10) buys Research (S-11): Scanner ping (S-12), beam modes Wide / Pulse / Arc / Weave (S-13, S-14, S-21, S-55 `arc.js`, D-151; Weave S-79a/b, S-85 `weave.js`, D-240 / D-242). `08`, `08-…-2`.
- Crafting (S-16, `craft.js`): Beacons (light), Relays (remote deposit, S-22/S-34), Heat Sinks (S-51, D-141, `heatsink.js`: Kiln heat gain × 0.4 within 5 cells),
  Wards (S-56, D-153/154, `ward.js`: ▲8 ◆30, 1.2 hp / 0.8 s at the nearest creature ≤ 4 cells; no loot), Decoys (S-77a, D-212,
  `decoy.js`: a hunter seeing one ≤ 6 cells circles it 3 s (D-239), never touching, then it is spent; S-77b2, D-218 / D-220: Nexus Lure ▲30, refilled as items bank). Pick (S-95, D-319): Craft-tab "Place this next". `08`.
- Bolides (S-92a/b, `bolide.js`): towed home by 2-wide roads, 2×2 turns (D-311); gate `bolidrun` (D-313, D-511). `08-…-3`.
- Temper (S-94a…d, `temper.js`): 6 Kiln veins, cut at heat ≥ 0.5, map legend row (D-329); gate `temperrun` (D-328; ≥ 10 veins a mode, D-333). `08-…-3`.
- Knot (S-99a, `knot.js`, D-356 / D-360): 4 Veil + 4 Deep `T.KNOT` cells sealed in rock; its 8-connected solid island ≤ 9 frees it (pay), a hit shatters it; read `knotview.js` (D-361/363). `07-…-41`; map: part 5.
- Seeps (S-91a…c, `seep.js`): 6 sealed springs; a carve wakes a 40-cell flood (ore beside +2). `08-…-3`.
- Chords (S-89a…c, `chord.js`, gate `chordrun`): 6 Veil + 6 Deep sites, all broken in 4 s pays: `08-…-3`.
- Gel (S-87, `gel.js`), Geode (S-88, `geode.js`): `08-…-3`.
- Vaults (S-9), Spires (S-19/S-27/S-20/S-28: found, fed, facet puzzle), Wake (S-23/S-31), Ending (S-24), New Cycle (S-29). Detail: `08`.
- Version history (S-96a, D-334, `history.js`): Settings → About; reads `docs/05` + archive, "New" since `seenVersion`.
- Feedback (S-96b, D-336, `feedbackui.js`): About / Guide's last card → GitHub issue or Copy, details opt-out: `08-…-3`.
- Privacy (S-96c, D-338, `privacy.js`): `privacy.html` (store policy; lists every `lumencore.*` key), Delete all game data.
- Back (S-96c2, D-339, `back.js`): one layer stack; each open layer owns a history entry; popstate and Esc close the top; entries carry depth, a reload goes back over them in one document (B-147 / 148, D-343 / 345).
- Store package (S-96d, D-342): manifest store fields; `android/twa-manifest.json` (host / start / package = Pages placeholders until Q-067), manual `android.yml`; `store.cjs`.
- Store pictures + text (S-96g1, D-344): `tools/storeshots.cjs` → `store/` (not deployed), `store/listing.md`; 2 shots in `icons/`.
- HUD card top-left (S-83, D-255, `hudcard.js`): bank | Cargo / Hull rings, "+n", fades 4 s after a change unless pinned (Settings → Always show HUD).
- Guide (S-81, D-263, `guide.js`): title, beside Settings; a card per HUD button, dim until unlocked.
- Settings → Faceted rock (S-84, D-256): `settings.facets`, `renderer.facetsOn()` (off on Low too); 11 rows fit 320×568.
- Darkness/light, minimap (D-123; tap / N: map, D-191; swipe aims, D-252; zoom D-266 / D-267; legend S-76, `maplegend.js`), Nexus pointer, toasts, audio ceilings. `08`.
- Desktop (WASD + mouse), touch (twin sticks). Touch: actions top-right, out of the aim corner (D-235, `hudzone.cjs`; S-75 arc gone); portrait / tablet ♪ over ≡ left of the map, actions a column under it, folded ⟂ ◎ / ✦ ◇ / ❖ where short, ♪ ≡ below the map ≤ 340 px, 341–400 beside it with a two-column bank (S-97a, D-346…348, D-354); ⟂'s 1 s name left of it (of ◎ folded), toast only in landscape (D-238). Landscape / tablets ≤ 640 tall: rows ✦ ◎ ⟂ / ❖ ◇ left of ♪ over ≡ (S-97b, D-349). Desktop: ♪ over ≡ left of the map, named actions a column under it, rows ⟂ / ◎ ✦ / ◇ ❖ below 840 tall (S-97c, D-350). Phones: no key badges, buttons ≥ 44 px, glyph-only ◎ ⟂ ≤ 700 px (D-050, D-058, D-064); bank wraps 3 + 2 (D-137).
- Autosave to localStorage (`save.js`) every 10 s, on deposit, and on page hide. Format 39 (`knots`, S-99a), old ones upgraded on load; a 160 world's title note names what a New World adds (D-228); malformed fields load empty (B-037); no seed / unreadable map = no save (B-066); tests never pin the number or `SAVE_FORMAT - n` (`saveformat.cjs`, D-221).
- History: `05`, `06` (part 51 from D-329; last D-335), `03` (Q-xxx), `08`…`08-…-3` system detail, `09` (its list of archives in part 1). "continue": `10` (D-136).
- Seeded per draw (`game.rng.*`, D-025). Dev tools (S-7) `window.__lumen.dev.*` (`?dev`); one test server `tests/serve.cjs` (D-133); M2 rules (D-022…D-024); bots in `tools/`. Detail: `08`.
- Specs (1 PR each, D-063): S-1…S-92c, S-94a…d, S-95, S-96a…c2 built, except S-79d1b / b2 (not merged, D-250 / D-257; b3 is, D-259) and S-79d2 (read, out of band, D-262). Code: Glitches `glitch.js`, HUD `hud.js`, grid `body.js` (D-053), light `light.js`, chunk paint `terrain.js` (pre-scaled to the screen, D-116); a blurred 'lighter' draw is clipped (`R.glowPad`, D-149); no file > 600 lines (`docs.cjs`).

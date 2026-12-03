# 09 — Implementation Log, part 35

Continues `09-Implementation-Log-34.md` (part 34 neared the 8 KB cap at session 256). Newest last.

## Session 257 — Design: a bolide tow play-tested, S-92c refined, M26 Temper specced (v1.19.198, D-311, D-312)
- Play-test (Chromium 800×600, keyboard WASD, pinned New World, god, hunters off): Veil bolide 41 cells out, a 2-wide
  L road to the Nexus. Arms only overlapping (notched corner): held taut 90 s, bolide on the inner corner. Full 2×2
  corner: banked in 12 s (taut 1 % of samples). Screenshot viewed: hexagon + line read clearly in the road. No page errors.
- Measured (32 seeds × 160 / 256, node): bolide distance Veil 28–44 cells (median 35–37), Deep 52–76 (68).
- S-92c refined (`07-…-33`): bot turns on 2×2 corners, carves a held press after 3 s (D-311). M26 Temper specced
  (`07-…-35`, S-94a…c, D-312), roadmap `04-…-7`, Q-064. No bugs.

## Session 258 — Build: S-92c `bolidrun` gate, M25 ✅ (v1.20.199, D-313)
- `tools/bolidrun.mjs` + a gate line in `bolide.cjs` (prestarted in `gates.cjs`). 32 seeds × 20 min runs in ~25 s.
- At 30 + 6 / 40 + 12 the gate failed: bolide ÷ mine 6.3 / 5.6 (Veil trips ~12 s, as the Design 257 play-test). Pay
  ÷ 5 → PASS (1.27 / 1.08; Surge ÷ Drift 0.955). Only Veil bolides banked at the mid build (Deep is past its range).
- Observed: the first bot led the core 2 blocks ahead, inside the line's slack, so the bolide never moved; and a bolide
  pulled along the pocket's edge snagged short of taut (no hold). Fixed in the bot (lead 4, hold on no progress). No
  game bugs.

## Session 260 — Build: S-94a Temper veins (v1.20.201, D-315)
- `temper.js`: 6 veins a 256 / grown world (`'temper:' + k`, 4–6 cells grown 4-connected in generated Kiln ROCK / DENSE),
  clear of vaults / Spires / Anomalies / lairs (`temperTaken`, shared with the save step, D-314) and vents; `T.TEMPER` 18,
  `hitMul` × 0 below heat 0.5 (wraps the lock / lair chain); last cell pays 24 ⬟ + 20 ◆; save 37 → 38 (`tempers`,
  `temperSkip`); `runBot temper: 'off'` keeps older gates' numbers. Toast shipped now (from S-94b) so a cut reads.
- Measured: 6 / 6 sites on 64 of 64 seeds, ~17 ms a world; beam dps L0 1.0, mid 3.2 → a cell 2.4 s / 0.75 s, a 6-cell
  vein 4.5 s at mid vs a ~4 s window (0.5 → 1 at 8 s / heat): the second window is the norm (S-94c measures).
- `temper.cjs`: placement (64 seeds, every list incl. bolides), the real beam cold / hot / after an overheat, pay once
  Drift = Surge, save round trip, old save skip, grown world. Fails before (no module).

## Session 259 — Audit: bolides vs Anomalies counted, B-142 `bolidrun` caught the wrong bolide, 09 archive (v1.20.200, D-314)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): `bolide.js` (latch, spring, taut hold,
  bank, unlatch, save / load, clear), `bolideview.js`, `bolidrun.mjs`, the 36 → 37 save step and its grow path.
- **B-142** (fixed, latent): `bolidrun` heading for bolide A could latch an opened bolide B in passing; `cur` stayed A,
  which can never latch while B is towed, and no miss timer ran there (a stalled run). Probe: 0 of 64 runs hit it;
  now it tows the latched one. Gate output unchanged (1.270 / 1.082, Surge ÷ Drift 0.955).
- D-303's rule (a placement test lists every site list it clears, Anomalies included) was missed by S-92a: measured
  23 of 1 600 bolide 3×3s (200 seeds × both sizes) stamp open an Anomaly's cell (a buff in the pocket once carved, no
  wrong pay). New bounded check in `bolide.cjs` (≤ 3 %; 9 of 512 now).
- Checked, not bugs: `unlatchBolide` leaves `bolides.taut` set, but a relatch starts slack (touch < taut) and the
  flag is read only while towing; a grow upgrades the save first (`store.read`), so the seep / bolide steps see `frame`.
- D-308…313 match `config-2.js`. Audit 250's Anomaly-in-a-seep watch closed (carried twice, quiet; D-144).
- Workflow review (D-138): a rule written as prose for the next spec (D-303) was missed one milestone later; rules a
  future placement must meet now land as a check in the same PR (D-314). 09 sessions 250–253 archived.

## Session 261 — Build: S-94b1 Temper in-play reads (v1.20.202, D-316)
- S-94b split (D-316): b1 ships the in-play reads, b2 (map / legend / Guide / sound) is next Build.
- `temperview.js`: seen (any cell explored, sticky), near (≤ 6 cells to a standing cell), lit outline only hot + near,
  pulse 1.6 s (steady reduced motion); `heat.js` key ticks at 3 / 9 o'clock near a seen vein; `beam.js` cold spark grey;
  `terrain.js` cross-hatch.
- Measured: `TEMPER_EDGE` vs Kiln rock edge ΔE 39 normal, 13 protanopia, 25 deuteranopia; vs dense 22 tritanopia: the
  spec's "else by shape" case. `colours.cjs` now has a `hatch` / `plain` shape pair (both proven from `terrain.js`).
- `temperview.cjs` (node + browser, smoke): lit / near / ticks, pulse vs reduced, real-beam spark colours, the hatch
  strokes; fails before (no module). Screenshot 390×844: hatched vein lit beside the core, ticks either side.

## Session 262 — Design: owner's Relay question, S-95 place picker; Temper play-test, S-94b2 / c refined (v1.20.203, D-317 / D-318)
- Owner: "How do I place a relay? I don't see them anymore." Playwright 390×844: crafted Relay then Beacon → HUD
  button ✦2 only, the Relay on no HUD element; B places Beacons until none are left; the Craft row still says
  "Tap ⊕". Guide's Craft section has the Geode only. Placed Relays don't vanish (pick-up only by B in the ring). Spec
  S-95 (`07-…-36`): a "Place this next" toggle on carried Craft rows, a strip of other carried glyphs, Guide cards.
- Temper probe (node, 4 seeds × 3 veins, parked 1.5 cells off): key at 4.0 s from cold on the vein itself; level 2
  clears 11 / 12, median 13.6 s, ~1 overheat; level 4 11.6 s; level 0 4 / 12 in 60 s. No rule change; S-94b2 gets a
  warm-up hint, S-94c's bot beams the vein, band mid build ≤ 20 s (D-318). Order: S-95 (263), audit 264, S-94b2.
- Decisions part 49 started (48 at 7.8 KB). Q-065 (a desktop cycle key) open, leaning no.

## Session 263 — Build: S-95 place picker (v1.20.204, D-319)
- Craft tab: carried rows get "Places next" / "Place this next" (`pickPlace` sets `craft.last`); place button gets a
  dim strip of the other carried glyphs (`otherCarried`); Relay row names ≥ 24 cells (`RELAY_MIN_D`); Guide Craft cards
  Beacon ✦ / Relay ⊕ ending "pick which one B places in the Craft tab." (touch: ✦).
- `placepick.cjs` (node + browser, smoke): Relay then Beacon → ✦ with ⊕ strip; pick Relay → ⊕ with ✦; B 30 cells out
  places a Relay; touch 390×844 strip 10 px inside the button box. `guide.cjs` / `hudzone.cjs` (now carries a Relay too)
  extended. Fails on v1.20.203 (no `#place-more`, no `.pick`). Screenshots: 390×844 HUD (✦2, ⊕ under it; at 10 px the
  font draws ⊕ like "(+)", still readable) and the Craft tab (toggle rows). Container restarted mid-session; no loss.
- Smoke: run 1 963 / 965 (S-38, S-29: VERSION bumped mid-run), run 2 964 / 965: B-143 `bigworld` 256 new-Game
  budget 156 ms median under load (run 1 and alone: 92 ms pass). Timing flake, not this change; audit 264 checks it.

# 09 — Implementation Log, part 35

Continues `09-Implementation-Log-34.md` (part 34 neared the 8 KB cap at session 256); sessions 257–258 archived in audit 264 (`archive/2026-12-03-09-sessions-254-258.md`). Newest last.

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

## Session 264 — Audit: B-143 the build budget under gate load, 09 archive (v1.20.205, D-320)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): `temper.js` (sites in game = seed-only
  draw on 40 seeds; the Burrower can't dig it, a Rift never retypes it, weave / destroy keep the pay once),
  `temperview.js`, S-95 `pickPlace` / `otherCarried` / Guide cards, the HUD key (`craft.last` in it). No bug found.
- B-143 (fixed): the 256 new-Game budget timed while the bot gates ran on the 4 cores; it now awaits `gates.idle()`
  (D-320); this smoke waited 0 s (gates already done, 84 / 90 / 116 ms), so B-143's load may not be the gates. Profile (node): 20 ms a game, `generate` ~70 %, site draws ~25 % (`gelSites` ×4, `ventSites` ×2).
- D-315…D-319 match the code. Debt carried twice: none. 09 sessions 254–258 archived.
- Workflow review (D-138): the same timing flake came back 130 sessions after B-096 because its fix (more seeds) treated
  the symptom; a load-sensitive check now names its load and removes it. Too little: a perf trend line (watch added).

## Session 265 — Build: S-94b2 Temper map / legend / Guide / sound / hint (v1.20.206, D-321)
- `temperview.js`: `temperCold` (beam.js, a cold hit), `temperCues` (heat.js: the cold window, the ring once a crossing
  near a seen vein), `temperHint`, `drawTemperMarks` / `temperMark` (hud.js); Guide row; `audio.js` 2 tones.
- Observed: the spec's hint line was cut off at 390 px (screenshot), shortened (D-321). Node probe: from cold the ring
  lands at heat 0.50, the hint holds 234 frames cold, none hot. Map screenshot: ⊠ marks read apart from vents.
- B-144 (caught before merge): the legend row made 21 kinds, 5 lines at 320 px (`mapview.cjs`); row dropped, Q-066.
- New `tempermap.cjs` (3 node + 1 browser), `guide.cjs` + 1, `audio.cjs` + 1. Fails on v1.20.205 (no exports).

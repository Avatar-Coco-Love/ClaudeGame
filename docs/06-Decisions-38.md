# 06 — Decisions log, part 38

Continues `06-Decisions-37.md` (part 37 neared the 8 KB cap at D-248; same rules: supersede, never edit; list rejected
alternatives). D-249 on.

## D-249 — Audit 204: the `--why` trace counts other hunters; one seed gives no verdict (B-124, B-125)
- "Stacked" = distinct other hunters touching in the 2 s before or in the same frame; a hunter's own re-hits are not a
  stack. `huntrun --seed=k` is one run per row: means divide by 1, the Echo row runs that seed only, the gate line
  says "no verdict" (B-092's rule), a k past `--seeds` is an error.
- Rule (workflow, second case after B-118): a new measure tool's smoke check asserts at least one value on a known
  input (a fake game or a fixed seed), not only the printed row's shape.
- Rejected: dropping `--seed` (it is how S-79d1b reads one bad seed), scaling one seed's means up (hides that it is one),
  and leaving "stacked" as all contacts with a new name (the D-248 read wants other hunters).

## D-250 — S-79d1b not merged: the B-123 fix breaks the Deep Surge floor under every knob (Build 205)
- Fix (written, smoke-checked, kept out): beam and Pulse hit a foe on the core (t ≥ −NOSE, at t = max(0, t)). For every foe
  it fails the Lens gate (Kiln Surge call / mine 1.257) and the Burrower gate (gap 0.065); for hunters only, those pass.
- Hunter retune with the hunter-only fix: `HUNTER_TIER_MAX` 3 + `PINCER_DMG` 9 passes the 16-seed run (pooled 10.1 / 10.5 %,
  0.955; Decoy 1.054; Feint ok), but the 8-seed Deep run (S-74b2a check) has Surge −2.5 %: floor FAIL. Every try there
  failed: fix alone −4.5, + Tracer 9 / 10 −2.8 / −2.7, Pincer 8 −2.6, + loot 1 / 0 −2.3 / −1.7, Tracer 10 + Pincer 9 −6.3.
  16-seed single knobs (`TRACER_DMG` 12…24, cap 2 / 3, loot 0 / 1) all failed the band, floor or Decoy ratio.
- So: nothing merged; Design 207 takes Q-053 (Deep Surge hunters add haul even with no loot; is the floor measuring
  noise?) and re-specs S-79d1b. Rejected: weakening the Deep floor check (hard rule), a fix only past the Deep (games the
  gate), a hunter-only fix shipped alone (Deep floor still fails), more knobs blind (16 tries, no trend in the Deep).

## D-252 — The minimap lets touches through; the input layer tells a tap from a swipe (owner feedback, session 207)
- Supersedes D-191's "the minimap catches its own taps": its click listener made the top-right a dead zone for the aim
  thumb (the left HUD never caught touches). Now `#minimap` is `pointer-events: none`; `Input` (`mapEl`, `onMap`) marks a
  touch that starts on it, and opens the map only if it lifts on it within `MAP_TAP_MS` 300 ms having moved ≤ `MAP_TAP_PX`
  12 px. The aim stick forms as anywhere on the right half; a tap barely moves it, so the beam stays idle. A mouse
  press on the minimap opens the map and never fires (the canvas shows `zoom-in` there). The map view itself is unchanged.
- Rejected: keep the listener and forward moves to the stick (two input paths to keep in sync), a long-press to open
  (slower for the common case, and a held aim on the minimap would open it), shrinking the minimap (the owner asked
  for swipe, not size).

## D-251 — S-80 built: facets drawn per colour without a canvas clip; the budget check scales by the machine (Build 206)
- `facets.js`: lattice step 2 cells, jitter ±35 %, hashed diagonal and corner heights (lattice coordinates only), 6
  alpha levels in 0.05–0.45, edge α 0.32 stroked once per colour. The colour with the most cells in a chunk draws its
  triangles unclipped; other solid cells are refilled and get their own colour cut to row runs in JS (Sutherland–Hodgman
  polygons, Liang–Barsky edges); open / woven row runs are cleared and bedrock refilled last. Tuning: `FACETS` (config). `paintChunk(…, facets)`:
  the Renderer passes `quality < 2`; crossing into or out of Low clears the chunk cache.
- Measured (headless Chromium, 24 Hearth chunks): a multi-rect clip per colour 3.8 ms, 'source-atop' 7 ms, a one-rect
  clip per cell 4–5 ms, this 2.5–2.8 ms (off 0.8–1.0). Smoke: median ≤ 3 ms × max(1, off / 1.2 ms) (D-247's prototype
  baseline), on / off interleaved per chunk, best of 5, up to 3 rounds, so a load spike alone does not fail it.
- `tools/perf.cjs` loot aimed off a phone's viewport (mined 0 on `VP=phone`): it now aims at the bottom centre. Its
  `VP=phone ONLY=loot` run (mining 8–10 cells), before / after twice: p95 100.1 / 100.0, 133.3 / 133.3 ms (within +10 %).
- Rock and ore only (ROCK, DENSE and the 5 ores): structures (vault, cache, Spire, facet, boss) stay flat like bedrock,
  so they read apart from rock; faceted, the Spire core's fill rose 52 → 159 and its hexagon lost the S-19 contrast.
- Rejected: a multi-rect clip or composite modes (measured slower), facets only in the top colour (the spec gives each
  cell its own colour), a fixed 3 ms check (load-flaky beside the gates), fewer alpha levels (no gain measured: 1 fill or 8 cost the same; area is the cost).

## D-253 — Q-053 / Q-052: the Deep's 8-seed floor reads noise; S-79d1b2 retunes on a 32-seed read (Design 208)
- Measured (Deep, `--no-echo`, 32 seeds, per seed `--v`): main Surge cost 0.6 % (sd 11 % a seed; 8-seed blocks
  +3.2 / +0.2 / +1.2 / −1.7 %), main Drift 3.8 % (sd 16 %; one block −0.6 %), hunter-only fix + tier 3 + Pincer 9
  −0.4 % (sd 8 %; seeds 1–8 −3.0, 9–16 +2.1), the same with kill loot 0 +0.9 %. A standard error at 8 seeds is 3–5 %.
- So (Q-053): hunters do not raise the Deep Surge haul; they cost about nothing there, and the floor's sign at 8 seeds is
  a draw: main passes seeds 1–8 by luck. Every D-250 Deep try (−1.7…−6.3 %) sits inside that noise. The real gap is the
  Deep Surge hunter cost itself (it was near 0 before the fix too; B-123's pins carried Shoal and Kiln, not the Deep).
- S-79d1b2 (`07-…-26`): hunter-only fix, tier 3 + Pincer 9, then knobs read at 32 seeds until Deep Surge ≥ 4 % (2 SE),
  then the 16-seed gate run and full smoke; every gate it reaches is named. huntrun prints sd and ± per row (report).
- Q-052: the Kiln Surge loss was B-123's pins (D-248); what is left is S-79d2's 32-seed read and one-knob list. Both
  questions close; nothing is loosened. Rejected: moving the Deep floor to 16 / 32 seeds now (the check stays as
  written; a retune must pass it honestly), loot 0 (+1.3 points, inside the noise), a Deep-only hunter rule (games the
  gate), more 8-seed tries (they read noise).

## D-254 — The Guide and map zoom specced (S-81, S-82; owner, session 207)
- Guide: a dialog from the title screen (≡ reaches it in game), one card per function button with the live key, Drift /
  Surge as equals, resources as the HUD shows them; locked buttons dim, "Unlocks later". Read when wanted, never forced.
- Map: zoom 160 → 32 cells (pinch / wheel), drag pans, ⌖ resets; a tap closes, a drag or pinch never does; reset on open.
- Rejected: a forced tutorial or first-time labels now (owner: "not always on"), a bigger map canvas instead of zoom
  (a new 256 world's explored blob is ~30 px of 358), saving the zoom (one more save field for little), zooming the HUD
  minimap (it is the aim corner, D-252).

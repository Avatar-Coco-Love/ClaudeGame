# 06 — Decisions log, part 39

Continues `06-Decisions-38.md` (part 38 neared the 8 KB cap at D-254; same rules: supersede, never edit; list rejected
alternatives). D-255 on.

## D-255 — Q-054: the HUD card is mockups D + E (owner pick, session 209); S-83 built
- Owner: "a combination of D & E; card with ring gauges, shows on change, with a setting to always show". So the
  top-left panel is a card (`hudcard.js`): bank | ring gauges (Cargo; Hull in Surge only) with chips below on desktop;
  phones stack bank (3 columns) / 34 px rings, labels beside / chips: as wide and about as tall as the old panel.
- Shows on change: the card fades to opacity 0 `HUD_QUIET_S` (4 s) after the last change to anything it shows (bank,
  cargo, cap, hull, mode, buffs, Echo order). Pinned up: Settings → Always show HUD (`settings.hudAlways`, default
  off), full cargo, hull ≤ `HUD_HULL_PIN` (½) in Surge, inside the Nexus ring. Opacity only: no layout moves.
- E's "+n": a badge over each bank count raised in the current run of changes (cleared HUD_QUIET_S after the last
  bank change), so a streamed deposit reads as one sum.
- Rejected: "+n" inline (5 kinds × 4 digits ran the card under ◎ ⟂ at 568×320) or as chips (a tall column in
  portrait); a dim instead of a fade (owner: "shows on change"); hiding hull until a hit (E: D shows it in Surge, and
  a hit wakes the card anyway); a new save field (it is a setting, not world state); Always show on by default.

## D-256 — Settings → Faceted rock switch (owner idea, session 210; S-84)
- Owner: "that faceted shader … an on/off option in the settings?". A switch `settings.facets` (default on, old
  settings load on) in Settings; `renderer.facetsOn()` = switch on and graphics not Low (D-251 unchanged: Low never
  facets). A change repaints every chunk once (`setFacets`). Settings only, no save change.
- No subtitle on the row and rows 44 px under 600 px tall: eleven rows fit 320×568 with no scroll (531 / 531 px).
- Rejected: a fourth Graphics step (mixes look with speed; Auto would have to pick it); a facet strength slider
  (S-80 cut tuning knobs from the player); off by default (the owner picked the look in S-80).
- B-128 (owner, session 210): merged with `S-80 facets ≤ 3 ms` red, as main is red on it in the same container;
  Audit 214 replaces the cap with S-80's frame-time measure (`perf.cjs` mining p95 +10 %). The only such exception.

## D-257 — S-79d1b2: no knob reaches 4 % at 32 seeds; only the ± tool line ships (Build 211)
- Read (`huntrun --rings=deep --mode=surge --no-echo --seeds=32`, hunter-only B-123 fix + tier 3 + Pincer 9): base
  −0.4 %; + `HUNTER_HP_MUL` 1.5 → 2.1 ± 2.7 %; + `TRACER_DMG` 12 → 3.4 ± 2.6; + `PINCER_DMG` 12 → 3.7 ± 2.6 (sd ~15 %
  a seed). Single knobs on the base: Tracer 12 0.9 ± 1.8, Pincer 12 0.2 ± 1.8. Main today: 0.6 ± 2.0 (sd 11 %).
- So, per the spec's last line: the fix and retune stay out; `huntrun` prints `± se (sd a seed)` per cost row
  (`tools/huntstat.mjs`, smoke asserts it on a known input, D-249 rule). Q-053 reopens for Design 212.
- Seen: hp × 1.5 raises the per-seed sd (11 → 15 %), so 4 % is ~1.5 SE, not the 2 SE the spec assumed (sd 8 %).
- Rejected: shipping the 3.7 % stack (under the bar the spec set; Design decides the bar, not Build), more knobs
  past the list (D-253: one list, then Design), keeping the B-123 `beam.cjs` check alone (it fails without the fix).

## D-258 — Q-053: the Deep Surge face is priced in hull near home; the floor reads "no face pays", not a sign (Design 212)
- Read (no echo; Deep 32 / 64 seeds, full run 16): main Deep Surge 0.6 ± 2.0 % (32), 0.4 ± 3.3 (16; pooled Surge 12.7,
  Drift 11.5, all gates pass). D-257's stack: Deep Surge 4.4 ± 1.8 at 64 seeds (2.4 SE), but the full run fails the
  Drift ceiling (Shoal 23 %, Kiln 40 %), the Decoy band (0.787) and the Drift Feint bound. hp × 1.5 in Surge only:
  Deep Surge +1.5 points, Kiln Surge 17 → 38 %, Drift / Surge 0.485 (FAIL). `--why` (8 seeds): 47 contacts, 614 hull,
  end hull 0.69 vs 1.00, but a 15 s trip home: 7 s owed a run. Kill loot 0 moved nothing (D-253).
- So: the Surge face costs hull, and hull costs a trip; the Deep is next to the Nexus, so its Surge time cost is ~0 by
  geometry, not a tuning gap. Every ring-agnostic lever lifts Shoal / Kiln Surge 5–15× more than the Deep. No knob
  reaches an honest 4 %, and a Deep-only rule games the gate (D-253). The 4 % bar is retired with the knob list.
- The floor (D-200, "a free face fails") meant: hunters never pay you. Its 8-seed sign reads noise (D-253), so it
  becomes "every face's cost > −2 SE" (no face is a net gain beyond noise) plus a power check where a sign is real:
  each mode's pooled cost over the three rings ≥ 2 SE (16 seeds). Supersedes D-253's "the check stays as written".
- S-79d1b3 (`07-…-27`) ships the hunter-only B-123 fix on D-250's base (tier 3, Pincer 9) under those checks; every
  gate named (D-253 list). The bug is real: a Tracer parked on the core took 70 hull in 9 s, unbeamable (Design 212).
- Rejected: shipping the stack (breaks 3 gates), Surge-only hp (band 0.485), a Surge cargo spill per hit (the
  Attractor pulls it straight back, and it copies Drift's face), deleting the floor (no-pay still matters), a 64-seed
  smoke floor (> 10 min, and main fails a sign test there too), leaving B-123 open (players meet it).
- Reach at 32 seeds: main 79 % of 117 (< 80; the 8 / 16-seed gate passes), the stack 90 %. Q-055 (report, not gated).

## D-259 — S-79d1b3 built: B-123 fixed for hunters on D-250's base; floor > −2 SE, power ≥ 2 SE (Build 213)
- `beam.js` `rayT`: a hunter whose centre is on the core (t0 ∈ [−NOSE, 0)) is hit at the nose by Focus / Wide / Arc rays
  and the Pulse; every other foe keeps t ≥ 0. `HUNTER_TIER_MAX` 1 → 3, `PINCER_DMG` 6 → 9; no other knob.
- `huntstat.mjs` `floorCheck` / `powerCheck`; huntrun's pooled line prints the floor with the worst face and, with all three
  rings, `power (pooled cost ≥ 2 SE …)`, part of `cost` in the gate line. Main passes power (Drift 11.5 vs 5.3 %, Surge
  12.7 vs 3.8 %), so it is a gate, not a report line. This build: Drift 10.1 vs 4.9, Surge 10.5 vs 4.6, band 0.955,
  worst face Deep Surge 0.5 % (−2 SE −4.7 %), Decoy 1.054, Feint ok. Deep 8 seeds: Surge −2.5 % vs −2 SE −4.6 % (ok).
- Rejected: a power check at fewer than three rings (the Deep alone has no real sign, D-258), printing "−2 SE" as a sign
  test on one-seed rows (no SE: those keep > 0), a pooled SE from summed ring SEs (seeds share a world; per-seed pools).

## D-260 — B-128 fixed: the facets gate is a frame-time ratio from the same run (supersedes D-248's 3 ms cap, D-256 note)
- `facets.cjs`: a mining frame (one on-screen chunk dirtied, as a broken cell does, then the whole High frame, raster
  flushed) with facets on vs off, ABBA per frame, 160 frames, medians: on ≤ `FACET_FRAME_MAX` 1.6× off. Measured 1.39–1.46
  (also beside 4 busy cores); the facet path painted twice reads 2.05× (FAIL). Chunk paint ms stays a TIME line only.
- Rejected: the absolute 3 ms cap scaled by off / 1.2 (red at 3.2–3.6 ms here, on main too); `perf.cjs` real mining mean
  +10 % (rAF-free in page: 1.02–1.13 by beam level and how many cells break; too few breaks to be stable); p95 (noisy at
  160 frames); a looser ms cap or a skip (hard rule).

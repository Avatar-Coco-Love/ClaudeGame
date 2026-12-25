# 09 — Implementation Log, part 52

Continues `09-Implementation-Log-51.md` (part 51 at 6.8 KB after session 406). Newest at the end.

## Session 407 — Design: Radiance and home Geodes measured, old works and road power ready (v1.35.348, D-487, D-488)
- No gameplay code. Probes ran on scratch copies of `src` + `tools`; numbers in `07-Build-Specs-63.md`.
- `homerun` 1 / 3 / 5: × 1.04 / 1.11 / 1.20 Drift, 1.04 / 1.09 / 1.19 Surge, as session 406. Pay back = the levels' ▲ at 3 worth ÷ the gain a minute.
- `geoderun` (32 seeds) inside the light at Radiance 0 and 5, mid and start build: Geode income unchanged, share down. On a start build at Radiance 0 the
  share is already 22.8 % in Drift: the gate judges the mid build only.
- Powered (rate × 1.5, × 1.25): share 23.9 % / 21.0 % in Drift; the spec's own cap would have failed the build. Settled before it (D-488).
- Old works prototype: 48 of 48 worlds hold all four (24 seeds, 160 and 256); 96 of 96 bot trips reached the gap.
- Found on paper: the preview (S-117d) didn't know posts; a Beacon on a post's cell would share its road key; the machine's hexagons looked like the Nexus. All in the spec.
- Screenshots viewed: a home garden with a Beacon in hand at 1280 × 800 and 390 × 844, the Log at 390 × 844. No bug found.

## Session 408 — Build: S-118a1 old works (v1.35.349, D-489)
- `src/work.js`; road nodes, preview ends, map mark, Log row (18th kind), save format 47 with its step.
- Sites: 480 of 480 worlds hold all four, ≤ 7 ms a world, nearest hall cell 14.9 cells from the Nexus centre, 103–127 cells a hall. Every other family's sites and cells
  unchanged (the pinned hashes of `lean.cjs` and `worldsize.cjs` hold once the halls are put back).
- Seen on screen at 1280 × 800 and 390 × 844, asleep / in the gap / awake: the two dotted lines read at once; asleep, the machine is only faint from the gap, 12 cells off.
- 20 Beacons + works: 0.06 ms a frame, a road rebuild 0.10 ms. No bug found.

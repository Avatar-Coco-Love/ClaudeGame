# 09 — Implementation Log, part 52

Continues `09-Implementation-Log-51.md` (part 51 at 6.8 KB after session 406). Newest at the end.

Sessions 407–408 → `archive/2026-12-26-09-sessions-404-408.md` (audit 414).

Sessions 409–413 → `archive/2026-12-26-09-sessions-409-413.md` (audit 419).

## Audit 414 — first meeting, road power, awake works sweep; B-188; a boss toast further off; gate keys (v1.35.355, D-498)
- No subagent tool: sweep in-session (D-232), newest first: `hail`, `log`, `power`, `road`, `work`, their callers (`geode`, `ward`, `heatsink`, `craft`, `bolide`), `toast`, `bossbar`,
  tests, `workrun`, `geoderun --powered`, `gates.cjs`. `power.js`, `road.js`, `work.js`: no bug found (wake, taking Beacons back, reload before the wake's frame, a Ward's clock).
- **B-188** (fixed): a Bolide's first words, held back by a foe near it, were judged by its pocket: said while it was already in tow, or with the ring at the empty pocket
  once it had been towed off. Now it counts where it lies, never in tow. The check fails on v1.35.354.
- **The boss toast on 320 × 568** (debt of audits 404 / 409): 44 px from the core at the middle of the screen; it now stands on the boss's bar, 123 px (Large 90). The check had an
  exemption for that phone; it is gone.
- **Gate cache** (same debt): `config-2.js` counts in a gate's key by the values its files read. Tried on the real file: a new number changes 0 of 32 keys, a changed `POWER_R` all 32.
  The cached outputs were renamed to their new keys (no file a gate reads changed); `featrun` rerun fresh matches.
- Debt (378), slice 7: touch's text, Matrix-tab and sheet loops in one world each: 31 → 21 s, the same 39 checks, three runs clean. That was the last of touch's loops.
- Perf (`tools/perf.cjs`, phone, against v1.35.350): home 68 / 68 ms, loot 99 / 102, 20 Beacons 124 / 125: the same within noise.
- D-490…D-497 match the code (B-187 stays open for S-117c). Screenshot viewed: the Gyre's words over its bar at 320 × 568 with every button and chip up.
- Workflow review (D-138): new rules were tried on things that stand still; the one site that moves was the bug. Too little: "what if it has moved since?" for state kept
  over time. Too much: nothing new.

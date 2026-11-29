# 06 — Decisions log, part 37

Continues `06-Decisions-36.md` (part 36 neared the 8 KB cap at D-240; same rules: supersede, never edit; list rejected
alternatives). D-241 on.

### D-241 — Design 197: a woven seal makes a hunter wait, not vanish; a lay waits for the aim (S-79b revised)
- Play-test (both modes, 10 seeds × Veil / Deep, a dug tunnel, a Tracer; and in the browser): a woven cell that cuts
  the only path drops the hunter off its field and it fades in 0.6 s (B-120); a hunter with any other way in arrives
  on time. So 1 ◆ deleted a hunter or did nothing: no delay in between. Sealed hunters now wait at the wall (second
  field with woven cells open, stall clock off) and come on when the cell opens: the Weave buys time (≤ 45 s per ◆),
  the same in Drift (finish and leave) and Surge (a choke, or time to turn).
- The first lay of a hold used the core's old facing (turn rate 18 / s; seen 3 cells off the aim line, B-121): a lay
  now waits until the facing is within `WEAVE_AIM_DEG` 15°.
- Resolves Q-050 (no hunter breaks a woven cell: waiting is the delay, opening is the clock). S-79c's bot weaves on
  the line of sight to the hunter ("behind it" met caves) and gains a bound: sealed hunters that later arrive > 0.
- Rejected: woven cells cheaper in one field (a weighted field: Dijkstra in place of BFS for one cell kind), hunters
  biting through after N s (a new timer per cell; the 45 s life already is one), keeping the instant fade (a 1 ◆ delete
  makes M17–M19 moot near any dead end).

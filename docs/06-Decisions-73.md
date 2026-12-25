# 06 — Decisions, part 73

Continues `06-Decisions-72.md` (part 72 full after D-488). Same rules: supersede, never silently edit.

## D-489 — S-118a1 old works as built: what the spec left open
- **Clear of a Spire's stamp and its four Wake lanes (+ 2 cells), not a round 14 / `SPIRE_HALF` + 14 cells** (supersedes part 62): the same rule as the
  seams', and it is what the distance was for. 3 draws a try, 1,200 tries: **4 halls in 480 of 480 worlds** (80 seeds, 160 and 256, plain and
  two leanings), ≤ 7 ms. 400 tries left 1 world in 64 with three.
- **Sleeping posts glow a little once seen** (1.8 cells of light), the machine doesn't: from the gap both posts read, the lane between them is dark.
- **An awake work's lane is lit but still, without the running sparks:** sparks mean "fast", and it isn't until S-118a2 makes it a source.
- **It wakes in the core's step, not in the road rebuild:** a rebuild can also come from drawing. Pay and state change together, so a save never holds one alone.
- **Older bot gates run without works** (`runBot` `work: 'off'`, `clearWorks`), as with seams; `workrun` (S-118a2) will ask for them.
- No legend row (D-367): the Log's row carries ⋈.
- Rejected: hiding "Joined. Lead the light to the Nexus to use it" when that join also wakes a work: it is true, and said once a world.

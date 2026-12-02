# 09 — Implementation Log, part 34

Continues `09-Implementation-Log-33.md` (part 33 neared the 8 KB cap at session 246). Newest last.

## Session 247 — Design: Seeps play-tested, legend kept, M25 the Bolide (v1.18.188, D-298…D-300)
- Legend re-measured (Playwright, all 18 kinds): 320×568 normal 4 lines, Large 5 (1078 px + gaps vs 4 × 304); the 5th
  line costs 24 px, map side 294 either way, 62 px spare under the close line; 360 / 375 wide fit 4. Placeholder kinds:
  normal reaches 5 lines at the 21st. "Sink" for "Heat Sink" gives 4 Large lines at 18 but 5 again at 19. D-298 keeps
  the D-297 check as is; the 21st kind's PR owns a layout decision.
- Seep sim (32 seeds × 6 springs, Drift, 20 s): a 25-cell tunnel floods 37.8 cells, steeps 5.6 ore (19 % none); a
  7×7 room 2.8 (21 % none); 40 cells in 13.0 s. S-91c gains a tune order (D-299).
- Screenshot 390×844 (a Veil spring, a cross tunnel, 9 s): pale fill, brighter front and steeped outlines read; the
  flood also filled a cave the tunnel met. No errors. No bugs.
- M25 = the Bolide (D-300): specs S-92a…c in `07-Build-Specs-33.md`, roadmap `04-Roadmap-7.md`, Q-062 opened. New
  parts started: `06-Decisions-46.md`, `04-Roadmap-7.md`, `09-Implementation-Log-34.md`.
- Workflow note: a Design that comes before its milestone's gate can still pick the next one if the build slots after
  the gate would otherwise have no spec; the start waits for the gate (D-181).

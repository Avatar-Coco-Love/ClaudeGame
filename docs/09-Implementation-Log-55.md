# 09 — Implementation Log, part 55

Continues `09-Implementation-Log-51.md` (parts 52–54 are archived). Newest at the end. Sessions 414–418: `archive/2026-12-27-09-sessions-414-418.md`; 419–423: `archive/2026-12-28-09-sessions-419-423.md`; 424–429: `archive/2026-12-30-09-sessions-424-429.md`.

## Audit 430 — the newest code, the gates on other seeds; B-196, B-197 (v1.40.371, D-521)
- No subagent tool: sweep in-session (D-232), newest first: `body`, `lumenline`, `guide`, `logui`, `main.js`' hint slot and HUD key, the Echo's Auto, `echobot`'s threads, the gate cache, `pacerun`, `surgebot`'s trip. D-514 … D-520 match the code.
- **B-196 fixed:** the "Cyan crystal veins" line should go at the 12th cell dug, but the HUD redraws only when its key changes, and the key held "dug anything", not "dug 12": the line hung on until the next pickup. `turns.cjs`, fails on the old code.
- **B-197 fixed: the Triad's Heart froze at the edge of its leash or ring.** It took the best cell on the core's field, found it out of bounds, and stood; with bare floor round it no rock cuts a tether, so nothing could hurt it from there. Drift, seeds 1–32: 29 → 32 down.
  Found only because the gate was read on seeds 9–24 for the first time. `triad.cjs` fails on the old code (0 steps in 6).
- **The Triad's bot was the other half.** Surge: 15 of 96 fights never ended. In an open cave it ran to and fro over bare floor; or it chose a crossing with no path and stood still until it died. Now 95 of 96 down in each mode;
  32 seeds: Drift 42.2 min, Surge 41.9 (ratio 0.99; 0.82 on the old 8).
- `--from` in five gate tools; the readings are in `04-Roadmap-12.md`. The orders gate's three threads: a base alone and pooled agree, a worker that dies rejects. No fault found.
- `hintwrap.cjs` read only the plain strings inside `hint()`: the cell notes, the asks, the Geode's lines, the Nexus line and the Knot's (double quotes) were never measured. Swept now (68 lines); all fit at 320 × 568 Large.
- Workflow review (D-138): **too little:** gates were always tuned on their own first seeds, and a rule to look further (D-518) had no tool. **Too much:** nothing new. A bot that can't finish a fight hides a game that can't: look at each run that never ended.
- Sessions 419–423 → `archive/2026-12-28-09-sessions-419-423.md`; part 53 is empty and gone. Viewed: Guide and Log at 320 × 568 Large, the Triad at the edge of its leash.

## Session 431 — Build: the late turn (v1.40.372, S-121, D-522)
- **B-193 fixed.** Right, then Up from e px past a side tunnel's middle: in within 0.6 s for −24 … 24 px at 30, 60 and 144 fps (old: over 0.6 s from 0 px, a dead stop from 12). At Thrusters 4 up to 16 px late. The four new checks in `turns.cjs` fail on the old code.
- **Read each miss, not the total.** The spec feared the ship flies worse behind a Wanderer (gifts 385 against 402). One log line a visit settled it in 7 minutes: every lost visit ended "beam", none by distance. The bot shot the star. With its fire held: 431 (old) and 429 (new) of 432.
- The Antipode's stuck fights: the same few pins over and over, none doing damage, for 14 minutes. The bot now walks off after 60 s and comes back; each such fight ends.
- **A pay tuned on a clumsy bot reads high on a good one:** visit ÷ mined 1.15 → 1.19 (bound 1.2). Debt in `04-Roadmap-12.md`, not touched here.
- `wanderrun` takes ~7 min beside three others (was 2.3): all gates cold ran 25–30 min on 4 cores.
- The Decoy gate missed at 16 seeds; the owner said yes to 96 (D-523). Threads: 17 CPU-min in 5.

# 02 — Current Status & Next Step

_Last updated: 2026-12-28_ · **Session counter: 429** · **Version: v1.40.370**
**Scope:** v1.0 = M5 … v1.40 = M46: every specced milestone is built (list with D-n / S-n: `04-Roadmap-8` … `-11`; the old one-paragraph history: `archive/2026-12-27-02-scope-history.md`). M27 Store: ours done, owner steps in `11` (Q-067). The players' feedback plan (D-473, `04-Roadmap-11.md`) is closed.

## What's real right now
- Static web game (vanilla JS ES modules, no build), Pages from `main`. A seeded 256×256 world (old saves 160, growable),
  Drift and Surge as equals, mining → Core Matrix / Nexus / Research / Crafting, ring sites (Spires, Vaults, Seeps,
  Chords, Bolides, Temper veins …), Ending + New Cycle, Settings / Guide / Version history / Feedback.
- **The per-system index (one line each, with S-n / D-n / file) is `08-Systems-Reference-4.md` + parts 5–7 (new lines in 7)** (moved word for word
  in audit 274); system detail in `08`, `08-…-2`, `08-…-3`. Update a system's line there, not here.
- Save: format 49 (`set`; 48: `ask`; 47: `works`, `workSkip`), old formats upgraded on load (`save.js`, `saveformat.cjs`, D-221).
- History: `05`, `06` (part 69 from D-461; last D-520, part 76), `03` + `03-…-2` (Q-xxx), `09` (tail `09-…-55`). "continue": `10` (D-136).
- Specs (1 PR each, D-063): S-1…S-92c, S-94a…d, S-95, S-96a…d, g1, S-97a…c built (D-346, `07-…-39`, HUD buttons; c: D-350); S-98a…c built (D-351, D-358, `07-…-40`); S-99a, b1, b2, b3, b3b, c built (D-360, D-361, D-363, D-365, D-366: `knotrun` gate, pay cut; D-367 legend row): M28 ✅; S-100a, b, c built (D-373, D-375, D-376: `leanrun` gate): M29 ✅; S-101a…d built (D-379, D-381, D-382, D-385): M30 ✅; S-102a…d built (D-387, D-388, D-390: `seamrun` gate, pay set; D-417: Grained leaning): M31 ✅; S-103a…d built (D-395…405, `07-…-47/48`): M32 ✅ (S-96d: D-342, package id a placeholder until Q-067; g1: D-344, pictures `node tools/storeshots.cjs` → `store/`); g2 waits (D-341); B-147 fixed (D-343), B-148 closed (D-345), B-150 fixed (D-349), B-151 fixed (D-353), B-157 fixed (D-386) (exceptions: `08-…-4`). No file > 600 lines.

## Verified / Health
- `node tests/smoke.cjs`: all passing; 4 cores: 1,596–2,877 s cold, 703 s warm with the gate cache, browser files in two lanes (`tests/lanes.cjs`, D-508; `LANES=1`: one by one) (D-455: `tests/gatecache/`,
  commit it; `GATES=fresh` reruns all; TIME + GATES lines; D-166). Perf: `tools/perf.cjs` (`VP=phone`, D-160).
  Test New World: `newWorld` (`pinworld.cjs`, D-188). Swallowed waits: `node -r ./tools/waitprobe.cjs`.
- Newest sessions: Design 427 the last two bot gates measured and specced (D-518); Build 428 S-120a, the Echo (D-519); 429 a play-tester's report: small HUD fixes, a pinned stick, the late turn specced (D-520). Older: `archive/2026-12-20-02-health-history.md`,
  `archive/2026-12-27-02-scope-history.md`. Debt: `04-Roadmap-12.md` (part 9 full).

## Next step (one thing)
**Audit 430** (health check, `CLAUDE.md`), deferred from 429: the owner's play-test feedback took that session (inbox first), so it runs now, one late, and the rotation goes on from 432 (Design). Newest code and gate tools first (the bots on the whole trip, D-511 … D-519; `echobot`'s worker threads), then the list in `04-Roadmap-12.md`. Archive `09` entries older than audit 424.

**After it:** Build 431 = S-121 (`07-Build-Specs-67.md`): the ship stops dead when a turn comes late (B-193, the play-tester's biggest friction); the fix is prototyped, two noisy gates to read first. Design 432: also how wide the map opens
(`04-Roadmap-12.md`). Build 433 = S-120b, the Burrower (`07-Build-Specs-66.md`: lunge 28, bite 1, a kill pays its belly only; the Kiln and Temper gates on 96 seeds; `whole: false` goes for good). That closes the balance debt.
**Before trusting one gate's miss or pass:** read it on two more sets of seeds (D-518). `pacerun` passes at its bound.
**Beside it, for the owner (doesn't block):** a second play-test round with his friends (D-505), the version history as "what's new"; no new content is specced before it. Q-067 Play steps first if they land.
New tuning numbers go in `config-2.js` (D-498).

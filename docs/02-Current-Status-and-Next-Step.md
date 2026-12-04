# 02 — Current Status & Next Step

_Last updated: 2026-12-04_ · **Session counter: 278** · **Version: v1.21.219**
**Scope (D-119, `01`):** M1–M26 ✅ (v1.0 = M5 … v1.19 = M24 Seep, v1.20 = M25 Bolide, v1.21 = M26 Temper; milestones in `04`). Balance: S-86 (D-269). M21–M25: D-271…313. Grow: S-93a / b ✅ (D-304…307). M25 ✅ (D-300…313), M26 ✅ (D-312…328). M27 Store (owner, D-322…327, `07-…-37/38`, owner steps `11`).

## What's real right now
- Static web game (vanilla JS ES modules, no build), Pages from `main`. A seeded 256×256 world (old saves 160, growable),
  Drift and Surge as equals, mining → Core Matrix / Nexus / Research / Crafting, ring sites (Spires, Vaults, Seeps,
  Chords, Bolides, Temper veins …), Ending + New Cycle, Settings / Guide / Version history / Feedback.
- **The per-system index (one line each, with S-n / D-n / file) is `08-Systems-Reference-4.md`** (moved word for word
  in audit 274); system detail in `08`, `08-…-2`, `08-…-3`. Update a system's line there, not here.
- Save: format 38 (`tempers`), old formats upgraded on load (`save.js`, `saveformat.cjs`, D-221).
- History: `05`, `06` (part 52 from D-337; last D-342), `03` (Q-xxx), `09` (tail `09-…-37`). "continue": `10` (D-136).
- Specs (1 PR each, D-063): S-1…S-92c, S-94a…d, S-95, S-96a…d built (d: D-342; package id a placeholder until Q-067); Design 277 split S-96g → g1 / g2, B-147 to Debt (D-340, D-341) (exceptions: `08-…-4`). No file > 600 lines.

## Verified / Health
- `node tests/smoke.cjs`: all passing, ~500 s+ (gates beside it, TIME lines; D-166). Perf: `tools/perf.cjs` (`VP=phone`, D-160).
  Test New World: `newWorld` (`pinworld.cjs`, D-188). Swallowed waits: `node -r ./tools/waitprobe.cjs`.
- Audit 274: B-146 (Version history fetch race) fixed; new Game at 256 ≈ 80 ms (watch closed); `02` → handoff, index in `08-…-4` (D-337). Debt: `04-Roadmap-4.md`.

## Next step (one thing)
Audit 279: fix B-147 first (D-340, sketch in `06-Decisions-52.md` / Debt in `04-Roadmap-4.md`), then the usual sweep.
Then Build 280 S-96g1 (`07-Build-Specs-38.md`, D-341): its 2 portrait shots fill the manifest's `"screenshots"`.

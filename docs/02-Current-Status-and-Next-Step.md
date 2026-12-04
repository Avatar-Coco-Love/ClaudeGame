# 02 — Current Status & Next Step

_Last updated: 2026-12-04_ · **Session counter: 285** · **Version: v1.21.226**
**Scope (D-119, `01`):** M1–M26 ✅ (v1.0 = M5 … v1.19 = M24 Seep, v1.20 = M25 Bolide, v1.21 = M26 Temper; milestones in `04`). Balance: S-86 (D-269). M21–M25: D-271…313. Grow: S-93a / b ✅ (D-304…307). M25 ✅ (D-300…313), M26 ✅ (D-312…328). M27 Store (owner, D-322…327, `07-…-37/38`, owner steps `11`).

## What's real right now
- Static web game (vanilla JS ES modules, no build), Pages from `main`. A seeded 256×256 world (old saves 160, growable),
  Drift and Surge as equals, mining → Core Matrix / Nexus / Research / Crafting, ring sites (Spires, Vaults, Seeps,
  Chords, Bolides, Temper veins …), Ending + New Cycle, Settings / Guide / Version history / Feedback.
- **The per-system index (one line each, with S-n / D-n / file) is `08-Systems-Reference-4.md`** (moved word for word
  in audit 274); system detail in `08`, `08-…-2`, `08-…-3`. Update a system's line there, not here.
- Save: format 38 (`tempers`), old formats upgraded on load (`save.js`, `saveformat.cjs`, D-221).
- History: `05`, `06` (part 53 from D-344; last D-349), `03` (Q-xxx), `09` (tail `09-…-37`). "continue": `10` (D-136).
- Specs (1 PR each, D-063): S-1…S-92c, S-94a…d, S-95, S-96a…d, g1, S-97a, b built; S-97c specced (D-346, `07-…-39`, HUD buttons) (d: D-342, package id a placeholder until Q-067; g1: D-344, pictures `node tools/storeshots.cjs` → `store/`); g2 waits (D-341); B-147 fixed (D-343), B-148 closed (D-345), B-150 fixed (D-349) (exceptions: `08-…-4`). No file > 600 lines.

## Verified / Health
- `node tests/smoke.cjs`: all passing, ~500 s+ (gates beside it, TIME lines; D-166). Perf: `tools/perf.cjs` (`VP=phone`, D-160).
  Test New World: `newWorld` (`pinworld.cjs`, D-188). Swallowed waits: `node -r ./tools/waitprobe.cjs`.
- Audit 284: B-149 fixed (D-348); Build 285: S-97b landscape rows, B-150 fixed (D-349). Debt: `04-Roadmap-4.md`.

## Next step (one thing)
Build 286: S-97c (`07-Build-Specs-39.md`, D-346): desktop (mouse) ♪ ≡ left of the map, the named actions one column
under it, folded below `max-height: 840px` (⟂ / ◎ ✦ / ◇ ❖). Touch layouts (S-97a portrait, S-97b landscape, D-349) are done.

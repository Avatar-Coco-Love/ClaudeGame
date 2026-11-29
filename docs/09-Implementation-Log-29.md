# 09 — Implementation Log, part 29

Continues `09-Implementation-Log-28.md` (near the 8 KB cap). Newest last.

## Session 209 — Owner chat: Q-054 picked (D + E), S-83 HUD card built (v1.14.150, D-255)
- Owner: "a combination of D & E; card with ring gauges, shows on change, with a setting to always show". Owner
  feedback is the task (as in 207), so Audit 209 moves to the next session (210).
- `src/hudcard.js` (new): rings via a conic gradient at `--p` %, the quiet timer, pins, "+n" badges; `main.js` calls
  it every frame (the fade is timed). Kept ids `#cargo-fill`, `#integrity-row`, `.top-left`, `.bank` for the layout tests.
  Settings → Always show HUD (`hudAlways`, settings only, no save change).
- Tried "+n" inline (E's look): 5 kinds with 4 digits made the card 369 px at 568×320, under ◎ ⟂ ◇ ❖ ♪. As chips:
  one per line in portrait (198 px tall, under ◇ ❖). Badges above the numbers take no width (D-255).
- Phone grid: bank on top (3 columns), rings + chips under. 390×844 Large was 1 px into ❖ until the phone ring stopped
  scaling with Large; 320×568 Large was 1 px into the minimap from tabular digits on the bank (removed).
- `hudcard.cjs` (4 checks) proven against the old HUD: no `window.__lumen.hudCard`, no `#hud-card` → all fail.
- Screenshots viewed: 568×320, 390×844 (five kinds, "+120" each, Hull ring, Mine chip), 1280×800 quiet (card gone).

# 09 — Implementation Log, part 30

Continues `09-Implementation-Log-29.md` (near the 8 KB cap); sessions 215–218 archived in audit 224 (`archive/2026-12-01-09-sessions-214-218.md`). Newest last.

## Session 219 — Audit: B-131 trackpad wheel zoomed the map to the floor, 09 archive (v1.14.160, D-267)
- No subagent tool: sweep in-session, newest code first (D-232): `mapgesture.js` (pointers, pinch rebase, ⌖ B-130,
  close-on-click, wheel), `guide.js` (`guideState` from a live Game and a raw save, card / ore rows). No open debt
  carried twice (D-144).
- **B-131** (fixed): every wheel event was a whole × 2 step, so a trackpad's stream of small deltas (or its pinch,
  sent as ctrl+wheel) jumped 160 → 32 in one swipe. Now 2^(Δ/100) per event, capped at one step. New `mapzoom.cjs`
  check (25 × −4 px ≈ 80 cells) reads 32 on v1.14.159, passes after.
- Checked, no bug: a gesture cut by closing the map is cleared on the next open (`show` → `reset`; `up` rewrites
  `noClose` before any click); `guideState` reads `nexusLevels` live and `nexus` from a save, old saves missing
  `lens` / `stats.lumen` read as locked / banked. D-261…D-266 match the code (reach gate 32 seeds in `gates.cjs`).
- Archived 09 sessions 204–213 word for word (`archive/2026-11-30-09-sessions-204-213.md`); 05 is 5 KB, kept.
- Workflow review: the S-82 build tested the wheel with exact 100 px notches only. Too little: input tests at one
  device's values; too much: none seen. Noted (first case): input checks should include a second device's shape.

## Session 220 — Build: S-85 the Weave refund; M20 closes (v1.15.161, D-268)
- `weave.js`: a woven cell that opens by its age gives `WEAVE_COST` ◆ back to cargo if there is room (Shard-colour
  burst + the pickup sound, no toast); beamed open, cap-retired or full cargo: nothing. `huntrun`'s Weave comment and
  gate word now say "report (D-264)". New `weave.cjs` checks (node: 45 s refund, beamed / full / retired none, Drift =
  Surge; browser: in play, ◆ back with a glint, no toast); the node one fails on v1.14.160 (back 9, not 10).
- Seen (screenshot): cyan dots where the cells stood, cargo ring back to 10.
- Read, `huntrun --no-echo --weave --seeds=32`, a ring each (report, D-264). Saving Drift / Surge: Deep −55 % / n/a
  (Surge cost without −0.4 %), Shoal −63 % / +2.1 %, Kiln −9.4 % / +4.6 %. Floor (cost with the Weave > 0) ok every
  ring and mode (6.4 / 2.5, 13.4 / 11.1, 11.3 / 23.7 %); sealed-then-reached 42 / 94 / 82 > 0. The bot still lays
  ~28 cells a run, mostly in open caves (D-264), so the refund barely moves the bot's saving; it is the player's price.
- Noted: a death keeps woven cells (since S-79a), so they refund into the fresh cargo later (D-268, kept).

Continued in `09-Implementation-Log-31.md`.

# 09 — Implementation Log, part 26

Continues part 25 (`09-Implementation-Log-25.md`); sessions 187–188 archived in audit 194 (`archive/2026-11-29-09-sessions-184-188.md`), 189–193 in audit 200 (`archive/2026-11-29-09-sessions-189-193.md`). Newest at the bottom; read the tail only.

## Session 194 — Audit: ⟂'s name off ◇ ❖ in short landscape, Feint watch closed, 09 + 05 archive (v1.14.135, D-238)
- No subagent tool: sweep in-session, newest code first (D-232): the D-235 HUD rows, `feint.js`, `hudzone.cjs`.
  Uncommitted probe: Surge + 3 Anomaly chips + Large text at 9 viewports (adds 360 × 640, 667 × 375): no aim-zone
  button, no overlap. `feint.js`: tell / dash / cooldown, sight and drawing match D-227…D-233; no bug.
- Fixed: at 568 × 320 touch ⟂'s 1 s mode name sat on ◇ ❖ (the row under ⟂); `hudzone.cjs` checked the label at
  390 × 844 only. Hidden at `max-height: 480px` (the toast names the mode); the check now runs at every touch viewport
  and fails on v1.14.134. Screenshot at 568 × 320 after a ⟂ tap viewed: ◇ ❖ clear, "Wide" toast by the bank.
- Audit 184's watch measured and closed (numbers in D-238): no off-field give-ups; diagonal dashes do not fall short
  more than axis ones. Seen: about half of axis dashes stop under half length (a wall 2 cells out), still off the ray.
- Stale `touch.cjs` header (thumb arc) fixed. D-233…D-237 match the code (D-236 / D-237 are specs, not built yet).
- Archived 09 sessions 184–188 and 05 v1.12.111–115 word for word (`archive/`).
- Workflow review: the bug was a per-viewport rule checked at one viewport. Too little: checks that follow each media
  query branch; one case, so a note here, not a rule (a second one gets a check). Too much: none seen.

## Session 195 — Build: S-78b2b, the Feint in play (v1.14.136, D-239)
- Built the whole slice together (D-236): `hunt.slot` default 'alt' (`huntrun` `--slot` default too), `TRACER_TAKE` 34,
  a lured Feint runs `feintStep` (tell + dash) instead of `feintCalm`; the lure holds. Hunter gate run → `--seeds=16`.
- Sweep at 16 seeds, three copies side by side (~4 m 50 s each): only `DECOY_HOLD_S` 3 passes every gate (decoy ratio
  0.839; 4 → 0.504, 5 → 0.706). Numbers in D-239. Reach, cost, feint verdicts identical across holds.
- `feint.cjs`: the default-slot check and the lured-Feint check (now: reads > 0, dashes > 0, lure held) both fail on
  v1.14.135 (proved by stashing `hunter.js`). B-119: the old "a lured Feint does not dash" check put the Feint 13 cells
  out, past the 3-cell beam, so it passed without the beam ever reaching it; moved within reach.
- The "Decoy runs change no other row" check now reads a 16-seed Deep run (new prestarted gate, D-239).
- No visual change (rules and tuning only), so no screenshot.

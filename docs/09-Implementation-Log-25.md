# 09 — Implementation Log, part 25

Continues part 24 (`09-Implementation-Log-24.md`); sessions 174–183 archived in audits 184 / 189 (`archive/2026-11-28-09-sessions-174-178.md`, `…-179-183.md`). Newest at the bottom; read the tail only.

## Session 184 — Audit: Feint tell kept under reduced motion, 09 archive (v1.13.125, D-227)
- No subagent tool: sweep in-session, newest code first (`feint.js`, the Feint in `hunter.js`, `nexusview.js` /
  `feats.js` dots). Edge cases: beam rays reset every frame (no stale read), Pulse aim read only while charging, lure
  and flee drop a tell / dash, the Nexus repel wins over a dash, every `'tracer'` filter that should cover the Feint does.
- Fixed: the tell chevron was hidden with reduced motion (spec wording), leaving an unwarned dash (D-227). New check
  draws through a stub ctx; it failed on the old code (`off: 0`).
- Watch (`04-…-4`): `side()` tests one cell (diagonal rays aim at a corner); a dash to the field's edge gives up there.
- D-224…D-226 match the code (slot, colour, dash at once, no trail). Audit 174's `lureNo` watch closed (by design).
- Archived sessions 174–178 word for word (`archive/2026-11-28-09-sessions-174-178.md`).
- Workflow review: the in-session sweep stays small and found one real issue in the newest file; the miss came from a
  spec line, so D-227 puts the rule where specs are written. No other change. No visual change in normal play; no screenshot.

## Session 185 — Build: older-world note on the title (v1.13.126, D-228)
- Owner asked in chat for a sign that a save is out of date; the orchestrator scoped it (this replaced Build 185's S-78b).
- Verified the real gap from `WORLD_PROFILES`: a 160 world lacks Shoal / Kiln (and with them Undertow, heat, vents,
  Chart, Heat Sinks), 4 outer vaults and Overdrive. Everything else arrives by save upgrade, so no version badge.
- `worldnote.cjs` (2 node + 3 browser): 160 save shows the note below Continue, 256 save none; 320×568 + Large text
  288×39 px, no overflow. Failed on the old code (no `#world-note`). Screenshot: dim two-line note, reads calm.

## Session 186 — Build: S-78b `huntrun --feint` measure (v1.13.127, D-229)
- `tools/huntrun.mjs --feint`: per ring and mode adds a Tracer-slot run (`hunt.slot = 'off'`) and Wide / Arc runs;
  rows: Feints, reads, dashes, pinned, kill rate Feint vs Tracer, time cost Tracer slot vs Feint; `--slot=alt` hook.
- Observed: today's rule spawned 0 Feints over 48 runs (B-117: "one while a Tracer lives", and the bot beams ~90 % of
  Tracers down first). With 'alt': Feints spawn, mostly pinned, kill rate about the Tracer's, cost drops and D-206's
  floor fails (Deep Surge). Numbers in D-229. Wide and Arc kill Feints about as well as Focus (no beam mode is blind).
- B-117 (open): the Feint is near-unreachable in normal play. Left for Design 187 (counter 187 % 5 == 2).
- New check (`feint.cjs`): the slot hook (live / alt / off); fails on the old code (no hook). No visual change.

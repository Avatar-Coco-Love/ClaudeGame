# 09 — Implementation Log, part 26

Continues part 25 (`09-Implementation-Log-25.md`); sessions 187–188 archived in audit 194 (`archive/2026-11-29-09-sessions-184-188.md`). Newest at the bottom; read the tail only.

## Session 189 — Audit: B-118 hunter kills counted by hp, 09 + 05 archive (v1.13.130, D-232)
- No subagent tool: sweep in-session, newest code first (the lunge in `feint.js`, `slotKind` / `lastSlot` in `hunter.js`,
  `huntrun --feint`). The lunge is never zero-length (side ⟂ ray), the Nexus repel still cancels a dash, a faded Feint
  draws no chevron; 'alt' only via the hook. D-227…D-231 match the code.
- **B-118** fixed: `huntrun` read every hunter gone unfaded as killed, so core-death clears were kills (Deep 3 seeds,
  Surge Wide Tracer 93.3 % → 86.7 %). `wasKilled` (hp ≤ 0) in `hunter.js`; new `tracer.cjs` check failed on the old rule
  (`lostB: true`). Stale `hunt.feintOff` comment in `huntrun` fixed.
- Archived 09 sessions 179–183 and 05 v1.12.107–110 word for word (`archive/`).
- Workflow review: two audits in a row the sweep found its issue in the newest code, this time in a tool that feeds
  a decision, not `src/`; D-232 adds gate tools to the sweep. Too much: none seen. No visual change; no screenshot.

## Session 190 — Build: S-78c, reading the Feint (v1.13.131, D-233)
- `feint.js`: `feintInSight` (≤ `CORE_REVEAL`, clear line), `feintSight` (first sight sets the saved `feintSeen`, event
  'feint-seen', toast in `main.js`), `drawFeintMarks` (violet filled diamond, legend kind 'feint'). Save format 29
  (step: unseen). `mapview.cjs` legend fit now 14 kinds (still ≤ 4 portrait lines at 320 × 568).
- Echo Defend needed no code: `beamFoes` already holds hunters. New `feint.cjs` checks: toast once, none behind rock,
  none after reload / mode switch, old save unseen; the Echo bolts a Feint after its dash (3 hits in 4 s); browser:
  toast, map mark, legend row. Screenshot viewed: the diamond reads beside the core's dot, legend row clear.

## Session 191 — Build: S-78d, the Feint kill bound in smoke; M19 done (v1.14.132, D-234)
- `huntrun.mjs`: `feintPass` (PASS / FAIL / n/a when no mode spawned a Feint) joins the gate line. `gates.cjs` and
  `tracer.cjs`'s D-206 run add `--feint` (still one run: 2 m 11 s alone at 8 seeds × 10 min). New `tracer.cjs` check:
  6 Feint rows, each mode ok or n/a, n/a only with `slot rule live`.
- Observed (8 seeds): 'live' spawns 0 Feints in all 6 rows (B-117 still open), so the gate reads n/a; D-206 unchanged
  (pooled 1.011, Deep Surge +0.6 %). `--slot=alt`: feint FAIL (Drift 90.5 % vs 83.7 %) and decoy FAIL, as D-231 said.
- The check fails on the old code (no `feint` verdict in the gate line). No visual change; no screenshot.
## Session 192 — Owner ask: HUD buttons out of the aim corner (v1.14.133, D-235)
- Owner feedback in chat took this slot; the due Design (Q-049, S-78b2b, M20) moves to session 193.
- Found: the bottom-right buttons were the S-75 touch thumb arc (⟂ ◎ ✦ ◇ ❖), 44 px boxes 175–371 px down at 844×390
  and 573–689 at 390×844, under the aim thumb. Desktop has no arc (top-right column).
- Changed: arc removed (`thumbarc.js`, `thumbarc.cjs` deleted); touch uses the top-right row (landscape, old rules) or a
  grid row under ♪ ≡ (portrait / tablet). Screenshots at 1280×720, 844×390, 568×320, 390×844 viewed: all actions in the
  top third, nothing overlaps. New `hudzone.cjs` fails on v1.14.132 (every touch viewport: buttons in the aim zone).
- Observed: at 568×320 ◇ ❖ sit under the row 52 px above the core (pre-S-75 layout); clear of the core disc.

## Session 193 — Design: Q-049 / Q-046 settled, S-78b2b respecced, M20 the Weave (v1.14.134, D-236, D-237)
- Play-test: 390 × 844 touch, Surge, Deep, max build, 30 s (`?dev`): the D-235 top-right row reads clear; no hunter
  spawned in 30 s, 1–4 Glitches. Screenshot viewed.
- Measured `huntrun --no-echo --decoy --feint`, 16 seeds: 'live' cost FAIL 0.628; 'alt' cost 0.788 / decoy ratio 0.766
  FAIL, feint bound ok. Uncommitted probes: 'alt' from the Shoal out (8 seeds: Drift kill FAIL), `TRACER_TAKE` 34 / 38 /
  42 at 16 ('34': all but decoy pass). Numbers in D-236. `src/` restored after each probe (git diff clean).
- Observed: at 8 seeds the hunter gate verdicts are seed luck both ways (D-231's FAIL, today's PASS). With Decoys, Surge
  saving jumps 56 → 94 % once Feints spawn: a lured Feint never dashes (S-78a) — S-78b2b lets it.
- Specced S-78b2b (`07-…-23`) and M20 S-79a…d (`07-…-24`, roadmap `04-…-6`), Q-050 (woven walls). No gameplay code.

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

# 09 — Implementation Log, part 26

Continues part 25 (`09-Implementation-Log-25.md`, near the 8 KB cap). Newest at the bottom; read the tail only.

## Session 187 — Design: B-117, the Feint's slot and lunge (v1.13.128, D-230, Q-048)
- Play-test: `FEINT_SHOT` screenshot (the Deep), viewed: violet diamond + white chevron read clearly beside the Decoy.
- Measured `huntrun --feint --slot=alt`, 4 seeds × 6 min, three rings, with a local, uncommitted patch tilting the dash
  toward the ray's origin by f = 0 / 0.5 / 1. Only f 0.5 kept D-206's pooled band, floor and ceiling (0.845); numbers in D-230.
- Observed: 11–12 Feints a row, so per-row kill rates are noise (one kill = 8 points); the bot's tunnel mining pins most
  reads (Q-048). Cost Feint vs Tracer slot flipped sign between probes: report only.
- Specced S-78b2 (slot 'alt' default, `FEINT_LUNGE` 0.5, pooled kill bound) in `07-…-23`; S-78d narrowed to that bound.
- B-117: fix specced (S-78b2). No gameplay code; `src/feint.js` restored after the probe (git diff clean).

## Session 188 — Build: S-78b2a, the Feint's lunge (v1.13.129, D-231, Q-049)
- Built the lunge (`feint.js`: open side − `FEINT_LUNGE` × the ray, normalised; the tell chevron uses it) and the pooled
  per-mode kill bound in `huntrun --feint`. `feint.cjs`: the lunge check (vx < 0 with an east ray, chevron along it) fails
  on the old code; the slot-hook check now names the default.
- Measured D-206 with slot 'alt' at 8 seeds for f 0.3…0.7 and 1.0 (D-231): only 0.35 passes, and it then fails D-218's
  Surge floor (−0.1 %) and the Drift kill bound. So 'alt' stays a hook (S-78b2b, Q-049); B-117 stays open.
- Observed: Deep Surge's hunter cost is +0.6 % with today's rule: no margin, every Feint variant tips it below 0. In the Kiln
  a Feint in the second slot roughly halves the Surge cost (26.9 % → 17.7 % at 0.35): it dodges instead of closing.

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

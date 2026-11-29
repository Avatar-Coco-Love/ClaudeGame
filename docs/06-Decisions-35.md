# 06 — Decisions log, part 35

Continues `06-Decisions-34.md` (part 34 neared the 8 KB cap at D-230; same rules: supersede, never edit; list rejected
alternatives). D-231 on.

### D-231 — S-78b2 split: the lunge ships at 0.35, the 'alt' slot default waits (Build 188; amends D-230)
- Measured `huntrun --no-echo` (8 seeds × 10 min, Deep + Shoal + Kiln) with slot 'alt' and `FEINT_LUNGE` f. D-230's f 0.5
  fails D-206 at 8 seeds (pooled Drift / Surge 2.15, floor FAIL Deep Surge −2.1 %). Sweep: 0.3 → 0.706 FAIL; 0.35 → 0.981,
  floor and ceiling ok; 0.4 / 0.45 / 0.55 / 0.6 / 0.65 / 0.7 / 1.0 all fail (Deep Surge ≤ 0 in each, or the band). Not
  monotonic: noise. Today's rule ('live') passes with Deep Surge at only +0.6 %: the floor has no margin.
- f 0.35 with `--decoy --feint`: D-206 PASS, but D-218's floor FAILs (pooled Surge cost with Decoys −0.1 %) and the pooled
  Drift kill bound FAILs (Feint 90.5 % vs Tracer 83.7 % + 5). So no f in 0.3–0.7 passes the smoke gates with 'alt'.
- So: ship S-78b2a: the lunge (`FEINT_LUNGE` 0.35, ≈ 19°; the chevron points along it), the pooled kill bound in `huntrun
  --feint` (`FEINT_KILL_SLACK` 0.05), tests. The default slot stays 'live' (Feints stay rare: B-117 open), so every gate
  is as before. S-78b2b ('alt' default) waits for Q-049: the gate's Deep Surge floor needs a margin before a Feint fits.
- Rejected: 'alt' default with a failing gate (never merge red), picking f per gate line (overfits 8 seeds), widening
  the floor or band (weakens a check), more seeds in smoke without a design decision (runtime), 'alt' Shoal-out only
  (a new rule: Design's call).

### D-233 — Seeing a Feint: in the core's reveal radius with a clear line (Build 190, S-78c)
- "Seen" = a live, unfaded Feint ≤ `CORE_REVEAL` of the core with no rock between (`feintInSight`, `feint.js`). It
  gates both the once-per-world toast (`feintSeen`, saved, format 29; old saves load unseen) and the minimap / map
  mark (only while in sight: a hunter's place is not map data). The Echo's Defend already took every hunter
  (`beamFoes`), so S-78c only adds its check.
- Rejected: an explored-cell test (a Feint far down an old tunnel would count), a mark for every live Feint
  (shows hunters through the dark), a stats counter instead of a flag (feats don't need it), a Feint-only Echo rule.

### D-232 — A hunter's kill is hp ≤ 0; audits sweep gate tools (Audit 189, B-118)
- `huntrun.mjs` counted any hunter gone from `game.hunters` and not faded as killed, so a core death's `clearHunters`
  (and the ending's) counted live hunters as kills (deep, 3 seeds: Surge Wide Tracer kill rate 93.3 % → 86.7 %). The
  rule is `wasKilled` in `hunter.js` (gone, unfaded, hp ≤ 0); one cleared alive ends 'lost'. Smoke gates unchanged
  (the reach gate already ignored killed ones); the `--feint` kill bound now reads true kills.
- Workflow: the in-session sweep reads the newest gate-feeding tool as well as `src/` (CLAUDE.md audit line).
- Rejected: wrapping `destabilize` in the tool (misses the ending and any later clear), a `lost` flag set in game
  code (state only a tool reads), leaving it (S-78b2b / Q-049 decide on these kill rates).

### D-234 — S-78d: the Feint kill bound gates smoke; no verdict only under slot 'live' (Build 191; M19 done → v1.14)
- `tracer.cjs`'s D-206 run is now `huntrun --no-echo --decoy --feint` (one run, prestarted; ~2 min on a spare core).
  The gate line gains `feint PASS / FAIL / n/a`. Measured at 8 seeds: today's 'live' slot spawns **0 Feints** in every
  ring and mode (B-117), so the bound reads n/a; with `--slot=alt` it reads FAIL (Drift Feint 90.5 % vs Tracer 83.7 % + 5).
- So the check passes on PASS, or on n/a only while the line says `slot rule live`: the bound arms itself the PR that
  makes Feints spawn (S-78b2b), and can't be skipped by it. M19 ships as v1.14; S-78b2b stays behind Q-049 (Design 192).
- Rejected: gating an `--slot=alt` run (a second run, and red today), dropping the n/a escape (red on every run
  with 'live'), holding v1.14 until S-78b2b (Q-049 has no answer yet; the Feint is built, read and counterable).
### D-235 — Owner: no HUD buttons in the aim thumb's corner; the S-75 thumb arc is removed (session 192; supersedes D-207 / D-209 placement)
- Owner feedback in chat ("the buttons on the bottom right … get in the way of aiming") took session 192's slot, ahead
  of the due Design (Q-049, S-78b2b, M20), which moves to 193. Owner asks take priority like the inbox.
- Touch actions go back to the top-right cluster: landscape phones keep the pre-S-75 row rules (D-064, B-034);
  portrait / tablet touch gets an rtl grid row of five 44 px glyph buttons under ♪ ≡ (⟂ rightmost). `thumbarc.js` and
  its test are deleted; the portrait toast returns below the core (audit 54); ⟂'s 1 s name shows below it.
- `tests/hudzone.cjs` gates it: no button or minimap in the lower-right quarter (right of a ±90 px centre strip for ⊕ /
  the hint) or a disc round the core, no HUD overlap, ≥ 44 px, at 7 viewports (desktop, 3 phone, 2 tablet). Fails on v1.14.132.
- `docs.cjs`: 02's next step may name the displaced type (here Design 193) only with "deferred from <counter>";
  otherwise the rotation rule (D-204) is unchanged. 194 is the Audit again.
- Rejected: a slimmer arc further out (still under the resting thumb); a left-edge rail (the move thumb's half);
  a right-edge column (reaches mid-screen in the aim half on phones).

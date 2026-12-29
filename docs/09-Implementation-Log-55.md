# 09 — Implementation Log, part 55

Continues `09-Implementation-Log-54.md` (part 54 at 7.2 KB after session 426). Newest at the end.

## Session 427 — Design: the last two bot gates (v1.40.368, D-518)
- Method: a scratch copy with the numbers read from the environment, one line of output a seed, then every set of 48 (or 32) beside the pooled value and the spread of 400 random draws. ~10900 Echo runs, ~3700 creature-gate pairs, ~830 Temper pairs.
- **The gates were noisier than the changes tuned on them.** Two of the last sessions' findings didn't survive two more sets of seeds (Focus "breaks" the guard; the lunge "takes from the Echo"). They cost Builds 425 and 426 about 40 runs.
- **What does move things:** the Echo's share, its Focus; the added gain, the hold after a fight; the Kiln in Surge, the loot of a kill as much as the lunge; Temper, any harder lunge.
- **A paper winner failed an old check:** a hold of 1 s reads best in every line, and the range-edge check (S-69) shows 9 switches in 10 s. Found by running `echoorder.cjs` on the scratch copy; 1.2 s took one more run. Run a candidate's own test file before
  writing it into a spec.
- **A mid build dies 1.3 times in 20 min in the Kiln** in Surge (as shipped, `temperrun`'s start). No gate reads deaths there; S-120b's table does.
- Read for cuts: `01`, `03`, `04`: nothing left unbuilt but the two specs and the owner's steps; the open questions all wait on play-testers.
- Viewed: the Research tab with the new Focus row (1000 × 700; 320 × 568 Large passes its fit check). No bugs in play. No gameplay code.

## Session 428 — Build: S-120a, the Echo's level 2 and its guard (v1.40.369, D-519)
- `config.js` three numbers; `echobot --orders` split into `orderSet` (one base's runs) and `ordersGate` (pools the sets, the verdict), three worker threads: 6 min wall, 18.5 CPU-minutes, cached after.
- **The build reproduces the spec exactly:** level 2 Drift share 33.9 %, Surge 22.7, Auto ÷ Mine 0.992, Auto ÷ Defend 0.971, Drift ÷ Surge 0.898, added 1.339; level 0 1.002 / 0.963 / 0.875 / 1.281; the per-base lines too.
- Proved: on the old numbers four checks fail: both of Focus, Auto's return to Mine (1.98 s), and the gate (Drift share at level 2 40.1 % on 144 seeds, the only line over; as the spec had it).
  At a hold of 1 s the range-edge check gives 9 switches (needs 1). An `echobot` that asks for `whole: false` again fails `surgebot.cjs`.
- Viewed: the Research tab, 1000 × 700 (Focus "× 0.6", MAX); the 320 × 568 Large row "× 0.5 → × 0.55" passes its fit check. No bugs in play.

## Session 429 — Inbox: a play-tester's report (v1.40.370, D-520; the audit due moves to 430)
- One AI tester, one desktop session, 11 points (`archive/2026-12-28-playtest-ai-desktop.md`). Each checked in the game first.
- **1 Snagging: true, three faults, one fixed.** Right then Up in one-cell tunnels: Up pressed 12 px or more past the side tunnel's middle is a dead stop (B-193, open), 0–8 px late crawls in over 0.8–1.0 s at ~28 of 190 px/s. A stick held slantwise
  was pinned at the corner for ever, 39 of 72 starts (B-194, fixed: 0; `turns.cjs` fails on the old code). In real worlds (144 trips, 3,284 corners, turns up to 20 px early or late) 62 stops ≥ 0.15 s with keys, 141 with a stick.
  The whole fix was built and works (late to 24 px in ≤ 0.5 s) but puts two gates out, a smaller one still one: S-121 (`07-Build-Specs-67.md`) has the numbers and the order to do it in. It goes before S-120b.
- **2 Early Surge:** measured, no retune (`04-Roadmap-12.md`). **11 Map framing:** same place, for a Design session.
- **3** Anomaly hint, **6** the Guide's Menu line, **7** the doubled E line (touch had it too), **9** aria-labels on ♪ and ≡ (the tooltips were there), **10** dark scrollers: fixed. **Form labels** (B-195): "Cargo" and "Hull" were `<label>`s with no field; plain text now.
- **5** fixed: a locked Guide card names its tab ("Unlocks later: Research"); the Log says the rings' order and what Arc and Pulse are.
- **4 Resource names: declined,** already there: the first crystal under the beam says "Shard crystal: ◆ …", the first prism "Prism crystal: ▲ …" (D-483), the first minutes' hint "drop Shards ◆". A hover label can't work: the card lets the mouse through, for aiming.
- **8 Small dim text: declined for now.** Dim on panel is 5.8 : 1 (AA asks 4.5), body text 13 px, and Settings has Large text (× 1.2). The friends' round can overrule.
- Viewed: the Nexus, Guide and Log at 1280 × 720 and 390 × 844; Settings and Guide with real scrollbars at 900 × 480.

## Audit 430 — the newest code, the gates on other seeds; B-196, B-197 (v1.40.371, D-521)
- No subagent tool: sweep in-session (D-232), newest first: `body`, `lumenline`, `guide`, `logui`, `main.js`' hint slot and HUD key, the Echo's Auto, `echobot`'s threads, the gate cache, `pacerun`, `surgebot`'s trip. D-514 … D-520 match the code.
- **B-196 fixed:** the "Cyan crystal veins" line should go at the 12th cell dug, but the HUD redraws only when its key changes, and the key held "dug anything", not "dug 12": the line hung on until the next pickup. `turns.cjs`, fails on the old code.
- **B-197 fixed: the Triad's Heart froze at the edge of its leash or ring.** It took the best cell on the core's field, found it out of bounds, and stood; with bare floor round it no rock cuts a tether, so nothing could hurt it from there. Drift, seeds 1–32: 29 → 32 down.
  Found only because the gate was read on seeds 9–24 for the first time. `triad.cjs` fails on the old code (0 steps in 6).
- **The Triad's bot was the other half.** Surge: 15 of 96 fights never ended. In an open cave it ran to and fro over bare floor; or it chose a crossing with no path and stood still until it died. Now 95 of 96 down in each mode;
  32 seeds: Drift 42.2 min, Surge 41.9 (ratio 0.99; 0.82 on the old 8).
- `--from` in five gate tools; the readings are in `04-Roadmap-12.md`. The orders gate's three threads: a base alone and pooled agree, a worker that dies rejects. No fault found.
- `hintwrap.cjs` read only the plain strings inside `hint()`: the cell notes, the asks, the Geode's lines, the Nexus line and the Knot's (double quotes) were never measured. Swept now (68 lines); all fit at 320 × 568 Large.
- Workflow review (D-138): **too little:** gates were always tuned on their own first seeds, and a rule to look further (D-518) had no tool. **Too much:** nothing new. A bot that can't finish a fight hides a game that can't: look at each run that never ended.
- Sessions 419–423 → `archive/2026-12-28-09-sessions-419-423.md`; part 53 is empty and gone. Viewed: Guide and Log at 320 × 568 Large, the Triad at the edge of its leash.

## Session 431 — Build: the late turn (v1.40.372, S-121, D-522)
- **B-193 fixed.** Right, then Up from e px past a side tunnel's middle: in within 0.6 s for −24 … 24 px at 30, 60 and 144 fps (old: over 0.6 s from 0 px, a dead stop from 12). At Thrusters 4 up to 16 px late. The four new checks in `turns.cjs` fail on the old code.
- **Read each miss, not the total.** The spec feared the ship flies worse behind a Wanderer (gifts 385 against 402). One log line a visit settled it in 7 minutes: every lost visit ended "beam", none by distance. The bot shot the star. With its fire held: 431 (old) and 429 (new) of 432.
- The Antipode's stuck fights: the same few pins over and over, none doing damage, for 14 minutes. The bot now walks off after 60 s and comes back; each such fight ends.
- **A pay tuned on a clumsy bot reads high on a good one:** visit ÷ mined 1.15 → 1.19 (bound 1.2). Debt in `04-Roadmap-12.md`, not touched here.
- `wanderrun` takes ~7 min beside three others (was 2.3): all gates cold ran 25–30 min on 4 cores.
- The Decoy gate missed at 16 seeds; the owner said yes to 96 (D-523). Threads: 17 CPU-min in 5.

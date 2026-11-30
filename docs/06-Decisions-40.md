# 06 — Decisions log, part 40

Continues `06-Decisions-39.md` (part 39 neared the 8 KB cap at D-260; same rules: supersede, never edit; list rejected
alternatives). D-261 on.

## D-261 — Q-055 closed: smoke's hunter reach gate reads 32 Deep seeds, not 8 (Audit 214); B-129 fixed
- Read (main v1.14.154, `huntrun --rings=deep --no-echo --seeds=32`, 53 s): where the ghost gives up, Tracers reach 82 %
  of 110 (≥ 80, ok); all Tracers 80 % of 178, ghost 38 %. Before: 79 % of 117 (Build 211 main), 74 % of 47 (the base).
  Reach moved 74 → 90 % with tuning at 32 seeds while the 8-seed line passed each time: the 8-seed read is a lucky draw.
- So the smoke run behind the reach check (and its pooled / hull-debt / ± format checks) is the 32-seed one. Main passes
  it (Q-055's condition). The bots are seeded sims, so 82 % is the same every run (not flaky), only thin: a tune that
  costs 3 of 110 reaches fails it, which is the point. `huntrun`'s own default stays GATE_SEEDS 8 (B-092 / D-155).
  Supersedes D-200's 8-seed smoke reach run (the 80 % / 30 % lines stand).
- B-129: the HUD card's "+n" (D-255) took the run's base as the bank before its first change, so a spend in the run
  (craft, Lens, a buy during a streamed or Relay deposit) cut the gain or hid it. A drop now lowers the base by the drop.
- Rejected: a 32-seed run beside the 8 (+53 s of smoke for the same check), report-only (main passes it; D-258's rule:
  gate where a sign is real), 64 seeds (> 2 min), a looser 75 % bar (weakens a check).

## D-262 — S-79d2: the Weave bounds stay a report; M20 stays open, Design 217 takes Q-052 (Build 215)
- Read (main v1.14.155, `huntrun --no-echo --weave --seeds=32`, 4.5 min): saving Drift −31.9 %, Surge −24.5 % (> 0
  each: FAIL), band n/a; floor (cost with the Weave > 0) and sealed-then-reached 215 ok. The 16-seed gate run with
  `--weave`: −7.4 / −24.9 %. The add-on's knobs, each at 32 seeds: `WEAVE_LIFE_S` 30 −26.8 / −28.3 %, 60 −41.4 / −23.4 %;
  `WEAVE_BOT` 3 −30.1 / −39.1 %, 8 −65.5 / −34.3 %. None in band, so (D-253 add-on) nothing is loosened or tuned.
- New report (huntrun, not gated): the saving with the laid cells' ◆ refunded: Drift 7.0 %, Surge 3.2 % (32 seeds).
  So ~27 ◆ a run is most of the loss; even free, the bot's first-sight seal saves little, and twice as much in Drift.
- So: the bounds are not joined to smoke (a failing gate cannot merge; a loosened one is forbidden); M20 is not closed
  and VERSION stays 1.14. Design 217 takes Q-052 again with these rows. The queue's S-81 / S-82 go first (Build 216).
- Rejected: gating the floor + sealed parts only (the saving is the point of the bound), `WEAVE_COST` 0 (a free wall,
  D-237 prices it), a smarter bot rule in this slice (a new skill; Design decides), closing M20 anyway.

## D-263 — S-81 Guide built: beside Settings, unlocks from the live world or the save (Build 216)
- `guide.js` (text in JS), `#guide` built like Settings. Guide sits **beside** Settings in one title row, not under it
  (the spec's "under"): the title stays as tall as before on short landscape phones (`touch.cjs` reads that title).
- Unlocks: `guideState(src)` reads a live Game, else the stored save, else nothing (a fresh player: five dim cards).
  ✦ counts as unlocked once anything placeable was carried, placed, or the Lure built. Later ores: the HUD's own rule.
- Guide text is 13 px × `--ts` (Large on: 15.6), so the spec's "Large ≥ 15" holds; 12 px × 1.2 would read 14.4.
- Rejected: static HTML cards (rebinds and unlocks need code anyway), a Guide row inside Settings (one more row on a
  sheet D-256 already filled at 320 × 568), naming where a button unlocks (the spec: no spoilers).

## D-264 — Q-052 closed: the Weave refunds a cell that opens by itself; its hunter saving is a report, not M20's gate (Design 217)
- Read (32 seeds a ring, `--weave`, a scratch copy): sealing *close* (hunter ≤ 3 cells, not first sight ≤ 8) lays fewer
  cells (~16 a run vs ~27) and saves less: per ring Drift +0.5 / −0.2 / +0.5 pts of cost, Surge −0.1 / +2.6 / +3.6 pts.
  With the cells' ◆ given back, Drift saves 14–32 % a ring, Surge ≤ 0. Seen in play (Kiln, screenshot): in an open cave
  two woven cells seal nothing; a wall pays only at a choke, and finding chokes is a skill the bot has not got.
- So three bot rules (first sight, close, more cells) and four knobs (D-262) are spent; the saving measures the bot.
  The price is the part the rule can fix: **a woven cell that opens by itself returns its 1 ◆ to cargo** (if there is
  room; else it is lost). A cell broken by a beam is not refunded. The ◆ is still held for 45 s and lost if you dig through.
- M20 closes on S-85 (`07-…-27`): the refund + lab checks (`weave.cjs`); the Weave line in `huntrun` stays a report.
  D-245 / S-79c's bounds (saving > 0, Drift / Surge saving 0.8–1.25) are superseded as gates: Drift and Surge stay equals
  by one rule, and Surge's beam already answers a hunter (kills), so a wall's worth differs by mode by design.
- Rejected: cutting the Weave (built, lab-proven seals, D-237's reasons stand), a choke-finding bot (measures a new AI,
  not the game), `WEAVE_COST` 0 (D-262), a longer life (more held ◆, D-262 rows), a Surge-only bonus (one rule).

## D-265 — Q-056 closed: the hunter band's 16-seed pass is a draw; the true Drift / Surge is ~0.65 (Design 217)
- Read (main v1.14.157, `huntrun --no-echo --seeds=32 --v`, per ring): pooled Drift 7.8 %, Surge 11.9 %, 0.653.
  Seeds 1–16 read 0.998, seeds 17–32 0.421; 8-seed blocks 1.17 / 0.87 / 0.29 / 0.57. Bootstrap over seeds (4000):
  90 % interval 0.48–0.91, 15 % in band; random 16-of-32 subsets: 15 % in band. Main is out of band, not unlucky.
- Cause: Kiln Surge 24.9 % vs Drift 10.3 % (Shoal 11.3 / 8.2, Deep −0.4 / 4.2). `--why` Kiln: Surge 275 contacts ×
  25.7 hull, 52 heal trips (the far ring's retreat is the price); Drift 3404 items taken and re-mined near by.
- So band verdicts read 32 seeds (as D-261 for reach). Smoke cannot gate at 32 yet (main fails; D-258: no gate main
  fails). S-86 (`07-…-27`) retunes the far rings, then moves the band to 32 seeds.
- Rejected: a wider band (weakens a check), keeping 16 seeds (a draw), a Kiln-only rule, more seeds before a tune (the
  90 % interval already excludes the band).

## D-266 — S-82 map zoom + pan as built (Build 218)
- `mapgesture.js` (Pointer Events on `#mapview`, `touch-action: none`): window `{x, y, cells}`, `MAP_MIN_CELLS` 32 to
  the minimap's 160, clamped inside the world; the world point under the fingers' midpoint (or the cursor) stays put.
  The map's click closes unless the gesture moved > `MAP_TAP_PX`, pinched, or (touch) lasted > `MAP_TAP_MS`; a mouse
  click has no time limit. ⌖ resets on its own still pointerup (B-130). The legend key adds the window.
- Rejected: scaling the canvas (marks would grow), closing on pointerup (the tap's click then lands on the game canvas),
  ⌖ on click only (B-130).

## D-267 — The map's wheel zoom follows the wheel's distance, not its event count (Audit 219, B-131)
- `MapGesture.wheel`: the window scales by 2^(Δ/100) with Δ in px (lines × 100/3, pages × 800), at most one step
  (× 2 / ÷ 2) per event. A 100 px notch stays × 2 exactly (S-82's tests unchanged); a trackpad's −4 px stream zooms
  smoothly (25 of them = one notch, `mapzoom.cjs`). Rejected: a step per event with a 120 ms cooldown (momentum still
  steps several times, jerky); summing to a 100 px threshold (a small-delta mouse would need several notches).

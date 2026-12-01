# 06 — Decisions log, part 43

Continues `06-Decisions-42.md` (part 42 neared the 8 KB cap at D-280; same rules: supersede, never edit; list rejected
alternatives). D-281 on.

## D-281 — M22's Geode refined: re-crust, a worth rate, a lower cost, its ore's colour (Design 232; refines D-280)
- **Re-crust:** a mined grown cell yields, then turns back into the `T.ROCK` it was (its `broken` bit stays clear), so
  the slot grows again. As D-280 wrote it, mining left open floor that can never regrow: a Geode grew ≤ 8 cells ever
  (16–36 worth) against a 56-worth cost, and the loop did not close. Rejected: growth into open floor (new rock, cut
  in D-280), making the player move a spent Geode (a chore, not a choice), a larger hold.
- **One worth rate:** `GEODE_RATE` 3 worth / min per Geode; a growth's period is the cell's mean worth / rate
  (Crystal 2 → 40 s, Prism 4.5 → 90 s). One 60 s clock paid the Veil 2 / min and the Deep 4.5 / min: a Veil Geode
  paid back in 28 min, and the S-88c gate could not pass. Rejected: per-ring clocks hand-tuned (two knobs, drift).
- **Cost ● 2 ▲ 4 ◆ 20 (worth 40, was 56):** measured the mid miner (`surgebot mine`, 6 seeds × 20 min): Drift 42.1,
  Surge 45.3 worth / min. With 3 Geodes at rate r, share ≤ 20 % needs r ≤ 3.5 and a 56 cost paid back in 15 min needs
  r ≥ 3.73: no knob met both. At 40: r = 3 gives share 17–18 %, pay back 13.3 min. Rejected: lifting the share cap
  (a farm, D-280), dropping the pay-back bar (a Geode that never pays back is a tax).
- **Pay back on grown worth**, not banked: the bot's detour rule (≥ 4 cells held) would add up to 6 min a Prism Geode.
- **Seeding:** a fresh `seededStream(seed, 'geode:' + cell + ':' + n)` per growth; a `game.rng` stream's state is not
  saved, so a reload would grow other cells (D-025's rule held only with a per-draw salt).
- **Look:** no colour with Lab L ≥ 70 clears 25 ΔE from the Ward, Decoy, Heat Sink, Beacon, Relay and hunters under
  the 3 colour-blind sims (grid search, best 24.5 vs Ward, tritanopia). So a Geode takes its ore's edge colour (it
  says what it grows) and a shape: glyph `⬢`, map mark a filled hexagon. `◇` was dropped: at 320 px beside the
  Decoy's `◈` the two read alike (screenshot). Rejected: a dark blue that passes (unreadable on the dark field).
- **Q-058 settled no:** no foe drains a Geode, in either mode (one rule, D-152; a Surge-only cost breaks the parity gate).
  The growth pulse and S-88b's toast answer "reads as idle", not a defence face.

## D-282 — S-88a as built: re-crust by a world listener, yield lifted out, a lifted Geode's cells kept (Build 233)
- **Re-crust at once:** `geode.js` `recrust` is a world listener: a grown cell that breaks is ROCK again inside the
  same `destroy` (broken bit cleared), so no creature or core ever stands in it. Its yield (spawned at the cell centre
  just after) is moved onto the Geode's own open cell by `updateGeodes`, which runs after every beam and before the
  pickups move. Rejected: re-crust in the frame update (a frame of open floor a hunter can step into), spawning the
  yield elsewhere (`onCellBroken` would need a Geode branch in `game.js`, 567 lines).
- **A lifted Geode's grown cells stay** (as the spec says) and are saved as `geodeLoose` (ordinary ore, never
  re-crust); without it a reload turned them back into rock. Rejected: reverting them to ROCK on pickup (takes ore
  the player grew).
- Refusal keys `gap` / `ring` / `gel`, their toasts in `geode.js` (`GEODE_TOAST`), so `main.js` (568) grows 3 lines.
- A boss lair new to a save refunds a Geode in it at `GEODE_COST` like the other crafts.

## D-283 — Audit 234: a Geode grows only its own ring's ore; a test site on a ring line beside the clean one
- **B-136:** a Veil Geode on the Deep line grew Crystal into Deep cells (and a Deep one Prism into Veil cells).
  `geodeLoose` keys a loose cell's ore by the cell's own ring, so after a pickup those cells fell off the list in one
  frame and a reload made them plain ROCK. Now `rockNbrs` (and `loadGeodes` for grown cells) takes only neighbours
  whose ring grows the Geode's ore. A format-33 save holding such a cell loads it as ROCK (one cell at most per slot).
  Rejected: saving each loose cell's ore (a format bump and an upgrade step for a line case); keying loose cells by
  "any ore" (a load would still have to guess the ore).
- **Rule (workflow):** a test that picks a site with a "clean" filter (every neighbour in one ring, one type) also
  runs one site on the line the filter avoids. S-88a's `site()` excluded the ring line, so B-136 shipped green.
- Seen, not fixed: a boss lair new to a save refunds a Geode but not its grown cells as loose ore. Unreachable today
  (Geode saves are format 33, which already has lairs); logged in `04-Roadmap-4.md`.

## D-284 — S-88b as built: a deposit arms the toast, the mark dims empty, the Guide gets a Craft group (Build 235)
- **Toast:** a deposit (hold empties, `game.js` → `armGeodes`) arms every placed Geode; its next growth toasts
  "Geode grew ◆ / ▲" if none did in the last `GEODE_TOAST_S` 60 s of play (`game.geodeToastAgo`, unsaved: a reload
  may toast once sooner). Rejected: toasting every growth (3 Geodes = one every 13 s), a wall-clock limit (hidden
  page time would count).
- **Mark:** filled hexagon r 3 in `MATERIAL[kind].edge`, alpha 0.5 with nothing grown, 1 with ≥ 1 (the spec's
  "brighter"). Drawn after the Decoys, before Anomalies. Rejected: a size change (r 3 is already the Spire's size).
- **Guide:** the cards are one per HUD button (D-254), so the Geode card sits in a new "Craft" group below them
  (`CRAFT_CARDS`), unlocked by `lumen` (held or banked: the S-10 rule). Rejected: a ninth HUD-button card (no button).
- **Legend gap 9 → 7 px** (supersedes D-271's 12 → 9 line): 16 kinds made 5 portrait lines at 320 with Large text;
  7 px keeps 4 (8 px fits with no slack). `mapview.cjs` now counts `LEGEND.length`, not a pinned 15.
- **Chime** `audio.geode()`: sines 659 + 880 Hz, vol 0.045: peak −36 dBFS vs the pickup tick's −28, 0 % > 2 kHz.

## D-285 — S-88c as built: the Geode gate passes at GEODE_RATE 3, diagonals grow only beside open floor (Build 236)
- **Gate** (`tools/geoderun.mjs`, 32 seeds × 20 min, mid, hunters on; smoke via `gates.cjs`): Drift / Surge Geode
  worth / min 8.27 / 7.19 = 1.149 (90 % interval 1.10–1.21), share 18.9 / 15.0 % of banked worth (≤ 20), pay back median
  13.9 / 13.9 min (≤ 15). PASS at `GEODE_RATE` 3, no knob turned. Q-007 settles: renewable near-home ore in both modes.
- **B-138 rule** (supersedes D-281's "any of its 8 neighbours"): a beam from the Geode's cell to a diagonal crosses one of
  the two side cells (`world.raycast` steps y on a corner tie), so boxed in a Geode grew corners a player could reach
  only by breaking a slot. Now a diagonal grows only when a side cell beside it is open floor (mined from there).
  Rejected: sides only (an open-floor Geode loses 4 fair slots), a raycast corner rule (changes every beam).
- **Placement:** generated dead ends are mostly DENSE- or ore-walled (0 slots), so the bot digs a one-cell alcove into
  ROCK off open floor, as a player carves one: two in the Veil, one in the Deep (the spec's "first 3" were all Veil).
  Its paths never dig a Geode's neighbours (`g.keepCells` in `surgebot.search`). Rejected: natural dead ends (≤ 1 placed a seed).
- **Seen, not gated:** slots lost to the core's own beam fighting Glitches by a Geode: Surge 81 / Drift 9 over 96
  Geodes; 18 / 96 Surge Geodes never pay back in 20 min (0 in Drift). Q-059.

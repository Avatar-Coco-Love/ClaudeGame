# 06 — Decisions log, part 49

Continues `06-Decisions-48.md` (part 48 neared the 8 KB cap at D-316; same rules: supersede, never edit; list rejected
alternatives). D-317 on.

## D-317 — Owner ask: the Craft tab chooses what B / ✦ places; the HUD shows every carried kind (Design 262, S-95)
- Owner: "How do I place a relay? I don't see them anymore." Play-test: with a Relay and Beacons carried and a Beacon
  crafted last, the HUD shows only ✦ and B places Beacons until none are left; the Relay is on no HUD element, while
  the Craft tab tells the player to tap ⊕. Placed Relays do not vanish (B inside the ring picks one up, D-092; a lair
  refunds only on an old save). The fix is choice + feedback: a "Place this next" toggle on carried Craft rows (sets
  `craft.last`, already saved), a dim strip of the other carried glyphs under the place button, the Relay row naming
  the 24-cell rule, Beacon / Relay Guide cards. S-95 goes before S-94b2 (owner asks first, as S-93 before M25).
- Rejected: a cycle key (new input; touch needs a second button in a full corner, D-235); long-press to cycle
  (hidden, the same discoverability fault); auto-choosing the Relay at full cargo (guesses intent); a radial menu
  (a new UI system for 6 items); only a toast on craft (gone in 1.4 s, the HUD would still hide the Relay).

## D-318 — Temper after the Design 262 play-test: no rule change; teach the warm-up, the bot beams the vein
- Probe (node, 4 seeds × 3 veins): from cold the beam on the vein reaches the key in 4.0 s; a mid build (all level 2)
  clears 11 / 12 veins, median 13.6 s, about one overheat a vein; level 4 11.6 s. The window is learnable, not a wall.
- The cold 4 s reads as "my beam is broken": S-94b2 adds an unsaved hint line near a seen vein while cold and beaming
  it ("keep the beam on it until the heat arc passes the tick"). S-94c's bot holds the beam on the vein (it warms
  itself, D-315) instead of warming on rock beside it; an attempt = one climb to the key. New band: a mid build's
  median clear ≤ 20 s. Numbers unchanged; S-94c tunes `TEMPER_HP` first if a band misses.
- Rejected: lowering `TEMPER_HEAT` now (the gate decides, D-312's tune order); a toast instead of a hint (a toast
  would repeat on each vein or need a saved flag); warming on rock in the bot (the player does not need to).

## D-319 — S-95 as built: the strip is a read inside the button; Guide cards light on "affordable now" (Build 263)
- The other carried glyphs sit in a 10 px strip absolutely inside the place button's own box, so no HUD layout or
  `hudzone` box moves; it empties while the button is a pick-up (one meaning at a time). The toggle is a button under
  the row's value line, 44 px tall on touch (D-050). The Guide's Beacon / Relay cards light when the bank meets the
  price or anything was ever placed: no saved "first affordable" flag (no save change, as the spec said).
- Rejected: the strip as a sibling below the button (moves the touch grid row, D-235); a saved "ever affordable" flag
  (a save bump for a Guide dim state); hiding "Places next" on the only carried row (the label is the confirmation).

## D-320 — A timed budget waits for the smoke's bot gates (Audit 264, B-143)
- B-143: `bigworld`'s 256 new-Game budget (median of 5 under a 4× throttle ≤ 150 ms) read 156 ms in smoke, 92 alone;
  the prestarted bot gates (audit 129) were still running on the 4 cores. The second such flake (B-096): a check, not
  words. `gates.cjs` `idle()` settles when every started gate has exited; the budget awaits it (its detail prints the
  wait; 0 s alone, and 0 s in audit 264's smoke: the gates had ended, so that run's load is not proven to be
  them; the 04 watch stays). Same threshold, same seeds. Measured: new Game 20 ms (node, no throttle), ~70 % `World.generate`.
- Rejected: raising the budget (weakens the check); caching the repeated site draws (`gelSites` ×4, `ventSites` ×2 a
  game; ~7 % and callers mutate the sites they get); a retry on failure (hides a real slowdown half the time).

## D-321 — Temper reads off the vein: map, Guide, sound, the hint (Build 265, S-94b2)
- Map: a seen live vein is an ember (`TEMPER_EDGE`) square with a cross (its cell's hatch) at its centre until paid;
  Guide row ⊠ after the Bolide names it. No legend row yet: as D-298 foresaw, a 21st kind takes 5 normal lines at
  320 px (1144 px of entries + 85 px gaps > 4 × 304; tighter gaps 4 / 2 px still 5); the layout is Q-066, Design 267. Sound: a cold hit ticks dull
  (170 Hz, ≤ 1 / 0.3 s), the heat crossing the key upward rings (1319 Hz) only near a seen vein (`temperNear`: Kiln
  mining elsewhere crosses 0.5 all the time), the pay plays `depositDone(2)`; both under the chord note (`audio.cjs`).
- Hint (D-318): measured, the spec's 62-character line was cut by the ellipsis at 390 px (nowrap above 380 px), so it is
  "Temper: keep beaming until heat passes the tick" (`tempermap.cjs` checks it whole). It holds `TEMPER_COLD_HOLD`
  0.4 s after a cold hit and goes before the cool-down hint (which says the opposite).
- Rejected: loosening the legend's 4-line check in a build (a Design call, D-298); wrapping the hint at every width (moves the Core Matrix button's clearance, D-118); the ring at any vein
  in the world (noise far from it); a new chime for the pay (the bank chime already means "paid").

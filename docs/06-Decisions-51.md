# 06 — Decisions log, part 51

Continues `06-Decisions-50.md` (part 50 left too little room for Design 268's entries; same rules: supersede, never
edit; list rejected alternatives). D-329 on.

## D-329 — Q-066: the map legend may take 5 lines at 320 px in both text sizes; Temper gets its row (Design 268)
- Measured (Playwright, a pinned New World, `allKinds()` + a 21st entry): 320×568 normal 4 → 5 lines (72 px free below
  the close line), Large stays 5 (62 px); 360×640 normal 4, Large 5; 375×667 normal 4, Large 5; 568×320 fits as
  before. Every fit check (on screen, clear of the map, the close line and each other, no scroll) holds. Screenshot:
  the 5th line holds one entry under the four, reads as part of the block.
- So D-298's loosening widens to "portrait ≤ 5 lines in both sizes"; S-94d adds the row "Temper" (the map's ember
  crossed square) after "Bolide". Headroom: a 22nd kind takes Large to 6 lines at 320 (50 px free): that PR's Design
  item first, as D-298 asked for the 21st.
- Rejected: a two-column split (wider rows, more lines, and the legend reads down not across); shorter words
  ("Heat Sink" → "Sink" buys one kind, then breaks again, D-298); dropping kinds the player has seen less (a legend
  that hides marks on the map).

## D-330 — Q-064 closed: no Shoal twin of Temper, none on a 160 world (Design 268)
- The Shoal owns the Undertow and its currents, as Q-060 / Q-061 kept Chords and Seeps out of it; a vein keyed to the
  current is a second Shoal loop for the same ring. A 160 world grows to reach the Kiln (D-302), so it needs no copy.
  M27 (store readiness) comes next with no new gameplay before it ✅ (D-322).
- Revisit only if a play-test after M27 finds the Shoal empty late in a 256 world: then a new Design question, not this.
- Rejected: a Shoal twin now (one loop at a time, D-181; M27 waits); temper on 160 worlds (cut by D-312).

## D-331 — D-328's vein bites: Drift's held worth on a vein stays reported, not gated or tuned (Design 268)
- Bot, 8 seeds × 20 min at the shipped pay (`temperrun`; too few Surge veins to gate: 9 Drift, 2 Surge cleared): held
  gain / min on veins Drift 32.7 vs Surge 91.9, against vein worth / min 91.9 / 43.8, the same split as D-328. A parked core
  in the Kiln is the Burrower's target in both modes; Drift loses worth to it while Surge's Glitch drops add worth, so
  held gain / min on a vein differs by mode though vein worth / min (the gated rate) is equal. That is each mode's
  texture (D-002 asks equal rewards, which the gate shows), not a reward gap.
- Watch: Surge ÷ Drift sat at 0.83 at 64 seeds (D-328); a change to the Burrower, Glitch drops or Surge that moves it
  under 0.8 is a gate fail and a tune of the vein first (TEMPER_HP), as D-312's order says.
- Rejected: keeping the Burrower off a parked core on a vein (a special case the player can't see); a Drift-only pay
  bump (an unequal reward); gating held gain (D-328: no pay meets both bands).

## D-333 — `temperrun` verdict: ≥ 10 veins a mode, and steady with any one seed left out (Audit 269)
- Checked the orchestrator's worry (8 seeds failed while 32 passed): the gate is deterministic (two 32-seed runs printed
  the same lines), so it cannot flip between runs. The 8-seed run cleared 2 Surge veins: a rate off 2 veins is noise,
  yet the tool printed FAIL. At 32 seeds (19 / 12 veins) Surge ÷ Drift 0.906, leave-one-seed-out 0.86–1.06; 64 seeds 0.834.
- Now: no verdict under 8 seeds or under MIN_VEINS (10) veins cleared in a mode; the band also needs the ratio with any
  one seed left out inside 0.8–1.25 (printed on the band line). A pure `temperVerdict` check in `temper.cjs`.
- Rejected: 64 seeds in smoke (twice the gate time for a ratio already watched by D-331); a wider band (weakens D-002).

## D-332 — Store closed test: testers first, then the 14-day clock; Claude guides the owner step by step (owner, 268)
- Owner ask: before the closed test starts, recruit ~15–20 testers (above Play's minimum so drop-outs don't restart
  the 14 days): a Google Group as the tester list, a join link from the live site and communities, friends; tester-swap
  communities as a fallback. Only then start the closed test. When the owner gets there, the session guides the whole
  process step by step, after re-reading Google's current Play Console rules (they change). Recorded in `11`.
- Rejected: starting the clock with exactly the minimum (one drop-out restarts it); paid tester services (money, and
  testers who don't play).

## D-334 — Version History details: Settings may scroll; an empty seenVersion is set silently (session 271, S-96a)
- The About row makes Settings 12 rows: at 320×568 it no longer fits (575 vs 534 px), so the sheet scrolls, as S-96a
  allows. The "fits without scrolling" smoke check becomes "every row reachable by scrolling" (same 40 px controls).
- `seenVersion` '' (a new player *and* anyone from before S-96a) is set to `VERSION` on load, so no one sees the whole
  history marked New; "New" works from the next update on. Escape closes only the history panel (capture listener).
- Rejected: squeezing rows to 40 px to keep 320×568 scroll-free (Large text breaks it again, and S-96b/c add buttons,
  not rows); marking everything New for old players (noise, D-325's no-nag rule).

## D-335 — Long sheets keep ✕ in view; About is a button block; minor headings say "done" (design 272, S-96a/b)
- Play-test at 320×568 touch: History is ~3800 px tall (5070 with Large text); mid-scroll ✕ sat 1467 px above view and
  touch has no Esc (only the 16 px backdrop edge closes it). S-96b gives `#history` and `#feedback` a sticky opaque
  header. About: label line + wrapping buttons (254 px inside; label 111 + "Version history" 131 leaves no room).
- Heading "v1.20 — M25 Bolide" sat over Temper's slices: a minor counts milestones shipped (D-046), so it now reads
  "v1.20 · M25 Bolide done". Built inside S-96b (same files), not its own PR (D-139).
- Rejected: a sticky footer with ✕ (eats the 320×300 keyboard view); splitting History into tabs per minor (more
  taps for the common "what's new" look); renumbering minors to the milestone in progress (breaks D-046 / D-105).

## D-336 — Feedback build details: status in the sheet, Guide card last, a text over the cap still sends (session 273, S-96b)
- "Copied" / "Thanks" show as a status line inside the Feedback sheet, not a toast: the toast sits under the dialog's
  backdrop on the title. The Guide's Feedback card is the last section (its own heading), a button, not a HUD card.
- The URL trims errors (oldest first), then detail lines from the end, never the text. Non-ASCII text can still pass
  7000 chars encoded (9 per CJK char): the URL is sent as is and Copy stays the fallback.
- Game details are a snapshot when shown / sent (`detailLines`), deaths count this page load; the frame median uses
  played frames only (the Quality sampler's frames). Typing in a `<textarea>` never reaches the game's keys (`input.js`).
- Short landscape touch (≤ 480 px tall): About's label hides and its two buttons share one grid cell, so Settings'
  10 rows still fit 568×320 (`touch.cjs`); the version stays on the title.
- Rejected: trimming the player's text to fit (D-325 says never); a toast raised above every dialog (one more z-layer
  rule for two lines); a mailto fallback without `FEEDBACK_EMAIL` (no address to send to until Q-068).

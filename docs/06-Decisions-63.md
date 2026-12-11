# 06 — Decisions log, part 63

Continues `06-Decisions-62.md` (part 62 at 7.3 KB after D-412; same rules: supersede, never edit; list rejected
alternatives). D-413 on.

## D-413 — The tutorial play-tested; S-104d split into d1 (the Surge switch in reach) and d2 (the gate) (Design 337)
- Play-test (clean profile, touch sticks, 390 × 844 × 3 and 320 × 568): offer → lessons 1–6 → finish card works end to
  end, no page errors, 10.6–20.0 s game time for a bot. One defect, **B-163**: lesson 6's Surge toggle sits below the
  Matrix sheet's fold at 320 × 568 and 360 × 640, and the open sheet covers the hint line at every size.
- S-104d1 (Build 338): while lesson 6 waits in Drift, the open Matrix scrolls its mode row into view and pulses the Surge
  button (`tutcard.js`, ≤ 1 `main.js` line). S-104d2 (Build 340, after Audit 339): the `tutorialrun` gate, Guide row,
  M33 ✅ v1.26. The gate's bound becomes median ≤ 45 s game time, no lesson > 30 s (supersedes D-407's "median ≤ 4 min,
  no lesson > 90 s" for the bot: measured 11–20 s, so 4 min could never fail). Q-077 stays **no** (nothing lost after it).
- Rejected: moving the mode row above the upgrade list for everyone (a normal player opens the Matrix to buy, far more
  often than to switch; it changes the sheet for one lesson); a second hint inside the sheet (a new read where one
  pulse does); closing the Matrix after the buy in lesson 5 (it fights a player still reading the list); folding d1
  into d2 (two new reads in one slice, D-404); a bot bound in wall-clock time (smoke load makes it flaky, B-161).

# 09 — Implementation Log, part 53

Continues `09-Implementation-Log-52.md` (part 52 at 7.9 KB after audit 414). Newest at the end.

## Session 415 — Build: S-116b the Nexus asks; M43 done (v1.36.356, D-499)
- New `src/ask.js` (families, pay, save; what the bots load) and `src/askui.js` (pick, line, hint, map ring; screen only). Save format 48: `ask`. `seepSeen` exported.
- `ask.cjs`: every family × both modes pays once; asked exactly when hud.js notes the mark, one explored cell at a time; Grow keeps every ask of a 160 world on its site;
  in play an asked Chord struck: one stored save has the site, the ▲ and no ask, and a reload adds nothing. New files, so it can't pass on v1.35.355.
- The line: two lines at 390 px with all four rows still there, one at 1280, up to four at 320 × 568 Large (the sheet scrolls there anyway).
- Screenshots viewed: the tab at 390 and 320 Large, the hint, the big map with its ring among ~50 marks: found at a glance. No bug found.
- All gates reran once: the save and `game.js` changed (no bot has an ask).
- One smoke run timed `new Game` in a Grained world at 1.24× plain (limit 1.15). Three quiet runs each: 1.08–1.09× here, 1.08× on v1.35.355: noise of a loaded machine, not this
  change. Watch it at the next audit.
